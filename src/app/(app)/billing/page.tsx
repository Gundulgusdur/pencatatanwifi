"use client";

/**
 * Halaman Kasir / Pencatatan Tagihan
 * ----------------------------------
 * Alur:
 * 1. Saat dibuka → ambil daftar periode tagihan, pilih periode terbaru.
 * 2. Saat periode berubah → muat tagihan belum bayar periode tersebut.
 * 3. Ketik di kotak cari (min. 3 huruf) → filter berdasarkan nama / IP / WhatsApp / periode.
 * 4. Klik "Ingatkan" → kirim pengingat via template WA & Telegram.
 * 5. Klik "Bayar Lunas" → modal diskon & catatan → lunas + struk WA + Telegram.
 * 6. Struk tampil di modal: cetak thermal (58/80 mm) atau buka WhatsApp.
 * 7. "Generate Tagihan Bulanan" → buat tagihan aktif (termasuk PPN opsional).
 */
import { useState, useEffect, useCallback } from "react";
import Modal from "@/components/Modal";
import ThermalReceipt from "@/components/ThermalReceipt";
import type { ReceiptData } from "@/lib/receipt";
import {
  getUnpaidInvoicesForPeriod,
  payInvoice,
  sendInvoiceReminder,
  generateInvoicesForPeriod,
  listPeriods,
  type InvoiceRow,
} from "../actions";

function currentPeriod() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
}

function formatRupiah(value: number) {
  return Number(value).toLocaleString("id-ID");
}

export default function BillingPage() {
  const [periods, setPeriods] = useState<string[]>([]);
  const [period, setPeriod] = useState("");
  const [search, setSearch] = useState("");
  const [invoices, setInvoices] = useState<InvoiceRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [payingId, setPayingId] = useState<number | null>(null);
  const [remindingId, setRemindingId] = useState<number | null>(null);

  // Modal bayar (diskon & catatan)
  const [payTarget, setPayTarget] = useState<InvoiceRow | null>(null);
  const [discountInput, setDiscountInput] = useState("");
  const [notesInput, setNotesInput] = useState("");
  const [payError, setPayError] = useState("");

  // Modal hasil
  const [receipt, setReceipt] = useState<{
    waUrl: string;
    data: ReceiptData;
    telegramSent: boolean;
    telegramMessage: string;
  } | null>(null);
  const [reminder, setReminder] = useState<{
    name: string;
    waUrl: string;
    message: string;
    telegramSent: boolean;
    telegramMessage: string;
  } | null>(null);

  // Muat tagihan belum bayar untuk periode aktif.
  const loadInvoices = useCallback(async (targetPeriod: string) => {
    if (!targetPeriod) return;
    setLoading(true);
    try {
      const data = await getUnpaidInvoicesForPeriod(targetPeriod);
      setInvoices(data);
    } finally {
      setLoading(false);
    }
  }, []);

  // Saat pertama kali dibuka: ambil daftar periode lalu pilih yang terbaru.
  useEffect(() => {
    (async () => {
      const list = await listPeriods();
      setPeriods(list);
      const initial = list[0] ?? currentPeriod();
      setPeriod(initial);
    })();
  }, []);

  // Setiap periode berubah → muat ulang tagihan.
  // (Dijadwalkan via microtask agar setState tidak sinkron di body effect.)
  useEffect(() => {
    void Promise.resolve().then(() => loadInvoices(period));
  }, [period, loadInvoices]);

  // Filter di sisi client (instan saat mengetik). PRD §3.3: pencarian aktif
  // setelah minimal 3 huruf, mencakup nama pelanggan maupun nomor IP.
  const q = search.trim().toLowerCase();
  const visibleInvoices =
    q.length < 3
      ? invoices
      : invoices.filter(
          (inv) =>
            inv.customerName.toLowerCase().includes(q) ||
            (inv.customerIp ?? "").toLowerCase().includes(q) ||
            (inv.customerWhatsapp ?? "").includes(q) ||
            inv.billingPeriod.includes(q)
        );

  async function handleGenerate() {
    setGenerating(true);
    try {
      const result = await generateInvoicesForPeriod(period || currentPeriod());
      alert(`Terbuat ${result.created} tagihan baru untuk periode ${result.period}.`);
      await loadInvoices(period || currentPeriod());
    } finally {
      setGenerating(false);
    }
  }

  function openPayModal(inv: InvoiceRow) {
    setPayError("");
    setDiscountInput("");
    setNotesInput("");
    setPayTarget(inv);
  }

  async function handleConfirmPay(e: React.FormEvent) {
    e.preventDefault();
    if (!payTarget) return;
    const discount = Number(discountInput || 0);
    if (!Number.isFinite(discount) || discount < 0) {
      setPayError("Diskon tidak valid.");
      return;
    }
    if (discount > payTarget.amount) {
      setPayError("Diskon melebihi total tagihan.");
      return;
    }

    setPayingId(payTarget.id);
    setPayError("");
    try {
      const result = await payInvoice(payTarget.id, {
        discount,
        notes: notesInput,
      });
      await loadInvoices(period);
      setPayTarget(null);
      setReceipt({
        waUrl: result.waUrl,
        data: result.receipt,
        telegramSent: result.telegramSent,
        telegramMessage: result.telegramMessage,
      });
    } catch (err) {
      console.error("Gagal memproses pembayaran:", err);
      setPayError(
        err instanceof Error && err.message && !err.message.includes("Server Action")
          ? err.message
          : "Gagal memproses pembayaran."
      );
    } finally {
      setPayingId(null);
    }
  }

  async function handleRemind(inv: InvoiceRow) {
    setRemindingId(inv.id);
    try {
      const result = await sendInvoiceReminder(inv.id);
      setReminder({
        name: inv.customerName,
        waUrl: result.waUrl,
        message: result.message,
        telegramSent: result.telegramSent,
        telegramMessage: result.telegramMessage,
      });
    } catch (err) {
      console.error("Gagal mengirim pengingat:", err);
      alert("Gagal menyiapkan pengingat tagihan.");
    } finally {
      setRemindingId(null);
    }
  }

  const previewDiscount = Math.max(
    0,
    Number(payTarget?.amount ?? 0) - Number(discountInput || 0)
  );

  return (
    <div>
      {/* Header */}
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4">
        <div>
          <h1 className="page-title">Kasir / Pencatatan Tagihan</h1>
          <p className="page-subtitle mb-0">
            Cari pelanggan, lalu klik [Bayar Lunas].
          </p>
        </div>
        <div className="d-flex flex-wrap gap-2">
          <select
            className="form-select form-select-sm"
            style={{ width: "150px" }}
            value={period}
            onChange={(e) => setPeriod(e.target.value)}
          >
            {periods.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>
          <button
            className="btn btn-outline-primary btn-sm"
            onClick={handleGenerate}
            disabled={generating}
          >
            {generating ? "Memproses..." : "Generate Tagihan Bulanan"}
          </button>
        </div>
      </div>

      {/* Kotak pencarian */}
      <div className="pw-card mb-3">
        <div className="pw-card-body py-3">
          <div className="input-group">
            <span className="input-group-text">
              <i className="fas fa-search"></i>
            </span>
            <input
              className="form-control"
              placeholder="Cari nama pelanggan, IP, atau WhatsApp (min. 3 huruf)..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          {search.trim().length > 0 && search.trim().length < 3 && (
            <div className="form-text mt-2">
              Ketik minimal 3 huruf untuk mulai memfilter.
            </div>
          )}
        </div>
      </div>

      {/* Daftar tagihan */}
      <div className="pw-card">
        <div className="pw-card-header d-flex justify-content-between align-items-center">
          <h5 className="mb-0">
            <i className="fas fa-file-invoice-dollar me-2 text-primary"></i>
            Tagihan Belum Bayar — {period || "-"}
          </h5>
          <span className="badge bg-secondary">{visibleInvoices.length} tagihan</span>
        </div>

        <div className="pw-card-body p-0">
          {loading ? (
            <div className="text-center text-muted py-4">Memuat...</div>
          ) : visibleInvoices.length === 0 ? (
            <div className="text-center text-muted py-4">
              Tidak ada tagihan belum bayar untuk periode ini.
            </div>
          ) : (
            <div className="table-responsive">
              <table className="table table-hover align-middle mb-0">
                <thead>
                  <tr>
                    <th>Pelanggan</th>
                    <th>WhatsApp</th>
                    <th>Periode</th>
                    <th>Nominal</th>
                    <th className="text-center">Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {visibleInvoices.map((inv) => (
                    <tr key={inv.id}>
                      <td className="fw-medium">{inv.customerName}</td>
                      <td className="text-muted small">{inv.customerWhatsapp ?? "-"}</td>
                      <td>{inv.billingPeriod}</td>
                      <td>
                        Rp {formatRupiah(inv.amount)}
                        {inv.taxAmount > 0 && (
                          <div className="text-muted small">
                            termasuk PPN Rp {formatRupiah(inv.taxAmount)}
                          </div>
                        )}
                      </td>
                      <td className="text-center">
                        <div className="d-inline-flex gap-1">
                          <button
                            className="btn btn-outline-primary btn-sm"
                            onClick={() => handleRemind(inv)}
                            disabled={remindingId === inv.id}
                            title="Kirim pengingat via WhatsApp/Telegram"
                          >
                            {remindingId === inv.id ? "..." : "Ingatkan"}
                          </button>
                          <button
                            className="btn btn-pw-primary btn-sm"
                            onClick={() => openPayModal(inv)}
                            disabled={payingId === inv.id}
                          >
                            {payingId === inv.id ? "Proses..." : "Bayar Lunas"}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Modal konfirmasi pembayaran: diskon & catatan */}
      <Modal
        open={payTarget !== null}
        title="Konfirmasi Pembayaran"
        onClose={() => {
          if (payingId === null) setPayTarget(null);
        }}
        footer={
          <>
            <button
              type="button"
              className="btn btn-outline-secondary"
              onClick={() => setPayTarget(null)}
              disabled={payingId !== null}
            >
              Batal
            </button>
            <button
              type="submit"
              form="pay-form"
              className="btn btn-pw-primary"
              disabled={payingId !== null}
            >
              {payingId !== null ? (
                "Memproses..."
              ) : (
                <>
                  <i className="fas fa-check me-1"></i> Bayar Lunas
                </>
              )}
            </button>
          </>
        }
      >
        {payTarget && (
          <form id="pay-form" onSubmit={handleConfirmPay}>
            {payError && (
              <div className="alert alert-danger py-2 small" role="alert">
                {payError}
              </div>
            )}
            <div className="mb-3">
              <div className="fw-bold">{payTarget.customerName}</div>
              <div className="text-muted small">
                Periode {payTarget.billingPeriod}
                {payTarget.customerIp ? ` · ${payTarget.customerIp}` : ""}
              </div>
            </div>

            <div className="rounded-3 p-3 mb-3" style={{ background: "var(--pw-bg)" }}>
              <div className="d-flex justify-content-between small mb-1">
                <span>Tagihan dasar</span>
                <span>Rp {formatRupiah(payTarget.baseAmount)}</span>
              </div>
              {payTarget.taxAmount > 0 && (
                <div className="d-flex justify-content-between small mb-1">
                  <span>PPN</span>
                  <span>Rp {formatRupiah(payTarget.taxAmount)}</span>
                </div>
              )}
              <div className="d-flex justify-content-between fw-bold">
                <span>Total tagihan</span>
                <span>Rp {formatRupiah(payTarget.amount)}</span>
              </div>
            </div>

            <div className="mb-3">
              <label className="form-label fw-medium small">
                Diskon (opsional, Rp)
              </label>
              <input
                type="number"
                min={0}
                max={payTarget.amount}
                step="any"
                className="form-control"
                value={discountInput}
                onChange={(e) => setDiscountInput(e.target.value)}
                placeholder="0"
              />
            </div>

            <div className="mb-3">
              <label className="form-label fw-medium small">
                Catatan (opsional)
              </label>
              <input
                className="form-control"
                value={notesInput}
                onChange={(e) => setNotesInput(e.target.value)}
                maxLength={255}
                placeholder="Mis. diskon loyalitas / pembayaran sebagian"
              />
            </div>

            <div className="d-flex justify-content-between align-items-center border-top pt-3">
              <span className="fw-medium">Total dibayar</span>
              <span className="fw-bold fs-5" style={{ color: "var(--pw-primary-hover)" }}>
                Rp {formatRupiah(previewDiscount)}
              </span>
            </div>
          </form>
        )}
      </Modal>

      {/* Modal struk (WA + cetak thermal) */}
      <Modal
        open={receipt !== null}
        title="Pembayaran Berhasil"
        onClose={() => setReceipt(null)}
        footer={
          <>
            <button
              className="btn btn-outline-secondary"
              onClick={() => setReceipt(null)}
            >
              Tutup
            </button>
            {receipt && (
              <>
                <button
                  type="button"
                  className="btn btn-outline-primary"
                  onClick={() => window.print()}
                >
                  <i className="fas fa-print me-1"></i> Cetak Struk
                </button>
                <a
                  href={receipt.waUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-pw-primary"
                >
                  <i className="fab fa-whatsapp me-2"></i>Buka WhatsApp
                </a>
              </>
            )}
          </>
        }
      >
        {receipt && (
          <>
            <div className="pw-receipt-preview mb-3">
              <ThermalReceipt data={receipt.data} />
            </div>
            <p className="mb-2 small">
              Struk untuk <strong>{receipt.data.customerName}</strong> siap
              dikirim via WhatsApp atau dicetak ke printer thermal.
            </p>
            <div
              className={`small ${receipt.telegramSent ? "text-success" : "text-muted"}`}
            >
              <i
                className={`fab fa-telegram me-1 ${
                  receipt.telegramSent ? "" : "text-muted"
                }`}
              ></i>
              {receipt.telegramSent
                ? "Notifikasi Telegram terkirim."
                : `Telegram: ${receipt.telegramMessage}`}
            </div>
          </>
        )}
      </Modal>

      {/* Modal pengingat tagihan */}
      <Modal
        open={reminder !== null}
        title="Pengingat Tagihan"
        onClose={() => setReminder(null)}
        footer={
          <>
            <button
              className="btn btn-outline-secondary"
              onClick={() => setReminder(null)}
            >
              Tutup
            </button>
            {reminder && (
              <a
                href={reminder.waUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-pw-primary"
              >
                <i className="fab fa-whatsapp me-2"></i>Buka WhatsApp
              </a>
            )}
          </>
        }
      >
        {reminder && (
          <>
            <p className="small mb-2">
              Pratinjau pesan untuk <strong>{reminder.name}</strong>:
            </p>
            <pre className="pw-reminder-preview">{reminder.message}</pre>
            <div
              className={`small ${reminder.telegramSent ? "text-success" : "text-muted"}`}
            >
              <i className="fab fa-telegram me-1"></i>
              {reminder.telegramSent
                ? "Pengingat Telegram juga terkirim."
                : `Telegram: ${reminder.telegramMessage}`}
            </div>
          </>
        )}
      </Modal>

      {/* Area cetak struk thermal — hanya tampil saat @media print */}
      {receipt && (
        <div className="pw-receipt-print">
          <ThermalReceipt data={receipt.data} />
        </div>
      )}
    </div>
  );
}
