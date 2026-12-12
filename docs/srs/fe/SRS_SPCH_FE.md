# SRS SPCH — Frontend
**Modul:** Suara (`SPCH`) · **Feature PRD:** F-SPCH-01—08 · **Versi:** 1.0
**Implementation Status:** Pending — Stub BE
**SRS BE terkait:** `docs/srs/be/SRS_SPCH_BE.md`
**Sumber kebenaran:** `01_PRD.md` §3.7, `00_TECH_STACK.md` §6, `00_CODEBASE.md` §8 & §10

---

## 1. Ringkasan dan Layar

Modul `SPCH` bersifat tertanam di **Briefing** (`H4` — cek mikrofon), **Ruang Wawancara** (`H5` — putar TTS pertanyaan, rekam jawaban suara, hitung `AnalyserNode` untuk Maskot), dan **Laporan** (`H6/H7` — tombol `"Dengar contoh"` kata pengucapan).

| Layar | Kode | Rute | Peran `SPCH` |
|---|---|---|---|
| Briefing | H4 | `/briefing/[sessionId]` | Cek dukungan `MediaRecorder`/`getUserMedia` & izin mikrofon; fallback ke mode teks |
| Ruang Wawancara | H5 | `/room/[sessionId]` | Putar TTS pertanyaan (`AudioContext`), rekam jawaban, kirim ke STT |
| Laporan | H6/H7 | `/report/[sessionId]` | Tombol `"Dengar contoh"` suara model TTS |

### Alur UX Utama
```text
Briefing (H4): klik "Cek Mikrofon"
  ├─ Izin diberikan → tampilkan meter level mic → siap mode suara
  └─ Ditolak / Tidak didukung → tampilkan Alert ramah → aktifkan "Mode Teks" (sesi tetap jalan)

Ruang Wawancara (H5):
  ├─ AudioContext dimulai dari klik tombol "Mulai Wawancara"
  ├─ Pertanyaan dibacakan TTS → AnalyserNode kirim level (0..1) ke Mascot
  └─ Klik "Rekam Jawaban" → Timer (maks 120s) → klik "Selesai" → POST /api/speech/transcribe
        ├─ Sukses → transkrip masuk ke AnswerComposer untuk diperiksa/diedit sebelum kirim
        └─ Gagal (502) → Alert ramah + fokus ke AnswerComposer (mode teks)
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

### FR-SPCH-FE-001: Cek Dukungan Browser & Izin Mikrofon (Status: Pending — Stub BE)
- **Feature:** F-SPCH-01
- **Komponen UI Library:** `Card`, `Button`, `Badge`, `ProgressBar` / `Meter`, `Alert`.
- **State UI (5 State Wajib):**
  - *Initial:* Tombol `"Uji Mikrofon"` + penjelasan privasi (`"Rekaman suara tidak pernah disimpan."`).
  - *Loading:* Meminta izin browser (`navigator.mediaDevices.getUserMedia`).
  - *Error / Denied / Unsupported:* Tampilkan penjelasan ramah + badge `"Mode Teks Aktif"` (tidak pernah memblokir user lanjut wawancara).
  - *Success:* Tampilkan meter level mic real-time selama uji coba, lalu tombol `"Gunakan Mode Suara"` atau `"Pilih Mode Teks"`.
- **Hook:** `hooks/use-microphone.ts` (tidak menyebut nama vendor).
- **Acceptance:** `AC-SPCH-FE-001` — Penolakan izin mic tidak menghasilkan error crash dan langsung mengaktifkan mode teks.

### FR-SPCH-FE-002: Pemutaran TTS Pertanyaan & Ekstraksi Level Audio (Status: Pending — Stub BE)
- **Feature:** F-SPCH-03, F-SPCH-06
- **Memakai API:** `API-SPCH-002` (`POST /api/speech/tts`)
- **Komponen UI Library:** `Button` (`"Putar Ulang Pertanyaan"`), `Badge` (`"Membacakan..."`), `Alert`, `Spinner`.
- **State UI:**
  - `AudioContext` dimulai dari gestur klik pengguna (`"Mulai Wawancara"`) agar lolos autoplay policy Chrome, Edge, dan Firefox.
  - Audio blob URL dihubungkan ke `AnalyserNode` (`hooks/use-audio-level.ts`) untuk menghitung RMS per frame dan mengirim `level` (0–1) ke `Mascot`.
  - Bila `API-SPCH-002` gagal (`502`), pertanyaan tetap tampil sebagai teks dan user tetap dapat melanjutkan sesi (`BR-SPCH-004`).
- **Acceptance:** `AC-SPCH-FE-002` — Audio TTS memicu status `speaking` dan `level > 0` ke Maskot; kegagalan TTS tidak membatalkan wawancara.

### FR-SPCH-FE-003: Rekam Jawaban Suara & Transkripsi (Status: Pending — Stub BE)
- **Feature:** F-SPCH-02, F-SPCH-04, F-SPCH-06, F-SPCH-07
- **Memakai API:** `API-SPCH-001` (`POST /api/speech/transcribe`)
- **Komponen UI Library:** `Button` (Rekam / Hentikan), `Badge`, `Spinner`, `Alert`, plus adaptasi `timer`.
- **State UI:**
  - *Recording:* Tampilkan timer berjalan (`00:00 / 02:00` dengan `tabular-nums`), berhenti otomatis pada 120 detik, dan tombol `"Selesai Bicara"`.
  - *Transcribing:* Tampilkan `Spinner` `"Mengubah suara ke teks..."`. Hasil transkrip dimasukkan ke `AnswerComposer` agar user dapat memeriksa/mengedit sebelum menekan `"Kirim Jawaban"`.
  - *Error (`502 PROVIDER_UNAVAILABLE`):* Tampilkan `Alert` dan fokuskan ke input teks manual.
- **Acceptance:** `AC-SPCH-FE-003` — Rekaman berhenti otomatis di 120 detik; transkrip dapat diedit sebelum submit; tidak ada fitur putar ulang suara user sendiri.

---

## 4. Komponen, Hook & Struktur Folder

```text
components/speech/
  MicCheckCard.tsx        # Cek mic di Briefing
  VoiceRecorderBar.tsx    # Kontrol rekam & timer di Ruang Wawancara
  TtsPlayButton.tsx       # Tombol putar TTS pertanyaan & Dengar contoh
hooks/
  use-microphone.ts
  use-audio-level.ts      # AudioContext + AnalyserNode -> level 0..1
  use-speech.ts           # useTranscribeAudio, usePlayTts
```

---

## 5. Mapping Error → Pesan UI

| Kode Error BE | HTTP | Perilaku & Pesan UI (Bahasa Indonesia) |
|---|---:|---|
| `VALIDATION_ERROR` | 400 | `"Format audio tidak didukung. Silakan gunakan input teks."` |
| `PAYLOAD_TOO_LARGE` | 413 | `"Rekaman terlalu panjang/besar. Silakan kirim jawaban lewat teks."` |
| `QUOTA_EXCEEDED` / `RATE_LIMITED` | 429 | `"Batas pemakaian suara tercapai. Lanjutkan wawancara menggunakan mode teks."` |
| `PROVIDER_UNAVAILABLE` | 502 | `"Layanan suara sedang tidak tersedia. Mode teks siap digunakan."` |

---

## 6. Fixture Stub (bila BE belum `Done`)
`hooks/use-speech.ts` menyediakan stub transkrip statis dan silent audio fallback bila key Azure/ElevenLabs belum dikonfigurasi.

---

## 7. Edge Cases, Checklist & Open Issues (`[ISI]`)
- **Edge Cases:** Pengguna mencabut izin mic di tengah sesi; user meninggalkan halaman saat `MediaRecorder` aktif (wajib `track.stop()` & `AudioContext.close()` saat unmount).
- **Checklist Implementasi:**
  - [ ] `MediaStream` dan `AudioContext` selalu dibersihkan saat unmount.
  - [ ] Tidak ada nama vendor (Azure/ElevenLabs) di komponen/hook FE.
  - [ ] Seluruh ikon berasal dari `iconoir-react`.
- **`[ISI]` TS-05 & TS-06:** Menunggu konfirmasi final HeroUI v3 & `iconoir-react`.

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
| `spch.record.startCta` | `"Rekam Jawaban"` |
| `spch.record.stopCta` | `"Selesai Bicara"` |
| `spch.tts.replayCta` | `"Putar Ulang Pertanyaan"` |

---

## 9. Perilaku Responsif & Standardisasi Codebase

| Breakpoint | Perilaku Layout |
|---|---|
| **Mobile (`360–414px`)** | `VoiceRecorderBar` menyatu rapi di atas/dalam toolbar `AnswerComposer` dengan target sentuh tombol rekam ≥ 48 px. |
| **Tablet (`768px`)** | Timer dan kontrol rekam sejajar horizontal (`flex items-center gap-3`). |
| **Desktop (`1280px+`)** | `MicCheckCard` di `/briefing` tampil dengan meter level audio yang jelas dan tombol aksi berdampingan. |

- **Standardisasi Codebase:** Tidak ada nama vendor (Azure/ElevenLabs) di `components/speech/*` maupun `hooks/use-*.ts`; pemanggilan API hanya lewat `lib/api-client.ts`; seluruh ikon dari `iconoir-react`.
