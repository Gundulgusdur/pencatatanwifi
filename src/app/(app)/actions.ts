"use server";

import { prisma } from "@/lib/prisma";
import { Prisma } from "@prisma/client";
import { requireAuth, getCurrentUser } from "@/lib/auth";
import { normalizeWaNumber, toPeriod } from "@/lib/format";
import {
  getSettings,
  saveSettings,
  SETTING_KEYS,
  type AppSettings,
} from "@/lib/settings";
import { renderTemplate } from "@/lib/templates";
import { sendTelegramMessage, type TelegramResult } from "@/lib/telegram";
import type { ReceiptData } from "@/lib/receipt";

export type CustomerRow = {
  id: number;
  name: string;
  whatsapp: string;
  ipAddress: string | null;
  packageId: number;
  packageName: string | null;
  packagePrice: number | null;
  dueDateDay: number;
  status: string;
};

export type InvoiceRow = {
  id: number;
  customerId: number;
  customerName: string;
  customerWhatsapp: string | null;
  customerIp: string | null;
  billingPeriod: string;
  amount: number;
  baseAmount: number;
  taxAmount: number;
  discountAmount: number;
  notes: string | null;
  status: string;
  paidAt: Date | null;
};

function currentPeriod() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  return `${y}-${m}`;
}

/* ---------- Dashboard ---------- */

export async function getDashboardStats() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const period = `${y}-${m}`;
  const { start, end } = monthRange(period);

  const [totalCustomers, activeCustomers, unpaidInvoices, revenueThisMonth, expenses] =
    await Promise.all([
      prisma.customer.count(),
      prisma.customer.count({ where: { status: "active" } }),
      prisma.invoice.aggregate({
        where: { billingPeriod: period, status: "unpaid" },
        _sum: { amount: true },
        _count: true,
      }),
      prisma.invoice.aggregate({
        where: { billingPeriod: period, status: "paid" },
        _sum: { amount: true },
      }),
      prisma.transaction.aggregate({
        where: { type: "expense", transactionDate: { gte: start, lt: end } },
        _sum: { amount: true },
      }),
    ]);

  const potential = Number(unpaidInvoices._sum.amount ?? 0);
  const revenue = Number(revenueThisMonth._sum.amount ?? 0);
  const expense = Number(expenses._sum.amount ?? 0);

  return {
    totalCustomers,
    activeCustomers,
    unpaidCount: unpaidInvoices._count ?? 0,
    unpaidPotential: potential,
    revenueThisMonth: revenue,
    expensesThisMonth: expense,
    netThisMonth: revenue - expense,
  };
}

export async function getRevenueChart() {
  const months = [];
  const now = new Date();
  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    months.push(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`);
  }

  const rows = await prisma.invoice.groupBy({
    by: ["billingPeriod"],
    where: {
      status: "paid",
      billingPeriod: { in: months },
    },
    _sum: { amount: true },
  });

  const map = new Map(
    rows.map((r) => [r.billingPeriod, Number(r._sum.amount ?? 0)])
  );

  return months.map((p) => ({ period: p, revenue: map.get(p) ?? 0 }));
}

export async function getRecentActivity(limit = 10) {
  const invoices = await prisma.invoice.findMany({
    take: limit,
    orderBy: { paidAt: { sort: "desc", nulls: "last" } },
    include: { customer: true },
  });

  return invoices.map((inv) => ({
    id: inv.id,
    time: inv.paidAt ?? new Date(),
    customer: inv.customer.name,
    ip: inv.customer.ipAddress ?? "-",
    package: (inv.customer as { package?: { packageName: string | null } | null })
      .package?.packageName ?? "-",
    status: inv.status,
    amount: inv.amount,
  }));
}

export async function getSystemStatus() {
  try {
    await prisma.$queryRaw`SELECT 1`;
    return { database: "online", app: "online" };
  } catch {
    return { database: "offline", app: "online" };
  }
}

/* ---------- Customers ---------- */

export async function listCustomers(): Promise<CustomerRow[]> {
  const rows = await prisma.customer.findMany({
    orderBy: { name: "asc" },
    include: { package: true },
  });
  return rows.map((r) => ({
    id: r.id,
    name: r.name,
    whatsapp: r.whatsapp,
    ipAddress: r.ipAddress,
    packageId: r.packageId,
    packageName: r.package?.packageName ?? null,
    packagePrice: r.package ? Number(r.package.price) : null,
    dueDateDay: r.dueDateDay,
    status: r.status,
  }));
}

export async function listPackages() {
  const rows = await prisma.package.findMany({ orderBy: { packageName: "asc" } });
  // Decimal → number supaya aman diserialisasi ke komponen client.
  return rows.map((r) => ({ ...r, price: Number(r.price) }));
}

/* ---------- Paket Internet ---------- */

export type PackageRow = {
  id: number;
  packageName: string;
  bandwidth: string;
  price: number;
  customerCount: number;
};

export type PackageInput = {
  packageName: string;
  bandwidth: string;
  price: number;
};

export async function listPackagesWithCount(): Promise<PackageRow[]> {
  const rows = await prisma.package.findMany({
    orderBy: { packageName: "asc" },
    include: { _count: { select: { customers: true } } },
  });

  return rows.map((r) => ({
    id: r.id,
    packageName: r.packageName,
    bandwidth: r.bandwidth,
    price: Number(r.price),
    customerCount: r._count.customers,
  }));
}

export async function createPackage(data: PackageInput) {
  await requireAuth();
  return prisma.package.create({
    data: {
      packageName: data.packageName.trim(),
      bandwidth: data.bandwidth.trim(),
      price: data.price,
    },
  });
}

export async function updatePackage(id: number, data: PackageInput) {
  await requireAuth();
  return prisma.package.update({
    where: { id },
    data: {
      packageName: data.packageName.trim(),
      bandwidth: data.bandwidth.trim(),
      price: data.price,
    },
  });
}

/**
 * Hapus paket. Ditolak jika masih dipakai pelanggan, supaya data pelanggan
 * dan tagihan lama tidak ikut rusak.
 *
 * Mengembalikan objek hasil (bukan melempar error) agar pesan tetap sampai
 * ke browser saat produksi.
 */
export async function deletePackage(
  id: number
): Promise<{ ok: boolean; message?: string }> {
  await requireAuth();

  const usedBy = await prisma.customer.count({ where: { packageId: id } });
  if (usedBy > 0) {
    return {
      ok: false,
      message: `Paket tidak bisa dihapus: masih dipakai ${usedBy} pelanggan.`,
    };
  }

  await prisma.package.delete({ where: { id } });
  return { ok: true };
}

export async function createCustomer(data: {
  name: string;
  whatsapp: string;
  ipAddress?: string | null;
  packageId: number;
  dueDateDay: number;
  status?: string;
}) {
  await requireAuth();
  return prisma.customer.create({
    data: {
      name: data.name,
      whatsapp: data.whatsapp,
      ipAddress: data.ipAddress ?? null,
      packageId: data.packageId,
      dueDateDay: data.dueDateDay,
      status: data.status ?? "active",
    },
  });
}

export async function updateCustomer(
  id: number,
  data: {
    name: string;
    whatsapp: string;
    ipAddress?: string | null;
    packageId: number;
    dueDateDay: number;
    status: string;
  }
) {
  await requireAuth();
  return prisma.customer.update({
    where: { id },
    data: {
      name: data.name,
      whatsapp: data.whatsapp,
      ipAddress: data.ipAddress ?? null,
      packageId: data.packageId,
      dueDateDay: data.dueDateDay,
      status: data.status,
    },
  });
}

export async function deleteCustomer(id: number) {
  await requireAuth();
  return prisma.customer.delete({ where: { id } });
}

/* ---------- Billing / Invoices ---------- */

export async function listInvoices(filters: {
  period?: string;
  status?: string;
  search?: string;
}): Promise<InvoiceRow[]> {
  const where: Prisma.InvoiceWhereInput = {};

  if (filters.period) where.billingPeriod = filters.period;
  if (filters.status) where.status = filters.status;

  if (filters.search) {
    where.customer = {
      OR: [
        { name: { contains: filters.search, mode: "insensitive" } },
        { ipAddress: { contains: filters.search, mode: "insensitive" } },
        { whatsapp: { contains: filters.search, mode: "insensitive" } },
      ],
    };
  }

  const rows = await prisma.invoice.findMany({
    where,
    orderBy: [{ billingPeriod: "desc" }, { id: "desc" }],
    include: { customer: true },
  });

  return rows.map((r) => ({
    id: r.id,
    customerId: r.customerId,
    customerName: r.customer.name,
    customerWhatsapp: r.customer.whatsapp,
    customerIp: r.customer.ipAddress,
    billingPeriod: r.billingPeriod,
    amount: Number(r.amount),
    baseAmount: Number(r.baseAmount) > 0 ? Number(r.baseAmount) : Number(r.amount),
    taxAmount: Number(r.taxAmount),
    discountAmount: Number(r.discountAmount),
    notes: r.notes,
    status: r.status,
    paidAt: r.paidAt,
  }));
}

export async function getUnpaidInvoicesForPeriod(period?: string) {
  const p = period || currentPeriod();
  return listInvoices({ period: p, status: "unpaid" });
}

function formatTanggal(date: Date) {
  return date.toLocaleString("id-ID", { dateStyle: "medium", timeStyle: "short" });
}

/**
 * Tandai tagihan lunas, opsional dengan diskon & catatan.
 * Juga menyiapkan link WhatsApp (template dari Pengaturan) dan mengirim
 * notifikasi Telegram jika bot sudah dikonfigurasi.
 */
export async function payInvoice(
  id: number,
  options?: { discount?: number; notes?: string }
) {
  await requireAuth();
  const existing = await prisma.invoice.findUnique({
    where: { id },
    include: { customer: { include: { package: true } } },
  });
  if (!existing) throw new Error("Tagihan tidak ditemukan.");
  if (existing.status === "paid") throw new Error("Tagihan sudah lunas.");

  const settings = await getSettings();
  const gross = Number(existing.amount);
  const discountInput = Number(options?.discount ?? 0);
  if (!Number.isFinite(discountInput) || discountInput < 0) {
    throw new Error("Diskon tidak valid.");
  }
  const discount = Math.round(discountInput * 100) / 100;
  if (discount > gross) {
    throw new Error("Diskon melebihi total tagihan.");
  }

  const finalAmount = Math.round((gross - discount) * 100) / 100;
  const notes = options?.notes?.trim() || null;
  const paidAt = new Date();

  const inv = await prisma.invoice.update({
    where: { id },
    data: {
      status: "paid",
      paidAt,
      amount: finalAmount,
      discountAmount: discount,
      notes,
    },
    include: { customer: { include: { package: true } } },
  });

  const baseAmount =
    Number(inv.baseAmount) > 0 ? Number(inv.baseAmount) : Number(inv.amount);
  const taxAmount = Number(inv.taxAmount);
  // Persentase PPN dihitung dari invoice tersimpan, bukan pengaturan saat ini,
  // supaya struk tagihan lama tetap akurat walau tarif di Pengaturan diubah.
  const taxPercent =
    taxAmount > 0 && baseAmount > 0
      ? String(Math.round((taxAmount / baseAmount) * 10000) / 100)
      : settings.taxPercent;

  const receipt: ReceiptData = {
    id: inv.id,
    customerName: inv.customer.name,
    customerIp: inv.customer.ipAddress,
    packageName: inv.customer.package?.packageName ?? null,
    billingPeriod: inv.billingPeriod,
    baseAmount,
    taxAmount,
    taxPercent,
    discountAmount: discount,
    amount: finalAmount,
    notes,
    paidAt: paidAt.toISOString(),
    businessName: settings.businessName,
    businessAddress: settings.businessAddress,
    receiptFooter: settings.receiptFooter,
    receiptWidth: settings.receiptWidth,
  };

  const vars = {
    nama: inv.customer.name,
    periode: inv.billingPeriod,
    nominal: finalAmount.toLocaleString("id-ID"),
    tanggal: formatTanggal(paidAt),
    jatuh_tempo: formatTanggal(paidAt),
    bisnis: settings.businessName,
    paket: inv.customer.package?.packageName ?? "-",
  };
  const text = renderTemplate(settings.waTemplateReceipt, vars);
  const waUrl = `https://wa.me/${normalizeWaNumber(
    inv.customer.whatsapp
  )}?text=${encodeURIComponent(text)}`;
  const telegram = await sendTelegramMessage(text);

  return {
    invoiceId: inv.id,
    waUrl,
    receipt,
    telegramSent: telegram.ok,
    telegramMessage: telegram.message,
  };
}

/** Kirim pengingat tagihan (WA via template + Telegram bila dikonfigurasi). */
export async function sendInvoiceReminder(id: number) {
  await requireAuth();
  const inv = await prisma.invoice.findUnique({
    where: { id },
    include: { customer: { include: { package: true } } },
  });
  if (!inv) throw new Error("Tagihan tidak ditemukan.");

  const settings = await getSettings();
  const [year, month] = inv.billingPeriod.split("-").map(Number);
  const dueDay = Math.min(Math.max(inv.customer.dueDateDay, 1), 28);
  const dueDate = new Date(year, (month || 1) - 1, dueDay);

  const vars = {
    nama: inv.customer.name,
    periode: inv.billingPeriod,
    nominal: Number(inv.amount).toLocaleString("id-ID"),
    tanggal: formatTanggal(new Date()),
    jatuh_tempo: dueDate.toLocaleDateString("id-ID", {
      day: "numeric",
      month: "long",
      year: "numeric",
    }),
    bisnis: settings.businessName,
    paket: inv.customer.package?.packageName ?? "-",
  };
  const text = renderTemplate(settings.waTemplateReminder, vars);
  const waUrl = `https://wa.me/${normalizeWaNumber(
    inv.customer.whatsapp
  )}?text=${encodeURIComponent(text)}`;
  const telegram = await sendTelegramMessage(text);

  return {
    waUrl,
    telegramSent: telegram.ok,
    telegramMessage: telegram.message,
    message: text,
  };
}

export async function generateInvoicesForPeriod(period?: string) {
  await requireAuth();
  const p = period || currentPeriod();
  const settings = await getSettings();
  const taxEnabled = settings.taxEnabled === "1";
  const taxPercent = Number(settings.taxPercent) || 0;

  const customers = await prisma.customer.findMany({
    where: { status: "active" },
    include: { package: true },
  });

  const created = [];
  for (const c of customers) {
    const existing = await prisma.invoice.findUnique({
      where: { customerId_billingPeriod: { customerId: c.id, billingPeriod: p } },
    });
    if (existing) continue;

    const base = Number(c.package?.price ?? 0);
    const tax = taxEnabled
      ? Math.round(base * taxPercent) / 100
      : 0;
    const total = base + tax;

    const inv = await prisma.invoice.create({
      data: {
        customerId: c.id,
        billingPeriod: p,
        baseAmount: base,
        taxAmount: tax,
        amount: total,
        status: "unpaid",
      },
    });
    created.push(inv);
  }
  return { period: p, created: created.length };
}

export async function getKolektibilitas(period: string) {
  const total = await prisma.invoice.aggregate({
    where: { billingPeriod: period },
    _sum: { amount: true },
    _count: true,
  });
  const paid = await prisma.invoice.aggregate({
    where: { billingPeriod: period, status: "paid" },
    _sum: { amount: true },
    _count: true,
  });

  const totalAmount = Number(total._sum.amount ?? 0);
  const paidAmount = Number(paid._sum.amount ?? 0);
  const ratio = totalAmount > 0 ? (paidAmount / totalAmount) * 100 : 0;

  return {
    period,
    totalCount: total._count ?? 0,
    paidCount: paid._count ?? 0,
    totalAmount,
    paidAmount,
    ratio: Math.round(ratio * 100) / 100,
  };
}

export async function listPeriods() {
  const rows = await prisma.invoice.findMany({
    select: { billingPeriod: true },
    distinct: ["billingPeriod"],
    orderBy: { billingPeriod: "desc" },
  });
  return rows.map((r) => r.billingPeriod);
}

export async function getAuthUser() {
  return getCurrentUser();
}

/* ---------- Pengaturan & Telegram ---------- */

export async function getAppSettings(): Promise<AppSettings> {
  await requireAuth();
  return getSettings();
}

export async function updateAppSettings(
  values: Partial<AppSettings>
): Promise<{ ok: boolean }> {
  await requireAuth();
  const clean: Partial<AppSettings> = {};

  for (const key of SETTING_KEYS) {
    if (values[key] !== undefined) clean[key] = String(values[key]);
  }

  if (clean.taxPercent !== undefined) {
    const percent = Number(clean.taxPercent);
    if (!Number.isFinite(percent) || percent < 0 || percent > 100) {
      throw new Error("Persentase PPN harus antara 0 dan 100.");
    }
    clean.taxPercent = String(percent);
  }
  if (clean.receiptWidth !== undefined) {
    clean.receiptWidth = clean.receiptWidth === "80" ? "80" : "58";
  }
  if (clean.taxEnabled !== undefined) {
    clean.taxEnabled = clean.taxEnabled === "1" ? "1" : "0";
  }

  await saveSettings(clean);
  return { ok: true };
}

export async function testTelegram(): Promise<TelegramResult> {
  await requireAuth();
  return sendTelegramMessage(
    "✅ Tes notifikasi Telegram dari PencatatanWiFi — koneksi berhasil."
  );
}

/* ---------- Keuangan (pemasukan manual & pengeluaran) ---------- */

export type TransactionRow = {
  id: number;
  type: string;
  category: string;
  description: string;
  amount: number;
  transactionDate: Date;
};

export type TransactionInput = {
  type: string;
  category: string;
  description: string;
  amount: number;
  transactionDate: string; // format YYYY-MM-DD
};

/** Awal & akhir (eksklusif) sebuah bulan "YYYY-MM" dalam waktu lokal. */
function monthRange(month: string) {
  const [year, monthIndex] = month.split("-").map(Number);
  return {
    start: new Date(year, monthIndex - 1, 1),
    end: new Date(year, monthIndex, 1),
  };
}

/** "2026-11-13" → Date 13 Nov 2026 (tanpa pergeseran zona waktu). */
function parseDateOnly(value: string) {
  const [year, month, day] = value.split("-").map(Number);
  return new Date(year, month - 1, day);
}

/** Validasi input transaksi sebelum menyentuh database. */
function validateTransaction(data: TransactionInput) {
  if (data.type !== "income" && data.type !== "expense") {
    throw new Error("Jenis transaksi tidak dikenal.");
  }
  if (!data.category.trim()) {
    throw new Error("Kategori wajib diisi.");
  }
  if (!Number.isFinite(data.amount) || data.amount <= 0) {
    throw new Error("Nominal harus lebih dari 0.");
  }
  if (!data.transactionDate) {
    throw new Error("Tanggal transaksi wajib diisi.");
  }
}

export async function listTransactions(month: string): Promise<TransactionRow[]> {
  const { start, end } = monthRange(month);

  const rows = await prisma.transaction.findMany({
    where: { transactionDate: { gte: start, lt: end } },
    orderBy: [{ transactionDate: "desc" }, { id: "desc" }],
  });

  return rows.map((r) => ({
    id: r.id,
    type: r.type,
    category: r.category,
    description: r.description,
    amount: Number(r.amount),
    transactionDate: r.transactionDate,
  }));
}

export async function createTransaction(data: TransactionInput) {
  await requireAuth();
  validateTransaction(data);

  return prisma.transaction.create({
    data: {
      type: data.type,
      category: data.category.trim(),
      description: data.description.trim(),
      amount: data.amount,
      transactionDate: parseDateOnly(data.transactionDate),
    },
  });
}

export async function updateTransaction(id: number, data: TransactionInput) {
  await requireAuth();
  validateTransaction(data);

  return prisma.transaction.update({
    where: { id },
    data: {
      type: data.type,
      category: data.category.trim(),
      description: data.description.trim(),
      amount: data.amount,
      transactionDate: parseDateOnly(data.transactionDate),
    },
  });
}

export async function deleteTransaction(id: number) {
  await requireAuth();
  return prisma.transaction.delete({ where: { id } });
}

/**
 * Ringkasan uang masuk & keluar satu bulan.
 *
 * Basis "kas": invoice dihitung pada bulan `paidAt` (saat uang benar-benar
 * diterima), bukan bulan tagihannya. Transaksi manual dihitung pada
 * `transactionDate`.
 */
export async function getFinanceSummary(month: string) {
  const { start, end } = monthRange(month);

  const [invoiceIncome, manualIncome, expense] = await Promise.all([
    prisma.invoice.aggregate({
      where: { status: "paid", paidAt: { gte: start, lt: end } },
      _sum: { amount: true },
      _count: true,
    }),
    prisma.transaction.aggregate({
      where: { type: "income", transactionDate: { gte: start, lt: end } },
      _sum: { amount: true },
      _count: true,
    }),
    prisma.transaction.aggregate({
      where: { type: "expense", transactionDate: { gte: start, lt: end } },
      _sum: { amount: true },
      _count: true,
    }),
  ]);

  const fromInvoices = Number(invoiceIncome._sum.amount ?? 0);
  const fromManual = Number(manualIncome._sum.amount ?? 0);
  const totalExpense = Number(expense._sum.amount ?? 0);

  return {
    month,
    invoiceIncome: fromInvoices,
    invoiceCount: invoiceIncome._count ?? 0,
    manualIncome: fromManual,
    totalIncome: fromInvoices + fromManual,
    expense: totalExpense,
    expenseCount: expense._count ?? 0,
    net: fromInvoices + fromManual - totalExpense,
  };
}

/** Daftar bulan yang punya data keuangan, untuk pilihan filter. */
export async function listFinanceMonths(): Promise<string[]> {
  const [invoices, transactions] = await Promise.all([
    prisma.invoice.findMany({
      where: { status: "paid", paidAt: { not: null } },
      select: { paidAt: true },
    }),
    prisma.transaction.findMany({ select: { transactionDate: true } }),
  ]);

  const months = new Set<string>([currentPeriod()]);

  for (const inv of invoices) {
    if (inv.paidAt) months.add(toPeriod(inv.paidAt));
  }
  for (const trx of transactions) {
    months.add(toPeriod(trx.transactionDate));
  }

  return [...months].sort().reverse();
}
