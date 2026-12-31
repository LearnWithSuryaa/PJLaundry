<div align="center">

# 🫧 Putra Jaya Laundry (PJ Laundry)

### ✨ *Cuci Bersih, Tanpa Drama.*

Platform web pemesanan laundry online dan manajemen operasional outlet terintegrasi untuk jaringan **PJ Laundry** (**Bojonegoro Kota**, **Balen**, dan **Kapas**), dibangun dengan **Laravel 13**, **React 19**, dan **Tailwind CSS v4** bergaya **Modern Fresh Glassmorphism**.

![Laravel](https://img.shields.io/badge/Laravel-13.x-FF2D20?style=flat-square&logo=laravel&logoColor=white)
![React](https://img.shields.io/badge/React-19.3-61DAFB?style=flat-square&logo=react&logoColor=0D2233)
![TailwindCSS](https://img.shields.io/badge/Tailwind_CSS-v4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)
![JWT Auth](https://img.shields.io/badge/Auth-JWT-0284C7?style=flat-square)
![License](https://img.shields.io/badge/License-MIT-10B981?style=flat-square)

</div>

---

## 🫧 Produk: Putra Jaya Laundry (PJ Laundry)

**Putra Jaya Laundry (PJ Laundry)** adalah platform web layanan laundry *end-to-end* yang mendigitalisasi seluruh pengalaman pelanggan dan operasional outlet (**Bojonegoro Kota**, **Balen**, dan **Kapas**) dalam satu sistem terintegrasi — mulai dari eksplorasi katalog layanan & kalkulator estimasi biaya, pemesanan online berbasis lokasi GPS, pembayaran fleksibel (Tunai, Transfer, QRIS), pelacakan status cucian *real-time* 5 tahap, hingga *workspace* manajemen antrean, order *walk-in*, pengiriman kurir, cetak struk, dan administrasi staf.

---

## ❗ Masalah

1. 💸 **Pelanggan bingung estimasi biaya sebelum memesan:** Sulit memperkirakan total biaya cucian kiloan, satuan, karpet, atau sepatu sebelum datang ke outlet atau bertanya ke admin.
2. 💬 **Pemesanan manual berulang kali lewat chat:** Admin harus menanyakan ulang jenis layanan, berat/jumlah, outlet tujuan, metode antar-jemput, dan alamat penjemputan secara manual.
3. 📍 **Alamat penjemputan kurir sering kurang akurat:** Pengetikan alamat manual rawan tidak lengkap sehingga menyulitkan kurir menemukan lokasi pelanggan.
4. ⏳ **Minim transparansi progres cucian:** Pelanggan harus bertanya berkala apakah cucian sedang diproses, selesai disetrika, atau sudah siap diambil.
5. 🧾 **Pencatatan kasir, pesanan online, dan walk-in terpisah:** Staf kesulitan memantau antrean pesanan online, order walk-in, pembayaran, refund, hingga status kurir dalam satu tempat.

---

## 🎯 Target

- 🧑‍💼 **Pelanggan Umum, Mahasiswa & Keluarga:** Pengguna di area **Bojonegoro Kota**, **Balen**, dan **Kapas** yang membutuhkan layanan laundry cepat, jelas biayanya, dan mudah dipantau dari HP maupun desktop.
- 🧾 **Kasir / Staf Outlet:** Petugas yang menangani penerimaan order *walk-in*, konfirmasi berat/total aktual, pencatatan pembayaran, cetak struk, dan penugasan kurir.
- 👑 **Admin / Owner:** Pengelola yang memantau ringkasan pembayaran, mengatur katalog layanan, serta mengelola akun staf.

---

## 💡 Solusi

**PJ Laundry Web** menyatukan pengalaman pelanggan dan operasional outlet dalam satu aplikasi web modern:

- 🔍 **Pra-order transparan:** Katalog lengkap, kalkulator estimasi otomatis, aturan perawatan pakaian, alur layanan 5 tahap, FAQ, dan status buka/tutup tiap outlet tersaji jelas di halaman utama.
- 🛰️ **Checkout cepat berbasis GPS:** Pelanggan memilih layanan dari katalog *full-width* dengan *Floating Dock*, menentukan outlet serta cara masuk cucian, lalu mengisi alamat otomatis lewat **Browser Geolocation (GPS)** beserta pin Google Maps.
- 📊 **Pelacakan real-time & profil tersimpan:** Progres cucian dipantau melalui stepper 5 tahap (`Menunggu` -> `Dikonfirmasi` -> `Diproses` -> `Siap Diambil` -> `Selesai`), serta alamat favorit tersimpan di profil untuk order berikutnya.
- 🖥️ **Workspace operasional terpadu:** Kasir dan admin mengelola antrean pesanan online, input order *walk-in*, pembayaran, struk, refund, layanan, dan staf dari panel `/admin/orders`.

---

## 🚀 Core Fitur

### 1. 🌐 Halaman Publik & Eksplorasi (`/`, `/layanan/{service_key}`)
- 🧼 **Katalog Layanan Interaktif:** Kategori **Kiloan**, **Satuan**, dan **Karpet & Sepatu** lengkap dengan harga, satuan, dan estimasi durasi (**Reguler 1-2 hari** & **Express 3-5 jam**).
- 🧮 **Kalkulator Estimasi Biaya:** Hitung perkiraan total biaya beberapa layanan sekaligus secara otomatis sebelum memesan.
- 📋 **Panduan & Aturan Cuci:** Klasifikasi pakaian (*Aman*, *Perhatian Khusus*, *Di Luar Layanan*).
- 🔄 **Alur Layanan 5 Tahap & FAQ:** Penjelasan proses pencucian dan accordion pertanyaan umum.
- 🏪 **Status Outlet Real-Time:** Informasi jam buka dan status operasional outlet Bojonegoro Kota, Balen, dan Kapas.

### 2. 🔐 Autentikasi & Profil Pelanggan (`/login`, `/pesan`)
- 🪪 **Daftar & Masuk Pelanggan:** Autentikasi berbasis **JWT** (`tymon/jwt-auth`) lengkap dengan toggle lihat/sembunyikan kata sandi dan *rate limiting*.
- 👤 **Menu Profil Saya:** Pembaruan nama, nomor HP/WhatsApp, kata sandi, serta penyimpanan **alamat default** untuk mempercepat checkout berikutnya.

### 3. 🛒 Pemesanan Online & Pelacakan (`/pesan`)
- 🫧 **Full-Width Catalog + Floating Basket Dock:** Filter kategori cepat (`Semua`, `Kiloan`, `Karpet & Sepatu`, `Satuan`), tombol tambah/stepper jumlah, dan *floating bar* ringkasan total harga.
- 🚚 **Slide-Over Drawer Konfirmasi:** Pilihan outlet tujuan, cara cucian masuk (**Antar Sendiri** atau **Jemput Kurir**), serta tombol **Ambil Lokasi Saat Ini (GPS)** otomatis.
- 💳 **Pembayaran Fleksibel:** Mendukung metode **Tunai**, **Transfer**, dan **QRIS**.
- 📦 **Riwayat Pesanan 5 Tahap:** Kartu riwayat dengan progress stepper dari `Menunggu` hingga `Selesai` beserta status pembayaran.

### 4. 🛠️ Workspace Admin & Kasir (`/admin/login`, `/admin/orders`)
- 📥 **Manajemen Antrean Pesanan & Walk-In:** Terima pesanan online, buat pesanan *walk-in* langsung di kasir, dan perbarui status pengerjaan.
- 🛵 **Workflow Delivery & Pickup:** Kelola penugasan dan status penjemputan/pengantaran kurir.
- 🧾 **Pembayaran, Refund & Struk:** Konfirmasi total aktual, catat pembayaran, proses refund, lihat ringkasan pembayaran, dan cetak struk (`/admin/orders/{order}/receipt`).
- ⚙️ **Manajemen Layanan & Staf (Khusus Admin):** CRUD layanan laundry dan pengelolaan akun staf/kasir.

---

## 🧰 Tech Stack

| Lapisan | Teknologi |
| --- | --- |
| ⚙️ **Backend** | PHP ^8.3, Laravel Framework ^13.17, `tymon/jwt-auth` ^2.3 |
| 🎨 **Frontend** | React 19.3, Vite 8, Tailwind CSS v4 (`@tailwindcss/vite`), Lucide React |
| 🗄️ **Database** | SQLite (default lokal) / MySQL / PostgreSQL via Laravel Eloquent & Migrations |
| 🛡️ **Keamanan** | Security Headers Middleware (`Permissions-Policy: geolocation=(self)`), Rate Limiting (`throttle:5,1`), Role Middleware (`EnsureUserIsStaff`, `EnsureUserIsAdmin`) |
| 🧪 **Testing & Style** | PHPUnit 12, Laravel Pint |

---

## 🔑 Akun Demo (Wajib Aktif)

Jalankan `php artisan migrate:fresh --seed` untuk mengisi otomatis 12 layanan, 8+ data pesanan & pembayaran demo, serta akun berikut:

| Role | Halaman Login | Email | Password |
| --- | --- | --- | --- |
| 👑 **Admin** | `/admin/login` | `admin@pjlaundry.id` | `Admin1234!` |
| 🧾 **Kasir** | `/admin/login` | `kasir@pjlaundry.id` | `Kasir1234!` |
| 🧑‍💼 **Pelanggan** | `/login` | `user@pjlaundry.id` | `User1234!` |

---

## 🗺️ Struktur Halaman & API Utama

- 🌐 **Public & Customer Routes (`routes/web.php`):**
  - `GET /` — Landing page PJ Laundry
  - `GET /layanan/{service_key}` — Halaman detail layanan
  - `GET /login` — Halaman masuk & daftar pelanggan
  - `GET /pesan` — Halaman katalog pemesanan, riwayat, dan profil pelanggan
- 🛡️ **Admin & Kasir Routes (`routes/web.php`):**
  - `GET /admin/login` — Login staf/admin
  - `GET /admin/orders` — Workspace operasional kasir & admin
- 🔌 **REST API v1 (`routes/api.php`):**
  - `POST /api/v1/auth/login`, `POST /api/v1/auth/register`, `POST /api/v1/auth/logout`, `POST /api/v1/auth/refresh`
  - `GET /api/v1/auth/me`, `PATCH /api/v1/auth/profile`, `PATCH /api/v1/auth/password`
  - `GET/POST/PATCH /api/v1/orders`, `PATCH /api/v1/orders/{order}/delivery`

---

## 💻 Cara Menjalankan di Lokal

1. **Clone repository & masuk ke folder proyek:**
   ```bash
   git clone https://github.com/LearnWithSuryaa/PJLaundry.git
   cd PJLaundry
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
   ```
   *(Opsional: jalankan `php artisan jwt:secret` jika ingin secret JWT terpisah dari `APP_KEY`.)*

4. **Jalankan migrasi & seed data awal (SQLite):**
   ```bash
   php artisan migrate:fresh --seed
   ```

5. **Build aset frontend & jalankan server:**
   ```bash
   npm run build
   php artisan serve
   ```
   Untuk mode pengembangan *hot-reload*, jalankan `npm run dev` secara paralel dengan `php artisan serve`.

---

## 🎬 Video Marketing & Pameran

- 📸 **Instagram (Publik):** [https://www.instagram.com/reel/Dhm0b7VBl7L/](https://www.instagram.com/reel/Dhm0b7VBl7L/?evlk=YWwzeWcxeDh4dzB6) *(mention/tag [`gitkarya.rajatransform.com`](https://gitkarya.rajatransform.com))*

---

## 📄 Lisensi

Proyek ini menggunakan lisensi [MIT](https://opensource.org/licenses/MIT).
