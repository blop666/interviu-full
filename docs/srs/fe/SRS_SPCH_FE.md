# SRS SPCH — Frontend
**Modul:** Suara (`SPCH`) · **Feature PRD:** F-SPCH-01—08 · **Versi:** 1.0
**Implementation Status:** Implemented in the current FE+BE monorepo snapshot (commit `98a739f`)
**SRS BE terkait:** `docs/srs/be/SRS_SPCH_BE.md`

**Last verified:** 27 December 2026 · typecheck, lint, and 35 test files / 291 tests passed.
**Sumber kebenaran:** `01_PRD.md` §3.7, `00_TECH_STACK.md` §6, `00_CODEBASE.md` §8 & §10

---

## 1. Ringkasan dan Layar

Modul `SPCH` bersifat tertanam di **Briefing** (`H4` — cek mikrofon), **Ruang Wawancara** (`H5` — TTS interviewer otomatis, perekaman jawaban kontinu, hitung `AnalyserNode` untuk Maskot), dan **Laporan** (`H6/H7` — tombol `"Dengar contoh"` kata pengucapan).

| Layar | Kode | Rute | Peran `SPCH` |
|---|---|---|---|
| Briefing | H4 | `/briefing/[sessionId]` | Cek dukungan `MediaRecorder`/`getUserMedia` & izin mikrofon; fallback ke mode teks |
| Ruang Wawancara | H5 | `/room/[sessionId]` | TTS interviewer otomatis, rekam jawaban kontinu (mic permanen), kirim ke STT |
| Laporan | H6/H7 | `/report/[sessionId]` | Tombol `"Dengar contoh"` suara model TTS |

### Alur UX Utama
```text
Briefing (H4): klik "Cek Mikrofon"
  ├─ Izin diberikan → tampilkan meter level mic → siap mode suara
  └─ Ditolak / Tidak didukung → tampilkan Alert ramah → aktifkan "Mode Teks" (sesi tetap jalan)

Ruang Wawancara (H5):
  ├─ Mic menyala otomatis (tanpa tombol rekam); AudioContext dibuat saat boot
  ├─ Pertanyaan dibacakan TTS otomatis (setiap giliran) → AnalyserNode kirim level (0..1) ke Mascot
  ├─ Diam 1.5s / 45s maks → rekaman dipotong → POST /api/speech/transcribe → dikirim OTOMATIS
  │     ├─ Sukses → giliran berikutnya langsung dibacakan TTS
  │     └─ Gagal (502) → banner ramah + fallback "Balas lewat Teks" (sesi tetap jalan)
  └─ Tombol Mic/Speaker mematikan input audio dan TTS otomatis
```

---

## 2. Referensi UI Library & Blocks

| Elemen UI | Sumber & Nama Asli di `ui-libbrary/` | Catatan Adaptasi & Sanitasi |
|---|---|---|
| Timer Rekaman | `ui-libbrary/cult-ui/.../ui/timer.tsx` | Adaptasi compound `<TimerRoot><TimerIcon /><TimerDisplay /></TimerRoot>` & hook `useTimer` untuk durasi rekaman maks 120 detik (`tabular-nums`). |
| Kontrol & Status | `ui-libbrary/heroui`: `Card`, `Button`, `Badge`, `Meter` / `ProgressBar`, `Alert`, `Spinner` | Gunakan `Meter` atau `ProgressBar` HeroUI v3 untuk level mic saat cek mikrofon. |
| Ikon | `ui-libbrary/iconoir` (`iconoir-react`) | `Microphone`, `MicrophoneMute`, `SoundHigh`, `Pause`, `Square` (stop), `WarningTriangle`. |

---

## 3. Functional Requirements

### FR-SPCH-FE-001: Cek Dukungan Browser & Izin Mikrofon (Status: Implemented)
- **Feature:** F-SPCH-01
- **Komponen UI Library:** `Card`, `Button`, `Badge`, `ProgressBar` / `Meter`, `Alert`.
- **State UI (5 State Wajib):**
  - *Initial:* Tombol `"Uji Mikrofon"` + penjelasan privasi (`"Rekaman suara tidak pernah disimpan."`).
  - *Loading:* Meminta izin browser (`navigator.mediaDevices.getUserMedia`).
  - *Error / Denied / Unsupported:* Tampilkan penjelasan ramah + badge `"Mode Teks Aktif"` (tidak pernah memblokir user lanjut wawancara).
  - *Success:* Tampilkan meter level mic real-time selama uji coba, lalu tombol `"Gunakan Mode Suara"` atau `"Pilih Mode Teks"`.
- **Hook:** `hooks/use-microphone.ts` (tidak menyebut nama vendor).
- **Acceptance:** `AC-SPCH-FE-001` — Penolakan izin mic tidak menghasilkan error crash dan langsung mengaktifkan mode teks.

### FR-SPCH-FE-002: Pemutaran TTS Pertanyaan & Ekstraksi Level Audio (Status: Implemented)
- **Feature:** F-SPCH-03, F-SPCH-06
- **Memakai API:** `API-SPCH-002` (`POST /api/speech/tts`)
- **Komponen UI Library:** `Button` (`"Dengarkan"`), `Badge` (`"Membacakan..."`), `Alert`, `Spinner`.
- **State UI:**
  - TTS dibacakan **otomatis** oleh interviewer tiap giliran (bukan hanya tombol putar ulang); `AudioContext` dibuat saat boot Room (setelah gestur pengguna memulai sesi) agar lolos autoplay policy Chrome, Edge, dan Firefox.
  - `useTtsSpeaker()` menyatukan sumber audio: blob dari BE, atau fallback `SpeechSynthesis` browser bila BE stub/gagal. Resolve saat suara selesai sehingga giliran berikutnya mulai setelah interviewer selesai bicara.
  - Audio blob URL dihubungkan ke `AnalyserNode` (`hooks/use-audio-level.ts`) untuk menghitung RMS per frame dan mengirim `level` (0–1) ke `Mascot`.
  - Bila `API-SPCH-002` gagal (`502`), pertanyaan tetap tampil sebagai teks dan user tetap dapat melanjutkan sesi (`BR-SPCH-004`).
- **Acceptance:** `AC-SPCH-FE-002` — Audio TTS memicu status `speaking` dan `level > 0` ke Maskot; kegagalan TTS tidak membatalkan wawancara.

### FR-SPCH-FE-003: Rekaman Jawaban Kontinu & Transkripsi Otomatis (Status: Implemented)
- **Feature:** F-SPCH-02, F-SPCH-04, F-SPCH-06, F-SPCH-07
- **Memakai API:** `API-SPCH-001` (`POST /api/speech/transcribe`)
- **Komponen UI Library:** `Badge`, `Spinner`, `Alert`; tanpa tombol rekam/hentikan (mode panggilan).
- **State UI:**
  - *Recording:* Mikrofon menyala terus-menerus. Tidak ada tombol rekam; rekaman dipotong otomatis saat jenjang diam `1.5 s` atau durasi `45 s` (VAD berbasis RMS, `lib/live-audio.ts`).
  - *Transcribing:* `phase` = `processing` → transkrip dikirim ke BE dan langsung di-submit ke jawaban; `pronunciation` dipakai untuk pop-up pengucapan.
  - *Segmen terlalu pendek:* `< 900 ms` bukan jawaban → dibuang, rekaman dilanjutkan tanpa request.
  - *Error (`502 PROVIDER_UNAVAILABLE`):* Tampilkan banner ramah; percakapan dilanjutkan tanpa penilaian suara dan tersedia jalur teks.
- **Acceptance:** `AC-SPCH-FE-003` — Tidak ada tombol rekam/kirim; segmen dipotong otomatis; tidak ada fitur putar ulang suara user sendiri.

---

## 4. Komponen, Hook & Struktur Folder

```text
components/speech/
  MicCheckCard.tsx        # Cek mic di Briefing
  TtsPlayButton.tsx       # Tombol putar TTS pertanyaan & Dengar contoh (pakai useTtsSpeaker)
hooks/
  use-microphone.ts
  use-audio-level.ts      # AudioContext + AnalyserNode -> level 0..1
  use-speech.ts           # useTranscribeAudio, usePlayTts, useTtsSpeaker
  use-live-call.ts        # Mode panggilan: mic + VAD + auto transcribe/submit + TTS otomatis
lib/live-audio.ts         # stepVad murni (ambang RMS, potong diam, batas durasi)
```

> **`VoiceRecorderBar.tsx` dihapus:** pada fase aktif Room tidak ada lagi alur rekam→edit→kirim; seluruhnya digantikan `hooks/use-live-call.ts`. Komponen ini satu-satunya pemakai di repo, jadi tidak ada sisa dependensi.

---

## 5. Mapping Error → Pesan UI

| Kode Error BE | HTTP | Perilaku & Pesan UI (Bahasa Indonesia) |
|---|---:|---|
| `VALIDATION_ERROR` | 400 | `"Format audio tidak didukung. Silakan gunakan input teks."` |
| `PAYLOAD_TOO_LARGE` | 413 | `"Rekaman terlalu panjang/besar. Silakan kirim jawaban lewat teks."` |
| `QUOTA_EXCEEDED` / `RATE_LIMITED` | 429 | `"Batas pemakaian suara tercapai. Lanjutkan wawancara menggunakan mode teks."` |
| `PROVIDER_UNAVAILABLE` | 502 | `"Layanan suara sedang tidak tersedia. Mode teks siap digunakan."` |

---

## 6. Verification Notes
`hooks/use-speech.ts` menyediakan stub transkrip statis dan silent audio fallback bila key Azure/ElevenLabs belum dikonfigurasi.

---

## 7. Edge Cases, Checklist & Open Issues
- **Edge Cases:** Pengguna mencabut izin mic di tengah sesi; user meninggalkan halaman saat `MediaRecorder` aktif (wajib `track.stop()` & `AudioContext.close()` saat unmount).
- **Checklist Implementasi:**
  - [ ] `MediaStream` dan `AudioContext` selalu dibersihkan saat unmount.
  - [ ] Tidak ada nama vendor (Azure/ElevenLabs) di komponen/hook FE.
  - [ ] Seluruh ikon berasal dari `iconoir-react`.
- HeroUI v3 dan `iconoir-react` sudah dipakai pada implementasi saat ini.

---

## 8. Kontrak DTO Bersama (`types/speech.ts`) & Copy Keys

```ts
export interface TranscribeResponseDTO {
  transcript: string;
  language: "en-US" | "de-DE" | "ja-JP";
  confidence: number;
  pronunciation: {
    available: boolean;
    prosodyStatus: "available" | "not_available";
    words: Array<{
      word: string;
      accuracyScore: number;
      status: "good" | "needs_practice";
    }>;
  };
}

export interface TtsRequest {
  text: string;
  targetLang: "en-US" | "de-DE" | "ja-JP";
  purpose: "question" | "pronunciation_example";
}
```

| Copy Key | Teks Default (Bahasa Indonesia) |
|---|---|
| `spch.mic.checkCta` | `"Uji Mikrofon"` |
| `spch.mic.deniedFallback` | `"Mikrofon tidak diizinkan. Mode Teks aktif—Anda tetap bisa berlatih penuh."` |
| `spch.call.micDenied` | `"Izin mikrofon ditolak atau mikrofon tidak tersedia."` |
| `spch.call.recorderMissing` | `"Perekam suara tidak tersedia di browser ini."` |
| `spch.call.providerDown` | `"Layanan suara sedang tidak tersedia. Percakapan dilanjutkan tanpa penilaian suara."` |
| `spch.tts.replayCta` | `"Dengarkan"` |

---

## 9. Perilaku Responsif & Standardisasi Codebase

| Breakpoint | Perilaku Layout |
|---|---|
| **Mobile (`360–414px`)** | Kontrol panggilan berupa bar bulat di bawah panggung; target sentuh tombol ≥ 44 px (`size-11`); bar boleh digulir horizontal bila tidak muat. |
| **Tablet (`768px`)** | Timer jawaban (`00:00 / 02:00`) sejajar di bar atas panggung; kontrol panggilan terpusat. |
| **Desktop (`1280px+`)** | `MicCheckCard` di `/briefing` tampil dengan meter level audio yang jelas dan tombol aksi berdampingan. |

- **Standardisasi Codebase:** Tidak ada nama vendor (Azure/ElevenLabs) di `components/speech/*` maupun `hooks/use-*.ts`; pemanggilan API hanya lewat `lib/api-client.ts`; seluruh ikon dari `iconoir-react`.
