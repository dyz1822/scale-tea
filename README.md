# SCALE-TEA (MVP — Progressive Web App Offline-First)

**Aplikasi Manajemen Stok, Takaran Bahan Baku, dan Pemantau Kesegaran Seduhan Berbasis Web untuk Usaha Minuman Es Teh Mikro**

Disusun oleh **Tim ScaleUp Squad** · Program Studi Teknik Informatika · Fakultas Teknik dan Informatika · **Universitas Dian Nusantara** (Mata Kuliah Kewirausahaan II, Semester 4 TA 2026/2027).

---

## Ringkasan Produk
Berdasarkan validasi lapangan terhadap lima pelaku usaha minuman es teh mikro di Bekasi dan Jakarta Timur (`R01–R05`), seluruh responden mengalami inkonsistensi takaran gula/teh saat jam ramai (antrean 3–5+ cup) serta pemborosan sisa seduhan teh sepat/basi dan es mencair saat penjualan sepi (estimasi kerugian Rp150.000–Rp300.000/bulan pada `R04`).

**SCALE-TEA** dirancang khusus untuk **operator tunggal** dengan alur maksimal **1–2 ketukan** tanpa menu kasir POS yang rumit:

1. **Layar 1 · Panduan Takaran 1-Tap (`Takaran`)** — Tombol besar (`>=56 px`) per ukuran cup (*Reguler 14 oz*, *Jumbo 22 oz*, *Less Sugar 22 oz*) yang menampilkan rasio teh, sirup gula, dan es secara instan sekaligus mencatat pemakaian volume batch.
2. **Layar 2 · Timer Kesegaran Batch 4 Jam (`Timer`)** — Hitung mundur 4 jam dengan peringatan warna otomatis (Hijau = Segar, Kuning = 3,5 jam / menit ke-210, Merah = Lewat 4 jam) + **Kalkulator Seduhan Batch Baru** proporsional (20 g daun teh/liter) + tombol *Demo 3,5 Jam* untuk pengujian cepat saat Pitch Day.
3. **Layar 3 · Log Limbah & Nilai Rupiah (`Limbah`)** — Input sisa teh & es mencair dalam 2 ketukan tanpa mengetik angka, kalkulasi kerugian rupiah harian & proyeksi 30 hari, **saran volume batch esok hari** (rata-rata bergerak 7 hari deterministik tanpa AI eksternal), serta tombol **Ekspor CSV** (kepatuhan hak portabilitas UU PDP No. 27/2022).

---

## Tumpukan Teknologi (Sesuai Bab 5.3 Laporan Tugas Besar)
* **Frontend & PWA:** Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS, Web App Manifest, Service Worker (`public/sw.js`).
* **Penyimpanan Lokal (Offline-First):** IndexedDB melalui `Dexie.js` (`src/lib/db.ts`) — seluruh ketukan dan log tetap aman meski koneksi internet gerai terputus.
* **Basis Data Cloud (Opsional/Produksi):** Skema PostgreSQL + Row-Level Security (RLS) siap pakai di [`supabase/schema.sql`](supabase/schema.sql).
* **Privasi & Biaya:** Tanpa pemanggilan API LLM eksternal saat runtime; tidak mengumpulkan data pribadi pembeli akhir.

---

## Cara Menjalankan Secara Lokal

```bash
npm install
npm run dev
```
Buka [http://localhost:3000](http://localhost:3000) di browser (disarankan tampilan mobile / DevTools responsive 390–430 px).

---

## Cara Mengunggah ke GitHub & Deploy Publik ke Vercel

### 1. Push ke GitHub
1. Buat repositori baru bernama `scale-tea` (Public) di GitHub Anda (`https://github.com/new`).
2. Jalankan perintah berikut dari dalam folder `scale-tea`:
```bash
git remote add origin https://github.com/<username-atau-org>/scale-tea.git
git push -u origin main
```

### 2. Deploy Gratis ke Vercel (1 Menit)
1. Buka [https://vercel.com/new](https://vercel.com/new) dan login dengan akun GitHub Anda.
2. Pilih repositori **`scale-tea`** → klik **Deploy** (tanpa perlu konfigurasi tambahan — Next.js terdeteksi otomatis).
3. Salin URL publik hasil deploy (mis. `https://scale-tea.vercel.app`) dan tempelkan pada Bab 5.3 & Lampiran C Laporan Tugas Besar.

---

## Susunan Tim ScaleUp Squad
| No | Nama Lengkap | NIM | Peran |
| :-: | :--- | :---: | :--- |
| 1 | Muhammad Zidan Fahmi | 411242035 | Koordinator Tim & Pewawancara Utama |
| 2 | Doly Mardianto | 411242033 | Riset Pengguna & Sintesis Data |
| 3 | Rio Hengki Adityanto | 411242052 | Produk, Arsitektur & MVP |
| 4 | Rizky Darmawan Aprilio | 411242029 | Keuangan, Pasar & Legal |

**Dosen Pengampu:** Bias Yulisa Geni, S.Kom., M.Kom.
