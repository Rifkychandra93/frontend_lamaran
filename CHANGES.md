# Ringkasan Perubahan PWA Frontend

## File yang Ditambahkan
- `public/icons/icon-192x192.png` & `public/icons/icon-512x512.png`: Ikon PNG PWA (192x192 dan 512x512) dengan latar biru `#2563eb` dan inisial `LK` putih di tengah untuk memenuhi syarat installability PWA (`any maskable`).
- `public/manifest.json`: Web App Manifest (`display: "standalone"`, `theme_color: "#2563eb"`, `background_color: "#ffffff"`, `start_url: "/"`, dan referensi kedua ikon PWA).
- `public/sw.js`: Service worker dengan cache `"lamaran-v1"` (precache `/`, `/manifest.json`, dan kedua ikon saat `install`; membersihkan cache lama saat `activate`; strategi cache-first dengan fallback network dan penyimpanan ke cache untuk request `GET` same-origin).
- `src/components/PwaRegister.tsx`: Komponen client (`"use client"`) untuk mendaftarkan `/sw.js` melalui `navigator.serviceWorker.register` saat komponen mount.

## File yang Diubah
- `src/app/layout.tsx`:
  - Menambahkan `manifest: "/manifest.json"`, `appleWebApp`, serta memperbarui `icons` ke `/icons/icon-192x192.png` pada `export const metadata` tanpa mengubah `title` dan `description` yang sudah ada.
  - Menambahkan `export const viewport: Viewport = { themeColor: "#2563eb" }` sesuai konvensi Next.js 16.
  - Mengubah atribut `<html lang="id">` dan merender `<PwaRegister />` di dalam `<body>`.
