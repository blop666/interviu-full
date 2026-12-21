# SRS SPCH — Backend
**Modul:** Suara (`SPCH`) · **Feature PRD:** F-SPCH-01—08 · **Versi:** 1.1
**Implementation Status:** Pending
**SRS FE terkait:** `docs/srs/fe/SRS_SPCH_FE.md`
**Sumber kebenaran:** `01_PRD.md` §3.7, §4 & §9, `00_PROJECT_CONTEXT.md` §6, `00_CODEBASE.md` §10

---

## 1. Ringkasan dan Alur (`WF-SPCH-001`)

Modul `SPCH` membungkus seluruh layanan suara di balik kontrak ternormalisasi (`lib/providers/{stt,pronunciation,tts}`):
- **STT (`SpeechToTextProvider`):** Azure AI Speech untuk `en-US`, `de-DE`, `ja-JP`.
- **Pronunciation Assessment (`PronunciationAssessmentProvider`):** Azure AI Speech sebagai pendamping; metrik tidak didukung (mis. `prosody` di `de-DE`/`ja-JP`) dikembalikan sebagai `"not_available"`.
- **TTS (`TextToSpeechProvider`):** ElevenLabs untuk membacakan pertanyaan interviewer dan tombol `"Dengar contoh"` kata pengucapan.
- **Prinsip privasi keras (`BR-SPCH-004`):** Audio hanya diproses di memori untuk STT/Pronunciation lalu dibuang; **tidak pernah disimpan** ke DB atau object storage.
- **Catatan UI (v1.1 — VAD Live Call):** Di `/room/[sessionId]`, `useLiveCall` memicu `POST /api/speech/transcribe` secara otomatis setiap selesai segmen bicara (VAD), dan `useTtsSpeaker` memicu `POST /api/speech/tts` (`purpose: "question"`) secara otomatis untuk setiap pertanyaan baru (dengan fallback otomatis ke `SpeechSynthesis` browser bila BE mengembalikan `502 PROVIDER_UNAVAILABLE`). Klip hening yang menghasilkan `400 VALIDATION_ERROR` ditangani tanpa memutus panggilan.

```text
Client (POST /api/speech/transcribe)
  → requireAuth() + consentGranted === true
  → cek ownership sessionId + cek kuota AI/speech (OPS)
  → validasi audio multipart (format, ukuran ≤ 10 MB)
  → panggil SpeechToTextProvider (Azure) di memori
  → jika assessPronunciation === true:
      - panggil PronunciationAssessmentProvider (Azure)
      - jika targetLang !== 'en-US' → set prosodyStatus = 'not_available'
      - simpan hanya metadata kata (tanpa audio!) ke pronunciation_results
  → bila provider gagal/timeout → 502 PROVIDER_UNAVAILABLE (FE turun ke mode teks)
```

---

## 2. Business Rules

### BR-SPCH-001: Azure untuk STT & Pronunciation *(ex BR-20)*
- Transkrip suara dan penilaian pengucapan dijalankan via adapter `lib/providers/stt` dan `lib/providers/pronunciation`.
- `prosody` hanya tersedia untuk `en-US`; untuk `de-DE` dan `ja-JP` wajib mengembalikan `"not_available"`.
- Kata yang salah dikenali STT (`confidence < 0.65`) tidak boleh otomatis divonis salah ucap.

### BR-SPCH-002: ElevenLabs untuk TTS *(ex BR-21)*
- Audio pertanyaan dan `"Dengar contoh"` kata dihasilkan lewat `lib/providers/tts` melalui endpoint server (kunci API tidak pernah dikirim ke browser).
- Untuk `purpose = 'pronunciation_example'`, gunakan cache memori/HTTP (`Cache-Control: private, max-age=3600`) agar pemutaran ulang kata yang sama tidak membebani kuota ElevenLabs (`RK-NEW-04`).

### BR-SPCH-003: Kontrak Provider Ternormalisasi *(ex BR-23)*
- Route Handler hanya mengenal interface `SpeechToTextProvider`, `PronunciationAssessmentProvider`, dan `TextToSpeechProvider` (bukan SDK vendor langsung).

### BR-SPCH-004: Audio Tidak Disimpan & Fallback ke Teks *(ex BR-25)*
- Buffer audio yang dikirim ke `/api/speech/transcribe` tidak pernah ditulis ke disk, filesystem, storage, atau DB.
- Bila provider speech gagal atau timeout, kembalikan `502 PROVIDER_UNAVAILABLE` sehingga FE otomatis turun ke mode teks tanpa membatalkan sesi wawancara.

---

## 3. Validation Rules

### VR-SPCH-001: Upload Audio Jawaban (`/api/speech/transcribe`)
- Format audio yang diizinkan: `audio/webm`, `audio/ogg`, `audio/wav`, `audio/mp4` (maks **10 MB**, `10_485_760` bytes).
- `targetLang`: `'en-US' | 'de-DE' | 'ja-JP'`.
- `sessionId`: UUID milik `authorizedUserId`.
- `turnNo`: integer `1..6`.

### VR-SPCH-002: Request TTS (`/api/speech/tts`)
- `text`: string trim, **1..1.200 karakter**.
- `targetLang`: `'en-US' | 'de-DE' | 'ja-JP'`.
- `purpose`: `'question' | 'pronunciation_example'`.

---

## 4. API

### API-SPCH-001: Transkrip Suara & Penilaian Pengucapan
- **Method dan route:** `POST /api/speech/transcribe`
- **Auth/Role/Ownership:** Wajib login + consent; cek `session.user_id === authorizedUserId` dan kuota AI/speech.
- **Request:** `multipart/form-data` (`audio`, `targetLang`, `sessionId`, `turnNo`, `assessPronunciation: boolean`).
- **Response (`200 OK` — `TranscribeResponseDTO`):**
```json
{
  "data": {
    "transcript": "I worked on a web project using React.",
    "language": "en-US",
    "confidence": 0.91,
    "pronunciation": {
      "available": true,
      "prosodyStatus": "available",
      "words": [
        { "word": "worked", "accuracyScore": 90, "status": "good" },
        { "word": "project", "accuracyScore": 62, "status": "needs_practice" }
      ]
    }
  },
  "meta": { "requestId": "req_01J..." }
}
```
- **Error Response (`502 Bad Gateway` — `PROVIDER_UNAVAILABLE`):**
```json
{
  "error": {
    "code": "PROVIDER_UNAVAILABLE",
    "message": "Layanan suara sedang tidak tersedia. Anda tetap dapat melanjutkan dengan mode teks.",
    "requestId": "req_01J..."
  }
}
```
- **Error mapping lengkap:** `400 VALIDATION_ERROR`, `401 UNAUTHENTICATED`, `404 NOT_FOUND`, `413 PAYLOAD_TOO_LARGE`, `429 QUOTA_EXCEEDED` / `RATE_LIMITED`, `502 PROVIDER_UNAVAILABLE`.
- **Timeout:** 15.000 ms.

### API-SPCH-002: Sintesis Suara Pertanyaan / Contoh Kata (TTS)
- **Method dan route:** `POST /api/speech/tts`
- **Auth/Role/Ownership:** Wajib login + consent; rate limit **20 req / 10 menit** untuk `pronunciation_example`.
- **Request Body (`TtsRequest`):** `{ "text": "project", "targetLang": "en-US", "purpose": "pronunciation_example" }`
- **Response (`200 OK`):** Stream binary `audio/mpeg` (dengan header `Cache-Control: private, max-age=3600` untuk `pronunciation_example`).
- **Error mapping:** `400 VALIDATION_ERROR`, `401 UNAUTHENTICATED`, `429 RATE_LIMITED`, `502 PROVIDER_UNAVAILABLE`.

---

## 5. Functional Requirements

### FR-SPCH-BE-001: Adapter STT & Pronunciation Tanpa Simpan Audio (Status: Pending)
- **Feature:** F-SPCH-02, F-SPCH-04, F-SPCH-05, F-SPCH-06, F-SPCH-07 · **Implements:** `API-SPCH-001`
- **Acceptance:** `AC-SPCH-BE-001` — Audio diproses di memori dan dibuang; `prosodyStatus = "not_available"` untuk `de-DE` & `ja-JP`; kegagalan vendor dipetakan ke `502 PROVIDER_UNAVAILABLE`.

### FR-SPCH-BE-002: Adapter TTS Server-Side (Status: Pending)
- **Feature:** F-SPCH-03, F-SPCH-05 · **Implements:** `API-SPCH-002`
- **Acceptance:** `AC-SPCH-BE-002` — Audio TTS dikembalikan dari server tanpa mengekspos `ELEVENLABS_API_KEY` ke client.

---

## 6. Data Model dan Migrasi

| Tabel | Kolom Utama | Index & Constraint |
|---|---|---|
| `pronunciation_results` | `id` (uuid PK), `answer_id` (uuid FK nullable → `answers.id` ON DELETE CASCADE), `session_id` (uuid FK → `sessions.id` ON DELETE CASCADE), `user_id` (uuid FK → `users.id` ON DELETE CASCADE), `turn_number` (int), `target_lang` (`varchar(10)`), `prosody_status` (`varchar(20)` enum `available` \| `not_available`), `words_json` (jsonb), `created_at` | Index `(session_id, turn_number)`, `(user_id, created_at)` |

---

## 7. Struktur Folder & DTO Bersama

```text
types/speech.ts
lib/providers/stt/           # SpeechToTextProvider + Azure adapter + stub
lib/providers/pronunciation/ # PronunciationAssessmentProvider + Azure adapter + stub
lib/providers/tts/           # TextToSpeechProvider + ElevenLabs adapter + stub
app/api/speech/transcribe/route.ts
app/api/speech/tts/route.ts
```

---

## 8. Edge Cases, Checklist & Open Issues (`[ISI]`)
- **Edge Cases:** Audio hening tanpa ucapan (STT mengembalikan transkrip kosong → `400 VALIDATION_ERROR` `"Suara tidak terdengar, silakan ulangi atau ketik teks"`), `DEMO_ONLY=true` membuat TTS/STT mengembalikan `502 PROVIDER_UNAVAILABLE` agar tidak memakan biaya.
- **Checklist Implementasi:**
  - [ ] Tidak ada `ELEVENLABS_API_KEY` atau `AZURE_SPEECH_KEY` yang dikirim ke client.
- **`[ISI]` TS-09 (Pola Akses Azure Speech):** Menggunakan Route Handler (`API-SPCH-001`) agar kunci permanen tetap di server.
- **`[ISI]` Uji Golden Set Ucapan Bebas (`01_PRD.md` §4):** Memastikan `completeness` tidak menyesatkan pada ucapan bebas.
- **`[ISI]` F-SPCH-08 (Timestamp TTS):** Berprioritas `Low` (Batch 5 Stretch).
