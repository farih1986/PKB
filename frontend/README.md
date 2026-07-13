# AI Murojaah Al-Qur'an — Frontend

Frontend React + Tailwind CSS untuk aplikasi murojaah hafalan Al-Qur'an.

## Cara Menjalankan

```bash
# Install dependencies
npm install

# Edit .env sesuai URL backend Anda
# VITE_API_URL=http://localhost:8000/api/v1

# Jalankan development server
npm run dev
```

Buka http://localhost:5173

## Struktur Folder

```
src/
├── api/              → Axios client & fungsi pemanggil API
├── components/        → Komponen reusable (Navbar, Recorder, dll)
├── context/           → AuthContext untuk state login
├── hooks/              → useAudioRecorder (custom hook MediaRecorder)
├── pages/              → Halaman utama (Login, Dashboard, dll)
├── routes/             → Konfigurasi React Router
└── styles/             → CSS global + Tailwind
```

## Halaman

| Path | Halaman |
|---|---|
| `/login` | Login |
| `/register` | Registrasi |
| `/dashboard` | Beranda / Dashboard |
| `/pilih-surah` | Pilih Surah & Ayat |
| `/rekam` | Rekam Audio |
| `/hasil/:id` | Hasil Evaluasi |
| `/riwayat` | Riwayat Murojaah |

## Catatan Penting

- Browser akan meminta izin akses microphone saat pertama kali merekam — pastikan diizinkan.
- Fitur rekam audio (MediaRecorder API) memerlukan koneksi **HTTPS** atau **localhost** untuk bekerja (tidak akan jalan di HTTP biasa pada domain lain).
- Pastikan backend FastAPI sudah berjalan di URL yang sesuai dengan `VITE_API_URL` di `.env`.
