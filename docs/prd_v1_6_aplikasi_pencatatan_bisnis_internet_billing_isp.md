# Product Requirements Document (PRD) - Versi 1.6
**Nama Proyek:** Aplikasi Pencatatan Bisnis Internet (ISP Billing Simple)  
**Versi Dokumen:** 1.6 (MVP Specification + Modul Pengaturan, PPN, Diskon, Struk Thermal & Telegram)  
**Fokus Utama:** Simpel Inputan & Visibilitas Laporan Bisnis Menyeluruh  

---

## 1. Tujuan & Latar Belakang Produk
Pengelola bisnis internet skala kecil hingga menengah (RT/RW Net dan ISP Lokal) membutuhkan sistem pencatatan pelanggan dan penagihan yang cepat tanpa harus melewati alur menu yang berbelit-belit. 

**PRD ini** menetapkan standar pengembangan produk tahap pertama (MVP) yang menggabungkan:
1. **Kecepatan Operasional (Simpel Inputan):** Memangkas waktu administrasi kasir/operator hingga di bawah 10 detik per transaksi.
2. **Keputusan Berbasis Data (Laporan Menyeluruh):** Menyajikan *ringkasan kesehatan bisnis* (finansial dan beban infrastruktur dasar) dalam satu layar antarmuka bergaya *Admin Dashboard* modern (referensi visual: Mikhmon v4 / AdminLTE).

---

## 2. Target Pengguna (User Persona)
1. **Pemilik Usaha (Owner):** Fokus memantau grafik pemasukan bulanan, rasio pelanggan aktif vs menunggak, proyeksi *cashflow*, dan beban *server/router* secara sekilas dari *smartphone* atau laptop.
2. **Admin / Kasir Operasional:** Fokus pada input pendaftaran pelanggan baru dan pencatatan pembayaran tagihan (kasir) dengan *zero-friction* (minim pengetikan manual).

---

## 3. Spesifikasi Fitur Utama (Functional Requirements)

### 3.1. Modul Dashboard & Laporan Keseluruhan Bisnis (Main View)
Halaman pertama yang dilihat pengguna saat masuk aplikasi, dirancang untuk menjawab kondisi bisnis saat ini secara instan:
* **Top KPI Highlight Cards (3 Kartu Utama):**
  * **Pelanggan Aktif (Warna Merah/Kontras):** Jumlah pelanggan yang berstatus aktif vs total pelanggan terdaftar (contoh: `142 / 150 User`).
  * **Tagihan Tertunda / Jatuh Tempo (Warna Kuning):** Jumlah pelanggan yang belum membayar di bulan berjalan beserta nominal potensinya (contoh: `8 Pelanggan - Rp 1.200.000`).
  * **Pendapatan Bulan Ini (Warna Hijau Tosca):** Total uang masuk bersih pada bulan berjalan dibandingkan dengan target/estimasi maksimal (contoh: `Rp 21.500.000`).
* **Grafik & Monitoring Visual (Tengah):**
  * **Grafik Tren Pendapatan (Chart.js):** Grafik pendapatan 6 bulan terakhir (gabungan tagihan lunas dan pemasukan manual).
  * **Status Resource Sistem (v1.0):** *Progress bar* ringkas kesehatan **aplikasi & database** (status ONLINE dan utilisasi database).
  * **Metrik Router (v1.1):** *real-time traffic monitor* (Tx/Rx) antarmuka utama serta CPU, RAM, Storage, dan Uptime router **baru tersedia di v1.1** melalui integrasi API RouterOS Mikrotik — pada v1.0 kartu resource hanya menampilkan status aplikasi/database beserta catatan roadmap.
* **Tabel Aktivitas & Log Pembayaran Terbaru (Bawah):**
  * Menampilkan 10 transaksi atau kejadian terakhir secara *real-time* (Waktu, Nama/IP Pelanggan, Paket, Nominal, dan *Badge* Status Lunas/Menunggu).

### 3.2. Modul Manajemen Pelanggan (Simpel Input)
Formulir tambah/edit pelanggan yang muncul sebagai *Modal Pop-up* (tanpa pindah halaman) dengan maksimal **5 kolom inputan**:
1. **Nama Lengkap Pelanggan** *(Teks - Wajib)*
2. **Nomor WhatsApp** *(Angka - Wajib, otomatis diformat ke `628xxx` untuk integrasi klik-kirim struk)*
3. **Pilihan Paket & Harga** *(Dropdown - Wajib, misal: "Paket 10 Mbps - Rp 150.000", "Paket 20 Mbps - Rp 250.000", ditambah opsi centang Add-on jika ada)*
4. **IP Address / ID PPPoE / Lokasi** *(Teks - Opsional, untuk identifikasi teknis)*
5. **Tanggal Jatuh Tempo** *(Angka 1 s/d 28 - Default terisi otomatis sesuai tanggal hari pendaftaran)*

### 3.3. Modul Kasir / Pencatatan Tagihan (1-Click Billing)
Dirancang agar operator tidak perlu mengetik nominal uang atau mencari di tabel yang panjang:
* **Fitur Live Search:** Ketik minimal 3 huruf nama pelanggan atau nomor IP di kolom pencarian atas, langsung memunculkan kartu tagihan pelanggan tersebut.
* **Aksi Cepat (Single Action Button):** Setiap baris pelanggan yang jatuh tempo memiliki tombol **[ Bayar Lunas ]**.
* **Otomatisasi Pasca-Bayar:** Saat tombol **[ Bayar Lunas ]** diklik:
  1. Status tagihan bulan tersebut berubah menjadi **LUNAS (Hijau)**.
  2. Saldo **Pendapatan Bulan Ini** di Dashboard otomatis bertambah.
  3. Muncul opsi *pop-up* ringan: **[ Kirim Struk via WhatsApp ]** (membuka API `wa.me` berisi teks bukti pembayaran otomatis).

### 3.4. Modul Laporan Keuangan Bulanan (Rekapitulasi)
Halaman khusus untuk melihat performa bisnis secara historis:
* **Filter Cepat:** Pilih Bulan & Tahun, serta filter berdasarkan Status (Semua / Lunas / Belum Bayar).
* **Ringkasan Rasio Kolektibilitas:** Persentase keberhasilan penagihan bulan tersebut (misal: $94\%$ tagihan telah terbayar).
* **Tombol Ekspor:** Unduh laporan tabel ke dalam format **CSV / Excel** atau **Cetak PDF** untuk pembukuan bulanan.

### 3.5. Modul Keuangan (Pencatatan Cash Flow Manual)
Pelengkap tagihan pelanggan — mencatat uang yang masuk/keluar di luar tagihan bulanan:
* **Pemasukan non-tagihan** dengan kategori tetap: *Instalasi, Add-on, Denda, Lain-lain*.
* **Pengeluaran operasional** dengan kategori tetap: *Bandwidth / Uplink, Listrik, Gaji, Perawatan, Perangkat, Lain-lain*.
* **Kategori terkunci (dropdown), bukan input bebas**, agar rekap per kategori konsisten; detail bebas ditulis di kolom deskripsi.
* **Aturan anti double-count:** pembayaran tagihan **tidak** disalin ke modul ini. Laba bersih dihitung dari *invoice lunas* + transaksi manual.

### 3.6. Modul Autentikasi & Hak Akses
* **Login** email + password (password di-hash bcrypt), sesi berupa cookie JWT; seluruh route aplikasi diproteksi middleware (redirect ke `/auth/login` bila belum masuk).
* **Dua peran:** `admin` (akses penuh, termasuk keuangan & laporan) dan `kasir` (operasional: pelanggan & kasir/tagihan).
* **Identitas pengguna** (nama + peran) tampil di footer sidebar beserta tombol Keluar.

### 3.7. Modul Pengaturan, PPN, Diskon, Struk Thermal & Notifikasi Telegram (v1.6)
Menghadirkan kandidat **v1.4** PRD §7.1:
* **Halaman Pengaturan (`/settings`)** — identitas usaha (nama, alamat/kontak, footer struk), lebar kertas struk **58/80 mm**, PPN opsional, template pesan WhatsApp, dan bot Telegram. Disimpan di tabel `settings` (key-value).
* **PPN opsional** — saklar `taxEnabled` + persentase `taxPercent`; saat **Generate Tagihan Bulanan**, invoice menyimpan `base_amount` (harga paket), `tax_amount` (PPN), dan `amount` (total akhir). Tagihan lama tidak diubah otomatis (backfill `base_amount = amount`).
* **Diskon & catatan pembayaran** — modal konfirmasi [Bayar Lunas] berisi input diskon (maks. total tagihan) & catatan; diskon mengurangi total dibayar, disimpan di `discount_amount` & `notes`, tercetak di struk dan masuk laporan (nilai `amount` = uang diterima).
* **Struk thermal 58/80 mm** — komponen `ThermalReceipt` menampilkan rincian (dasar, PPN, diskon, total, LUNAS, catatan) dengan pratinjau di modal dan tombol **Cetak Struk** (`@media print`, lebar mengikuti pengaturan).
* **Template pesan WhatsApp** — template pengingat & struk dengan variabel `{nama}`, `{periode}`, `{nominal}`, `{tanggal}`, `{jatuh_tempo}`, `{bisnis}`, `{paket}`; tombol **Ingatkan** di halaman Kasir membuka pengingat via `wa.me`.
* **Notifikasi Telegram** — Bot Token + Chat ID di Pengaturan (tombol **Tes Kirim**); saat pembayaran lunas dan pengingat tagihan, pesan otomatis dikirim ke Telegram bila dikonfigurasi (gagal kirim tidak menggagalkan pembayaran).

---

## 4. Desain Antarmuka & Pengalaman Pengguna (UI/UX Guidelines)
* **Arsitektur Layout:** *Fixed Vertical Sidebar* di sebelah kiri dengan ikon minimalis (FontAwesome) dan area konten utama (*Main Content*) berbasis kartu (*Card-Based Layout*).
* **Referensi Visual:** **Saweria.co** — ramah, membulat, dan *playful* dengan sentuhan retro-tech (bentuk & font), dipadukan **palet fresh teal** yang lebih cerah.
* **Estetika & Warna (palet fresh teal):**
  * Latar belakang halaman utama: mint cerah (`#f0fdfa` — teal-50).
  * Latar belakang kartu (*Card*): putih bersih (`#ffffff`) dengan *border* tipis (`#d3e5df`), sudut membulat besar (`1rem`), dan *drop-shadow* kehijauan halus.
  * Warna Aksen Utama: teal (`#14b8a6`) dengan teks gelap; *hover* `#0d9488`; aksen pendukung: sky `#0ea5e9`, emerald `#10b981` / `#34d399`, amber `#fbbf24`, rose `#f43f5e`.
  * Tombol & badge berbentuk **pill** (radius penuh) sesuai bahasa desain Saweria.
* **Tipografi:** **Comfortaa** (rounded & friendly) untuk heading/judul/brand, dan **IBM Plex Mono** untuk body, tabel, serta angka — menjamin keterbacaan angka dan selaras dengan referensi visual.
* **Responsivitas:** Menggunakan sistem *grid* **Bootstrap 5** sehingga tampilan otomatis menyesuaikan saat dibuka melalui layar *smartphone* oleh pemilik bisnis.

---

## 5. Arsitektur Teknis & Skema Database Dasar (Data Model)
Stack saat ini: **Next.js (App Router) + Prisma ORM + PostgreSQL**, dengan Bootstrap 5 dan Chart.js di sisi klien (sesuai §4). Untuk menjaga aplikasi tetap ringan saat dijalankan di *Home Server / Lab Dev* maupun hosting standar/serverless, struktur database menggunakan **6 tabel**:

### A. Tabel `packages` (Master Paket Internet)
| Nama Kolom | Tipe Data | Keterangan |
| :--- | :--- | :--- |
| `id` | INT (PK) | ID unik paket |
| `package_name` | VARCHAR(50) | Nama paket (misal: "Home 10 Mbps") |
| `bandwidth` | VARCHAR(20) | Kecepatan (misal: "10M/10M") |
| `price` | DECIMAL(10,2) | Harga bulanan (misal: `150000`) |

### B. Tabel `customers` (Data Pelanggan)
| Nama Kolom | Tipe Data | Keterangan |
| :--- | :--- | :--- |
| `id` | INT (PK) | ID unik pelanggan |
| `name` | VARCHAR(100) | Nama pelanggan |
| `whatsapp` | VARCHAR(20) | Nomor WA aktif (`628...`) |
| `ip_address` | VARCHAR(50) | IP statis / Username PPPoE (Opsional) |
| `package_id` | INT (FK) | Relasi ke tabel `packages` |
| `due_date_day` | INT | Tanggal jatuh tempo bulanan (1-28) |
| `status` | VARCHAR(20) | `'active'`, `'isolated'`, `'inactive'` (default `'active'`) |

### C. Tabel `invoices` (Pencatatan Tagihan & Transaksi)
| Nama Kolom | Tipe Data | Keterangan |
| :--- | :--- | :--- |
| `id` | INT (PK) | Nomor transaksi / struk |
| `customer_id` | INT (FK) | Relasi ke tabel `customers` |
| `billing_period` | VARCHAR(7) | Periode bulan tagihan (format: `YYYY-MM`) |
| `amount` | DECIMAL(10,2) | Nominal final ditagihkan/dibayar (setelah PPN & diskon) |
| `base_amount` | DECIMAL(10,2) | Harga dasar paket sebelum PPN (default 0 = fallback ke `amount`) |
| `tax_amount` | DECIMAL(10,2) | Nominal PPN opsional (default 0) |
| `discount_amount` | DECIMAL(10,2) | Diskon saat pelunasan (default 0) |
| `notes` | VARCHAR(255) | Catatan pembayaran opsional (nullable) |
| `status` | VARCHAR(20) | `'unpaid'`, `'paid'` (default `'unpaid'`) |
| `paid_at` | TIMESTAMP | Waktu pembayaran ditekan oleh kasir (nullable) |

> **Constraint penting:** `UNIQUE (customer_id, billing_period)` — satu pelanggan hanya memiliki satu tagihan per periode `YYYY-MM`, sehingga tagihan tidak pernah dobel ter-generate.

### D. Tabel `transactions` (Pencatatan Keuangan Manual — Modul 3.5)
| Nama Kolom | Tipe Data | Keterangan |
| :--- | :--- | :--- |
| `id` | INT (PK) | ID unik transaksi |
| `type` | VARCHAR(10) | `'income'` (pemasukan) / `'expense'` (pengeluaran) |
| `category` | VARCHAR(50) | Kategori tetap (lihat §3.5) |
| `description` | VARCHAR(255) | Keterangan bebas |
| `amount` | DECIMAL(12,2) | Nominal |
| `transaction_date` | DATE | Tanggal transaksi |
| `created_at` | TIMESTAMP | Waktu pencatatan |

### E. Tabel `users` (Akun Aplikasi — Modul 3.6)
| Nama Kolom | Tipe Data | Keterangan |
| :--- | :--- | :--- |
| `id` | INT (PK) | ID unik pengguna |
| `name` | VARCHAR(100) | Nama pengguna |
| `email` | VARCHAR(255) | Email untuk login (UNIQUE) |
| `password` | VARCHAR(255) | Hash bcrypt |
| `role` | VARCHAR(20) | `'admin'` / `'kasir'` |
| `created_at` | TIMESTAMP | Waktu akun dibuat |

### F. Tabel `settings` (Pengaturan Aplikasi — Modul 3.7)
| Nama Kolom | Tipe Data | Keterangan |
| :--- | :--- | :--- |
| `key` | VARCHAR(100) (PK) | `business_name`, `business_address`, `receipt_footer`, `receipt_width`, `tax_enabled`, `tax_percent`, `wa_template_reminder`, `wa_template_receipt`, `telegram_bot_token`, `telegram_chat_id` |
| `value` | TEXT | Nilai pengaturan (default ada di kode bila baris belum dibuat) |

---

## 6. Batasan Ruang Lingkup (Out of Scope)
Agar pengembangan versi 1.0 dapat selesai dengan cepat dan stabil:
* Penagihan dan pengiriman struk WhatsApp menggunakan metode *semi-otomatis* (klik tombol langsung membuka aplikasi WA dengan teks terformat, tanpa berlangganan API WhatsApp berbayar).
* **Versi 1.1 (roadmap):** isolir/restore pelanggan otomatis di router dan metrik jaringan *real-time* (Tx/Rx, CPU, RAM, Uptime) melalui integrasi API RouterOS Mikrotik; ditambah bot WhatsApp otomatis (reminder jatuh tempo H-3 dan kuitansi terkirim tanpa klik) — menyusul standar pasar layanan sejenis (cf. RWNet.id, Bilingku).
* **Versi 2.0:** pembayaran *online* otomatis (*Payment Gateway* seperti QRIS dinamis/Virtual Account).
* **Di luar roadmap saat ini:** modul voucher hotspot (gaya Mikhmon), monitoring OLT/ODP/ONU, serta multi-outlet dan peran teknisi/marketing.
* Kandidat fitur adopsi pasca-v2.0 (riset SEBILLING & NetAdmin): lihat **§7 Roadmap Adopsi**.

---

## 7. Roadmap Adopsi (riset SEBILLING 31-12-2026 & NetAdmin 01-01-2027)

Kandidat fitur menyusul layanan sejenis paling lengkap di kelasnya (profil lengkap: `docs/komparasi_layanan.md` §1.6 SEBILLING & §1.7 NetAdmin), disusun berdasarkan rasio nilai/effort terhadap positioning *simpel & self-hosted*:

### 7.1 Kandidat v1.4 — ✅ SUDAH DITERAPKAN (01-01-2027, PRD v1.6 / §3.7)
1. **Notifikasi Telegram** — bot token & chat ID di Pengaturan + tombol Tes Kirim; otomatis saat lunas & pengingat tagihan. (Alert flapping router menyusul bersama integrasi RouterOS v1.1.)
2. **Cetak struk thermal** — layout struk 58/80 mm (`ThermalReceipt`) dengan `@media print` + pratinjau di modal pembayaran.
3. **Diskon & catatan transaksi** — input diskon & catatan di modal [Bayar Lunas]; tercetak di struk & memengaruhi total diterima.
4. **PPN opsional** — toggle + persentase di Pengaturan; dihitung saat Generate Tagihan Bulanan dan dirinci di invoice/struk.
5. **Template pengingat WhatsApp** — template pengingat & struk dengan variabel `{nama}`, `{periode}`, `{nominal}`, `{tanggal}`, `{jatuh_tempo}`, `{bisnis}`, `{paket}`; tombol **Ingatkan** di Kasir.

### 7.2 Kandidat v2.x (jangka panjang)
**Otomasi & notifikasi**
* **Multi-loket & komisi kolektor** — penagihan banyak tangan, komisi fixed/persen, rekap setoran.
* **Gateway WhatsApp & chat multi-petugas** — balas chat pelanggan dari dashboard, gateway WA nomor sendiri + Telegram (gaya SEBILLING/NetAdmin).
* **Aplikasi pelanggan in-app** — push notification tagihan (pola anti-banned SEBILLING), melengkapi `wa.me`.

**Jaringan & router**
* **Tiket keluhan & SPK teknisi**, **inventaris perangkat/ODP**, **absensi lapangan** (koordinat + foto).
* **GenieACS/TR-069** — remote ONT/modem pelanggan.
* **FUP kuota** — batas pemakaian per paket, kecepatan turun otomatis saat habis, pulih di periode baru + peringatan WA.
* **Monitoring OLT & topologi fiber** — ONU, redaman, peta OLT→ODC→ODP (2D/3D).
* **Remote Winbox/VPN & generator script MikroTik** — isolir, walled-garden voucher, QoS.
* **Multi-router, multi-cabang & POP** — akun Kepala POP, laporan per POP, alert router.

**Pelanggan, voucher & lapangan**
* **Voucher hotspot** — generate/cetak voucher, timer dari login pertama, jual via QRIS/reseller (gaya Mikhmon/NetAdmin).
* **Portal pelanggan sederhana** — cek tagihan, riwayat bayar, lapor gangguan (login OTP WhatsApp), ganti WiFi, upgrade paket, diagnostik ping/traceroute.
* **Peran teknisi & penagih** — tiket dengan SLA & tahap kerja, papan tugas, rute kunjungan, GPS/live map teknisi, setoran & komisi.
* **Inventaris & RAB** — stok perangkat/ONT/kabel, rencana anggaran biaya + penawaran PDF.

### 7.3 Yang sengaja TIDAK ditiru
* **Sinkronisasi wajib dari router** (profil PPP/secrets) — aplikasi kita tetap jalan tanpa router via input manual, sesuai positioning *simpel inputan*.
* **Model harga SaaS** — kita tetap self-hosted gratis; SEBILLING mulai Rp 150rb/bln, NetAdmin mulai Rp 49rb/bln.
* **Database cloud per mitra & ketergantungan layanan pihak ketiga** (termasuk VPN bawaan) — data tetap milik pengguna di server sendiri.
* **Aplikasi Android multi-peran native** — cukup web responsif (Bootstrap) yang bisa diakses dari HP.

### 7.4 Peta prioritas adopsi (gabungan riset SEBILLING & NetAdmin)
| Prioritas | Fitur | Sumber ide | Target |
| :--- | :--- | :--- | :--- |
| **Tinggi** (effort kecil) | Notifikasi Telegram, template pengingat WA, struk thermal, diskon/catatan, PPN | SEBILLING, NetAdmin | ✅ selesai (v1.6) |
| **Menengah** | Isolir/restore MikroTik (API), voucher hotspot, portal pelanggan, peran teknisi/penagih, inventaris/RAB, gateway WA | NetAdmin, RWNet.id, SEBILLING | pasca-v1.4 / v2.x |
| **Panjang** | FUP kuota, monitoring OLT/topologi fiber, GenieACS/TR-069, chat WA multi-petugas, POP/multi-lokasi, aplikasi in-app | NetAdmin, SEBILLING | v2.x |

---

## 8. Riwayat Perubahan

| Versi | Tanggal | Perubahan |
| :--- | :--- | :--- |
| 1.0 | 13-11-2026 | Spesifikasi final MVP. |
| 1.1 | 31-12-2026 | Sinkronisasi PRD dengan implementasi: klarifikasi grafik & status resource dashboard (metrik router Tx/Rx dan CPU/RAM → v1.1); tambah kolom Nominal pada log aktivitas; tambah Modul Keuangan (§3.5) & Autentikasi/Hak Akses (§3.6); skema database 3 → **5 tabel** (`transactions`, `users`) + constraint unik invoice; perbarui stack teknis (§5) dan Out of Scope (§6). |
| 1.2 | 31-12-2026 | Restyle UI mengikuti **Saweria.co**: font Comfortaa (heading) + IBM Plex Mono (body) via next/font; palet amber `#faae2b` di atas krem `#fffaf0`; radius besar & tombol pill; teks gelap di atas amber; warna KPI/tosca & grafik disesuaikan; footer aplikasi → v1.2. |
| 1.3 | 31-12-2026 | Pergantian palet: amber/krem → **fresh teal** (`#14b8a6` di atas `#f0fdfa`) dengan aksen lebih cerah (sky `#0ea5e9`, emerald `#10b981`/`#34d399`, amber `#fbbf24`, rose `#f43f5e`); bentuk (pill & radius) dan font (Comfortaa + IBM Plex Mono) **tetap**; `.env.example` mulai di-track; build otomatis `prisma migrate deploy`. |
| 1.4 | 31-12-2026 | Riset **SEBILLING** (sebilling.com): tambah §7 *Roadmap Adopsi* — kandidat v1.4 (notifikasi Telegram, struk thermal, diskon/catatan, PPN) & v2.x (loket/komisi, aplikasi pelanggan, tiket/SPK, inventaris/ODP, GenieACS, multi-router) + daftar yang sengaja tidak ditiru; §6 cross-reference ke §7; rename file v1.3 → v1.4; `docs/komparasi_layanan.md` diperbarui (profil §1.6, kolom matriks SEBILLING, analisis §3.4). |
| 1.5 | 01-01-2027 | Riset **NetAdmin** (netadmin.jasafix.com): perluas §7 — tambah kandidat v1.4 *template pengingat WhatsApp* (variabel `{nama}`, `{periode}`, `{nominal}`), kandidat v2.x dari NetAdmin (voucher hotspot, portal pelanggan, peran teknisi/penagih, inventaris/RAB, FUP kuota, monitoring OLT/topologi fiber, remote Winbox/VPN, chat WA multi-petugas, POP multi-lokasi), perluas daftar yang sengaja tidak ditiru (SaaS berbayar, DB cloud per mitra, aplikasi Android native), tambah §7.4 peta prioritas; rename file v1.4 → v1.5; `docs/komparasi_layanan.md` diperbarui (profil §1.7, kolom NetAdmin di matriks + baris portal pelanggan & inventaris/RAB, analisis §3.5, sumber). |
| 1.6 | 01-01-2027 | Implementasi kandidat **v1.4** menjadi fitur aplikasi: modul **Pengaturan** (`/settings`, tabel `settings`), **PPN opsional** saat generate tagihan, **diskon & catatan** saat pelunasan, **struk thermal 58/80 mm** (`ThermalReceipt` + cetak), **template WhatsApp** pengingat & struk, **notifikasi Telegram** (tes + otomatis saat lunas/pengingat); tambah kolom `base_amount`, `tax_amount`, `discount_amount`, `notes` di `invoices`; §3.7 baru; skema 5 → 6 tabel; §7.1 ditandai selesai; rename file v1.5 → v1.6. |