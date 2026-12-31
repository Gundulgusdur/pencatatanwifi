"use client";

/**
 * Halaman Login — mengikuti design system PRD §4 (pw-card, warna primary,
 * font gaya Saweria.co). Login email+password; sesi JWT disimpan via cookie (lihat
 * /api/auth/login). Route aplikasi diproteksi proxy. Halaman ini berada di luar
 * route group (app) sehingga tampil layar penuh tanpa sidebar.
 */
import { useState } from "react";
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Login gagal");
        setLoading(false);
        return;
      }

      const callbackUrl = new URLSearchParams(window.location.search).get("callbackUrl");
      const target =
        callbackUrl && callbackUrl.startsWith("/") && !callbackUrl.startsWith("//")
          ? callbackUrl
          : "/";
      router.push(target);
      router.refresh();
    } catch {
      setError("Terjadi kesalahan jaringan");
      setLoading(false);
    }
  };

  return (
    <div className="pw-login-wrap">
      <div className="pw-card pw-login-card">
        <div className="pw-card-body p-4">
          <div className="pw-login-brand mb-1">
            <i className="fas fa-wifi"></i>
            <span>PencatatanWiFi</span>
          </div>
          <p className="text-center text-muted small mb-4">
            ISP Billing Simple — masuk untuk mengelola pelanggan &amp; tagihan
          </p>

          {error && (
            <div className="alert alert-danger py-2 small" role="alert">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div className="mb-3">
              <label className="form-label fw-medium">Email</label>
              <input
                type="email"
                className="form-control"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@pencatatanwifi.local"
                required
              />
            </div>

            <div className="mb-3">
              <label className="form-label fw-medium">Password</label>
              <input
                type="password"
                className="form-control"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                required
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn btn-pw-primary w-100"
            >
              {loading ? (
                <>
                  <span
                    className="spinner-border spinner-border-sm me-2"
                    role="status"
                    aria-hidden="true"
                  ></span>
                  Memproses...
                </>
              ) : (
                "Masuk"
              )}
            </button>
          </form>

          <p className="text-muted small text-center mt-4 mb-0">
            Belum punya akun? Silakan hubungi administrator.
          </p>
        </div>
      </div>
    </div>
  );
}
