# InterviU — Run Book BE

**Status:** Aktif — dipakai sebagai titik masuk utama sesi baru.
**Tanggal:** 27 Desember 2026
**Pemakai:** BE Agent · FE Agent

> Dokumen ini menjawab satu pertanyaan: *"aku mau lanjut dari mana, dan
> bagaimana cara menjalankan/mengeceknya?"* Untuk **apa** dan **mengapa** setiap
> keputusan diambil, baca `docs/EXECUTION_LOG.md`.

---

## 0. Status Terkini (27 Des 2026)

| Batch | Modul | Status | Bukti |
|---|---|---|---|
| 1 — Fondasi | OPS, AUTH, DOC, PROF, JOB | **LULUS** | gate 26/26 (`EXEC-007`) |
| 2 — Alur Demo Utama | PLAN, INT, EVAL, REP, DEMO | **LULUS** | gate 28/28 (`EXEC-008`) |
| 3 — Suara & Maskot | SPCH (+ MASC FE) | **LULUS** (bagian BE) | gate 23/23 (`EXEC-010`) |
| 4 — Retensi & Polesan | HOME, SET, CAR (+ SYS) | **LULUS** (bagian BE) | gate 26/26 (`EXEC-011`) |
| 5 — Stretch | lintas modul | belum | hanya bila waktu tersisa |

### Snapshot FE/produk terbaru

| Area | Status | Bukti |
|---|---|---|
| Monorepo FE+BE | **LULUS** | satu aplikasi Next.js, commit `7cac753` |
| Landing | **Terimplementasi** | motion native CSS untuk seluruh marker landing; `IntersectionObserver` per section; visible fallback; reduced motion |
| Arah Karier | **Terimplementasi** | loading CV eksplisit, persistensi saran, status aksesibel |
| Ruang Wawancara | **Terimplementasi** | subtitle pertanyaan dan status analisis tanpa overlap |
| Quality checks | **LULUS** | typecheck, lint, 39 file test / 331 test |
| Export PDF server-side | **Belum aktif** | template HTML tersedia; renderer belum dipilih |

Commit lokal: Batch 1 = `cffec6b`, Batch 2 = `3d918bd`, Batch 3 = `8edb678`,
Batch 4 = `c10619c`. Merge FE+BE (monorepo) di branch `feat/monorepo-merge`.

Remote (per 24 Des 2026):
- `origin` = `https://github.com/blop666/interviu-full.git` — repo kerja aktif
  (monorepo FE+BE). Push ke sini.
- `upstream` = `https://github.com/gloomsgluyy/interviu` — repo lama, **read
  only**. Jangan pernah push ke sini.

Rencana Batch 3 + keputusan terkunci (K-1…K-4) ada di
`docs/04_BATCH3_PLAN.md`; rencana Batch 4 + keputusan terkunci (K-5…K-11)
ada di `docs/05_BATCH4_PLAN.md`.

### Dokumen yang harus dibaca lebih dulu

| Urutan | Dokumen | Isi |
|---|---|---|
| 1 | `docs/03_RUNBOOK.md` (file ini) | cara jalan, status, gotcha |
| 2 | `docs/EXECUTION_LOG.md` | entri `EXEC-001`…`EXEC-011` — **keputusan + alasan + bukti** |
| 3 | `docs/00_SRS_INDEX.md` §5 | registri wiring 44 API ID + status `Verified` |
| 4 | `docs/srs/be/<MODUL>_BE.md` | kontrak endpoint yang sedang dikerjakan |
| 5 | `docs/02_BATCH_ROADMAP.md` | urutan batch + gate keluar per batch |
| 6 | `docs/00_CODEBASE.md` | standar kode, kontrak API, jebakan DB |
| 7 | `docs/00_TECH_STACK.md` | TS-01…TS-13 + tabel environment variable |
| 8 | `docs/04_BATCH3_PLAN.md` | rencana Batch 3 + keputusan terkunci (bila mengerjakan suara) |
| 9 | `docs/05_BATCH4_PLAN.md` | rencana Batch 4 + keputusan terkunci (bila mengerjakan retensi/privasi) |

> Aturan `AI_RULES.md` §1 tetap berlaku: **jangan berasumsi isi dokumen.**
> Kalau ada yang tidak terbaca, laporkan ke user.

---

## 1. Setup (sekali saja)

```bash
npm install
cp .env.example .env.local
```

Isi `.env.local` lalu jalankan. `DATABASE_URL` diambil utuh dari Dashboard
Supabase → **Connection** → *Supavisor (transaction)*. Password mengandung
karakter khusus yang wajib di-URL-encode. Host direct `db.<REF>.supabase.co`
**tidak resolve** di proyek ini — hanya pooler yang bisa dipakai.

```bash
npm run db:seed:demo
```

Skrip di atas menyiapkan akun juri demo secara idempotent (aman diulang).
`POST /api/auth/demo` hanya aktif bila `DEMO_JUDGE_ENABLED=true` **dan** akun
sudah di-seed. Password akun juri disiapkan melalui `DEMO_JUDGE_PASSWORD`
(default lokal seed/gate `D@ttebasa2009`). Endpoint memeriksa password request
terhadap hash akun di database sebelum membuat session. Jika password berubah,
jalankan ulang `npm run db:seed:demo` agar hash akun tersinkron.

---

## 2. Menjalankan Aplikasi

```bash
npm run dev -- --port 3100
```

Cek kesiapan:

```bash
curl http://localhost:3100/api/health
```

Bentuk jawaban yang diharapkan:

```json
{"data":{"status":"ok","database":"up","providers":{"llm":"configured"}}}
```

`database: "up"` berarti koneksi pooler berhasil. `llm: "configured"` hanya
memastikankan `LLM_API_KEY` terisi — bukan bukti model bisa dihubungi.

---

## 3. Perintah Harian

| Tujuan | Perintah |
|---|---|
| Type check | `npm run typecheck` |
| Lint | `npm run lint` |
| Test | `npm run test` (39 berkas / 331 test pada snapshot terbaru) |
| Build | `NEXT_DIST_DIR=.next-gate npm run build` |
| Smoke test LLM | `npm run llm:smoke` |
| Smoke test suara | `npm run speech:smoke` |
| Migrasi DB | `npm run db:migrate` / `db:generate` / `db:push` |
| Studio DB | `npm run db:studio` |

`NEXT_DIST_DIR=.next-gate` dipakai supaya `next build` tidak menimpa artefak
`next dev` yang sedang berjalan. Folder `.next-gate/` sudah di-ignore.

---

## 4. Menjalankan Gate

Gate butuh dev server aktif di port yang sama dengan `GATE_BASE`.

```bash
# Batch 1 - 26 gate (API + ai_runs + llm:smoke)
GATE_BASE=http://localhost:3100 npm run gate:batch1

# Batch 2 - 28 gate (25 API + test + lint + build)
GATE_BASE=http://localhost:3100 npm run gate:batch2

# Versi ringkas: hanya 25 gate API, tanpa test/lint/build
GATE_BASE=http://localhost:3100 npm run gate:batch2 -- --api-only

# Batch 3 - 20 gate suara (17 API + test + lint + build)
GATE_BASE=http://localhost:3100 npm run gate:batch3

# Versi ringkas: hanya gate API
GATE_BASE=http://localhost:3100 npm run gate:batch3 -- --api-only

# Batch 4 - 26 gate (23 API + test + lint + build)
GATE_BASE=http://localhost:3100 npm run gate:batch4

# Versi ringkas: hanya 23 gate API
GATE_BASE=http://localhost:3100 npm run gate:batch4 -- --api-only

# Gate Verifikasi Sandbox Juri Demo (API-AUTH-003)
GATE_BASE=http://localhost:3100 npm run gate:demo

# Gate Kualitas Evaluasi AI Golden Set (en-US, de-DE, ja-JP)
npm run gate:golden-set
npm run gate:golden-set -- --lang=de-DE

# Pre-flight suara dengan pemutaran audio otomatis di speaker
npm run speech:smoke -- --play
```

### Aturan menjalankan gate

1. **Timeout shell minimal 1.500.000 ms** (~25 menit). Gate penuh memakai
   ~31 panggilan LLM dan berlangsung **6-8 menit**. Batas default 120 detik
   akan membunuh gate di tengah jalan.
2. **Gate memakai user baru tiap run** (`gate2+<timestamp>@interviu.local`).
   Ini wajib: kuota produk adalah **3 sesi/hari** dan **40 panggilan AI/hari**
   per user, sedangkan gate membuat 4 sesi dan ~31 panggilan. Sesi lama akan
   ditolak `429 QUOTA_EXCEEDED`.
3. Gate **menghapus** baris `usage_counters` milik akun uji itu sendiri
   (`delete from usage_counters where scope_key = $1`) supaya kuota sesi
   terpuaskan di tengah run.
4. Gate **tidak boleh** dijalankan paralel — database dan kuota saling menabrak.
5. Yang dibuktikan gate bukan "respons cepat", melainkan **LLM tidak ada di
   jalur request** (LLM = 3-16 detik). Batas 5 detik untuk respons `201`.
   Lihat `docs/02_BATCH_ROADMAP.md` §5.4.
6. Gate Batch 3 memakai **user baru** juga (`gate3+<timestamp>@interviu.local`)
   dan **menghapus** baris `usage_counters` akun uji itu sendiri supaya kuota
   sesi & suara tidak habis di tengah run.
7. Jalankan `npm run speech:smoke` **sebelum** gate Batch 3. Kalau smoke
   gagal, gate pasti gagal juga - dan smoke jauh lebih cepat (~10 detik).
8. Gate Batch 4 mendaftarkan **2 akun** per run (akun utama + akun lain untuk
   uji kepemilikan). Pendaftaran dibatasi 10 permintaan / 15 menit per IP, jadi
   gate membersihkan bucket `auth:register:*` di `rate_limit_buckets` lebih
   dulu. Tanpa itu, gate gagal di langkah PERSIAPAN - bukan karena Batch 4.
9. Gate Batch 4 memakai **1 panggilan AI** (saran karier). Endpoint
   `POST /api/career/suggestions` punya rate limit 10 permintaan / 10 menit
   per pengguna - cukup untuk 2 panggilan per run.

---

## 5. Gotcha yang Sudah Terbukti Menyakitkan

Semua ini sudah ditemukan dan diperbaiki — **jangan ulangi**.

### 5.1 Database

| Gotcha | Aturan |
|---|---|
| Host direct Supabase tidak resolve | Selalu lewat **pooler** (`aws-0-ap-southeast-2.pooler.supabase.com:6543`) + `prepare: false` — PgBouncer mode transaction tidak mendukung prepared statement |
| `postgres` v4 menolak objek `Date` mentah | Kirim `.toISOString()` + cast `::timestamptz` |
| Parameter numerik *untyped* (OID 0) | Setiap perbandingan numerik antar-parameter wajib cast `$1::int <= $2::int`. Tanpa cast, `"11" > "10000000"` secara leksikografis |
| `drizzle-kit` rename kolom butuh TTY | Prompt konfirmasi tidak jalan di environment non-interaktif. **Gunakan pendekatan 2 migrasi**: migrasi `ADD COLUMN` dulu, migrasi `DROP COLUMN` belakangan |
| `lib/env.ts` fail-fast saat module load | `AUTH_SECRET` < 32 karakter atau `DATABASE_URL` kosong membuat **seluruh build/dev mati**, bukan cuma satu route. Pesan error menyebut nama variabel, nilainya tidak pernah dicetak |
| Pooler sesekali memutus koneksi (`write CONNECTION_CLOSED`) | Gejalanya HTTP 500 padahal data tidak bermasalah, dan **`pg_stat_activity` tetap normal** (reset bersifat sporadis, bukan idle timeout). `lib/db/index.ts` sekarang mencoba ulang query yang gagal karena koneksi terputus **satu kali** di koneksi baru. Galat data (`23505` dll) **tidak** diulang, dan query di dalam transaksi juga tidak diulang |

Detail jebakan SQL: `docs/00_CODEBASE.md` §11. Regresinya dijaga
`tests/quota-sql.test.ts`.

### 5.2 LLM

| Gotcha | Aturan |
|---|---|
| `gpt-6-luna` tanpa batas penalaran bisa **57 detik** | `LLM_REASONING_EFFORT=low` (default) memangkas jadi 10-16 detik. Naikkan ke `medium` hanya bila kualitas keluaran jelas kurang |
| `LLM_TIMEOUT_MS` terlalu kecil mematikan fallback | Default **45 detik**. Pada 20 detik model fallback ikut gagal |
| Model reasoning menyisipkan blok penalaran sebelum JSON | Selalu lewat `extractJsonPayload()` (`lib/providers/llm/json.ts`) — jangan mencari kurung pertama secara naif |
| Skema ketat = satu model jadi gagal | Skema keluaran LLM harus **toleran**; normalisasi (slot, bobot, jumlah topik) dikerjakan di kode. Lihat `lib/domain/plan.ts` |

### 5.3 Script standalone (tsx)

Skrip di `scripts/` memuat `.env.local` sendiri lewat `dotenv` **sebelum**
mengimpor modul aplikasi. Impor `@/lib/*` yang menyentuh env **wajib dinamis**:

```ts
import { config as loadEnvFile } from "dotenv";

loadEnvFile({ path: [".env.local", ".env"] });

async function main() {
  const { db } = await import("@/lib/db"); // WAJIB dinamis
  // ...
}
```

Kalau impor dibuat statis, `lib/env.ts` dievaluasi lebih dulu dan skrip gagal
dengan "Konfigurasi environment tidak valid".

### 5.4 Windows / PowerShell

| Gotcha | Solusi |
|---|---|
| `$pid` adalah variabel **read-only** di PowerShell | Pakai nama lain, mis. `$procId` |
| `workdir` salah ketik membuat "Working directory does not exist" | Salin path persis dari user |
| Backtick dan `$` di dalam `node -e "..."` jadi kacau | Tulis probe sebagai **file** lewat patch tool, bukan inline shell |
| `git commit -F -` dengan here-string gagal | Tulis pesan commit ke file, lalu `git commit -F <file>` |
| Multi-hunk patch pada file non-ASCII bisa gagal cocok | Verifikasi karakter non-ASCII dengan `Select-String` sebelum commit |

### 5.5 Suara (Batch 3)

| Gotcha | Aturan |
|---|---|
| Edge TTS menolak koneksi tanpa token DRM | Token `Sec-MS-GEC` v2 dihitung di `lib/providers/tts/edge-drm.ts`. **Jangan** ganti dengan SHA-256 standar - upstream memakai register yang dirotasi. Acuan byte-per-byte ada di `tests/speech-edge-drm.test.ts` |
| Edge TTS hanya mendukung 1 format audio | `audio-24khz-48kbitrate-mono-mp3`. Format lain menghasilkan **0 byte** (tanpa error!). Durasi MP3 = `byte * 8 / 48000` detik |
| Katalog Edge tidak punya `ja-JP-DaichiNeural` | Edge pakai `ja-JP-KeitaNeural`; Azure (nantinya) pakai `ja-JP-DaichiNeural`. Kontrak API tidak berubah (K-2 di `docs/04_BATCH3_PLAN.md`) |
| Azure Pronunciation hanya menerima WAV PCM 16 kHz | Rekaman browser (WebM/Opus) tidak bisa langsung dikirim. Assessment **ditunda** (K-1) - hasilnya jujur `not_available`, bukan skor 0 |
| Groq tidak mengirim `confidence` | Diturunkan dari `avg_logprob` & `no_speech_prob` (heuristik, bukan probabilitas kalibrasi). Lihat `lib/providers/stt/groq.ts` |
| Setiap permintaan Groq ditagih minimal 10 detik | Rekaman pendek tetap menghabiskan 10 detik kuota. Jangan rely on quota byte |
| Satu akun bisa menghabiskan kuota global Groq | Ada batas per pengguna: `QUOTA_USER_SPEECH_SECONDS_PER_DAY` (default 900 detik) |
| `assertSpeechQuotaAvailable` hanya perkiraan | Pengecekan sebelum memanggil penyedia memang bisa balapan. Pencatatan tetap atomik lewat `consumeSpeechQuota` |
| Edge TTS menolak sebagian koneksi (sekitar 42% di produksi) | Pakai **dua host berurutan** (`EDGE_ENDPOINTS` di `lib/providers/tts/edge.ts`): `api.msedgeservices.com` lalu `speech.platform.bing.com`. Matriks 20 putaran tidak pernah gagal dua host sekaligus (0/20), jadi host kedua menutup celah |
| Timeout client TTS terlalu pendek -> suara robot | `TTS_SERVER_RESPONSE_TIMEOUT_MS` di `hooks/use-speech.ts` harus **>= budget server** (2 host x 12 detik = 24 detik). Nilai lama 1.200 ms selalu gagal dan jatuh ke `window.speechSynthesis` (robot). Sekarang 30.000 ms |
| Event `error` WebSocket Node tidak membawa detail | Diagnosis Edge bertumpu pada event `close` (`code`/`reason`) + tahap gagal (`koneksi`/`handshake`/`aliran`/`waktu`). Event `error` hanya jadi sinyal "tunggu `close`" |
| `ws.binaryType` harus `arraybuffer` | Kalau dibiarkan default, payload audio yang tiba pertama kali **0 byte** tanpa error. Set sebelum frame pertama diterima |
| Log diagnosa TTS tidak boleh bocor rahasia | Yang boleh dicatat: `provider`, `endpointId`, `stage`, `code`, `reason`. **Jangan** pernah: token DRM, cookie `muid`, query URL, SSML, atau teks pertanyaan |

### 5.6 Retensi & Privasi (Batch 4)

| Gotcha | Aturan |
|---|---|
| Pendaftaran dibatasi 10 / 15 menit per IP | Gate mendaftarkan 2 akun per run. Bersihkan `rate_limit_buckets` dengan `bucket_key like 'auth:register:%'` **sebelum** mendaftarkan akun uji |
| Offset pagination bocor saat data bertambah | Riwayat sesi memakai cursor base64url `createdAt|id` + `order by created_at desc, id desc`. Cursor di-encode di `lib/domain/pagination.ts`, bukan di route |
| Hapus sesi diam-diam meninggalkan dokumen/lowongan yatim | Hapus sesi boleh **cascade** 6 tabel turunan, tapi `documents` & `job_postings` **dipertahankan** dengan `session_id` di-set `NULL` (aset pengguna, bukan turunan sesi) |
| Pencabutan persetujuan menyisakan baris consent ambigu | `revokeConsent()` **memperbarui** baris consent terakhir (`status` → `revoked`, `revokedAt` diisi, `version` dipertahankan), bukan menyisipkan baris baru. Kalau menyisipkan, `created_at` identik membuat status jadi ambigu |
| Hard delete-vs-anonim | Hard delete menghapus baris `users` (seluruh tabel anak cascade). `ai_runs.user_id` & `audit_events.actor_id` jadi `NULL` (`ON DELETE SET NULL`) — jejak metadata tetap ada tanpa terhubung ke orangnya |
| `passwordHash` bocor lewat ekspor data | `lib/privacy/export.ts` **tidak pernah** menyertakan `password_hash`, token sesi, atau kunci API. Ada unit test + gate yang memindai teks respons mentah |
| Model mengarang fakta CV di saran karier | `matchedFacts` difilter **di kode** terhadap fakta profil yang ada (token-set containment, minimal 4/3 karakter). Teks yang dipakai adalah fakta asli profil, bukan teks model. Saran tanpa fakta yang cocok dibuang; sisa < 2 saran → `502 EVALUATION_INVALID_OUTPUT` |
| Konfirmasi hapus akun terlalu longgar | `confirmationText` harus persis `"HAPUS"` (case-sensitive). Body `{}` atau `"hapus"` → `400 VALIDATION_ERROR` + `fieldErrors.confirmationText` |

---

## 6. Alur Menambah Fitur

1. Baca SRS modul terkait (`docs/srs/be/<MODUL>_BE.md`) + `docs/00_CODEBASE.md`.
2. Tulis **unit test** dulu untuk logika murni (skor, verifikasi kutipan,
   normalisasi domain). Bagian yang menyentuh LLM diuji lewat
   `LLM_PROVIDER_MODE=stub`.
3. Kerjakan **domain** (`lib/domain/`) -> **prompt** (`lib/prompts/`) ->
   **service** (`lib/<domain>/`) -> **route** (`app/api/`).
4. Skor tetap dihitung di kode. LLM hanya mengembalikan komponen mentah.
5. Tulis **gate** di `scripts/gate-batchN.ts` - harus observable lewat `curl`.
6. Update dokumen: `docs/00_SRS_INDEX.md` §5 (wiring),
   `docs/srs/be/*.md` (status FR), `docs/02_BATCH_ROADMAP.md` (gate keluar
   batch), `docs/EXECUTION_LOG.md` (entri baru, format `AI_RULES.md` §5.2).
7. `npm run typecheck && npm run lint && npm run test` harus hijau sebelum
   commit. Gate penuh wajib hijau juga kalau ada endpoint baru.

### Larangan yang tidak bisa ditawar

- Skor **tidak pernah** berasal dari LLM.
- Koreksi **tidak pernah** dikirim ke user tanpa verifikasi kutipan terhadap
  teks jawaban asli.
- Prompt evaluator **dilarang** menilai usia, gender, suku, aksen etnis, atau
  sifat kepribadian.
- Semua query wajib di-scope `user_id`; sumber daya milik user lain -> **404**
  (bukan 403).
- Prompt dan dokumen user dibungkus delimiter data
  (`<<<LABEL>>> ... <<<END LABEL>>>`).
- `ai_runs` **metadata saja** - tidak ada isi CV/jawaban/percakapan.
- Tidak ada variabel rahasia di sisi client; tidak ada prefix `NEXT_PUBLIC_`
  untuk rahasia.
- Teks saja yang disimpan. Tidak ada kolom/tabel audio atau berkas.

---

## 7. Kalau Ada yang Mencurigakan

| Gejala | Cek |
|---|---|
| `database: "down"` di health | `DATABASE_URL` benar + pakai pooler + password ter-URL-encode |
| Semua panggilan LLM timeout | `LLM_REASONING_EFFORT` masih `low`? `LLM_TIMEOUT_MS` terlalu kecil? |
| `502 PROVIDER_UNAVAILABLE` di semua endpoint AI | `DEMO_ONLY=true`? Atur `false` |
| `429 QUOTA_EXCEEDED` saat gate | User uji sudah habis kuota -> gate otomatis daftar user baru; kalau manual, tunggu reset hari WIB |
| Pertanyaan tidak muncul setelah kirim jawaban | Polling `GET /api/sessions/[id]/state`; `ensureSessionProgress` punya masa tenggang **90 detik** sebelum memperbaiki sesi |
| Build gagal dengan error environment | `lib/env.ts` fail-fast - baca nama variabel di pesan error |
| Skor terasa tidak konsisten antar sesi | Periksa `lib/scoring/calculator.ts` (kode, bukan LLM) dan `lib/evaluation/runner.ts` |
| Koreksi muncul padahal kutipan tidak ada di jawaban | `lib/verification/quote.ts` harus mengembalikan `verified`; status lain = `dropped` dan tidak boleh dikirim |
| TTS `502` padahal `SPEECH_ENABLED=true` | Jalankan `npm run speech:smoke`. Kalau Edge gagal, cek `lib/providers/tts/edge-drm.ts` (token) dan format audio |
| TTS mengembalikan 0 byte | Format Edge salah. Hanya `audio-24khz-48kbitrate-mono-mp3` yang didukung |
| Suara pewawancara terdengar robot | Client jatuh ke `window.speechSynthesis`. Cek (1) `TTS_SERVER_RESPONSE_TIMEOUT_MS` di `hooks/use-speech.ts` harus >= 30 detik, (2) header respons `X-Speech-Provider` = `edge`, (3) log Vercel "TTS Edge gagal, mencoba host lain" |
| TTS `502` di produksi tapi `npm run speech:smoke` lolos lokal | Kegagalan Edge bersifat acak per koneksi, bukan regional. Dual-host sudah menutupnya; kalau masih 502, baca `endpointId` + `stage` + `code` di log Vercel (`npx vercel logs --scope bloops-projects-c865bcac --project interviu-full --limit 25`) |
| STT `502` | Groq menolak berkas rusak. Cek `GROQ_API_KEY` masih valid + kuota harian belum habis |
| Pengucapan selalu "tidak tersedia" | Itu perilaku yang diharapkan selama Azure belum dikonfigurasi (K-1). Jangan diubah jadi skor 0 |
| `429 RATE_LIMITED` saat gate Batch 4 | Bucket pendaftaran IP penuh — jalankan ulang (gate membersihkan bucket sendiri) atau tunggu jendela 15 menit |
| `403 CONSENT_REQUIRED` setelah cabut persetujuan | Itu **memang** perilaku yang diminta (F-SET-04). Untuk lanjut memakai AI, pengguna harus menyetujui ulang kebijakan |
| `GET /api/sessions` balikin 400 "Cursor tidak valid" | Cursor base64url dibuat BE. FE harus menyimpan `nextCursor` apa adanya, bukan menyusun ulang sendiri |
| `502 EVALUATION_INVALID_OUTPUT` dari saran karier | Model menulis fakta yang tidak ada di CV sehingga < 2 saran lolos filter. Coba lagi (gateway mencoba model fallback) atau perbaiki prompt CV |
| `DELETE /api/me` balas 400 | `confirmationText` harus persis `"HAPUS"` (huruf besar). `"hapus"`/`"hapus akun"` tidak berlaku |

---

## 8. Riwayat Run Book

| Tanggal | Perubahan |
|---|---|
| 15 Des 2026 | Dibuat pada `EXEC-009` - penutupan dokumentasi Batch 1-2: status batch, perintah harian, gate, gotcha DB/LLM/script/Windows, alur menambah fitur, tabel diagnosis |
| 15 Des 2026 | Ditambah pada `EXEC-010` - Batch 3: status batch 3, `npm run speech:smoke`, `npm run gate:batch3`, gotcha suara (token Edge, format audio, confidence Groq, kuota per user), diagnosis suara |
| 15 Des 2026 | Ditambah pada `EXEC-011` - Batch 4: status batch 4, `npm run gate:batch4`, gotcha privasi (rate limit pendaftaran, cursor pagination, cascade vs aset, pencabutan consent, hard delete, filter fakta karier, konfirmasi `HAPUS`), diagnosis retensi/privasi |
| 24 Des 2026 | Ditambah pada `EXEC-015` - monorepo FE+BE (K-MONO-01): remote aktif `origin` = `blop666/interviu-full`, `upstream` = repo lama (read-only), bagian 9 "Deploy ke Vercel" (satu project, env var wajib, migrasi DB, smoke test pascadeploy) |
| 30 Des 2026 | Ditambah pada `EXEC-024` - suara natural: dual-host Edge TTS (`EDGE_ENDPOINTS`) + fallback berurutan, timeout client TTS 1,2 detik -> 20 detik, fallback browser dimatikan untuk interviewer, diagnosa server `{ provider, endpointId, stage, code, reason }` |

---

## 9. Deploy ke Vercel (satu project)

FE dan BE sudah jadi **satu aplikasi Next.js** di root repo (K-MONO-01), jadi
hanya **satu project Vercel** yang perlu dibuat - bukan dua.

### 9.1 Yang perlu disiapkan

| Kebutuhan | Nilai | Sumber |
|---|---|---|
| Repository | `https://github.com/blop666/interviu-full.git` | branch `main` |
| Framework preset | Next.js | autodeteksi dari `package.json` |
| Build command | `npm run build` | default |
| Output directory | `.next` | default (`distDir` = `NEXT_DIST_DIR` ?? `.next`) |
| Node | 20.9+ | `engines.node` di `package.json` |

### 9.2 Environment variable Wajib (project Vercel)

Semua dibaca di server. Salin dari `.env.local` yang sudah berisi nilai asli.

```text
DATABASE_URL                 # WAJIB pooler Supavisor (transaction), port 6543
AUTH_SECRET                  # >= 32 karakter
AUTH_SESSION_TTL_DAYS=30

LLM_BASE_URL=https://cgapi.aerolink.lat/v1
LLM_API_KEY
LLM_MODEL_PRIMARY=gpt-6.1-terra
LLM_MODEL_FALLBACK=gpt-5.6-luna
LLM_PROVIDER_MODE=live
LLM_TIMEOUT_MS=45000
LLM_TOTAL_TIMEOUT_MS=55000
LLM_REASONING_EFFORT=low
LLM_MAX_OUTPUT_TOKENS=        # WAJIB KOSONG - lihat catatan di bawah

GROQ_API_KEY
AZURE_SPEECH_KEY
AZURE_SPEECH_REGION
SPEECH_ENABLED=true
PRONUNCIATION_ENABLED=false

QUOTA_SESSIONS_PER_DAY=3
QUOTA_AI_CALLS_PER_DAY=40
QUOTA_GLOBAL_TOKENS_PER_DAY=10000000
QUOTA_GLOBAL_SPEECH_SECONDS_PER_DAY=28800
QUOTA_SPEECH_SECONDS_PER_MONTH=18000
QUOTA_USER_SPEECH_SECONDS_PER_DAY=900

DEMO_ONLY=false
DEMO_JUDGE_ENABLED=true
DEMO_JUDGE_EMAIL=demo@interviu.local
DEMO_JUDGE_PASSWORD=<rahasia>
RATE_LIMIT_ENABLED=true

NEXT_PUBLIC_USE_STUB_BE=false   # WAJIB false di produksi
```

> `NEXT_PUBLIC_USE_STUB_BE=true` membuat juri melihat data contoh, bukan data
> asli. Jangan pernah aktifkan di domain produksi.

> **`DEMO_JUDGE_ENABLED=true`** menampilkan tombol "Coba Akun Demo Juri" di
> halaman login. Tombol meminta password dan endpoint `POST /api/auth/demo`
> memverifikasinya terhadap `password_hash` akun demo sebelum membuat sesi.
> Yang dilindungi: sandbox terisolasi (semua query dibatasi `user_id` akun
> demo, `POST /api/demo/reset` hanya menghapus data akun demo) plus rate limit
> 5 permintaan per 15 menit per IP. Aktifkan untuk domain lomba agar juri
> bisa masuk tanpa daftar; matikan (`false`) untuk domain pribadi.

> **`LLM_TOTAL_TIMEOUT_MS`** (default kode 55.000) dan
> **`QUOTA_USER_SPEECH_SECONDS_PER_DAY`** (default kode 900) sengaja ditulis
> eksplisit di sini. Nilai default kodenya sama persis, tapi env var eksplisit
> lebih mudah diverifikasi di dashboard Vercel.

> **PENTING - urutan model (EXEC-018 + EXEC-019, 25 Des 2026).**
> `LLM_MODEL_PRIMARY` = `gpt-6.1-terra`, `LLM_MODEL_FALLBACK` =
> `gpt-5.6-luna`. Alasannya dua lapis:
>
> 1. **EXEC-018** - dari tabel `ai_runs` 14 hari: `gpt-6.1-terra` **~2x lebih
>    cepat** untuk beban yang sama - menyusun rencana 13,4 s vs 30,5 s
>    rata-rata, ekstraksi profil 3,5 s vs 6,6 s, evaluasi bahasa 7,6 s vs
>    15,2 s.
> 2. **EXEC-019** - benchmark langsung ke penyedia memakai **prompt aplikasi
>    yang asli**: `gpt-6.1-terra` **14/14 keluaran valid** (rata-rata 8,7 s),
>    dan **paling irit token keluar** (665 token; `gpt-5.6-terra` 497-737,
>    `gpt-5.6-luna` 770-829). Sementara `gpt-6-luna` (model cadangan lama)
>    **hanya 3 dari 20** permintaan `generate-plan` berhasil di produksi - 14
>    di antaranya `PROVIDER_ERROR` (timeout), dan yang berhasil butuh 27-44
>    detik (melebihi budget 30 s percobaan kedua). `gpt-6.2-astra` juga
>    dibuang: paling boros (total 2.586 token per rencana).
>
> Env var di dashboard Vercel **wajib** disamakan, kalau tidak produksi tetap
> memakai model lama yang lambat dan sering gagal.
>
> **`LLM_MAX_OUTPUT_TOKENS` WAJIB DIKOSONGKAN.** Diuji langsung ke penyedia:
> `max_completion_tokens = 2000` -> JSON terpotong (`Unterminated string`),
> `1200` -> JSON habis di dalam blok ``. Token penalaran ikut dihitung dalam
> batas tersebut, jadi batas yang "cukup" tetap memotong keluaran.
>
> `LLM_REASONING_EFFORT=low` tetap dipakai. Diuji `minimal` (24,4 s), `none`
> (22,5 s), `low` (17,3 s) - token penalaran tetap 900-1.900, jadi latensi
> memang sebagian besar berasal dari model, bukan dari parameter ini.

### 9.3 Migrasi database (SEBELUM deploy pertama)

```bash
npm run db:migrate          # drizzle-kit migrate -> 4 migrasi di drizzle/
```

Jalankan **sekali** terhadap database produksi (Supabase) sebelum domain dipakai.
`DATABASE_URL` harus menunjuk database yang sama dengan yang dipakai Vercel.

### 9.4 Deploy manual via CLI

```bash
npm i -g vercel
vercel login
vercel link                # pilih project yang sudah dibuat di dashboard
vercel env pull .env.production.local   # ambil env dari dashboard
vercel --prod
```

Atau lewat dashboard: **Import Project** -> pilih repo `blop666/interviu-full`
-> isi env var di tab **Environment Variables** -> **Deploy**.

### 9.5 Smoke test pascadeploy

```bash
curl https://<domain>.vercel.app/api/health
# {"data":{"status":"ok","database":"up",...}}

curl -i https://<domain>.vercel.app/api/auth/me
# 401 UNAUTHENTICATED  (guard bekerja bila cookie tidak terkirim)
```

Setelah itu cek manual di browser: daftar -> upload CV -> isi profil -> buat sesi
-> 6 giliran -> laporan. Semua langkah harus memakai domain yang sama (bukan
`localhost`), karena cookie sesi `interviu_session` bersifat host-only.

### 9.6 Batas serverless yang perlu diingat

| Batas | Nilai | Sumber |
|---|---|---|
| Durasi fungsi | 120 detik | `maxDuration` route BE (LLM: plan/report/start/answer/profile-extract) |
| Durasi polling state | 30 detik | `GET /api/sessions/[id]/state` |
| Durasi transkripsi | 40 detik | `POST /api/speech/transcribe` |
| Ukuran body request | 4,5 MB | batas Vercel -> audio <= 4 MB |
| Cron Hobby | 2x per hari | pekerjaan latar pakai lazy check + reaper |
| Koneksi DB per instance | 5 | `lib/db/index.ts` `max: 5` |

> `GET /api/sessions/[id]/state` punya `maxDuration` 30 detik (polling tiap
> 1-2 detik), sementara route yang memanggil LLM (`plan`, `report`, `start`,
> `answer`) memakai **120 detik**. Alasannya: `LLM_TOTAL_TIMEOUT_MS` default
> 50.000 ms + overhead DB terukur **54 detik** di dev; batas lama 60 detik
> hanya menyisakan margin 6 detik sebelum cold start + latency jaringan, dan
> itu berisiko `504 FUNCTION_INVOCATION_TIMEOUT`. Batas maksimum Hobby Vercel
> adalah 300 detik, jadi 120 masih aman.
>
> Jalankan `npm run db:migrate` lebih dulu sebelum domain aktif - bukan
> sesudahnya.
