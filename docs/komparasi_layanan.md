# Komparasi Layanan — Aplikasi Pencatatan Bisnis Internet (ISP Billing)

**Dokumen Pendamping:** `prd_v1_6_aplikasi_pencatatan_bisnis_internet_billing_isp.md`  
**Tanggal Riset:** 31-12-2026 (SEBILLING) · 01-01-2027 (NetAdmin)  
**Metode:** Survei langsung ke situs/resmi tiap layanan (web fetch), dibandingkan terhadap cakupan PRD.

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

### 1.6 SEBILLING (sebilling.com) — *kompetitor lokal terdekat di kelas ISP billing*
- **Model:** Cloud SaaS tanpa instalasi/server; hubungkan MikroTik via API atau VPN tunnel gratis. Onboarding 3 langkah: aktifkan API router → sync profil PPP jadi paket layanan → tarik PPPoE secrets jadi pelanggan siap tagih.
- **Harga:** trial 14 hari (maks 50 pelanggan, tanpa kartu kredit). Berbayar: STARTER Rp 150rb/bln (kapasitas 500 pelanggan, tanpa GenieACS), ESSENTIAL Rp 200rb (200 pelanggan + GenieACS), STANDART Rp 300rb (1.000), PRO Rp 600rb (2.500), ADVANCED Rp 900rb (4.000), BUSINESS Rp 1,5jt (7.000), ENTERPRISE Rp 3jt (15.000), CUSTOM tanpa batas.
- **Skala:** klaim 46.657 pelanggan aktif di 137 ISP; dipakai RT/RW net pemula sampai ISP multi-cabai.
- **Fitur kunci:** tagihan otomatis + diskon/PPN + **cetak struk thermal**; pembayaran **Tripay (QRIS/VA, verifikasi otomatis)**; **isolir/buka blokir via API MikroTik** + diff DB vs router + ekspor secret PPPoE + **notifikasi flapping via Telegram**; **GenieACS/TR-069** (remote ONT/modem); **multi-loket + komisi kolektor** + aplikasi mobile kasir/kolektor; tiket keluhan & SPK teknisi; inventaris & ODP; absensi lapangan (koordinat + foto); **push notification in-app ke aplikasi pelanggan** (sengaja bukan WhatsApp — hindari risiko nomor terblokir).
- **Posisi:** paling lengkap di kelasnya untuk ISP yang ingin "auto-pilot"; mulai Rp 150rb/bln dan mewajibkan router tersinkron.

### 1.7 NetAdmin (netadmin.jasafix.com) — *kompetitor lokal paling lengkap*
- **Model:** Cloud SaaS dari **PT Jasafix Digital Solution** (Bima, NTB); database terpisah per mitra; panel v2.1.0; terdaftar PSE Komdigi. Onboarding 3 langkah: daftar → hubungkan MikroTik via VPN bawaan → impor pelanggan/profil, lalu tagihan, pengingat, dan isolir berjalan otomatis. Tersedia demo.
- **Harga:** **Starter Rp 49rb/bln** (1 router, 250 pelanggan, 600 voucher aktif); **Pro Rp 149rb/bln** (10 router, 1.500 pelanggan, 10.000 voucher); **Enterprise Rp 349rb/bln** (tanpa limit + POP multi-lokasi, aplikasi penagih, live map teknisi); **Custom** (alur/fitur khusus). Setup awal gratis, aktif setelah pembayaran diverifikasi.
- **Skala:** klaim 144 mitra aktif di 11 kota/kabupaten, rating 5,0 (37 ulasan mitra).
- **Fitur kunci:** pelanggan PPPoE sinkron MikroTik/FreeRADIUS + status online/IP/uptime/profil; tagihan otomatis + pengingat **WhatsApp & Telegram** + **isolir otomatis saat jatuh tempo** & buka otomatis saat lunas; **hotspot & voucher** (generate/cetak, timer dari login pertama, jual via QRIS & reseller); **OLT/fiber** (ONU, redaman, topologi OLT→ODC→ODP 2D/3D); pembayaran online **Tripay/Xendit/Duitku/QRIS statis**; **FUP kuota** (kecepatan turun otomatis, pulih periode baru); **remote Winbox & terminal via VPN**; generator script MikroTik; **GenieACS/TR-069**, FreeRADIUS sync, backup otomatis (Pro+); **portal pelanggan** (login OTP WA, tagihan, tiket, ganti WiFi, upgrade paket) & diagnostik pelanggan ping/traceroute/bandwidth + PDF (Pro+); **chat WA multi-petugas** (Pro+); tiket gangguan + SLA + GPS teknisi real-time + papan tugas; **aplikasi Android** admin/teknisi/penagih/reseller/pelanggan; **inventaris & RAB PDF**; manajemen **POP multi-lokasi** (Enterprise).
- **Posisi:** fitur paling luas & terjangkau di kelas RT/RW Net (mulai Rp 49rb/bln), tetapi fitur intinya bergantung pada sinkronisasi MikroTik/VPN (bukan untuk pengelolaan manual tanpa router).

---

## 2. Matriks Komparasi Fitur

| Fitur | **Aplikasi Ini (PRD v1.6)** | Mikhmon | RWNet.id | Bilingku | Splynx | **SEBILLING** | **NetAdmin** |
|---|---|---|---|---|---|---|---|
| Target pasar | RT/RW Net & ISP lokal kecil-menengah | Pemilik hotspot/voucher | RT/RW Net & ISP lokal | ISP kecil-menengah | ISP menengah-besar (global) | RT/RW net s/d ISP multi-cabai (500–15.000 pelanggan) | RT/RW Net s/d jaringan multi-lokasi (250–tak terbatas pelanggan) |
| Billing langganan bulanan | ✅ inti produk | ❌ voucher-sentris | ✅ | ✅ | ✅ | ✅ otomatis dari sinkronisasi router | ✅ otomatis + isolir/buka otomatis |
| Kecepatan input (5 kolom, 1-click bayar) | ✅ **USP utama** | ➖ (cetak voucher) | ➖ | ➖ | ➖ | ➖ (setup wajib router) | ➖ (setup & impor dari router) |
| Dashboard KPI + grafik pendapatan | ✅ | ➖ (monitor user/traffic) | ✅ + kolektibilitas | ✅ | ✅ | ✅ real-time + kestabilan router | ✅ real-time + kesehatan router (CPU/RAM) |
| Struk WhatsApp | ✅ template WA (`wa.me`, nol biaya) + struk thermal 58/80 mm + Telegram | ❌ | ✅ bot otomatis + reminder H-3 | ✅ | ✅ (WhatsApp for ISPs) | ➖ (push in-app + **struk thermal**) | ✅ WA gateway nomor sendiri + Telegram + chat inbox (Pro+) |
| Pembayaran online (QRIS/VA) | ⏳ v2.0 | ❌ | ✅ otomatis | ✅ | ✅ payment gateway | ✅ Tripay QRIS/VA auto-verif | ✅ Tripay/Xendit/Duitku/QRIS statis |
| Isolir/restore router otomatis | ⏳ v1.1 | ➖ (expired voucher) | ✅ API Mikrotik | ✅ | ✅ | ✅ API + diff DB vs router + flapping→Telegram | ✅ API MikroTik + FreeRADIUS |
| Monitoring jaringan | ➖ CPU/RAM/uptime saja (v1.0) | ✅ traffic user | ✅ ODP + resource CCR | ✅ OLT/ONU/redaman | ✅ network management | ✅ flapping/segmen down + GenieACS (TR-069) | ✅ OLT/ONU/redaman, topologi 2D/3D, GenieACS, FUP kuota |
| Loket/kolektor, tiket & SPK | ❌ | ❌ | ➖ | ➖ | ➖ (ticketing/field service) | ✅ multi-loket + komisi + SPK + absensi | ✅ tiket SLA, GPS teknisi, aplikasi penagih + komisi, POP |
| Modul voucher/hotspot | ❌ (di luar roadmap) | ✅ inti | ➖ | ✅ | ✅ | ❌ | ✅ generate/cetak, timer login, reseller |
| Portal pelanggan self-service | ❌ | ❌ | ➖ | ➖ | ✅ | ✅ (aplikasi in-app) | ✅ login OTP WA, tagihan, ganti WiFi (Pro+) |
| Inventaris & RAB | ❌ | ❌ | ❌ | ➖ | ✅ inventory | ✅ inventaris/ODP | ✅ stok + RAB & penawaran PDF |
| Multi-role (teknisi/marketing) | ❌ admin/kasir | ❌ | ➖ | ✅ | ✅ | ✅ kasir/kolektor/teknisi (app terpisah) | ✅ admin/teknisi/penagih/reseller/pelanggan (Android) |
| Ekspor CSV/PDF | ✅ | ✅ | ✅ | ✅ | ✅ | ➖ (laporan & struk thermal) | ✅ laporan + PDF diagnostik & RAB |
| Biaya | **Gratis, self-hosted** | Gratis / ± Rp 10–35rb/bln | Gratis ≤ 50 pelanggan | Free tier | Per pelanggan | Mulai Rp 150rb/bln (trial 14 hari) | Mulai Rp 49rb/bln (Starter) s/d Rp 349rb (Enterprise) / Custom |
| Bahasa | Indonesia | ID + EN | Indonesia | Indonesia | EN/ES | Indonesia | ID + EN |

---

## 3. Analisis Positioning

### 3.1 Kekuatan PRD vs pasar
1. **Celah pasar yang nyata:** kompetitor Indonesia ada yang voucher-sentris (Mikhmon), ada yang feature-rich tapi berat (RWNet, Bilingku, Splynx). Billing **langganan + secepat mungkin + self-hosted tanpa biaya SaaS** belum ada yang menempati.
2. **`wa.me` semi-otomatis = zero cost**, sejalan filosofi *simpel inputan*.
3. **Ringan & privat:** 6 tabel, jalan di home server/hosting murah — data bisnis tidak bergantung pihak ketiga.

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

### 3.4 Riset SEBILLING (31-12-2026) — validasi roadmap & sumber ide adopsi
1. **Roadmap kita tertebak:** dua fitur yang ditunda (isolir Mikrotik → v1.1, QRIS/VA → v2.0) justru inti SEBILLING — bukti kuat prioritasnya benar (PRD §6).
2. **Anti-WA sebagai strategi:** SEBILLING memakai push in-app (aplikasi pelanggan) + Telegram dan sengaja menghindari WhatsApp (risiko nomor terblokir) — alternatif murah untuk `wa.me`: **notifikasi Telegram** (kandidat v1.4).
3. **Diferensiasi tetap kuat:** SEBILLING mulai Rp 150rb/bln & wajib sinkron router; kita **gratis, self-hosted, dan jalan tanpa router** (input manual) untuk RT/RW net mikro.
4. **Ide adopsi lain** (PRD §7): struk thermal, diskon/catatan, PPN (effort kecil); loket/komisi, aplikasi pelanggan, tiket/SPK, GenieACS (jangka panjang).

### 3.5 Riset NetAdmin (01-01-2027) — tolok ukur fitur terlengkap di kelas RT/RW Net
1. **Paling lengkap & agresif:** NetAdmin menawarkan fitur setara SaaS ISP enterprise (OLT/fiber 2D–3D, GenieACS, FUP, portal pelanggan, aplikasi Android semua peran, chat WA, inventaris/RAB, POP multi-lokasi) mulai **Rp 49rb/bln** dengan 144 mitra — tolok ukur baru untuk kelengkapan fitur.
2. **Validasi arah roadmap:** otomasi (tagihan → pengingat WA/Telegram → isolir → buka otomatis) dan portal pelanggan sudah menjadi ekspektasi pasar, bukan fitur mewah.
3. **Diferensiasi kita tetap nyata:** NetAdmin cloud SaaS berbayar dan bergantung pada sinkronisasi MikroTik/VPN; kita **gratis, self-hosted, tanpa router, dan input manual cepat** — tetap relevan untuk RT/RW net mikro yang baru mulai.
4. **Ide adopsi bertahap (PRD §7):** template pengingat WA dengan variabel periode (bisa dipakai via `wa.me`), notifikasi Telegram, voucher hotspot, portal pelanggan sederhana, peran teknisi/penagih, inventaris/RAB, FUP kuota, monitoring OLT/topologi fiber.
5. **Yang sengaja tidak ditiru:** model SaaS berbayar + database cloud per mitra, kewajiban sinkronisasi router, dan aplikasi Android multi-peran native (cukup web responsif).

---

## 4. Sumber

| Layanan | URL |
|---|---|
| Mikhmon v3 (GitHub) | https://github.com/mikhmon-pro/mikhmon-v3 |
| Mikhmon Online | https://mikhmon.net/ · https://mikhmon.pro |
| RWNet.id | https://rwnet.id/ |
| Bilingku ISP | https://bilingku.id/billing-isp |
| Splynx | https://splynx.com/features/ |
| SEBILLING | https://sebilling.com/ |
| NetAdmin (JasaFix) | https://netadmin.jasafix.com/ · https://netadmin.jasafix.com/pembaruan |
| daloRADIUS | https://www.daloradius.com/ |
| EasyRadius | https://just-software.com/products/easyradius |
| djing / Ubilling (open source) | https://github.com/wispbilling · https://github.com/nightflyza/Ubilling |
