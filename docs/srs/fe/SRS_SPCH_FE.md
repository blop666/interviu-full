# SRS SPCH — Frontend
**Modul:** Suara (`SPCH`) · **Feature PRD:** F-SPCH-01—08 · **Versi:** 1.0
**Implementation Status:** Pending
**SRS BE terkait:** `SRS_SPCH_BE.md`
**Sumber kebenaran:** `01_PRD.md` §3.7, `00_TECH_STACK.md` §6, `00_CODEBASE.md` §8 & §10

---

## 1. Ringkasan dan Layar

Modul `SPCH` bersifat tertanam di **Briefing** (`H4` — cek mikrofon), **Ruang Wawancara** (`H5` — putar TTS pertanyaan, rekam jawaban suara, hitung `AnalyserNode` untuk Maskot), dan **Laporan** (`H6/H7` — tombol `"Dengar contoh"` kata pengucapan).

| Layar | Kode | Rute | Peran `SPCH` |
|---|---|---|---|
| Briefing | H4 | `/briefing/[sessionId]` | Cek dukungan browser & izin mikrofon; fallback ke teks |
| Ruang Wawancara | H5 | `/room/[sessionId]` | Putar TTS pertanyaan (`AudioContext`), rekam jawaban, kirim ke STT |
| Laporan | H6/H7 | `/report/[sessionId]` | Tombol `"Dengar contoh"` suara model TTS |

---

## 2. Functional Requirements

### FR-SPCH-FE-001: Cek Dukungan Browser & Izin Mikrofon (Status: Pending)
- **Feature:** F-SPCH-01
- **Komponen UI Library:** `Card`, `Button`, `Badge`, `Alert`.
- **State:**
  - *Unsupported / Denied:* Tampilkan penjelasan ramah + status `"Mode Teks Aktif"` (tidak memblokir user lanjut wawancara).
  - *Ready:* Tampilkan indikator level mic sederhana saat uji coba, lalu izinkan masuk ke Ruang Wawancara dalam mode suara atau teks.
- **Hook:** `hooks/use-microphone.ts` (tidak menyebut nama vendor).
- **Acceptance:** `AC-SPCH-FE-001` — Penolakan izin mic tidak menghasilkan error crash dan langsung mengaktifkan mode teks.

### FR-SPCH-FE-002: Pemutaran TTS Pertanyaan & Ekstraksi Level Audio (Status: Pending)
- **Feature:** F-SPCH-03, F-SPCH-06
- **Memakai API:** `API-SPCH-002` (`POST /api/speech/tts`)
- **Komponen UI Library:** `Button` (`"Putar Ulang Pertanyaan"`), `Badge` (`"Membacakan..."`), `Alert`.
- **State:**
  - `AudioContext` dimulai dari gestur klik pengguna (`"Mulai Wawancara"`).
  - Audio dari blob URL dihubungkan ke `AnalyserNode` (`hooks/use-audio-level.ts`) untuk menghasilkan `level` (0–1) secara halus bagi `Mascot`.
  - Bila `API-SPCH-002` gagal (`502`), pertanyaan tetap tampil sebagai teks dan user tetap bisa melanjutkan sesi (`BR-SPCH-004`).
- **Acceptance:** `AC-SPCH-FE-002` — Audio TTS memicu event `speaking` dan `level > 0` ke Maskot; kegagalan TTS tidak membatalkan wawancara.

### FR-SPCH-FE-003: Rekam Jawaban Suara & Transkripsi (Status: Pending)
- **Feature:** F-SPCH-02, F-SPCH-04, F-SPCH-06, F-SPCH-07
- **Memakai API:** `API-SPCH-001` (`POST /api/speech/transcribe`)
- **Komponen UI Library:** `Button` (Rekam / Hentikan), `Badge` (timer durasi maks 120s dengan `tabular-nums`), `Spinner`, `Alert`.
- **State:**
  - *Recording:* Tampilkan timer berjalan dan tombol `"Selesai Bicara"`.
  - *Transcribing:* Tampilkan `Spinner` `"Mengubah suara ke teks..."`. Hasil transkrip dimasukkan ke `AnswerComposer` agar user dapat memeriksa/mengedit sebelum menekan `"Kirim Jawaban"`.
  - *Error (`502 PROVIDER_UNAVAILABLE`):* Tampilkan `Alert` dan fokuskan ke input teks manual.
- **Acceptance:** `AC-SPCH-FE-003` — Rekaman berhenti otomatis di 120 detik; transkrip dapat diedit sebelum submit; tidak ada fitur putar ulang suara user sendiri.

---

## 3. Komponen, Hook & Struktur Folder

```text
components/speech/
  MicCheckCard.tsx        # Cek mic di Briefing
  VoiceRecorderBar.tsx    # Kontrol rekam & status di Ruang Wawancara
  TtsPlayButton.tsx       # Tombol putar TTS pertanyaan & Dengar contoh
hooks/
  use-microphone.ts
  use-audio-level.ts      # AudioContext + AnalyserNode -> level 0..1
  use-speech.ts           # useTranscribeAudio, usePlayTts
```

---

## 4. Mapping Error → Pesan UI

| Kode Error BE | HTTP | Perilaku & Pesan UI (Bahasa Indonesia) |
|---|---:|---|
| `PAYLOAD_TOO_LARGE` | 413 | `"Rekaman terlalu panjang/besar. Silakan kirim jawaban lewat teks."` |
| `QUOTA_EXCEEDED` / `RATE_LIMITED` | 429 | `"Batas pemakaian suara tercapai. Lanjutkan wawancara menggunakan mode teks."` |
| `PROVIDER_UNAVAILABLE` | 502 | `"Layanan suara sedang tidak tersedia. Mode teks siap digunakan."` |

---

## 5. Fixture Stub (bila BE belum `Done`)
`hooks/use-speech.ts` menyediakan stub transkrip statis dan silent audio fallback bila key Azure/ElevenLabs belum dikonfigurasi.

---

## 6. Checklist Implementasi & Open Issues (`[ISI]`)
- [ ] Pastikan `AudioContext` dan stream `MediaRecorder` dibersihkan (`track.stop()`) saat unmount.
- **`[ISI]` TS-05 & TS-06:** Menunggu konfirmasi final HeroUI v3 & `iconoir-react`.
