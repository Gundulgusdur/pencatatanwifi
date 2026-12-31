# PencatatanWiFi — ISP Billing Simple

Aplikasi pencatatan bisnis internet untuk **RT/RW Net & ISP lokal** skala kecil-menengah: pencatatan pelanggan, penagihan bulanan, dan laporan keuangan dalam satu dashboard — dengan fokus *simpel inputan* (administrasi < 10 detik per transaksi).

Spesifikasi lengkap: [`docs/prd_v1_5_aplikasi_pencatatan_bisnis_internet_billing_isp.md`](docs/prd_v1_5_aplikasi_pencatatan_bisnis_internet_billing_isp.md) · Riset kompetitor: [`docs/komparasi_layanan.md`](docs/komparasi_layanan.md)

## ✨ Fitur (sesuai PRD v1.1)

- **Dashboard KPI** — pelanggan aktif, tagihan tertunda, pendapatan bulan ini (+ % terkumpul vs target), laba bersih, grafik tren pendapatan 6 bulan (Chart.js), log aktivitas terbaru.
- **Manajemen Pelanggan** — form modal 5 kolom: nama, WhatsApp (otomatis dinormalisasi ke `628xxx`), paket & harga, IP/PPPoE, jatuh tempo (1–28, default tanggal daftar). Dukungan status layanan & **opsi Add-on**.
- **Kasir 1-Klik** — live search (min. 3 huruf: nama/IP/WA), tombol **[Bayar Lunas]**, lalu struk otomatis via `wa.me` (semi-otomatis, tanpa biaya API).
- **Laporan Keuangan Bulanan** — filter bulan/status, rasio kolektibilitas, ekspor **CSV** & **cetak PDF**.
- **Keuangan (cash flow manual)** — pemasukan non-tagihan (instalasi, add-on, denda) & pengeluaran operasional (bandwidth, listrik, gaji, dll) dengan kategori terkunci.
- **Autentikasi** — login JWT (cookie httpOnly), proteksi route via `proxy.ts`, peran `admin` & `kasir`.

## 🛠️ Tech Stack

| Layer | Teknologi |
|---|---|
| Framework | [Next.js 16](https://nextjs.org) (App Router, Turbopack) + React 19 |
| Database | PostgreSQL via [Prisma ORM](https://prisma.io) (5 tabel: `packages`, `customers`, `invoices`, `transactions`, `users`) |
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
- **v1.4+ (kandidat adopsi SEBILLING & NetAdmin)** — notifikasi Telegram, template pengingat WhatsApp, cetak struk thermal, diskon/catatan & PPN; jangka panjang: voucher hotspot, portal pelanggan, peran teknisi/penagih, inventaris/RAB, FUP, monitoring OLT (PRD §7).
- **v2.0** — pembayaran online (QRIS dinamis / Virtual Account).

## 📁 Struktur

```
docs/                  PRD v1.1 + komparasi layanan (Mikhmon, RWNet.id, Bilingku, Splynx)
prisma/                schema.prisma, migrasi, seed
src/app/(app)/         dashboard, pelanggan, paket, kasir, keuangan, laporan
src/components/        Layout (sidebar), Modal, RevenueChart
src/lib/               auth (JWT), prisma, format, categories
```
