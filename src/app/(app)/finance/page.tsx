"use client";

/**
 * Halaman Keuangan
 * ----------------
 * Mencatat uang masuk di luar tagihan (mis. biaya instalasi) dan uang keluar
 * (belanja/operasional).
 *
 * Alur:
 * 1. Saat dibuka → ambil daftar bulan yang punya data, pilih bulan terbaru.
 * 2. Setiap bulan berubah → muat ringkasan + daftar transaksi bulan itu.
 * 3. Tombol "+ Pemasukan" / "− Pengeluaran" → buka modal, kategori menyesuaikan.
 * 4. Submit → simpan, lalu muat ulang.
 * 5. Ikon pensil / tempat sampah → edit / hapus transaksi.
 *
 * Catatan: pembayaran tagihan TIDAK dicatat di sini. Nilainya sudah otomatis
 * masuk ringkasan dari tabel invoice (lihat getFinanceSummary di actions.ts).
 */
import { useState, useEffect, useCallback } from "react";
import Modal from "@/components/Modal";
import { formatRupiah, formatRupiahWithPrefix, toDateInput, toPeriod } from "@/lib/format";
import { categoriesFor, TYPE_LABEL, type TransactionType } from "@/lib/categories";
import {
  listTransactions,
  listFinanceMonths,
  getFinanceSummary,
  createTransaction,
  updateTransaction,
  deleteTransaction,
  type TransactionRow,
} from "../actions";

type Summary = Awaited<ReturnType<typeof getFinanceSummary>>;

type FormState = {
  type: TransactionType;
  category: string;
  description: string;
  amount: string;
  transactionDate: string;
};

/** 12 bulan terakhir, supaya filter tetap bisa dipakai walau belum ada data. */
function recentMonths(count = 12): string[] {
  const now = new Date();
  return Array.from({ length: count }, (_, i) =>
    toPeriod(new Date(now.getFullYear(), now.getMonth() - i, 1))
  );
}

export default function FinancePage() {
  const [month, setMonth] = useState(toPeriod());
  const [months, setMonths] = useState<string[]>(recentMonths());
  const [summary, setSummary] = useState<Summary | null>(null);
  const [transactions, setTransactions] = useState<TransactionRow[]>([]);
  const [loading, setLoading] = useState(true);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<FormState>({
    type: "expense",
    category: "",
    description: "",
    amount: "",
    transactionDate: toDateInput(),
  });
  const [saving, setSaving] = useState(false);

  const isEditing = editingId !== null;

  // Muat ringkasan + transaksi untuk bulan terpilih.
  const load = useCallback(async (targetMonth: string) => {
    setLoading(true);
    try {
      const [data, sum] = await Promise.all([
        listTransactions(targetMonth),
        getFinanceSummary(targetMonth),
      ]);
      setTransactions(data);
      setSummary(sum);
    } finally {
      setLoading(false);
    }
  }, []);

  // Saat pertama dibuka: gabungkan bulan dari database dengan 12 bulan terakhir.
  useEffect(() => {
    (async () => {
      const fromDb = await listFinanceMonths();
      const merged = [...new Set([...fromDb, ...recentMonths()])].sort().reverse();
      setMonths(merged);
      if (fromDb.length > 0) setMonth(fromDb[0]);
    })();
  }, []);

  // (Dijadwalkan via microtask agar setState tidak sinkron di body effect.)
  useEffect(() => {
    void Promise.resolve().then(() => load(month));
  }, [month, load]);

  function openCreate(type: TransactionType) {
    setEditingId(null);
    setForm({
      type,
      category: categoriesFor(type)[0],
      description: "",
      amount: "",
      transactionDate: toDateInput(),
    });
    setModalOpen(true);
  }

  function openEdit(trx: TransactionRow) {
    setEditingId(trx.id);
    setForm({
      type: trx.type === "income" ? "income" : "expense",
      category: trx.category,
      description: trx.description,
      amount: String(trx.amount),
      transactionDate: toDateInput(new Date(trx.transactionDate)),
    });
    setModalOpen(true);
  }

  /** Ganti jenis transaksi → kategori ikut menyesuaikan. */
  function changeType(type: TransactionType) {
    setForm({ ...form, type, category: categoriesFor(type)[0] });
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        type: form.type,
        category: form.category,
        description: form.description,
        amount: Number(form.amount),
        transactionDate: form.transactionDate,
      };

      if (isEditing) {
        await updateTransaction(editingId!, payload);
      } else {
        await createTransaction(payload);
      }

      setModalOpen(false);
      await load(month);
    } catch (err) {
      console.error("Gagal menyimpan transaksi:", err);
      alert("Gagal menyimpan transaksi. Periksa data lalu coba lagi.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(trx: TransactionRow) {
    if (!window.confirm("Hapus transaksi ini?")) return;
    try {
      await deleteTransaction(trx.id);
      await load(month);
    } catch (err) {
      console.error("Gagal menghapus transaksi:", err);
      alert("Gagal menghapus transaksi.");
    }
  }

  const modalTitle = isEditing
    ? "Edit Transaksi"
    : `Tambah ${TYPE_LABEL[form.type]}`;

  return (
    <div>
      {/* Header + filter bulan + tombol aksi */}
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4">
        <div>
          <h1 className="page-title">Keuangan</h1>
          <p className="page-subtitle mb-0">
            Catat pemasukan lain dan pengeluaran operasional.
          </p>
        </div>
        <div className="d-flex flex-wrap gap-2">
          <select
            className="form-select form-select-sm"
            style={{ width: "150px" }}
            value={month}
            onChange={(e) => setMonth(e.target.value)}
          >
            {months.map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </select>
          <button
            className="btn btn-success btn-sm"
            onClick={() => openCreate("income")}
          >
            <i className="fas fa-plus me-1"></i>Pemasukan
          </button>
          <button
            className="btn btn-danger btn-sm"
            onClick={() => openCreate("expense")}
          >
            <i className="fas fa-minus me-1"></i>Pengeluaran
          </button>
        </div>
      </div>

      {/* Ringkasan bulan terpilih */}
      <div className="row g-3 mb-4">
        <div className="col-md-4">
          <div className="pw-kpi">
            <div className="pw-kpi-label">Pemasukan</div>
            <div className="pw-kpi-value">
              {formatRupiahWithPrefix(summary?.totalIncome ?? 0)}
            </div>
            <div className="pw-kpi-delta pos">
              Tagihan lunas {formatRupiah(summary?.invoiceIncome ?? 0)} ·
              manual {formatRupiah(summary?.manualIncome ?? 0)}
            </div>
          </div>
        </div>
        <div className="col-md-4">
          <div className="pw-kpi">
            <div className="pw-kpi-label">Pengeluaran</div>
            <div className="pw-kpi-value">
              {formatRupiahWithPrefix(summary?.expense ?? 0)}
            </div>
            <div className="pw-kpi-delta neg">
              {summary?.expenseCount ?? 0} transaksi
            </div>
          </div>
        </div>
        <div className="col-md-4">
          <div className="pw-kpi">
            <div className="pw-kpi-label">Laba Bersih</div>
            <div
              className="pw-kpi-value"
              style={{ color: (summary?.net ?? 0) < 0 ? "var(--pw-danger)" : undefined }}
            >
              {formatRupiahWithPrefix(summary?.net ?? 0)}
            </div>
            <div className="pw-kpi-delta">Pemasukan − pengeluaran</div>
          </div>
        </div>
      </div>

      {/* Tabel transaksi manual */}
      <div className="pw-card">
        <div className="pw-card-header d-flex justify-content-between align-items-center">
          <h5 className="mb-0">
            <i className="fas fa-receipt me-2 text-primary"></i>
            Transaksi Manual — {month}
          </h5>
          <span className="badge bg-secondary">{transactions.length} data</span>
        </div>

        <div className="pw-card-body p-0">
          {loading ? (
            <div className="text-center text-muted py-4">Memuat...</div>
          ) : transactions.length === 0 ? (
            <div className="text-center text-muted py-4">
              Belum ada transaksi manual di bulan ini.
            </div>
          ) : (
            <div className="table-responsive">
              <table className="table table-hover align-middle mb-0">
                <thead>
                  <tr>
                    <th>Tanggal</th>
                    <th>Kategori</th>
                    <th>Keterangan</th>
                    <th className="text-center">Jenis</th>
                    <th>Nominal</th>
                    <th className="text-center">Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {transactions.map((trx) => {
                    const isIncome = trx.type === "income";
                    return (
                      <tr key={trx.id}>
                        <td className="text-muted small">
                          {new Date(trx.transactionDate).toLocaleDateString("id-ID")}
                        </td>
                        <td>{trx.category}</td>
                        <td className="text-muted">{trx.description || "-"}</td>
                        <td className="text-center">
                          <span
                            className={`badge badge-pill-custom ${
                              isIncome ? "bg-success text-white" : "bg-danger text-white"
                            }`}
                          >
                            {TYPE_LABEL[isIncome ? "income" : "expense"]}
                          </span>
                        </td>
                        <td className={isIncome ? "text-success" : "text-danger"}>
                          {isIncome ? "+" : "−"} {formatRupiahWithPrefix(trx.amount)}
                        </td>
                        <td className="text-center">
                          <button
                            className="btn btn-sm btn-outline-primary me-1"
                            onClick={() => openEdit(trx)}
                            title="Edit"
                          >
                            <i className="fas fa-pen"></i>
                          </button>
                          <button
                            className="btn btn-sm btn-outline-danger"
                            onClick={() => handleDelete(trx)}
                            title="Hapus"
                          >
                            <i className="fas fa-trash"></i>
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Modal tambah/edit transaksi */}
      <Modal
        open={modalOpen}
        title={modalTitle}
        onClose={() => setModalOpen(false)}
        footer={
          <>
            <button
              type="button"
              className="btn btn-outline-secondary"
              onClick={() => setModalOpen(false)}
            >
              Batal
            </button>
            <button
              type="submit"
              form="transaction-form"
              className="btn btn-pw-primary"
              disabled={saving}
            >
              {saving ? "Menyimpan..." : isEditing ? "Perbarui" : "Simpan"}
            </button>
          </>
        }
      >
        <form id="transaction-form" onSubmit={handleSubmit}>
          <div className="row g-3">
            <div className="col-12">
              <label className="form-label fw-medium">Jenis</label>
              <div className="d-flex gap-2">
                {(["income", "expense"] as const).map((type) => (
                  <button
                    key={type}
                    type="button"
                    className={`btn flex-fill ${
                      form.type === type
                        ? type === "income"
                          ? "btn-success"
                          : "btn-danger"
                        : "btn-outline-secondary"
                    }`}
                    onClick={() => changeType(type)}
                  >
                    <i
                      className={`fas ${type === "income" ? "fa-arrow-down" : "fa-arrow-up"} me-1`}
                    ></i>
                    {TYPE_LABEL[type]}
                  </button>
                ))}
              </div>
            </div>

            <div className="col-12">
              <label className="form-label fw-medium">Tanggal</label>
              <input
                className="form-control"
                type="date"
                value={form.transactionDate}
                onChange={(e) =>
                  setForm({ ...form, transactionDate: e.target.value })
                }
                required
              />
            </div>

            <div className="col-12">
              <label className="form-label fw-medium">Kategori</label>
              <select
                className="form-select"
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                required
              >
                {categoriesFor(form.type).map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
            </div>

            <div className="col-12">
              <label className="form-label fw-medium">Keterangan</label>
              <input
                className="form-control"
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                placeholder="Contoh: tagihan bandwidth November"
              />
            </div>

            <div className="col-12">
              <label className="form-label fw-medium">Nominal (Rp)</label>
              <input
                className="form-control"
                type="number"
                min="1"
                step="1000"
                value={form.amount}
                onChange={(e) => setForm({ ...form, amount: e.target.value })}
                placeholder="150000"
                required
              />
            </div>
          </div>
        </form>
      </Modal>
    </div>
  );
}
