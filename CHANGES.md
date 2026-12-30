# Ringkasan Perubahan PWA & Mobile-Web Frontend

## 1. PWA Minimal
### File yang Ditambahkan
- `public/icons/icon-192x192.png` & `public/icons/icon-512x512.png`: Ikon PNG PWA (192x192 dan 512x512) yang dibuat dari aset `public/logo-fps.png` (proporsi terjaga di atas latar putih agar aman untuk `any maskable`).
- `public/manifest.json`: Web App Manifest (`display: "standalone"`, `theme_color: "#2563eb"`, `background_color: "#ffffff"`, `start_url: "/mobile"`, dan referensi kedua ikon PWA).
- `public/sw.js`: Service worker dengan cache `"lamaran-v1"` (precache `/`, `/manifest.json`, dan kedua ikon saat `install`; menghapus cache lama saat `activate`; strategi cache-first dengan fallback network dan penyimpanan ke cache untuk request `GET` same-origin).
- `src/components/PwaRegister.tsx`: Komponen client (`"use client"`) untuk mendaftarkan `/sw.js` melalui `navigator.serviceWorker.register` saat komponen mount.

### File yang Diubah
- `src/app/layout.tsx`:
  - Menambahkan `manifest: "/manifest.json"`, `appleWebApp`, serta memperbarui `icons` ke `/icons/icon-192x192.png` pada `export const metadata` tanpa mengubah `title` dan `description` yang sudah ada.
  - Menambahkan `export const viewport: Viewport = { themeColor: "#2563eb" }` sesuai konvensi Next.js 16.
  - Mengubah atribut `<html lang="id">` dan merender `<PwaRegister />` di dalam `<body>`.

## 2. Mobile-Web Porting dari React Native (`(mobile)`)
### Aset & Fondasi
- `public/mobile/cyber2-bg.jpg` & `public/mobile/logo-fps.png`: Aset gambar dari project React Native dipindahkan ke `public/mobile/` agar dapat diakses oleh halaman mobile Next.js.
- `src/constants/atsTheme.ts`: Porting warna `ATSColors` dan helper status `getStatusStyle()` dari `mobile/src/constants/atsTheme.ts` untuk versi web.
- `src/lib/apiMobile.ts`: Client-side API wrapper menuju `NEXT_PUBLIC_API_URL` dengan seluruh endpoint yang sama dengan React Native (`/auth/login`, `/dashboard/admin`, `/dashboard/super-admin`, `/jobs`, `/applications/:jobId`, `/interviews`, `/candidate-forms`, `/auth/admins`).
- `src/context/AuthContext.tsx`: `AuthProvider` dan `useAuth()` versi web menggunakan `window.localStorage` (`ats_admin_token` & `ats_admin_user`) dengan dukungan `signIn`/`login` dan `signOut`/`logout`.

### Komponen & Layout Mobile
- `src/app/(mobile)/layout.tsx`: Layout khusus route group `(mobile)` berpusat (`max-w-[480px]`, latar `#F3F6FB`) tanpa sidebar desktop, membungkus halaman dengan `AuthProvider` dan `MobileBottomNav`.
- `src/components/mobile/MobileBottomNav.tsx`: Floating glass bottom tab bar (`Dashboard`, `Lowongan`, `Interview`, serta `Pengguna` dan `Audit` khusus `SUPER_ADMIN`) menggunakan ikon `lucide-react`.
- `src/components/mobile/MobileStatusBadge.tsx`, `MobileSuccessModal.tsx`, `MobileConfirmModal.tsx`, `MobileSkeletons.tsx`, `MobileWeeklyChart.tsx`: Porting komponen UI ATS dari React Native ke Tailwind + SVG interaktif (menggantikan `StyleSheet.create`, `Alert.alert`, dan `@expo/vector-icons`). Pada `MobileWeeklyChart.tsx`, titik dan bar di-render menggunakan elemen HTML terpisah dengan `vectorEffect="non-scaling-stroke"` pada garis SVG agar titik tidak gepeng/oval saat direnggangkan.
- `src/app/globals.css`: Menambahkan reset `margin: 0; padding: 0; overflow-x: hidden` serta utility `.no-scrollbar` untuk menyembunyikan scrollbar horizontal pada deretan chip filter/shortcut.

### Halaman Mobile (`src/app/(mobile)/mobile/...`)
- `src/app/(mobile)/mobile/page.tsx`: Splash screen brand FPS Recruitment (`PT 4net Prima Solusi`) yang otomatis mengarahkan ke `/mobile/dashboard` bila sudah login atau `/mobile/login` bila belum.
- `src/app/(mobile)/mobile/login/page.tsx`: Layar login glassmorphism dengan background `cyber2-bg.jpg`, toggle show/hide password, switch "Ingat Saya", dan tautan "Buka versi desktop".
- `src/app/(mobile)/mobile/dashboard/page.tsx`: Dashboard admin & super admin (hero funnel card, shortcut chips, chart mingguan, top jobs, dan ringkasan audit log).
- `src/app/(mobile)/mobile/jobs/page.tsx`: Daftar lowongan dengan search, filter status (`Semua`, `Aktif`, `Ditutup`), modal buat lowongan baru, salin link publik, toggle aktif/tutup, dan hapus lowongan.
- `src/app/(mobile)/mobile/interviews/page.tsx`: Daftar jadwal interview mendatang dengan filter status, buka Google Meet, akses detail pipeline, dan hapus jadwal.
- `src/app/(mobile)/mobile/users/page.tsx`: Kelola pengguna admin (khusus `SUPER_ADMIN`) dengan search, filter role, modal undang admin, dan hapus akun.
- `src/app/(mobile)/mobile/audit/page.tsx`: Timeline audit log sistem (khusus `SUPER_ADMIN`).
- `src/app/(mobile)/mobile/job-applications/[jobId]/page.tsx`: Daftar pelamar per lowongan dengan search, filter status, skor match, dan skill chips.
- `src/app/(mobile)/mobile/candidate-detail/[jobId]/[applicationId]/page.tsx`: Detail pelamar & alur pipeline 6 tahap (jadwal interview dengan kalender & jam/menit picker + email interviewer tambahan, input nilai interview, kirim/lihat form data pelamar, terima/tolak kandidat, analisis AI & profil CV).

### Redirect PWA Standalone
- `src/components/PwaStandaloneRedirect.tsx` & `src/app/page.tsx`: Deteksi mode standalone (`display-mode: standalone` / `navigator.standalone === true`) di sisi client untuk mengarahkan pengguna PWA langsung ke `/mobile`, sementara akses browser tab biasa tetap menampilkan halaman desktop.

## Perlu Keputusan Manual
- **Pull-to-refresh native**: Di React Native menggunakan `RefreshControl`; di versi web disediakan tombol refresh pada header dashboard dan pemuatan ulang otomatis saat aksi mutasi berhasil.
- **Native blur & splash**: Efek `expo-blur` dan `expo-splash-screen` diganti menggunakan CSS `backdrop-blur` dan splash HTML/CSS berdurasi singkat.
