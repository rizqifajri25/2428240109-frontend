# 2428240109-frontend — Warung Nusantara Menu API

Proyek frontend React + Vite untuk **Kuis 2 – Build Tools (Vite)** mata kuliah PAW II (berlanjut ke Kuis 3 dan Tugas 4), mengonsumsi REST API Tugas 3 (`Tugas1_RizqiFajri`).

- **Nama**: Rizqi Fajri
- **NPM**: `2428240109`

## Persiapan Backend (API Tugas 3)

Pastikan backend Tugas 3 berjalan di `http://localhost:3000` dengan MongoDB aktif dan konfigurasi `.env`:

```env
PORT=3000
CORS_ORIGIN=http://localhost:5173
DB_URI=mongodb://localhost:27017/tugas1
```

## Menjalankan Frontend

1. Salin `.env.example` menjadi `.env`:
   ```bash
   cp .env.example .env
   ```
2. Pasang dependensi:
   ```bash
   npm install
   ```
3. Jalankan server pengembangan Vite:
   ```bash
   npm run dev
   ```
4. Buka di browser: `http://localhost:5173`.

## Build Produksi

```bash
npm run build
npm run preview
```

## Struktur & Routing

- `/` — Beranda, status koneksi API (`VITE_API_URL`), ringkasan statistik, dan cuplikan menu.
- `/menu` — Daftar menu dari `GET /menu-items` lengkap dengan pencarian (`q`), filter (`kategori`, `tersedia`, `pedas`, `minHarga`, `maxHarga`), pengurutan (`sort`), pagination (`page`, `limit`), kategori referencing (`kategoriId`), dan variasi embedded (`variasi`).
- `/menu/:id` — Detail 1 menu dari `GET /menu-items/:id`.
- `/kategori` — Daftar kategori dari `GET /menu-items/categories`.
- `*` — Halaman 404 Not Found.
