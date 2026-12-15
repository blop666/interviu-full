# 04 - Rencana Batch 3: Suara (SPCH)

**Status:** Selesai - gate **23/23** hijau (20 pemeriksaan API + test + lint +
build; lihat `docs/EXECUTION_LOG.md` entri `EXEC-010`).
**Tanggal:** 2026-12-15
**Owner:** BE
**SRS:** `docs/srs/be/SRS_SPCH_BE.md`, `docs/srs/fe/SRS_SPCH_FE.md`

---

## 1. Tujuan

Menambahkan lapisan suara ke InterviU:

1. **TTS** - membacakan pertanyaan interviewer (dan "Dengar contoh").
2. **STT** - mengubah rekaman jawaban menjadi teks yang bisa diedit user.
3. **Penilaian pengucapan** - hanya `en-US`, dan **hanya** kalau
   penyedia yang mendukungnya benar-benar terkonfigurasi.

Satu aturan yang lebih penting dari semua fitur di atas:

> **Mode teks tidak boleh pernah regresi.** Setiap kegagalan suara harus
> berakhir sebagai `502 PROVIDER_UNAVAILABLE` yang membuat FE turun ke
> input teks, bukan sebagai sesi yang rusak.

Maskot (MASC) **tidak** termasuk Batch 3 - itu 100% pekerjaan FE.

---

## 2. Batasan Biaya

Target: **$0**.

| Kebutuhan | Pilihan $0 |-status |
|---|---|---|
| STT | Groq Whisper `whisper-large-v3-turbo` (free tier) | Dipakai |
| TTS | Edge TTS (endpoint unofficial, tanpa kunci API) | Dipakai |
| Pronunciation | Azure Pronunciation Assessment (butuh akun berbayar) | **Ditunda** (K-1) |

Belanja cadangan kalau free tier habis (dari `docs/02_BATCH_ROADMAP.md` §10):
Groq STT $0.04/jam, Azure TTS $15/M karakter. Pronunciation $0.30/jam -
itulah alasan penundaan di K-1.

---

## 3. Keputusan yang Dikunci

| Kode | Keputusan | Alasan |
|---|---|---|
| **K-1** | Pronunciation Assessment **ditunda** (adapter tetap ditulis, tapi dormant). `pronunciation.available = false` untuk semua bahasa; laporan menampilkan "tidak tersedia", bukan skor 0. | Endpoint Azure hanya menerima WAV PCM 16 kHz; rekaman browser (WebM/Opus) tidak bisa dikirim tanpa konverter audio di server - tidak ada tempat untuk itu di Batch 3. Biaya $0.30/jam juga tidak masuk akal untuk lomba. |
| **K-2** | Edge memakai `ja-JP-KeitaNeural`; Azure (nantinya) memakai `ja-JP-DaichiNeural`. Kontrak API tidak berubah. | Katalog Edge **tidak punya** `ja-JP-DaichiNeural`. Katalog Azure lengkap. Verifikasi live: `ja-JP-KeitaNeural` berhasil (27 360 byte MP3). |
| **K-3** | `GROQ_API_KEY` diisi di `.env.local`; `AZURE_SPEECH_KEY` / `AZURE_SPEECH_REGION` **kosong**. | Semua keputusan diambil tanpa akun Azure, sesuai permintaan pemilik repo. |
| **K-4** | Rencana ini ditulis sebagai file nyata (`docs/04_BATCH3_PLAN.md`), bukan hanya di percakapan. | "Terdokumentasi semua" adalah syarat Batch 3. |

Catatan jujur untuk proposal: **InterviU tidak menjanjikan skor pengucapan.**
Yang dijanjikan adalah transkripsi suara + contoh pronunciation dari TTS.

---

## 4. Aturan Kerja (R) yang Dipilih

| Kode | Aturan | Alasan |
|---|---|---|
| **R-1** | TTS dulu, STT setelah. | TTS lebih murah dan lebih mudah diverifikasi; STT butuh fixture audio. |
| **R-2** | Adapter Azure (TTS + STT + pronunciation) **sudah ditulis sekarang** meski dorman. | Mengisi kunci Azure = aktif, tanpa perubahan kode. |
| **R-3** | Ada pre-flight `npm run speech:smoke`. | Jaring pengaman sebelum gate penuh; mendeteksi provider mati dalam ~10 detik. |
| **R-4** | "Audio tidak pernah disimpan" dijaga **secara teknis**, bukan hanya di dokumen. | Penjaga otomatis di `tests/speech-guardrails.test.ts`: tidak ada impor `fs`, tidak ada `writeFile`, tidak ada kolom audio di skema DB. |
| **R-5** | Tidak menjanjikan pronunciation di proposal. | K-1. |
| **R-6** | Tiap fase ditutup dengan `typecheck && lint && test` hijau; gate menyertakan regresi mode teks. | Konsistensi dengan Batch 1-2. |

---

## 5. Arsitektur

```text
app/api/speech/tts/route.ts          -> lib/providers/tts/index.ts   (rantai)
app/api/speech/transcribe/route.ts   -> lib/providers/stt/index.ts   (rantai)
                                          lib/providers/pronunciation/index.ts
```

Rantai:

```text
TTS: Azure Neural  ->  Edge TTS  ->  502 PROVIDER_UNAVAILABLE
STT: Groq Whisper  ->  Azure AI Speech  ->  502 PROVIDER_UNAVAILABLE
```

Aturan rantai:

- Azure hanya dipanggil kalau `isConfigured()` (kunci terisi), jadi kuota
  Azure F0 tidak terpakai pada kondisi normal.
- Edge hanya dipanggil kalau Azure gagal - jadi saat Azure aktif, Edge
  tidak menambah biaya.
- Kegagalan semua penyedia -> `HttpError("PROVIDER_UNAVAILABLE")` -> HTTP 502.
  **Bukan** 500 (itu bug server) dan **bukan** 400 (itu salah input user).

### 5.1 Adapter

| File | Isi |
|---|---|
| `lib/providers/tts/types.ts` | `TextToSpeechProvider` + `TtsProviderError` |
| `lib/providers/tts/voices.ts` | SSML, pemetaan voice, estimasi durasi MP3 |
| `lib/providers/tts/azure.ts` | Azure Neural via REST (dorman) |
| `lib/providers/tts/edge.ts` | Edge TTS via WebSocket (aktif) |
| `lib/providers/tts/edge-drm.ts` | Pembuat token `Sec-MS-GEC` v2 |
| `lib/providers/stt/types.ts` | `SpeechToTextProvider` + turunan keyakinan |
| `lib/providers/stt/groq.ts` | Groq Whisper (aktif) |
| `lib/providers/stt/azure.ts` | Azure AI Speech (dorman) |
| `lib/providers/pronunciation/types.ts` | Kontrak + `not_available` yang jujur |
| `lib/providers/pronunciation/azure.ts` | Azure Pronunciation (dorman) |

### 5.2 Token `Sec-MS-GEC` (Edge TTS)

Layanan TTS Edge menolak koneksi tanpa token DRM. Token harus dihitung
dengan cara **persis sama** seperti implementasi upstream (`rany2/edge-tts`).

Tiga jebakan yang sudah ditemukan dan tertangani:

1. Fungsi SHA-256 di upstream **bukan** SHA-256 standar - register
   dirotasi di dalam blok 8 ronde. Implementasi di `edge-drm.ts` adalah
   transliterasi verbatim; mengganti ronde dengan SHA-256 standar akan
   menghasilkan token yang ditolak layanan (401).
2. Konstanta upstream punya typo `0xcd2e1a0a`; nilai yang benar
   `0xcd2e1e0a`.
3. Perkalian 32-bit harus pakai `Math.imul`, bukan `*` biasa.

Acuan byte-per-byte ada di `tests/speech-edge-drm.test.ts`:

```text
salt : 1341169920000000006A5AA1D4EAFF4E9FB37E23D68491D6F4
token: 723A6EBC411B23BB-214991EA6B1E401F3D777A699DDDEE75E29740EA7A5DCD1007366FA1090DD267
```

**Tidak ada paket npm baru.** `WebSocket` bawaan Node (undici) ternyata
mengirim header kustom (`Origin`, `User-Agent`, `Cookie`) - sudah
dibuktikan terhadap server penangkap lokal. Yang tidak tersedia adalah
**typing** untuk opsi `headers`, jadi bentuk socket ditulis manual di
`edge.ts`.

### 5.3 Format audio Edge

Hanya satu format yang benar-benar didukung layanan cloud:

```text
audio-24khz-48kbitrate-mono-mp3
```

Format lain (`riff-24khz-16bit-mono-pcm`, `raw-...`,
`audio-24khz-96kbitrate-mono-mp3`, `webm-24khz-16bit-mono-opus`,
`webm-24khz-48kbitrate-mono-opus`) semuanya menghasilkan 0 byte audio.

Karena itu durasi TTS bisa dihitung **eksak**, bukan perkiraan:
`durasi = byte * 8 / 48000` (MP3 CBR 48 kbps mono).

### 5.4 Keyakinan transkripsi (STT)

Groq/Whisper tidak mengirim `confidence` langsung, tetapi mengirim
`avg_logprob` dan `no_speech_prob`. Kombinasi yang dipakai:

```text
confidence = e^(avg_logprob) * (1 - no_speech_prob)
```

Nilai ini adalah **heuristik turunan**, bukan probabilitas kalibrasi.
Dokumen ini menyebutkannya eksplisit supaya tidak diklaim lebih dari
kemampuannya.

Aturan main: **keyakinan < 0.65 tidak boleh dipakai untuk menghakimi
pengucapan user**. Transkrip dengan keyakinan rendah tetap dikembalikan
supaya user bisa memeriksa dan mengeditnya.

Nilai live dari fixture: `avg_logprob -0.169` -> `0.845`.

---

## 6. Kontrak API

### 6.1 `POST /api/speech/tts`

Request (JSON):

```json
{ "text": "...", "targetLang": "en-US", "purpose": "question" }
```

Response: **binary `audio/mpeg`** (bukan envelope JSON), header:

```text
Content-Type: audio/mpeg
Cache-Control: private, max-age=3600   (pronunciation_example)
Cache-Control: private, no-store        (question)
X-Speech-Provider: azure | edge
X-Speech-Cache: HIT | MISS
```

Batas: `text` maksimal 1200 karakter. Rate limit 20 permintaan / 10 menit
untuk `pronunciation_example`, 60 / 10 menit untuk `question`.

Cache in-memory per pengguna (kunci = hash SHA-256 dari teks + bahasa +
tujuan + id user). Karena Edge tidak menagih kuota, cache mainly
menghemat kuota Azure ketika kuncinya diisi. Audio cache **tidak pernah**
ditulis ke disk.

### 6.2 `POST /api/speech/transcribe`

Request (multipart):

```text
audio              (file, <= 4 MB, audio/webm|ogg|wav|mp4)
sessionId          (uuid)
turnNo             (1..6)
targetLang         (en-US | de-DE | ja-JP)
assessPronunciation ("true" | "false")
```

Response 200:

```json
{
  "data": {
    "transcript": "...",
    "language": "en-US",
    "confidence": 0.845,
    "pronunciation": {
      "available": false,
      "prosodyStatus": "not_available",
      "words": []
    }
  }
}
```

Peta galat:

| Situasi | HTTP | Kode |
|---|---|---|
| Tidak masuk | 401 | `UNAUTHENTICATED` |
| MIME audio tidak didukung | 400 | `VALIDATION_ERROR` |
| Berkas kosong | 400 | `VALIDATION_ERROR` |
| Berkas > 4 MB | 413 | `PAYLOAD_TOO_LARGE` |
| Sesi milik orang lain / tidak ada | 404 | `NOT_FOUND` |
| Transkrip kosong | 400 | `VALIDATION_ERROR` ("Suara tidak terdengar, silakan ulangi atau ketik teks.") |
| Semua penyedia gagal | 502 | `PROVIDER_UNAVAILABLE` |
| Kuota habis | 429 | `QUOTA_EXCEEDED` |
| Rate limit | 429 | `RATE_LIMITED` |

---

## 7. Kuota Suara

`usage_counters.speech_seconds` **sudah ada** sejak Batch 1 (belum
dipakai). Batch 3 mengisinya lewat tiga bucket:

| Bucket | `scope_key` | `date_wib` | Batas | Default |
|---|---|---|---|---|
| Per pengguna per hari | `<user_id>` | `YYYY-MM-DD` | `QUOTA_USER_SPEECH_SECONDS_PER_DAY` | 900 (15 menit) |
| Global per hari | `global:speech:daily` | `YYYY-MM-DD` | `QUOTA_GLOBAL_SPEECH_SECONDS_PER_DAY` | 28 800 (8 jam) |
| Global per bulan | `global:speech:monthly` | `YYYY-MM` | `QUOTA_SPEECH_SECONDS_PER_MONTH` | 18 000 (5 jam) |

Batas global per hari mengikuti free tier Groq (28 800 detik audio/hari);
batas global per bulan mengikuti Azure F0 (5 jam/bulan).

Pola SQL-nya memakai helper yang sama dengan kuota lain
(`buildQuotaIncrementSql` di `lib/quota/usage.ts`), termasuk **cast
`::int` yang wajib** - tanpa cast, PostgreSQL membandingkan parameter
untyped secara leksikografis dan kuota ditolak jauh sebelum batasnya.

### 7.1 Env var baru

Satu env var baru ditambahkan di Batch 3:

```text
QUOTA_USER_SPEECH_SECONDS_PER_DAY   default 900
```

Alasannya: tanpa batas per pengguna, satu akun bisa menghabiskan seluruh
kuota global harian Groq dan mematikan STT untuk semua pengguna.
Nama env **tidak diubah** dari daftar yang disepakati.

---

## 8. Skema Database

Migrasi `drizzle/0003_batch3_speech.sql`:

- `pronunciation_results.answer_id` -> **nullable**.
- Tambah `session_id`, `user_id`, `turn_number`.
- Tambah `target_lang` (default `en-US`).
- Tambah `prosody_status` (default `not_available`).
- Index baru: `(session_id, turn_number)` dan `(user_id, created_at)`.

Kenapa `answer_id` jadi nullable: penilaian pengucapan terjadi **sebelum**
jawaban dikirim (audio harus dianalisis saat masih di tangan user), jadi
baris `answers` belum ada. Penautan dilakukan belakangan lewat
`linkPronunciationToAnswer()` di `lib/speech/pronunciation.ts`, yang dipanggil
dari route jawaban.

**Tidak ada kolom audio, tidak ada tabel audio, tidak ada object storage.**

---

## 9. Gate Keluar Batch 3 (20 pemeriksaan API + 3 pemeriksaan tooling)

Jalankan:

```bash
npm run dev -- --port 3100
GATE_BASE=http://localhost:3100 npm run gate:batch3
```

| # | Pemeriksaan | Hasil yang diharapkan |
|---|---|---|
| 1 | `GET /api/health` | `stt` + `tts` = `configured`, `pronunciation` = `not_configured` |
| 2 | TTS `en-US` | 200, `audio/mpeg`, MP3 valid, > 1 000 byte |
| 3 | TTS `de-DE` | 200, MP3 valid |
| 4 | TTS `ja-JP` | 200, MP3 valid |
| 5 | TTS teks > 1200 karakter | 400 `VALIDATION_ERROR` |
| 6 | TTS tanpa login | 401 `UNAUTHENTICATED` |
| 7 | Permintaan TTS identik | `MISS` lalu `HIT` (1 panggilan penyedia) |
| 8 | STT WebM/Opus | 200, transkrip tidak kosong, keyakinan >= 0.65 |
| 9 | STT berkas > 4 MB | 413 `PAYLOAD_TOO_LARGE` |
| 10 | STT MIME salah | 400 `VALIDATION_ERROR` |
| 11 | STT tanpa login | 401 `UNAUTHENTICATED` |
| 12 | STT sesi milik orang lain | 404 `NOT_FOUND` (bukan 403) |
| 13 | STT `de-DE` + pronunciation | 200, `prosodyStatus = "not_available"` |
| 14 | STT `en-US` + pronunciation | 200, hasil jujur (`not_available`) |
| 15 | Penyedia gagal (rekaman rusak) | 502 `PROVIDER_UNAVAILABLE` |
| 16 | Mode teks setelah 502 | 201 + `nextTurnPending = true` |
| 17 | Tidak ada audio tersimpan | 0 kolom audio, `pronunciation_results` kosong |
| 18 | Penghitung kuota suara | harian + bulanan naik |
| 19 | Kuota habis | 429 `QUOTA_EXCEEDED` |
| 20 | Rate limit TTS | 429 `RATE_LIMITED` (20/10 menit) |

Tambahan: `npm run test`, `npm run lint`, `npm run build` harus hijau
(dilewati bila memakai `--api-only`). Total gate = **23/23**.

Fixture audio: `tests/fixtures/sample-speech.webm` (WebM/Opus, 24 detik,
Inggris, public domain - lihat `tests/fixtures/README.md`).

---

## 10. Batas Batch 3 yang Diketahui

1. **Tidak ada skor pengucapan.** K-1. Adapter-nya ada, tapi dorman.
2. **Edge TTS endpoint unofficial.** Protokol hasil reverse engineering.
   Kalau berubah, TTS fallback ikut mati - mode teks tetap hidup
   (mitigasi di `docs/02_BATCH_ROADMAP.md` §6.5).
3. **Tidak ada streaming TTS.** Seluruh audio dibuat dulu, lalu dikirim.
   Untuk pertanyaan pendek ini cukup.
4. **Kuota suara tidak dikembalikan ke FE.** Endpoint ringkasan kuota
   suara belum ada; itu pekerjaan Batch 4 (`GET /api/usage`).
5. **FE belum ada di repo ini.** Repository ini berisi backend. Komponen
   mikrofon, `MediaRecorder`, dan pemutar audio adalah pekerjaan
   pasangan FE.

---

## 11. Referensi

| Dokumen | Dipakai untuk |
|---|---|
| `docs/srs/be/SRS_SPCH_BE.md` | Kontrak BE (BR-SPCH-001..005, API-SPCH-001/002) |
| `docs/srs/fe/SRS_SPCH_FE.md` | Batas 4 MB, WebM/Opus, pemetaan galat ke UI |
| `docs/02_BATCH_ROADMAP.md` §6 | Rencana batch, gate, tabel risiko |
| `docs/00_TECH_STACK.md` §3, §4 | Allowlist paket, tabel env |
| `docs/EXECUTION_LOG.md` `EXEC-010` | Bukti eksekusi & keputusan |
