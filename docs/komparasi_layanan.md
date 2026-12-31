# Komparasi Layanan — Aplikasi Pencatatan Bisnis Internet (ISP Billing)

**Dokumen Pendamping:** `prd_v1_1_aplikasi_pencatatan_bisnis_internet_billing_isp.md`  
**Tanggal Riset:** 31-12-2026  
**Metode:** Survei langsung ke situs/resmi tiap layanan (web fetch), dibandingkan terhadap cakupan PRD v1.1.

---

## 1. Profil Layanan yang Disurvei

### 1.1 Mikhmon v3 / Mikhmon Online — *referensi visual PRD*
- **Model:** PHP web app gratis (Community Edition) + layanan hosting berbayar (Mikhmon Online).
- **Fokus:** **Voucher hotspot** MikroTik — buat/cetak voucher massal, kelola user & profile hotspot, laporan penjualan. Tanpa RADIUS/User Manager. Jalan di hosting, STB/Armbian, Raspberry Pi, atau PC Windows (bundled PHP). RouterOS v6 & v7. Bahasa Indonesia + Inggris.
- **Harga:** Mikhmon Online ± Rp 10.000–35.000/bulan (termasuk remote Webfig/Winbox/API; tunnel s/d 100 router).
- **Catatan:** dashboard-nya memantau user aktif, PPP aktif, dan traffic — tapi bisnisnya *penjualan voucher*, bukan langganan bulanan.

### 1.2 RWNet.id — *kompetitor lokal terdekat*
- **Model:** Cloud SaaS (billing + NOC), **gratis s/d 50 pelanggan**, tanpa sewa VPS, klaim SLA 99.9%.
- **Fitur kunci:** billing & kasir, integrasi MikroTik (v6/v7) dengan **auto-isolir & restore via API** (< 1,5 dtk), **bot WhatsApp otomatis** (reminder H-3 + link QRIS, kuitansi terkirim saat lunas), pembayaran QRIS/Virtual Account/transfer, monitoring resource router (CPU, uptime) & trafik Tx/Rx real-time, daftar pelanggan online, monitoring titik ODP.
- **Dashboard:** pendapatan bulan ini (+% vs bulan lalu), pelanggan aktif/PPPoE online, kolektibilitas, arus kas real-time — sangat mirip spesifikasi KPI di PRD §3.1.

### 1.3 Bilingku ISP (bilingku.id, PT Bilingku Digital Indonesia)
- **Model:** SaaS dengan paket *Free Forever*; ekosistem "Billing & Network Operations".
- **Fitur kunci:** pelanggan/paket/area/ODP-ODC, invoice & pembayaran, integrasi MikroTik (PPPoE secret, profile, hotspot, voucher), **monitoring OLT/ONU** (PON, status perangkat, redaman optik), **multi-role** (admin, teknisi, marketing, mitra), laporan operasional & keuangan.
- **Posisi:** paling luas fiturnya di kelasnya — menyatukan administrasi dan jaringan teknis.

### 1.4 Splynx — *acuan global*
- **Model:** SaaS global berbasis harga per pelanggan (free trial).
- **Fitur kunci:** CRM terpadu (data pelanggan, komunikasi, keuangan, dokumen), billing otomatis, integrasi payment gateway lokal/global, ticketing, manajemen jaringan, penjadwalan teknisi, inventory, Open API, **WhatsApp for ISPs**, TR-069 ACS, Wi-Fi hotspot.
- **Posisi:** kelas enterprise/ISP menengah-besar; terlalu berat untuk target pasar MVP ini.

### 1.5 Alternatif open source & RADIUS
- **daloRADIUS:** platform RADIUS web (PHP) untuk hotspot/ISP — manajemen FreeRADIUS, laporan berbasis grafik (BI), records akuntansi pengguna. Teknis, tanpa alur kasir.
- **EasyRadius:** cloud RADIUS dengan dukungan RadSec.
- **djing & Ubilling:** sistem billing ISP open source (Python/PHP) — basis komunitas, butuh rawat sendiri.

---

## 2. Matriks Komparasi Fitur

| Fitur | **Aplikasi Ini (PRD v1.1)** | Mikhmon | RWNet.id | Bilingku | Splynx |
|---|---|---|---|---|---|
| Target pasar | RT/RW Net & ISP lokal kecil-menengah | Pemilik hotspot/voucher | RT/RW Net & ISP lokal | ISP kecil-menengah | ISP menengah-besar (global) |
| Billing langganan bulanan | ✅ inti produk | ❌ voucher-sentris | ✅ | ✅ | ✅ |
| Kecepatan input (5 kolom, 1-click bayar) | ✅ **USP utama** | ➖ (cetak voucher) | ➖ | ➖ | ➖ |
| Dashboard KPI + grafik pendapatan | ✅ | ➖ (monitor user/traffic) | ✅ + kolektibilitas | ✅ | ✅ |
| Struk WhatsApp | 🔧 semi-otomatis (`wa.me`, nol biaya) | ❌ | ✅ bot otomatis + reminder H-3 | ✅ | ✅ (WhatsApp for ISPs) |
| Pembayaran online (QRIS/VA) | ⏳ v2.0 | ❌ | ✅ otomatis | ✅ | ✅ payment gateway |
| Isolir/restore router otomatis | ⏳ v1.1 | ➖ (expired voucher) | ✅ API Mikrotik | ✅ | ✅ |
| Monitoring jaringan | ➖ CPU/RAM/uptime saja (v1.0) | ✅ traffic user | ✅ ODP + resource CCR | ✅ OLT/ONU/redaman | ✅ network management |
| Modul voucher/hotspot | ❌ (di luar roadmap) | ✅ inti | ➖ | ✅ | ✅ |
| Multi-role (teknisi/marketing) | ❌ admin/kasir | ❌ | ➖ | ✅ | ✅ |
| Ekspor CSV/PDF | ✅ | ✅ | ✅ | ✅ | ✅ |
| Biaya | **Gratis, self-hosted** | Gratis / ± Rp 10–35rb/bln | Gratis ≤ 50 pelanggan | Free tier | Per pelanggan |
| Bahasa | Indonesia | ID + EN | Indonesia | Indonesia | EN/ES |

---

## 3. Analisis Positioning

### 3.1 Kekuatan PRD vs pasar
1. **Celah pasar yang nyata:** kompetitor Indonesia ada yang voucher-sentris (Mikhmon), ada yang feature-rich tapi berat (RWNet, Bilingku, Splynx). Billing **langganan + secepat mungkin + self-hosted tanpa biaya SaaS** belum ada yang menempati.
2. **`wa.me` semi-otomatis = zero cost**, sejalan filosofi *simpel inputan*.
3. **Ringan & privat:** 5 tabel, jalan di home server/hosting murah — data bisnis tidak bergantung pihak ketiga.

### 3.2 Gap & tekanan kompetitif
1. **Automasi sudah menjadi standar pasar:** auto-isolir, reminder WA, QRIS ditawarkan RWNet.id *gratis sampai 50 pelanggan*. Roadmap v1.1/v2.0 harus dieksekusi cepat agar tidak tertinggal.
2. **Tanpa modul voucher** — jika pelanggan juga menjalankan WiFi voucher, mereka langsung pakai Mikhmon/Bilingku sebagai pelengkap.
3. **Monitoring jaringan dangkal** (v1.0) — penting untuk ISP fiber (OLT/ODP); mitigasi: dorong integrasi RouterOS API di v1.1.

### 3.3 Implikasi ke roadmap (menguatkan PRD §6)
| Momen | Pemicu pasar | Respons PRD |
|---|---|---|
| v1.1 | Auto-isolir & metrik router = standar RWNet/Bilingku | Integrasi API RouterOS Mikrotik (isolir/restore + Tx/Rx, CPU, RAM, Uptime) |
| v1.1+ | Bot WA reminder H-3 & kuitansi otomatis | Upgrade `wa.me` → gateway WA berbayar ringan |
| v2.0 | QRIS/VA otomatis | Payment gateway |

---

## 4. Sumber

| Layanan | URL |
|---|---|
| Mikhmon v3 (GitHub) | https://github.com/mikhmon-pro/mikhmon-v3 |
| Mikhmon Online | https://mikhmon.net/ · https://mikhmon.pro |
| RWNet.id | https://rwnet.id/ |
| Bilingku ISP | https://bilingku.id/billing-isp |
| Splynx | https://splynx.com/features/ |
| daloRADIUS | https://www.daloradius.com/ |
| EasyRadius | https://just-software.com/products/easyradius |
| djing / Ubilling (open source) | https://github.com/wispbilling · https://github.com/nightflyza/Ubilling |
