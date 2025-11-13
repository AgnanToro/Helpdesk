# Helpdesk App

Helpdesk sederhana untuk pelaporan aduan TI, validasi oleh admin/dispatcher, penugasan teknisi, monitoring progres, dan penyelesaian. Frontend SPA (Vite + React/TS), backend Laravel API.

## Fitur Singkat
- Pelapor: buat tiket, lihat status, validasi hasil teknisi.
- Admin/Dispatcher: verifikasi tiket, atur prioritas/status, assign teknisi/teams, pantau dashboard.
- Teknisi: lihat tiket urgent/assigned, update progres timeline, tandai selesai.
- Filter & Pencarian: kategori (dari DB), prioritas, status, rentang tanggal, dan pencarian teks. Pagination default 5 item/halaman.

## Prasyarat
- PHP 8.2+, Composer
- Node.js 18+ (Vite), npm/yarn/pnpm
- SQLite (default) atau MySQL (opsional)

## Langkah Instalasi (Singkat)
1) Clone dan masuk folder proyek
2) Install PHP deps: `composer install`
3) Salin env: `cp .env.example .env` 
4) Migrasi & seed data: `php artisan migrate:fresh --seed`
	- Alternatif (dua langkah): `php artisan migrate` lalu `php artisan db:seed`
5) Install frontend deps: `npm install`
6) Jalankan dev server:
	 - Backend API: `php artisan serve` (http://127.0.0.1:8000)
	 - Frontend (Vite): `npm run dev`

Catatan: Jika memakai Laragon, akses sesuai host/port Laragon. Sesuaikan CORS/base URL jika dipisah domain/port.

## Akun Uji (Seed)
Login aplikasi menggunakan NRP (nip_nrp) + password.

- Admin
	- NRP: `87654321`
	- Password: `password`
	- (Referensi email: `admin@polda.go.id`)


- Pelapor (User)
	- NRP: `12345678` — Password: `password` (email: `user@polda.go.id`)
	- NRP: `55667788` — Password: `password` (email: `sari@polda.go.id`)

- Teknisi (NRP / Password)
	- `99887766` / `password` (Ahmad Rizki — Hardware Team, email: `ahmad.hardware@helpdesk.com`)
	- `88776655` / `password` (Budi Santoso — Network Team, email: `budi.network@helpdesk.com`)
	- `77665544` / `password` (Citra Dewi — Software Team, email: `citra.software@helpdesk.com`)
	- `66554433` / `password` (Dani Pratama — IT Support Team, email: `dani.itsupport@helpdesk.com`)
	- `55443322` / `password` (Eka Sari — Hardware Team, email: `eka.hardware@helpdesk.com`)
	- `44332211` / `password` (Fajar Nugroho — Network Team, email: `fajar.network@helpdesk.com`)

## Endpoints/Data Penting
- Tickets: `/api/v1/aduans`
- Kategori: `/api/v1/kategoris` (dipakai dropdown filter & form)
- Teknisi/Teams: `/api/v1/technicians`, `/api/v1/specialist-teams`

## Troubleshooting Singkat
- Seeder error unit/team null: jalankan `php artisan migrate:fresh --seed` agar urutan seeder sesuai.
- Frontend tidak memuat: pastikan `npm run dev` berjalan dan endpoint API benar.
- Ubah DB: sesuaikan `.env`, lalu `php artisan migrate`.

## Catatan Autentikasi
- Proyek ini menggunakan Laravel Sanctum (lihat `composer.json`), bukan Passport.
- Anda TIDAK perlu menjalankan `php artisan passport:client --personal` untuk aplikasi ini.
- Jika benar-benar ingin memakai Passport, perlu instalasi dan konfigurasi tambahan (di luar scope repo ini).

