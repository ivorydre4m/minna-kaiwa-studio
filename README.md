# MinnaKaiwa Studio

Studio latihan percakapan bahasa Jepang (**Kaiwa AI**) real-time berbasis rentang bab **Minna no Nihongo (Bab 1–50)**, **Chat Roleplay**, **Simulasi Wawancara Kerja Jepang (Mensetsu — 50 Pertanyaan + Custom)**, dan **Buku Kosakata & Silabus**.

## Fitur Utama
- **Studio Kaiwa Voice Real-Time (Bab 1–50):** Pembatasan ketat kosakata & bunpou sesuai rentang Bab 1–50 yang dipilih, bertenaga **Gemini Live API** dengan **Ephemeral Auth Tokens** (API Key tetap rahasia di server).
- **Chat Roleplay AI:** Skenario roleplay + toggle Romaji/Arti + audio AI (`Gemini TTS` multi-model auto-fallback) normal & lambat 0.5x + penerjemah Indo → Jepang + kosakata otomatis.
- **Simulasi Wawancara Mensetsu:** 50 pertanyaan wawancara kerja Jepang standar LPK/SSW/Magang + editor tambah/paste pertanyaan custom + mode Suara Real-Time / Teks + Evaluasi Skor (`/100`).
- **Buku Kosakata & Silabus 50 Bab:** Tango-cho otomatis + penjelajah bunpou & kotoba Bab 1–50.

## Menjalankan Lokal
```bash
npm install
# Isi GEMINI_API_KEY di file .env
npm run dev
```
- Frontend: `http://localhost:5173`
- Backend: `http://localhost:3001`

## Deploy Gratis ke Vercel

### Cara 1: Via GitHub + Vercel Dashboard (Paling Mudah)
1. Push folder proyek ini ke repository GitHub kamu (`.env` sudah otomatis diabaikan oleh `.gitignore`).
2. Buka [vercel.com/new](https://vercel.com/new) → **Import** repository tersebut.
3. Di bagian **Environment Variables**, tambahkan:
   - **Name:** `GEMINI_API_KEY`
   - **Value:** *(API Key Gemini kamu dari Google AI Studio)*
4. Klik **Deploy** — selesai!

### Cara 2: Langsung dari Terminal (Vercel CLI)
```bash
npx vercel
# Saat pertama kali deploy, tambahkan env key:
npx vercel env add GEMINI_API_KEY
# Lalu deploy production:
npx vercel --prod
```
