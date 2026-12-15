# 2428240109-frontend — Warung Nusantara Menu API

Proyek frontend React + Vite untuk rangkaian **Kuis 2 (Vite & Routing)**, **Kuis 3 (Form & Validasi)**, dan **Tugas 4 (Axios & JWT)** mata kuliah PAW II, mengonsumsi REST API Tugas 3 (`Tugas1_RizqiFajri`).

- **Nama**: Rizqi Fajri
- **NPM**: `2428240109`

## Persiapan Backend (`Tugas1_RizqiFajri`)

Pastikan MongoDB lokal aktif dan backend berjalan di `http://localhost:3000` dengan konfigurasi `.env`:

```env
PORT=3000
CORS_ORIGIN=http://localhost:5173
DB_URI=mongodb://localhost:27017/tugas1
JWT_SECRET=isi-secret-acak-minimal-32-karakter
JWT_EXPIRES_IN=1h
```

Membuat akun admin awal di folder backend:

```bash
npm run buat-admin -- adminwarung Admin12345
```

## Menjalankan Frontend

1. Salin `.env.example` menjadi `.env`.
2. Pasang dependensi:
   ```bash
   npm install
   ```
3. Jalankan server pengembangan Vite:
   ```bash
   npm run dev
   ```
4. Buka di browser: `http://localhost:5173`.

## Build Produksi & Lint

```bash
npm run lint
npm run build
npm run preview
```

## Struktur Rute & Fitur

- `/` — Beranda, sorotan hidangan interaktif, papan daftar menu, dan fitur *Racik Hidangan*.
- `/menu` — Katalog menu dari `GET /menu-items` (mode Kartu & Tabel, pencarian `q`, filter, sort, pagination, variasi embedded).
- `/menu/:id` — Detail 1 menu (`GET /menu-items/:id`) + tombol Edit (wajib login) & Hapus (khusus admin).
- `/kategori` — Daftar kategori referensi (`GET /menu-items/categories`).
- `/register` — Form register dengan validasi sisi klien, kekuatan sandi, state bersarang `alamat.{jalan, kota, provinsi, kodePos}`, terhubung ke `POST /auth/register`.
- `/login` — Form login JWT (`POST /auth/login`) via Axios, penyimpanan token di `localStorage`, dan pengalihan otomatis ke rute tujuan.
- `/kelola` *(Wajib Login)* — Dashboard kelola sesi JWT (`GET /auth/me`) & CRUD lengkap menu (hapus khusus `admin`).
- `/menu/tambah` & `/menu/:id/edit` *(Wajib Login)* — Form Tambah (`POST /menu-items`) dan Edit (`PUT /menu-items/:id`) dengan validasi sisi klien & state bersarang `detail.*` + `variasi[]`.
- `*` — Halaman 404 Not Found.
