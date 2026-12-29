# Putra Jaya Laundry (PJ Laundry)

Platform web pemesanan laundry online dan manajemen operasional outlet terintegrasi untuk jaringan **PJ Laundry** (**Bojonegoro Kota**, **Balen**, dan **Kapas**), dibangun dengan **Laravel 13**, **React 19**, dan **Tailwind CSS v4** bergaya **Modern Fresh Glassmorphism**.

---

## Produk (Nama Aplikasi)

**Putra Jaya Laundry (PJ Laundry Web)**
*Tagline: Cuci Bersih, Tanpa Drama.*

Aplikasi web responsif yang menghubungkan pelanggan dengan layanan laundry **Reguler (1-2 hari)** dan **Express (3-5 jam)** sekaligus menyediakan *workspace* operasional harian bagi kasir dan admin outlet.

---

## Masalah

1. **Pelanggan bingung estimasi biaya sebelum memesan:** Pelanggan sering tidak tahu total perkiraan harga cucian kiloan, satuan, karpet, atau sepatu sebelum datang atau menghubungi admin.
2. **Pemesanan manual berulang kali lewat chat:** Admin harus menanyakan ulang jenis layanan, berat/jumlah, outlet tujuan, metode antar-jemput, dan alamat penjemputan secara manual.
3. **Alamat penjemputan kurir tidak akurat:** Pengetikan alamat manual rawan kurang lengkap sehingga menyulitkan kurir menemukan titik jemput.
4. **Minim transparansi progres cucian:** Pelanggan harus bertanya berkala apakah cucian sudah dicuci, selesai disetrika, atau siap diambil.
5. **Pencatatan kasir, pesanan online, dan walk-in terpisah:** Staf kesulitan memantau antrean pesanan online, order walk-in, pembayaran, refund, hingga status kurir dalam satu tempat.

---

## Target

- **Pelanggan Umum, Mahasiswa & Keluarga:** Pengguna di area **Bojonegoro Kota**, **Balen**, dan **Kapas** yang membutuhkan layanan laundry cepat, jelas biayanya, dan bisa dipantau dari HP atau desktop.
- **Kasir / Staf Outlet:** Petugas yang menangani penerimaan order *walk-in*, konfirmasi total berat aktual, penerimaan pembayaran, cetak struk, serta penugasan kurir.
- **Admin / Owner:** Pengelola yang memantau ringkasan pembayaran, mengatur katalog layanan, serta mengelola akun staf.

---

## Solusi

**PJ Laundry Web** menyatukan pengalaman pelanggan dan operasional outlet dalam satu aplikasi web modern:
- **Pra-order transparan:** Katalog lengkap, kalkulator estimasi otomatis, aturan perawatan pakaian, alur layanan 5 tahap, FAQ, dan status buka/tutup tiap outlet tersaji jelas di halaman utama.
- **Checkout cepat berbasis GPS:** Pelanggan memilih layanan dari katalog *full-width* dengan *Floating Dock*, lalu mengonfirmasi outlet, metode antar/jemput kurir, dan mengisi alamat otomatis menggunakan **Browser Geolocation (GPS)** beserta pin Google Maps.
- **Pelacakan real-time & profil tersimpan:** Progres cucian dipantau melalui stepper 5 tahap (`Menunggu` -> `Dikonfirmasi` -> `Diproses` -> `Siap Diambil` -> `Selesai`), serta alamat favorit tersimpan di profil untuk order berikutnya.
- **Workspace operasional terpadu:** Kasir dan admin mengelola antrean pesanan online, input order *walk-in*, pembayaran, struk, refund, layanan, dan staf dari panel `/admin/orders`.

---

## Core Fitur

### 1. Halaman Publik & Eksplorasi (`/`, `/layanan/{service_key}`)
- **Katalog Layanan Interaktif:** Kategori **Kiloan**, **Satuan**, dan **Karpet & Sepatu** lengkap dengan harga, satuan, dan estimasi durasi (**Reguler 1-2 hari** & **Express 3-5 jam**).
- **Kalkulator Estimasi Biaya:** Hitung perkiraan total biaya beberapa layanan sekaligus secara otomatis sebelum memesan.
- **Panduan & Aturan Cuci:** Klasifikasi pakaian (*Aman*, *Perhatian Khusus*, *Di Luar Layanan*).
- **Alur Layanan 5 Tahap & FAQ:** Penjelasan proses pencucian dan accordion pertanyaan umum.
- **Status Outlet Real-Time:** Informasi jam buka dan status operasional outlet Bojonegoro Kota, Balen, dan Kapas.

### 2. Autentikasi & Profil Pelanggan (`/login`, `/pesan`)
- **Daftar & Masuk Pelanggan:** Autentikasi berbasis **JWT** (`tymon/jwt-auth`) lengkap dengan toggle lihat/sembunyikan kata sandi dan rate limiting.
- **Menu Profil Saya:** Pembaruan nama, nomor HP/WhatsApp, kata sandi, serta penyimpanan **alamat default** untuk mempercepat checkout berikutnya.

### 3. Pemesanan Online & Pelacakan (`/pesan`)
- **Full-Width Catalog + Floating Basket Dock:** Filter kategori cepat (`Semua`, `Kiloan`, `Karpet & Sepatu`, `Satuan`), tombol tambah/stepper jumlah, dan *floating bar* ringkasan total harga.
- **Slide-Over Drawer Konfirmasi:** Pilihan outlet tujuan, cara cucian masuk (**Antar Sendiri** atau **Jemput Kurir**), serta tombol **Ambil Lokasi Saat Ini (GPS)** otomatis.
- **Pembayaran Fleksibel:** Mendukung metode **Tunai**, **Transfer**, dan **QRIS**.
- **Riwayat Pesanan 5 Tahap:** Kartu riwayat dengan progress stepper dari `Menunggu` hingga `Selesai` dan status pembayaran.

### 4. Workspace Admin & Kasir (`/admin/login`, `/admin/orders`)
- **Manajemen Antrean Pesanan & Walk-In:** Terima pesanan online, buat pesanan *walk-in* langsung di kasir, dan perbarui status pengerjaan.
- **Workflow Delivery & Pickup:** Kelola penugasan dan status penjemputan/pengantaran kurir.
- **Pembayaran, Refund & Struk:** Konfirmasi total aktual, catat pembayaran, proses refund, lihat ringkasan pembayaran, dan cetak struk (`/admin/orders/{order}/receipt`).
- **Manajemen Layanan & Staf (Khusus Admin):** CRUD layanan laundry dan pengelolaan akun staf/kasir.

---

## Tech Stack

| Lapisan | Teknologi |
| --- | --- |
| **Backend** | PHP ^8.3, Laravel Framework ^13.17, `tymon/jwt-auth` ^2.3 |
| **Frontend** | React 19.3, Vite 8, Tailwind CSS v4 (`@tailwindcss/vite`), Lucide React |
| **Database** | SQLite (default lokal) / MySQL / PostgreSQL via Laravel Eloquent & Migrations |
| **Keamanan** | Security Headers Middleware (`Permissions-Policy: geolocation=(self)`), Rate Limiting (`throttle:5,1`), Role Middleware (`EnsureUserIsStaff`, `EnsureUserIsAdmin`) |
| **Testing & Style** | PHPUnit 12, Laravel Pint |

---

## Struktur Halaman & API Utama

- **Public & Customer Routes (`routes/web.php`):**
  - `GET /` — Landing page PJ Laundry
  - `GET /layanan/{service_key}` — Halaman detail layanan
  - `GET /login` — Halaman masuk & daftar pelanggan
  - `GET /pesan` — Halaman katalog pemesanan, riwayat, dan profil pelanggan
- **Admin & Kasir Routes (`routes/web.php`):**
  - `GET /admin/login` — Login staf/admin
  - `GET /admin/orders` — Workspace operasional kasir & admin
- **REST API v1 (`routes/api.php`):**
  - `POST /api/v1/auth/login`, `POST /api/v1/auth/register`, `POST /api/v1/auth/logout`, `POST /api/v1/auth/refresh`
  - `GET /api/v1/auth/me`, `PATCH /api/v1/auth/profile`, `PATCH /api/v1/auth/password`
  - `GET/POST/PATCH /api/v1/orders`, `PATCH /api/v1/orders/{order}/delivery`

---

## Cara Menjalankan di Lokal

1. **Clone repository & masuk ke folder proyek:**
   ```bash
   git clone https://github.com/LearnWithSuryaa/PJLaundry-Web.git
   cd PJLaundry-Web
   ```

2. **Install dependensi PHP & JavaScript:**
   ```bash
   composer install
   npm install
   ```

3. **Siapkan environment & kunci aplikasi:**
   ```bash
   cp .env.example .env
   php artisan key:generate
   php artisan jwt:secret
   ```

4. **Jalankan migrasi (dan seeder jika tersedia):**
   ```bash
   php artisan migrate
   ```

5. **Build aset frontend & jalankan server:**
   ```bash
   npm run build
   php artisan serve
   ```
   Untuk mode pengembangan *hot-reload*, jalankan `npm run dev` secara paralel dengan `php artisan serve`.

---

## Lisensi

Proyek ini menggunakan lisensi [MIT](https://opensource.org/licenses/MIT).
