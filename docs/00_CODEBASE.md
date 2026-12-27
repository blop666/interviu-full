# InterviU — FE/BE Codebase Standard

**Versi:** 1.1
**Tanggal:** 27 Desember 2026
**Status:** Wajib untuk seluruh modul SRS. Struktur monorepo sudah terimplementasi; status fitur terbaru ada di `docs/00_SRS_INDEX.md`.
**Rujukan:** `00_PROJECT_CONTEXT.md`, `01_PRD.md`, `00_TECH_STACK.md`

---

## 1. Stack yang Disepakati (ringkas)

| Layer | Standar |
|---|---|
| Language | TypeScript strict |
| Framework | Next.js App Router, React 19 |
| Styling | Tailwind CSS 4, token CSS di `app/globals.css` |
| Server state | `@tanstack/react-query`, satu QueryClient per browser |
| API | Route Handlers di `app/api/**/route.ts` |
| Database | PostgreSQL + Drizzle ORM, migrasi `drizzle/*.sql` |
| Auth | Session cookie custom di `lib/auth/session.ts`; **tanpa library pihak ketiga** (TS-02) |
| AI dan Speech | Hanya lewat adapter di `lib/providers/**` |
| Validation | **Zod** untuk boundary validation; aturan domain di `lib/domain` (TS-07) |
| HTTP FE | `lib/api-client.ts`; tidak boleh fetch tersebar |
| Alias | `@/*` |
| Quality gate | `npm run lint`, `npm run build`, test runnable untuk logika non-trivial |

---

## 2. Struktur Repository (terimplementasi - monorepo FE+BE)

> **Keputusan K-MONO-01 (24 Des 2026):** FE dan BE digabung ke **satu repo**
> dan **satu aplikasi Next.js** (root repo = root app). Konsekuensinya:
> (1) tidak ada CORS karena FE dan BE same-origin; (2) cookie sesi
> `interviu_session` aman tanpa perlu `SameSite=None`; (3) `types/` menjadi
> **satu sumber kebenaran** DTO sehingga mismatch kontrak hilang secara
> struktural, bukan karena disiplin manual; (4) **satu project Vercel** untuk
> dua sisi, cukup satu domain `*.vercel.app` dan satu set environment variable.

```text
app/
  (public)/
    page.tsx                  # landing (H1)
    login/  register/         # H12
    contoh/                   # Sesi Contoh
    orbs/                     # Galeri status agent (noindex)
  (app)/
    home/                     # H13
    setup/                    # H2
    understand/[sessionId]/   # H3
    briefing/[sessionId]/     # H4
    room/[sessionId]/         # H5
    report/[sessionId]/       # H6, review H7
    career/                   # H8
    history/                  # H9
    privacy/                  # H10
    settings/                 # H14
  api/[domain]/route.ts
  providers.tsx
components/
  ui/                         # primitive reusable
  mascot/                     # satu-satunya tempat mengimpor robot-heads & visi-react
  [module]/                   # UI per fitur
hooks/
  use-[resource].ts           # TanStack Query hooks
  use-audio-level.ts
  use-live-call.ts           # Mode panggilan Room: mic + VAD + auto transcribe/submit + TTS otomatis
  use-mascot-state.ts
  use-microphone.ts
  use-speech.ts              # useTranscribeAudio, usePlayTts, useTtsSpeaker
lib/
  api-client.ts
  live-audio.ts              # stepVad murni (ambang RMS, potong diam, batas durasi)
  query-client.ts
  query-keys.ts
  env.ts
  http.ts
  auth/
  db/schema.ts
  domain/[module].ts          # schema + validasi domain (permukaan kontrak bersama)
  scoring/                    # agregasi skor (kode, bukan LLM)
  verification/               # verifikasi kutipan koreksi
  providers/
    llm/  stt/  pronunciation/  tts/
types/
  api.ts                      # ApiSuccess, ApiError
  [module].ts                 # DTO per modul (permukaan kontrak bersama)
drizzle/
docs/
  srs/                        # SRS_[MOD]_FE.md dan SRS_[MOD]_BE.md
  design/
  EXECUTION_LOG.md            # dibuat agent saat eksekusi pertama
scripts/
  llm-smoke.ts
```

Aturan: `page.tsx` hanya mengatur komposisi dan layout; logika domain di `lib/`; query dan mutation di `hooks/`; komponen tidak mengakses DB, secret, atau nama vendor. `robot-heads` hanya diimpor dari `components/mascot/Mascot.tsx`, `visi-react` hanya dari `components/mascot/VisiMascot.tsx`, `thinking-orbs` hanya dari `components/ui/thinking-orbs.tsx`. Landing motion berada di `components/landing/LandingMotion.tsx` dan memakai CSS plus `IntersectionObserver`, bukan dependency animasi eksternal.

---

## 3. Pembagian FE dan BE

Tujuan: dua agent bekerja paralel tanpa bentrok, dan penyambungan (wiring) mudah dilacak lewat `00_SRS_INDEX.md`.

### 3.1 Kepemilikan

| Aspek | FE | BE |
|---|---|---|
| Route halaman, guard, layout | ✅ | — |
| Loading, empty, error, success state | ✅ | — |
| Komponen, hook, query key, invalidation | ✅ | — |
| Copy teks (key ID/EN), aksesibilitas | ✅ | — |
| Audio, mic, maskot di browser | ✅ | — |
| Endpoint, DTO, kode galat, status code | — | ✅ |
| Validasi dan batas (VR) | Mencerminkan | ✅ Mendefinisikan |
| Authorization, ownership, rate limit | — | ✅ |
| Persistensi, migrasi, index | — | ✅ |
| Prompt, pipeline AI, adapter provider | — | ✅ |
| Job latar, audit event | — | ✅ |
| Business rule (BR) | Merujuk | ✅ Mendefinisikan |

### 3.2 Permukaan Kontrak Bersama

Berkas berikut adalah titik temu FE dan BE:
- `types/api.ts`, `types/[module].ts` (DTO)
- `lib/domain/[module].ts` (validator dan skema yang sama dipakai dua sisi)
- `lib/query-keys.ts` (dimiliki FE, tetapi mengikuti ID resource dari BE)
- `docs/srs/00_SRS_INDEX.md` (registri wiring)

Aturan:
1. **BE memiliki kontrak API.** Perubahan DTO atau kode galat dilakukan BE dan dicatat sebagai *Contract Change* di EXECUTION_LOG.
2. **FE tidak mengubah DTO secara sepihak.** Bila FE butuh field baru, tulis permintaan di SRS FE dan EXECUTION_LOG; BE yang menambahkan.
3. Keduanya membaca `types/` dan `lib/domain/` yang sama. Tidak boleh ada tipe duplikat di sisi lain.
4. Selama BE belum `Done`, FE boleh memakai fixture yang **persis mengikuti DTO**, dengan status `Pending — Stub BE`. Fixture tidak boleh menyimpang dari DTO.
5. **FE adapting, bukan mendefinisikan ulang tipe.** Setelah monorepo (K-MONO-01), perubahan DTO terjadi di `types/` (BE pemilik kontrak) dan sisi FE menyesuaikan pemanggilnya. Alias kompatibilitas (mis. `ApiErrorDetail`, `InterviewTurnDTO`) **boleh** ada di `types/` selama tetap menunjuk tipe yang sama — **dilarang** menyalin tipe ke `hooks/` atau `components/`.
6. **Satu sumber fixture.** Fixture sesi contoh hidup di `lib/demo/sample.ts`. Duplikat fixture di sisi FE dihapus agar tidak ada dua versi yang melenceng.

### 3.3 Kunci Penyambung

| Kunci | Didefinisikan di | Dirujuk di |
|---|---|---|
| Feature ID `F-[MOD]-NN` | `01_PRD.md` | FE dan BE |
| API ID `API-[MOD]-NNN` | SRS BE | SRS FE (kolom "memakai API") |
| BR dan VR | SRS BE | SRS FE |
| FR FE `FR-[MOD]-FE-NNN` | SRS FE | EXECUTION_LOG |
| FR BE `FR-[MOD]-BE-NNN` | SRS BE | EXECUTION_LOG |

### 3.4 Status Wiring (di `00_SRS_INDEX.md`)

| Status | Arti |
|---|---|
| `Not wired` | Belum ada sambungan |
| `Wired (stub)` | FE memakai fixture sesuai DTO |
| `Wired (live)` | FE memanggil endpoint nyata, belum diverifikasi penuh |
| `Verified` | Alur end-to-end lolos acceptance test kedua sisi |

### 3.5 Daftar Periksa Wiring
- [ ] Route dan method sama persis dengan SRS BE
- [ ] DTO request dan response sama dengan `types/`
- [ ] Semua kode galat yang mungkin dikembalikan ditangani FE
- [ ] Loading, empty, error, retry, disabled saat mutation
- [ ] Query key, `staleTime`, dan invalidation sesuai `00_TECH_STACK.md`
- [ ] Auth dan ownership diuji (akses data pengguna lain ditolak)
- [ ] Idempotency dan anti double-submit
- [ ] `npm run lint` dan `npm run build` lulus di kedua sisi
- [ ] Baris registri wiring di SRS Index diperbarui

---

## 4. Kontrak API Bersama

### Success

```ts
type ApiSuccess<T> = {
  data: T;
  meta?: { requestId: string; nextCursor?: string | null };
};
```

### Error

```ts
type ApiError = {
  error: {
    code: string;
    message: string;       // aman ditampilkan ke pengguna, berbahasa Indonesia
    fieldErrors?: Record<string, string[]>;
    requestId: string;
  };
};
```

### Status HTTP minimum

`400 VALIDATION_ERROR`, `401 UNAUTHENTICATED`, `403 FORBIDDEN`, `404 NOT_FOUND`, `409 CONFLICT`, `413 PAYLOAD_TOO_LARGE`, `429 RATE_LIMITED`, `500 INTERNAL_ERROR`, `502 UPSTREAM_ERROR`.

### Kode domain tambahan (USULAN)

| Kode | HTTP | Arti |
|---|---:|---|
| `CONSENT_REQUIRED` | 403 | Persetujuan privasi belum diberikan |
| `QUOTA_EXCEEDED` | 429 | Kuota sesi atau panggilan AI habis; FE menawarkan Sesi Contoh |
| `PROVIDER_UNAVAILABLE` | 502 | Provider tidak tersedia; FE turun ke mode teks atau tampilkan status jujur |
| `EXTRACTION_FAILED` | 422 | Dokumen tidak terbaca; FE menawarkan tempel teks |
| `JOB_FETCH_FAILED` | 422 | Link lowongan tidak dapat dibaca; FE menawarkan tempel teks |
| `EVALUATION_INVALID_OUTPUT` | 502 | Keluaran model tidak lolos skema setelah satu kali ulang |
| `SESSION_STATE_INVALID` | 409 | Aksi tidak valid untuk status sesi saat ini |

BE tidak mengembalikan stack trace, SQL, kunci API, token, atau prompt internal. FE menampilkan `message`, menyimpan `requestId` untuk dukungan, dan tidak menebak bentuk response.

---

## 5. Auth, Tenant, dan Ownership

Setiap Route Handler terlindungi menjalankan urutan:

```text
ambil sesi login → resolve user → authorize role → cek persetujuan (bila perlu)
→ validasi input → eksekusi query dengan scope user_id → audit aksi kritis
```

- `userId` atau `sessionId` dari client hanyalah hint; BE wajib memverifikasi kepemilikan.
- Query wajib memiliki scope `user_id = authorizedUserId`.
- `LEARNER` hanya mengakses data sendiri; `DEMO_JUDGE` hanya sandbox; `ADMIN` hanya metadata operasional tanpa isi; `TEACHER` (P2) read-only.
- Kuota dicek di BE sebelum memanggil provider AI.

---

## 6. Naming dan Konvensi

| Item | Konvensi | Contoh |
|---|---|---|
| Feature ID | `F-[MOD]-NN` | `F-EVAL-03` |
| FR FE | `FR-[MOD]-FE-NNN` | `FR-REP-FE-002` |
| FR BE | `FR-[MOD]-BE-NNN` | `FR-REP-BE-002` |
| Acceptance | `AC-[MOD]-FE-NNN` / `AC-[MOD]-BE-NNN` | `AC-EVAL-BE-001` |
| Business rule | `BR-[MOD]-NNN` | `BR-EVAL-004` |
| Validation | `VR-[MOD]-NNN` | `VR-DOC-001` |
| API | `API-[MOD]-NNN` | `API-INT-002` |
| Workflow | `WF-[MOD]-NNN` | `WF-INT-001` |
| Judul FR | `FR-[MOD]-[FE|BE]-NNN: Judul (Status: Pending)` | `FR-INT-FE-004: Input Jawaban (Status: Pending)` |
| Tabel DB | snake_case jamak | `language_notes` |
| Tipe TS | PascalCase | `Evaluation` |
| Hook | `use-[resource].ts` | `use-report.ts` |
| Query key | array stabil | `['report', sessionId]` |
| File SRS | `SRS_[MOD]_FE.md`, `SRS_[MOD]_BE.md` | `SRS_INT_BE.md` |

---

## 7. TanStack Query Standard

Aturan lengkap ada di `00_TECH_STACK.md` §5. Intinya:
- Konfigurasi default: `staleTime` 30 detik, `gcTime` 5 menit, `retry: 1`, `refetchOnWindowFocus: false`; mutation tanpa retry.
- Query key memuat ID resource; tanpa token atau isi sensitif.
- Mutation sukses meng-invalidate key paling sempit.
- Tidak ada optimistic update untuk jawaban, evaluasi, penghapusan, atau pembuatan sesi.
- Polling evaluasi tiap 3 detik hanya saat `pending` atau `evaluating`.
- Daftar besar memakai cursor pagination `{ items, nextCursor }`.

---

## 8. FE Contract

Setiap layar di SRS FE wajib mendefinisikan:
1. rute dan guard akses;
2. loading atau skeleton;
3. empty state;
4. error state dengan retry;
5. success state;
6. disabled state saat mutation;
7. tampilan mobile 360–414 px dan desktop 1280 px;
8. keyboard, fokus, label, ARIA;
9. key teks ID (dan EN bila stretch);
10. status tidak hanya memakai warna.

Khusus InterviU:
- Form: payload final harus sesuai DTO; error field tampil dekat field; submit tidak boleh double-fire.
- Unggah berkas: tampilkan ukuran, format, progres, batal, dan coba lagi.
- Draf jawaban dipertahankan secara lokal bila login kedaluwarsa.
- Evaluasi asinkron menampilkan status yang jujur; bila `failed`, tawarkan coba lagi.
- Suara: selalu ada jalan ke mode teks.
- Maskot: lihat §10.
- Efek animasi mengikuti `prefers-reduced-motion`; fallback statis untuk Firefox.

---

## 9. BE Contract

Setiap endpoint di SRS BE wajib mendefinisikan: method, route, auth, role, ownership; parameter, query, dan body; DTO response dan status code; batas validasi; transaksi atau idempotency bila ada efek samping; audit event untuk aksi kritis; rate limit dan timeout; pemetaan galat; pagination, filter, dan sort untuk daftar.

### Aturan AI
- Semua model dipanggil lewat adapter di `lib/providers/**`; tidak ada pemanggilan vendor di tempat lain.
- Log `ai_runs`: komponen, model, token, latency, status, galat. **Tanpa isi** percakapan, CV, atau jawaban.
- Keluaran model divalidasi skema; ulang satu kali bila gagal; setelah itu kembalikan `EVALUATION_INVALID_OUTPUT`.
- Skor dan bobot dihitung di `lib/scoring`; kutipan koreksi diverifikasi di `lib/verification`.
- Teks CV dan lowongan dikirim sebagai data, bukan instruksi.
- Prompt internal dan nama model tidak dikirim ke client.

---

## 10. Standar Provider, Speech, dan Maskot

### Adapter

| Interface | Direktori | Kontrak |
|---|---|---|
| `LLMProvider` | `lib/providers/llm` | teks atau JSON, token, latency; provider aerolink (`gpt-6-luna` → fallback `gpt-6.1-terra`) |
| `SpeechToTextProvider` | `lib/providers/stt` | transkrip, bahasa, confidence; primer Groq Whisper, fallback Azure Speech |
| `PronunciationAssessmentProvider` | `lib/providers/pronunciation` | skor per kata dan metrik; metrik tak didukung = `not_available`; hanya `en-US` |
| `TextToSpeechProvider` | `lib/providers/tts` | audio dan `alignment` opsional; primer Azure Neural, fallback Edge TTS |

Setiap adapter: timeout, penanganan galat aman, pemetaan ke `PROVIDER_UNAVAILABLE`, konfigurasi dari environment, dan stub untuk pengembangan.

Status implementasi Batch 3 (`EXEC-010`):

- **TTS:** rantai `Azure Neural` → `Edge TTS` → `502 PROVIDER_UNAVAILABLE`.
  Edge memakai endpoint *unofficial* (protokol reverse-engineered) dan
  **tidak** memakai paket npm baru - `WebSocket` bawaan Node (undici).
  Edge hanya mendukung format `audio-24khz-48kbitrate-mono-mp3`;
  format lain menghasilkan 0 byte tanpa error.
- **STT:** rantai `Groq Whisper` → `Azure AI Speech` → `502
  PROVIDER_UNAVAILABLE`. Groq tidak mengirim `confidence`; nilainya
  diturunkan dari `avg_logprob` & `no_speech_prob` (heuristik, bukan
  probabilitas kalibrasi).
- **Pronunciation:** adapter Azure ada tapi **dorman** selama
  `AZURE_SPEECH_KEY` kosong (hanya menerima WAV PCM 16 kHz, sedangkan
  rekaman browser WebM/Opus). Hasilnya `available: false` +
  `prosodyStatus: "not_available"` - **bukan** skor 0 dan **bukan** error.
- **Audio tidak pernah disimpan:** buffer audio diproses di memori lalu
  dibuang. Tidak ada kolom/tabel audio; dijaga otomatis oleh
  `tests/speech-guardrails.test.ts`.

### Maskot (FE)
- Komponen menerima `state` dan `level` saja; tidak mengetahui vendor.
- `state` berasal dari kejadian nyata (permintaan menunggu, event audio, mic, galat), bukan tebakan.
- `level` berasal dari `AnalyserNode` pada audio yang sedang diputar.
- Isyarat agent `delivery.tone` ∈ {`warm`, `neutral`, `probing`, `closing`}; nilai lain jatuh ke `neutral` (validasi di BE dan pemetaan di FE).
- Aturan non-menilai: Simulasi netral; tanpa ekspresi negatif; status error menimpa isyarat; ekspresi ditahan minimal sekitar 400 ms.
- Teks status tersedia lewat `aria-live`.

### Speech (FE)
- Izin mikrofon diminta saat dibutuhkan; penolakan → mode teks.
- `AudioContext` dimulai dari gestur pengguna.
- Audio tidak dikirim atau disimpan di luar kebutuhan penilaian, dan tidak pernah disimpan permanen (BR-SPCH-004).

---

## 11. Database Standard

- UUID primary key; `created_at`, `updated_at` UTC pada entity yang dapat berubah.
- Foreign key wajib; index pada seluruh FK dan pola `(user_id, created_at)`.
- Hanya teks; tidak ada kolom atau tabel audio atau berkas.
- Soft delete hanya bila perlu audit; hak hapus pengguna tetap benar-benar menghapus data (BR-SET-001).
- Persetujuan, audit event, dan kuota tidak boleh hilang tanpa aturan eksplisit.
- Migrasi dapat dibalik secara operasional, bernama jelas, dan dicatat di EXECUTION_LOG.
- Koneksi runtime wajib lewat **Supavisor pooler** Supabase dengan `prepare: false` (mode transaction, PgBouncer tidak mendukung prepared statement); koneksi direct hanya untuk tooling lokal.

### Jebakan driver `postgres` (postgres.js) v4

Tiga jebakan ini sudah terbukti merusak logika kuota, rate limit, dan seluruh
route terotorisasi. Semuanya wajib diingat setiap menulis SQL mentah.

1. **Objek `Date` mentah ditolak sebagai parameter.** `postgres` v4 hanya menerima `string`, `Buffer`, atau `ArrayBuffer`; mengirim `new Date()` menghasilkan `TypeError [ERR_INVALID_ARG_TYPE]`. Solusi: kirim `.toISOString()` dan tambahkan cast `::timestamptz` pada kolom target.
2. **Parameter numerik bersifat *untyped* (OID 0).** PostgreSQL menyelesaikan perbandingan dua parameter untyped sebagai perbandingan **teks**, bukan numerik. `WHERE $1 <= $2` dengan `11` dan `10000000` menghasilkan `false` (karena `"11" > "10000000"` secara leksikografis). Setiap parameter numerik wajib diberi cast eksplisit: `$1::int <= $2::int`.

```text
SELECT $1 <= $2          -- $1=11, $2=10000000 -> false
SELECT $1::int <= $2::int -- -> true
```

Aturan praktis: **tidak ada perbandingan numerik antar-parameter tanpa cast `::int`**. Regresinya dijaga `tests/quota-sql.test.ts`.

3. **Drizzle menimpa parser timestamp milik client `postgres`.** `drizzle-orm/postgres-js/driver.js` (fungsi `construct`) menulis parser transparan `(val) => val` ke `client.options.parsers` untuk OID `1184, 1082, 1083, 1114, 1182, 1185, 1115, 1231`. `client.options.parsers` adalah Proxy **tanpa trap `set`** (`postgres/src/index.js` -> `view(types.parsers, types.parser)`), jadi penulisan itu menerobos ke map parser milik client itu juga - bukan ke salinan lokal.

   Akibatnya query yang **tidak** lewat mapper kolom Drizzle (mis. `sql.unsafe(...)`) mengembalikan kolom `timestamptz` sebagai string PostgreSQL (`2027-01-23 11:14:50.557123+00`), bukan objek `Date`. Kode hilir memakai `.getTime()` / `.toISOString()` -> `TypeError` -> **HTTP 500 di seluruh route terotorisasi** (EXEC-016).

   Solusi yang dipakai: `lib/db/index.ts` menyimpan salinan parser asli **sebelum** `drizzle()` dipanggil dan memasangnya kembali **sesudah** itu (`createDrizzleClient`). Mapper kolom Drizzle menerima `Date` maupun string (`PgTimestamp.mapFromDriverValue`), jadi jalur Drizzle tetap aman dan tidak perlu dipisah ke koneksi kedua (hemat kuota koneksi Supabase Free).

   ```ts
   const snapshot = snapshotDateParsers(client);
   const database = drizzle(client, { schema });
   restoreDateParsers(client, snapshot); // <- wajib
   ```

   Selain itu, setiap baris hasil SQL mentah dinormalkan lewat `toTimestamp()` (`lib/db/timestamp.ts`) supaya bentuknya `Date` apa pun bentuk balikan driver. Regresinya dijaga `tests/db-parser.test.ts`.

### Keluaran model bahasa

Model reasoning (mis. `gpt-6-luna`) menyisipkan blok penalaran `<think>...</think>` sebelum JSON. Blok itu memuat tanda kurung siku, sehingga pencarian "kurung pertama" akan salah posisi. `extractJsonPayload()` membuang blok penalaran, memindai seluruh posisi kandidat, dan memotong substring JSON yang seimbang (tanda kurung di dalam string tidak dihitung). Hasil yang bentuknya benar tetapi isinya kosong diperlakukan sebagai keluaran **tidak valid** (`EMPTY_OUTPUT`) agar gateway mencoba model fallback.

---

## 12. Status Enum Utama (USULAN)

```text
Session:      draft | in_progress | completed | partial | abandoned
Answer eval:  pending | evaluating | ready | failed
Correction:   verified | dropped | reported
Document:     uploaded | extracting | extracted | failed
Job posting:  pending | fetched | failed
Pronunciation metric: available | not_available
Mascot:       idle | listening | thinking | speaking | probing | happy | error | offline
Consent:      pending | granted | revoked
```

Nilai final ditetapkan di SRS BE dan harus identik di FE.

---

## 13. Security Minimum

- Secret hanya di environment variable; `.env.example` tanpa nilai.
- Kunci provider tidak pernah di UI, log, atau query cache.
- Rate limit pada auth, unggah, jawaban, evaluasi, dan pemutaran contoh TTS.
- Validasi MIME, ekstensi, dan ukuran berkas; lindungi SSRF dan hormati robots untuk link lowongan.
- Idempotency pada pengiriman jawaban dan retry.
- Persetujuan dicatat dengan aktor, waktu, dan versi.
- Hard delete menghapus data pengguna sesuai kebijakan.
- Tidak ada inferensi demografi atau kepribadian dari data pengguna.

---

## 14. Definition of Done

### Modul (per sisi)
- Semua FR sisi tersebut memiliki status.
- Kontrak FE atau BE terimplementasi, atau gap ditandai di heading FR.
- Loading, empty, error, offline, dan retry tersedia (FE).
- Authorization, ownership, dan validasi diuji (BE).
- Acceptance criteria lulus.
- `npm run lint` dan `npm run build` lulus.
- Logika non-trivial memiliki satu pemeriksaan yang dapat dijalankan.
- `docs/EXECUTION_LOG.md` diperbarui oleh agent yang mengeksekusi.

### Wiring
- Daftar periksa §3.5 lengkap.
- Status wiring di `00_SRS_INDEX.md` naik ke `Verified`.
- Tidak ada klaim fitur di UI atau proposal melebihi status `Done`.
