# PencatatanWiFi — ISP Billing Simple

Aplikasi pencatatan bisnis internet untuk **RT/RW Net & ISP lokal** skala kecil-menengah: pencatatan pelanggan, penagihan bulanan, dan laporan keuangan dalam satu dashboard — dengan fokus *simpel inputan* (administrasi < 10 detik per transaksi).

Spesifikasi lengkap: [`docs/prd_v1_6_aplikasi_pencatatan_bisnis_internet_billing_isp.md`](docs/prd_v1_6_aplikasi_pencatatan_bisnis_internet_billing_isp.md) · Riset kompetitor: [`docs/komparasi_layanan.md`](docs/komparasi_layanan.md)

## ✨ Fitur (sesuai PRD v1.6)

- **Dashboard KPI** — pelanggan aktif, tagihan tertunda, pendapatan bulan ini (+ % terkumpul vs target), laba bersih, grafik tren pendapatan 6 bulan (Chart.js), log aktivitas terbaru.
- **Manajemen Pelanggan** — form modal 5 kolom: nama, WhatsApp (otomatis dinormalisasi ke `628xxx`), paket & harga, IP/PPPoE, jatuh tempo (1–28, default tanggal daftar). Dukungan status layanan & **opsi Add-on**.
- **Kasir 1-Klik** — live search (min. 3 huruf: nama/IP/WA), tombol **[Ingatkan]** (pengingat via template WhatsApp/Telegram) dan **[Bayar Lunas]** dengan modal **diskon & catatan**, lalu struk via `wa.me`.
- **Struk Thermal 58/80 mm** — pratinjau struk di modal pembayaran + tombol **Cetak Struk** (`@media print`) dengan rincian dasar, PPN, diskon, total, catatan.
- **Pengaturan (`/settings`)** — identitas usaha & footer struk, lebar kertas struk, **PPN opsional**, **template WhatsApp** (variabel `{nama}`, `{periode}`, `{nominal}`, `{tanggal}`, `{jatuh_tempo}`, `{bisnis}`, `{paket}`), dan **notifikasi Telegram** (bot token + chat ID + Tes Kirim; otomatis saat lunas/pengingat).
- **Laporan Keuangan Bulanan** — filter bulan/status, rasio kolektibilitas, ekspor **CSV** & **cetak PDF**.
- **Keuangan (cash flow manual)** — pemasukan non-tagihan (instalasi, add-on, denda) & pengeluaran operasional (bandwidth, listrik, gaji, dll) dengan kategori terkunci.
- **Autentikasi** — login JWT (cookie httpOnly), proteksi route via `proxy.ts`, peran `admin` & `kasir`.

## 🛠️ Tech Stack

| Layer | Teknologi |
|---|---|
| Framework | [Next.js 16](https://nextjs.org) (App Router, Turbopack) + React 19 |
| Database | PostgreSQL via [Prisma ORM](https://prisma.io) (6 tabel: `packages`, `customers`, `invoices`, `transactions`, `users`, `settings`) |
| UI | Bootstrap 5 + FontAwesome + design system `pw-*` bergaya **Saweria.co** dengan palet **fresh teal** — font Comfortaa + IBM Plex Mono (PRD §4) |
| Grafik | Chart.js (react-chartjs-2) |
| Auth | jose (JWT) + bcryptjs |

## 🚀 Menjalankan

```bash
# 1. Install dependensi
npm install

# 2. Konfigurasi database (salin .env.example → .env, sesuaikan DATABASE_URL)
#    contoh lokal: postgresql://USER:PASS@localhost:5432/pencatatanwifi

# 3. Terapkan migrasi + seed data contoh
npm run db:deploy
npm run db:seed

# 4. Jalankan
npm run dev
```

Buka `http://localhost:3000` (jika port 3000 sedang dipakai proyek lain, Next.js otomatis memilih port berikutnya — lihat URL di terminal) — login default hasil seed:

> **Email:** `admin@pencatatanwifi.local` · **Password:** `admin123`

Script lain: `npm run lint`, `npm run build`, `npm run start`.

## 🗺️ Roadmap

- **v1.1** — isolir/restore pelanggan otomatis via API RouterOS Mikrotik + metrik jaringan real-time (Tx/Rx, CPU, RAM, uptime); bot WhatsApp (reminder jatuh tempo & kuitansi otomatis).
- **v1.4 / v1.6 ✅** — notifikasi Telegram, template pengingat WhatsApp, cetak struk thermal, diskon/catatan & PPN sudah tersedia (PRD §3.7 & §7.1).
- **v2.x (kandidat adopsi SEBILLING & NetAdmin)** — voucher hotspot, portal pelanggan, peran teknisi/penagih, inventaris/RAB, FUP, monitoring OLT/topologi fiber (PRD §7.2).
- **v2.0** — pembayaran online (QRIS dinamis / Virtual Account).

## 📁 Struktur

```
docs/                  PRD v1.6 + komparasi layanan (Mikhmon, RWNet.id, Bilingku, Splynx, SEBILLING, NetAdmin)
prisma/                schema.prisma, migrasi, seed
src/app/(app)/         dashboard, pelanggan, paket, kasir, keuangan, laporan, pengaturan
src/components/        Layout (sidebar), Modal, RevenueChart, ThermalReceipt
src/lib/               auth (JWT), prisma, format, categories, settings, templates, telegram, receipt
```
