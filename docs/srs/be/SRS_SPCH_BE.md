# SRS SPCH — Backend
**Modul:** Suara (`SPCH`) · **Feature PRD:** F-SPCH-01—08 · **Versi:** 1.1
**Implementation Status:** Implemented (Batch 3 - `EXEC-010`; gate 23/23 hijau)
**SRS FE terkait:** `docs/srs/fe/SRS_SPCH_FE.md`
**Sumber kebenaran:** `01_PRD.md` §3.7, §4 & §9, `00_PROJECT_CONTEXT.md` §6, `00_CODEBASE.md` §10

> **Perubahan kontrak v1.0 → v1.1** (semua konsekuensi keputusan terkunci
> di `docs/04_BATCH3_PLAN.md`):
>
> 1. **K-1 — Pronunciation Assessment ditunda.** Adapter Azure tetap ada
>    (`lib/providers/pronunciation/`), tapi **dorman** selama
>    `AZURE_SPEECH_KEY` kosong. Kontrak respons tidak berubah: field
>    `pronunciation` tetap ada dengan nilai `available: false` +
>    `prosodyStatus: "not_available"`. Yang berubah hanya **nilai
>    default** (bukan lagi `available: true` dengan `words[]` terisi).
> 2. **K-2 — Voice `ja-JP`.** Edge memakai `ja-JP-KeitaNeural`; Azure
>    (nantinya) memakai `ja-JP-DaichiNeural`. Katalog Edge tidak punya
>    `ja-JP-DaichiNeural`. Kontrak API **tidak berubah**.
> 3. Kuota suara per pengguna ditambahkan
>    (`QUOTA_USER_SPEECH_SECONDS_PER_DAY`, default 900 detik/hari).
> 4. TTS punya cache memori per pengguna; header `X-Speech-Cache: HIT|MISS`
>    dan `X-Speech-Provider: azure|edge` ditambahkan.

---

## 1. Ringkasan dan Alur (`WF-SPCH-001`)

Modul `SPCH` membungkus seluruh layanan suara di balik kontrak ternormalisasi (`lib/providers/{stt,pronunciation,tts}`):
- **STT (`SpeechToTextProvider`):** **Groq Whisper** (`whisper-large-v3-turbo`) sebagai primer untuk `en-US`, `de-DE`, `ja-JP`; **Azure AI Speech** sebagai fallback.
- **Pronunciation Assessment (`PronunciationAssessmentProvider`):** Azure AI Speech sebagai pendamping; metrik tidak didukung (mis. `prosody` di `de-DE`/`ja-JP`) dikembalikan sebagai `"not_available"`.
- **TTS (`TextToSpeechProvider`):** **Azure AI Speech Neural** sebagai primer untuk membacakan pertanyaan interviewer dan tombol `"Dengar contoh"`; **Edge TTS** sebagai fallback saat kuota Azure habis.
- **Prinsip privasi keras (`BR-SPCH-004`):** Audio hanya diproses di memori untuk STT/Pronunciation lalu dibuang; **tidak pernah disimpan** ke DB atau object storage.

```text
Client (POST /api/speech/transcribe)
  → requireAuth() + consentGranted === true
  → cek ownership sessionId + cek kuota AI/speech (OPS)
  → validasi audio multipart (format, ukuran ≤ 4 MB; client wajib kompresi WebM/Opus)
  → panggil SpeechToTextProvider (Groq → fallback Azure) di memori
  → jika assessPronunciation === true:
      - panggil PronunciationAssessmentProvider (Azure)
      - jika targetLang !== 'en-US' → set prosodyStatus = 'not_available'
      - simpan hanya metadata kata (tanpa audio!) ke pronunciation_results
  → bila provider gagal/timeout → 502 PROVIDER_UNAVAILABLE (FE turun ke mode teks)
```

---

## 2. Business Rules

### BR-SPCH-001: Groq Whisper untuk STT, Azure untuk Pronunciation *(ex BR-20)*
- Transkrip suara dan penilaian pengucapan dijalankan via adapter `lib/providers/stt` dan `lib/providers/pronunciation`.
- **STT primer:** Groq Whisper `whisper-large-v3-turbo` (free tier 8 jam audio/hari, multi-bahasa). **STT fallback:** Azure AI Speech (free tier 5 jam/bulan).
- Groq Whisper melakukan auto-detect bahasa dari audio. `targetLang` adalah bahasa latihan, **bukan** instruksi terjemahan; request normal tidak mengirim parameter Whisper `language` atau prompt yang menyebut bahasa target. Pengecualian hanya repair format aksara Jepang: bila sesi `ja-JP` menghasilkan romaji/salah label, satu retry dengan petunjuk kana/kanji boleh dilakukan tanpa memaksa bahasa, dan hanya dipakai bila hasilnya mengandung kana/kanji. Respons boleh menyertakan `detectedLanguage` dan `languageMismatch`; ujaran bahasa lain tetap ditranskrip apa adanya (EXEC-025/026).
- **Pronunciation Assessment:** hanya lewat Azure AI Speech, dan hanya untuk `en-US`.
- `prosody` hanya tersedia untuk `en-US`; untuk `de-DE` dan `ja-JP` wajib mengembalikan `"not_available"`.
- Kata yang salah dikenali STT (`confidence < 0.65`) tidak boleh otomatis divonis salah ucap.

### BR-SPCH-002: Azure Neural TTS dengan Edge TTS sebagai Fallback *(ex BR-21)*
- Audio pertanyaan dan `"Dengar contoh"` kata dihasilkan lewat `lib/providers/tts` melalui endpoint server (kunci API tidak pernah dikirim ke browser).
- **Primer:** Azure AI Speech Neural — free tier 500.000 karakter/bulan (cukup untuk ± 500 sesi). **Fallback:** Edge TTS (tanpa kuota). ElevenLabs hanya opsional premium dan **tidak dipakai di MVP** (free tier hanya ± 8 sesi).
- **Voice interviewer** — satu jenis kelamin konsisten lintas bahasa: `en-US-AndrewNeural`, `de-DE-ConradNeural`, dan untuk Jepang **dua nama berbeda** (K-2): Edge `ja-JP-KeitaNeural`, Azure `ja-JP-DaichiNeural`. Katalog Edge **tidak punya** `ja-JP-DaichiNeural`, jadi memakai nama itu di Edge akan gagal. Nada interviewer diturunkan lewat SSML `<prosody rate="-10%" pitch="-2%">` agar tidak terdengar robot.
- Untuk `purpose = 'pronunciation_example'`, gunakan cache memori/HTTP (`Cache-Control: private, max-age=3600`) agar pemutaran ulang kata yang sama tidak membebani kuota provider (`RK-NEW-04`).
- **Cache memori per pengguna** (`lib/speech/tts-cache.ts`): TTL 1 jam, maksimum 200 entri, kunci = SHA-256 dari teks + bahasa + tujuan + id user. Audio cache **tidak pernah** ditulis ke disk.

### BR-SPCH-003: Kontrak Provider Ternormalisasi *(ex BR-23)*
- Route Handler hanya mengenal interface `SpeechToTextProvider`, `PronunciationAssessmentProvider`, dan `TextToSpeechProvider` (bukan SDK vendor langsung).

### BR-SPCH-004: Audio Tidak Disimpan & Fallback ke Teks *(ex BR-25)*
- Buffer audio yang dikirim ke `/api/speech/transcribe` tidak pernah ditulis ke disk, filesystem, storage, atau DB.
- Bila provider speech gagal atau timeout, kembalikan `502 PROVIDER_UNAVAILABLE` sehingga FE otomatis turun ke mode teks tanpa membatalkan sesi wawancara.

### BR-SPCH-005: Kompresi di Client & Batas 4 MB
- Batas body request Vercel adalah **4.5 MB**; karena itu rekaman jawaban dibatasi **4 MB** (`4_194_304` bytes) di sisi server.
- Client **wajib** merekam sebagai `audio/webm;codecs=opus` dengan bitrate ≈ 32 kbps, sehingga rekaman 120 detik ≈ 0,5 MB.
- Berkas yang melebihi 4 MB ditolak `413 PAYLOAD_TOO_LARGE` dengan pesan yang mengarahkan pengguna ke mode teks (bukan `VALIDATION_ERROR`, agar FE menampilkan copy yang tepat).
- Rantai fallback STT (Groq → Azure) dan TTS (Azure → Edge) dicoba otomatis sebelum mengembalikan `502`; fallback tidak boleh menggandakan biaya pemanggilan pada kondisi normal.

---

## 3. Validation Rules

### VR-SPCH-001: Upload Audio Jawaban (`/api/speech/transcribe`)
- Format audio yang diizinkan: `audio/webm` (disarankan `codecs=opus`), `audio/ogg`, `audio/wav`, `audio/mp4` (maks **4 MB**, `4_194_304` bytes).
- `targetLang`: `'en-US' | 'de-DE' | 'ja-JP'`.
- `sessionId`: UUID milik `authorizedUserId` (opsional bila pengujian suara mandiri di luar giliran wawancara).
- `turnNo`: integer `1..6` (wajib bila `sessionId` disertakan).
- Audio melebihi 4 MB → `413 PAYLOAD_TOO_LARGE` dengan pesan yang menyarankan mode teks.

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
- **Rantai fallback STT:** Groq Whisper dicoba lebih dulu; bila gagal/timeout, dicoba Azure AI Speech; bila keduanya gagal → `502 PROVIDER_UNAVAILABLE`.
- **Timeout:** 15.000 ms.

### API-SPCH-002: Sintesis Suara Pertanyaan / Contoh Kata (TTS)
- **Method dan route:** `POST /api/speech/tts`
- **Auth/Role/Ownership:** Wajib login + consent; rate limit **20 req / 10 menit** untuk `pronunciation_example`.
- **Request Body (`TtsRequest`):** `{ "text": "project", "targetLang": "en-US", "purpose": "pronunciation_example" }`
- **Response (`200 OK`):** Stream binary `audio/mpeg` (dengan header `Cache-Control: private, max-age=3600` untuk `pronunciation_example`).
- **Error mapping:** `400 VALIDATION_ERROR`, `401 UNAUTHENTICATED`, `429 RATE_LIMITED`, `502 PROVIDER_UNAVAILABLE`.
- **Rantai fallback TTS:** Azure AI Speech Neural dicoba lebih dulu; bila gagal/timeout, dicoba Edge TTS; bila keduanya gagal → `502 PROVIDER_UNAVAILABLE` (pertanyaan tetap tampil sebagai teks di FE).

---

## 5. Functional Requirements

### FR-SPCH-BE-001: Adapter STT & Pronunciation Tanpa Simpan Audio (Status: Implemented)
- **Feature:** F-SPCH-02, F-SPCH-04, F-SPCH-05, F-SPCH-06, F-SPCH-07 · **Implements:** `API-SPCH-001`
- **Acceptance:** `AC-SPCH-BE-001` — Audio diproses di memori dan dibuang; `prosodyStatus = "not_available"` untuk `de-DE` & `ja-JP`; kegagalan vendor dipetakan ke `502 PROVIDER_UNAVAILABLE`.

### FR-SPCH-BE-002: Adapter TTS Server-Side (Status: Implemented)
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
lib/providers/stt/           # SpeechToTextProvider + Groq (aktif) + Azure (dorman)
lib/providers/pronunciation/ # PronunciationAssessmentProvider + Azure (dorman, K-1)
lib/providers/tts/           # TextToSpeechProvider + Edge (aktif) + Azure (dorman) + token DRM
lib/speech/                  # validasi audio, kuota suara, cache TTS, tautan jawaban
app/api/speech/transcribe/route.ts
app/api/speech/tts/route.ts
```

---

## 8. Edge Cases, Checklist & Open Issues (`[ISI]`)
- **Edge Cases:** Audio hening tanpa ucapan (STT mengembalikan transkrip kosong → `400 VALIDATION_ERROR` `"Suara tidak terdengar, silakan ulangi atau ketik teks"`), `DEMO_ONLY=true` membuat TTS/STT mengembalikan `502 PROVIDER_UNAVAILABLE` agar tidak memakan biaya.
- **Checklist Implementasi:**
  - [x] Tidak ada `ELEVENLABS_API_KEY` atau `AZURE_SPEECH_KEY` yang dikirim ke client.
- **TS-09 (Pola Akses Azure Speech):** **SELESAI** — Route Handler (`API-SPCH-001`) agar kunci permanen tetap di server.
- **Paket Edge TTS (fallback TTS):** **DIPUTUSKAN (Batch 3)** — Endpoint Edge TTS bersifat *unofficial* (protokol reverse-engineered). Dicatat di `docs/EXECUTION_LOG.md` entri `EXEC-010` sesuai aturan allowlist `00_TECH_STACK.md` §3. **Tidak ada package npm baru** — memakai `WebSocket` bawaan Node (undici). Alternatif resmi: ElevenLabs (berbayar) atau menaikkan kuota Azure.
- **Stabilitas free tier:** kuota Groq dan Azure F0 dapat berubah sewaktu-waktu; `QUOTA_GLOBAL_SPEECH_SECONDS_PER_DAY` dan `QUOTA_SPEECH_SECONDS_PER_MONTH` wajib diverifikasi ulang setiap kali provider diganti. Angka Groq yang dipakai: 20 RPM, 2.000 permintaan/hari, 28.800 detik audio/hari, dan **setiap permintaan ditagih minimal 10 detik**.
- **K-1 (Pronunciation ditunda):** Azure Pronunciation Assessment hanya menerima **WAV PCM 16 kHz**, sedangkan rekaman browser berformat WebM/Opus. Menambah konverter audio di server berarti menambah dependensi + storage sementara - di luar Batch 3. Selama Azure kosong, hasilnya `available: false` + `prosodyStatus: "not_available"` (**bukan** skor 0, **bukan** error).
- **Confidence STT:** Groq/Whisper tidak mengirim `confidence`. Nilai turunan =
  `e^(avg_logprob) * (1 - no_speech_prob)`, dibatasi 0..1. Ini **heuristik**,
  bukan probabilitas kalibrasi. Aturan main tetap: `confidence < 0.65` tidak
  boleh dipakai untuk menghakimi pengucapan user.
- **`[ISI]` Uji Golden Set Ucapan Bebas (`01_PRD.md` §4):** Memastikan `completeness` tidak menyesatkan pada ucapan bebas.
- **`[ISI]` F-SPCH-08 (Timestamp TTS):** Berprioritas `Low` (Batch 5 Stretch).
