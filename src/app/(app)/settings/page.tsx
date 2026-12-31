"use client";

/**
 * Halaman Pengaturan
 * ------------------
 * Menyimpan konfigurasi aplikasi di tabel `settings` (key-value):
 * - Identitas usaha & struk thermal (nama, alamat, footer, lebar 58/80 mm)
 * - PPN opsional (dipakai saat generate tagihan baru)
 * - Template pesan WhatsApp (pengingat & struk) dengan variabel
 * - Telegram bot (token + chat ID) untuk notifikasi otomatis
 */
import { useState, useEffect, useCallback } from "react";
import { getAppSettings, updateAppSettings, testTelegram } from "../actions";
import type { AppSettings } from "@/lib/settings";

const TEMPLATE_VARS = [
  "{nama}",
  "{periode}",
  "{nominal}",
  "{tanggal}",
  "{jatuh_tempo}",
  "{bisnis}",
  "{paket}",
];

export default function SettingsPage() {
  const [form, setForm] = useState<AppSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");
  const [testing, setTesting] = useState(false);
  const [telegramResult, setTelegramResult] = useState<{
    ok: boolean;
    message: string;
  } | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const data = await getAppSettings();
      setForm(data);
    } catch {
      setError("Gagal memuat pengaturan.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void Promise.resolve().then(() => load());
  }, [load]);

  function update<K extends keyof AppSettings>(key: K, value: AppSettings[K]) {
    setForm((prev) => (prev ? { ...prev, [key]: value } : prev));
    setSaved(false);
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!form) return;
    setSaving(true);
    setError("");
    setSaved(false);
    try {
      const percent = Number(form.taxPercent);
      if (!Number.isFinite(percent) || percent < 0 || percent > 100) {
        setError("Persentase PPN harus antara 0 dan 100.");
        return;
      }
      await updateAppSettings(form);
      setSaved(true);
    } catch {
      setError("Gagal menyimpan pengaturan.");
    } finally {
      setSaving(false);
    }
  }

  async function handleTestTelegram() {
    if (!form) return;
    setTesting(true);
    setTelegramResult(null);
    try {
      // Simpan dulu token/chat ID yang sedang diketik agar tes memakai nilai terbaru.
      await updateAppSettings({
        telegramBotToken: form.telegramBotToken,
        telegramChatId: form.telegramChatId,
      });
      const result = await testTelegram();
      setTelegramResult(result);
    } catch {
      setTelegramResult({ ok: false, message: "Gagal menguji koneksi Telegram." });
    } finally {
      setTesting(false);
    }
  }

  if (loading || !form) {
    return (
      <div>
        <h1 className="page-title">Pengaturan</h1>
        <div className="pw-card">
          <div className="pw-card-body text-center text-muted py-5">
            {loading ? "Memuat pengaturan..." : error || "Pengaturan tidak tersedia."}
          </div>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSave}>
      <div className="mb-4">
        <h1 className="page-title">Pengaturan</h1>
        <p className="page-subtitle mb-0">
          Identitas usaha, PPN, template WhatsApp, struk thermal, dan notifikasi Telegram.
        </p>
      </div>

      {error && (
        <div className="alert alert-danger py-2 small" role="alert">
          {error}
        </div>
      )}
      {saved && (
        <div className="alert alert-success py-2 small" role="status">
          <i className="fas fa-check-circle me-1"></i> Pengaturan berhasil disimpan.
        </div>
      )}

      <div className="row g-4">
        {/* Identitas & struk */}
        <div className="col-lg-6">
          <div className="pw-card h-100">
            <div className="pw-card-header">
              <h5 className="mb-0">
                <i className="fas fa-store me-2 text-primary"></i>
                Identitas Usaha &amp; Struk
              </h5>
            </div>
            <div className="pw-card-body">
              <div className="mb-3">
                <label className="form-label fw-medium small">Nama Usaha</label>
                <input
                  className="form-control"
                  value={form.businessName}
                  onChange={(e) => update("businessName", e.target.value)}
                  placeholder="PencatatanWiFi"
                />
              </div>
              <div className="mb-3">
                <label className="form-label fw-medium small">Alamat / Kontak</label>
                <textarea
                  className="form-control"
                  rows={2}
                  value={form.businessAddress}
                  onChange={(e) => update("businessAddress", e.target.value)}
                  placeholder="Mis. Jl. Merdeka No. 1 · WA 0812xxxx"
                />
              </div>
              <div className="mb-3">
                <label className="form-label fw-medium small">Footer Struk</label>
                <input
                  className="form-control"
                  value={form.receiptFooter}
                  onChange={(e) => update("receiptFooter", e.target.value)}
                  placeholder="Terima kasih sudah berlangganan."
                />
              </div>
              <div>
                <label className="form-label fw-medium small">Lebar Kertas Struk</label>
                <select
                  className="form-select"
                  value={form.receiptWidth}
                  onChange={(e) => update("receiptWidth", e.target.value)}
                >
                  <option value="58">58 mm (thermal kecil)</option>
                  <option value="80">80 mm (thermal standar)</option>
                </select>
              </div>
            </div>
          </div>
        </div>

        {/* PPN */}
        <div className="col-lg-6">
          <div className="pw-card h-100">
            <div className="pw-card-header">
              <h5 className="mb-0">
                <i className="fas fa-percent me-2 text-primary"></i>
                PPN Opsional
              </h5>
            </div>
            <div className="pw-card-body">
              <div className="form-check form-switch mb-3">
                <input
                  className="form-check-input"
                  type="checkbox"
                  role="switch"
                  id="taxEnabled"
                  checked={form.taxEnabled === "1"}
                  onChange={(e) => update("taxEnabled", e.target.checked ? "1" : "0")}
                />
                <label className="form-check-label fw-medium small" htmlFor="taxEnabled">
                  Aktifkan PPN pada tagihan baru
                </label>
              </div>
              <div className="mb-3">
                <label className="form-label fw-medium small">Persentase PPN (%)</label>
                <input
                  type="number"
                  min={0}
                  max={100}
                  step="0.01"
                  className="form-control"
                  value={form.taxPercent}
                  onChange={(e) => update("taxPercent", e.target.value)}
                  disabled={form.taxEnabled !== "1"}
                  style={{ maxWidth: "160px" }}
                />
              </div>
              <p className="text-muted small mb-0">
                PPN dihitung dari harga paket saat <strong>Generate Tagihan Bulanan</strong>
                dan disimpan sebagai rincian di invoice. Tagihan yang sudah ada tidak diubah
                otomatis. Untuk ISP yang belum PKP, biarkan nonaktif.
              </p>
            </div>
          </div>
        </div>

        {/* Template WhatsApp */}
        <div className="col-12">
          <div className="pw-card">
            <div className="pw-card-header">
              <h5 className="mb-0">
                <i className="fab fa-whatsapp me-2 text-primary"></i>
                Template Pesan WhatsApp
              </h5>
            </div>
            <div className="pw-card-body">
              <div className="mb-2 small text-muted">
                Variabel tersedia:{" "}
                {TEMPLATE_VARS.map((v) => (
                  <code key={v} className="me-2">{v}</code>
                ))}
              </div>
              <div className="row g-3">
                <div className="col-lg-6">
                  <label className="form-label fw-medium small">
                    Template Pengingat Tagihan
                  </label>
                  <textarea
                    className="form-control font-monospace"
                    rows={5}
                    value={form.waTemplateReminder}
                    onChange={(e) => update("waTemplateReminder", e.target.value)}
                  />
                </div>
                <div className="col-lg-6">
                  <label className="form-label fw-medium small">
                    Template Struk Pembayaran
                  </label>
                  <textarea
                    className="form-control font-monospace"
                    rows={5}
                    value={form.waTemplateReceipt}
                    onChange={(e) => update("waTemplateReceipt", e.target.value)}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Telegram */}
        <div className="col-12">
          <div className="pw-card">
            <div className="pw-card-header">
              <h5 className="mb-0">
                <i className="fab fa-telegram me-2 text-primary"></i>
                Notifikasi Telegram
              </h5>
            </div>
            <div className="pw-card-body">
              <div className="row g-3 align-items-end">
                <div className="col-md-5">
                  <label className="form-label fw-medium small">Bot Token</label>
                  <input
                    className="form-control font-monospace"
                    value={form.telegramBotToken}
                    onChange={(e) => update("telegramBotToken", e.target.value)}
                    placeholder="123456:ABC-DEF..."
                    autoComplete="off"
                  />
                </div>
                <div className="col-md-4">
                  <label className="form-label fw-medium small">Chat ID</label>
                  <input
                    className="form-control font-monospace"
                    value={form.telegramChatId}
                    onChange={(e) => update("telegramChatId", e.target.value)}
                    placeholder="123456789 / -100..."
                    autoComplete="off"
                  />
                </div>
                <div className="col-md-3 d-grid">
                  <button
                    type="button"
                    className="btn btn-outline-primary"
                    onClick={handleTestTelegram}
                    disabled={testing}
                  >
                    {testing ? (
                      "Mengirim..."
                    ) : (
                      <>
                        <i className="fab fa-telegram me-1"></i> Tes Kirim
                      </>
                    )}
                  </button>
                </div>
              </div>
              {telegramResult && (
                <div
                  className={`alert py-2 small mt-3 mb-0 ${
                    telegramResult.ok ? "alert-success" : "alert-danger"
                  }`}
                  role="status"
                >
                  {telegramResult.message}
                </div>
              )}
              <p className="text-muted small mt-3 mb-0">
                Buat bot di <strong>@BotFather</strong>, lalu kirim pesan ke bot agar Anda
                mendapat Chat ID (bisa juga lewat @userinfobot). Notifikasi otomatis dikirim
                saat pembayaran lunas dan pengingat tagihan jika token &amp; chat ID terisi.
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="d-flex justify-content-end mt-4">
        <button type="submit" className="btn btn-pw-primary" disabled={saving}>
          {saving ? (
            <>
              <span
                className="spinner-border spinner-border-sm me-2"
                role="status"
                aria-hidden="true"
              ></span>
              Menyimpan...
            </>
          ) : (
            <>
              <i className="fas fa-save me-2"></i> Simpan Pengaturan
            </>
          )}
        </button>
      </div>
    </form>
  );
}
