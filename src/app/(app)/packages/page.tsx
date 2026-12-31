"use client";

/**
 * Halaman Paket Internet
 * ----------------------
 * Alur:
 * 1. Saat dibuka → `load()` mengambil daftar paket beserta jumlah pelanggan.
 * 2. Tombol "Tambah Paket" → buka modal dengan form kosong.
 * 3. Tombol pensil → buka modal dengan data paket terisi.
 * 4. Submit → simpan (buat/perbarui), lalu muat ulang daftar.
 * 5. Tombol hapus → server menolak jika paket masih dipakai pelanggan.
 */
import { useState, useEffect, useCallback } from "react";
import Modal from "@/components/Modal";
import { formatRupiahWithPrefix } from "@/lib/format";
import {
  listPackagesWithCount,
  createPackage,
  updatePackage,
  deletePackage,
  type PackageRow,
} from "../actions";

type FormState = {
  packageName: string;
  bandwidth: string;
  price: string;
};

function emptyForm(): FormState {
  return { packageName: "", bandwidth: "", price: "" };
}

export default function PackagesPage() {
  const [packages, setPackages] = useState<PackageRow[]>([]);
  const [loading, setLoading] = useState(true);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<FormState>(emptyForm);
  const [saving, setSaving] = useState(false);

  const isEditing = editingId !== null;

  const load = useCallback(async () => {
    setLoading(true);
    try {
      setPackages(await listPackagesWithCount());
    } finally {
      setLoading(false);
    }
  }, []);

  // (Dijadwalkan via microtask agar setState tidak sinkron di body effect.)
  useEffect(() => {
    void Promise.resolve().then(() => load());
  }, [load]);

  function openCreateModal() {
    setEditingId(null);
    setForm(emptyForm());
    setModalOpen(true);
  }

  function openEditModal(pkg: PackageRow) {
    setEditingId(pkg.id);
    setForm({
      packageName: pkg.packageName,
      bandwidth: pkg.bandwidth,
      price: String(pkg.price),
    });
    setModalOpen(true);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        packageName: form.packageName,
        bandwidth: form.bandwidth,
        price: Number(form.price),
      };

      if (isEditing) {
        await updatePackage(editingId!, payload);
      } else {
        await createPackage(payload);
      }

      setModalOpen(false);
      await load();
    } catch (err) {
      console.error("Gagal menyimpan paket:", err);
      alert("Gagal menyimpan paket. Periksa data lalu coba lagi.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(pkg: PackageRow) {
    if (!window.confirm(`Hapus paket "${pkg.packageName}"?`)) return;

    const result = await deletePackage(pkg.id);
    if (!result.ok) {
      alert(result.message);
      return;
    }
    await load();
  }

  return (
    <div>
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4">
        <div>
          <h1 className="page-title">Paket Internet</h1>
          <p className="page-subtitle mb-0">
            Master paket & harga. Paket di sini dipakai di form pelanggan.
          </p>
        </div>
        <button className="btn btn-pw-primary" onClick={openCreateModal}>
          <i className="fas fa-plus me-2"></i>Tambah Paket
        </button>
      </div>

      <div className="pw-card">
        <div className="pw-card-body p-0">
          <div className="table-responsive">
            <table className="table table-hover align-middle mb-0">
              <thead>
                <tr>
                  <th>Nama Paket</th>
                  <th>Bandwidth</th>
                  <th>Harga / Bulan</th>
                  <th className="text-center">Pelanggan</th>
                  <th className="text-center">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan={5} className="text-center text-muted py-4">
                      Memuat data...
                    </td>
                  </tr>
                ) : packages.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="text-center text-muted py-4">
                      Belum ada paket. Klik &quot;Tambah Paket&quot;.
                    </td>
                  </tr>
                ) : (
                  packages.map((pkg) => (
                    <tr key={pkg.id}>
                      <td className="fw-medium">{pkg.packageName}</td>
                      <td className="text-muted">{pkg.bandwidth}</td>
                      <td>{formatRupiahWithPrefix(pkg.price)}</td>
                      <td className="text-center">
                        <span className="badge bg-secondary">
                          {pkg.customerCount}
                        </span>
                      </td>
                      <td className="text-center">
                        <button
                          className="btn btn-sm btn-outline-primary me-1"
                          onClick={() => openEditModal(pkg)}
                          title="Edit"
                        >
                          <i className="fas fa-pen"></i>
                        </button>
                        <button
                          className="btn btn-sm btn-outline-danger"
                          onClick={() => handleDelete(pkg)}
                          title="Hapus"
                        >
                          <i className="fas fa-trash"></i>
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <Modal
        open={modalOpen}
        title={isEditing ? "Edit Paket" : "Tambah Paket"}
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
              form="package-form"
              className="btn btn-pw-primary"
              disabled={saving}
            >
              {saving ? "Menyimpan..." : isEditing ? "Perbarui" : "Simpan Paket"}
            </button>
          </>
        }
      >
        <form id="package-form" onSubmit={handleSubmit}>
          <div className="row g-3">
            <div className="col-12">
              <label className="form-label fw-medium">Nama Paket</label>
              <input
                className="form-control"
                value={form.packageName}
                onChange={(e) => setForm({ ...form, packageName: e.target.value })}
                placeholder="Home 10 Mbps"
                required
              />
            </div>

            <div className="col-12">
              <label className="form-label fw-medium">Bandwidth</label>
              <input
                className="form-control"
                value={form.bandwidth}
                onChange={(e) => setForm({ ...form, bandwidth: e.target.value })}
                placeholder="10M/10M"
                required
              />
              <div className="form-text">Contoh: 10M/10M (unduh/unggah).</div>
            </div>

            <div className="col-12">
              <label className="form-label fw-medium">Harga per Bulan (Rp)</label>
              <input
                className="form-control"
                type="number"
                min="0"
                step="1000"
                value={form.price}
                onChange={(e) => setForm({ ...form, price: e.target.value })}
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
