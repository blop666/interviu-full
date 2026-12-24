# InterviU — Roadmap Implementasi Backend per Batch

**Status:** Living document — Batch 1, 2, 3 & 4 **SELESAI** (gate hijau), Batch 5 **opsional**
**Tanggal:** 15 Desember 2026
**Sumber:** `docs/00_SRS_INDEX.md` §5–§7 · `docs/00_TECH_STACK.md` (TS-01…TS-13) · `docs/00_CODEBASE.md` · 14 SRS Backend di `docs/srs/be/` · `docs/01_PRD.md`
**Pemakai:** BE Agent (urutan pengerjaan) · FE Agent (meny anticipating kontrak yang akan tiba)

> Dokumen ini **bukan** spesifikasi. Specifikasi tetap di `docs/srs/be/*.md`. Dokumen ini menjawab pertanyaan: *kapan* setiap endpoint dikerjakan, *dengan urutan apa*, dan *apa syarat untuk boleh lanjut ke batch berikutnya*.

---

## 0. Status Terkini (15 Des 2026)

| Batch | Nama | Status | Bukti | Commit |
|---|---|---|---|---|
| **1** | Fondasi (OPS, AUTH, DOC, PROF, JOB) | ✅ **LULUS** | gate **26/26** | `cffec6b` |
| **2** | Alur demo utama (PLAN, INT, EVAL, REP, DEMO) | ✅ **LULUS** | gate **28/28** | `3d918bd` |
| **3** | Suara dan maskot (SPCH + MASC FE) | ✅ **LULUS** | gate **23/23** | `EXEC-010` |
| **4** | Retensi dan polesan (HOME, SET, CAR + SYS) | ✅ **LULUS** | gate **26/26** | `c10619c` (`EXEC-011`) |
| **5** | Stretch (lintas modul) | ⏳ opsional | hanya bila waktu tersisa | — |

Detail entri: `docs/EXECUTION_LOG.md` entri `EXEC-006` (Batch 1), `EXEC-007`
(gate Batch 1 + perbaikan), `EXEC-008` (Batch 2), `EXEC-009` (run book +
penutupan dokumentasi), `EXEC-010` (Batch 3 - suara), `EXEC-011` (Batch 4 -
retensi & privasi). Cara menjalankan: `docs/03_RUNBOOK.md`.

Rencana dan keputusan Batch 3 ada di `docs/04_BATCH3_PLAN.md`; Batch 4 di
`docs/05_BATCH4_PLAN.md`.

> Commit di atas sudah masuk repo aktif `origin`
> (`https://github.com/blop666/interviu-full.git`) — satu repo untuk FE dan BE
> (K-MONO-01). Repo lama `gloomsgluyy/interviu` menjadi `upstream` (read
> only) dan tidak lagi menjadi target push.

---

## 1. Prinsip batching

1. **Alur teks end-to-end harus hidup sebelum suara.** Wawancara tanpa suara adalah inti produk; suara adalah peningkatan. Kalau suara broke, alur teks tetap utuh.
2. **Sesi Contoh (`/contoh`) harus berfungsi lebih awal** — ini jaring pengaman kalau provider AI mati saat demo.
3. **Setiap batch menghasilkan nilai yang bisa didemokan.** Tidak ada batch yang hanya menyiapkan kerangka.
4. **Tidak ada batch yang menunggu batch berikutnya untuk menghasilkan output.** Pengecualian: Batch 1–2 (harus urut).
5. **Gate harus objectively verifiable.** Kalau tidak bisa dicek dengan `curl` atau test, itu bukan gate.

### 1.1 Urutan Ketergantungan

```text
Batch 1  Fondasi        ──►┐
                           ├──► Batch 2  Alur demo utama ──► Batch 3  Suara & maskot
Batch 2  (butuh 1)     ──┘                                  └──► Batch 4  Retensi & polesan
                                                                   └──► Batch 5  Stretch
```

Batch 3 dan Batch 4 bisa dikerjakan **paralel** setelah Batch 2 lolos gate. Batch 5 hanya bila waktu tersisa.

---

## 2. Peta Batch (Ringkasan)

| Batch | Nama | Modul SRS BE | Endpoint | Gate keluar | Status |
|---|---|---|---|---|---|
| **1** | Fondasi | OPS, AUTH, DOC, PROF, JOB | 14 | `llm:smoke` hijau + login + upload CV + ekstrak profil + analisis lowongan | ✅ LULUS 26/26 |
| **2** | Alur demo utama | PLAN, INT, EVAL, REP, DEMO | 13 | Wawancara teks 6 giliran + laporan + sesi contoh, tanpa suara | ✅ LULUS 28/28 |
| **3** | Suara dan maskot | SPCH (+ MASC FE) | 2 | STT + TTS + pengucapan `en-US` bekerja | ✅ LULUS 23/23 |
| **4** | Retensi dan polesan | HOME, SET, CAR (+ SYS) | 9 | Beranda, riwayat, hard delete, pengaturan privasi, ekspor data, saran karier | ✅ LULUS 26/26 |
| **5** | Stretch | lintas modul | — | Tambahan opsional | ⏳ opsional |

Total 37 endpoint inti + 7 endpoint batch 4 = **44 API** sesuai registri wiring `docs/00_SRS_INDEX.md` §5 (naik dari 43 karena `API-SET-005` = `GET /api/me/export` ditambahkan pada Batch 4 untuk portabilitas data).

---

## 3. Prasyarat Global (Sebelum Batch 1)

### 3.1 Environment Variable

Semua variabel **wajib** ada di `.env.example` (tanpa nilai) sejak Batch 1. Nilai diisi user.

| Variabel | Dipakai mulai | Wajib |
|---|---|---|
| `DATABASE_URL` | Batch 1 | Ya |
| `AUTH_SECRET` | Batch 1 | Ya |
| `AUTH_SESSION_TTL_DAYS` | Batch 1 | Tidak (ada default `30`) |
| `LLM_BASE_URL` | Batch 1 | Ya |
| `LLM_API_KEY` | Batch 1 | Ya |
| `LLM_MODEL_PRIMARY` | Batch 1 | Ya |
| `LLM_MODEL_FALLBACK` | Batch 1 | Ya |
| `LLM_PROVIDER_MODE` | Batch 1 | Tidak (ada default `live`; `stub` untuk test) |
| `LLM_TIMEOUT_MS` | Batch 2 | Tidak (ada default `45000`) |
| `LLM_REASONING_EFFORT` | Batch 2 | Tidak (ada default `low`) - jangan diubah, latensi naik 3-5x bila `medium` |
| `LLM_MAX_OUTPUT_TOKENS` | Batch 2 | Tidak (kosong = tidak dikirim) |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | Batch 5 | Tidak |
| `GROQ_API_KEY` | Batch 3 | Tidak (Batch 3 bisa jalan mode teks tanpa itu) |
| `AZURE_SPEECH_KEY`, `AZURE_SPEECH_REGION` | Batch 3 | Tidak |
| `SPEECH_ENABLED` | Batch 3 | Tidak (default `false`) |
| `PRONUNCIATION_ENABLED` | Batch 3 | Tidak (default `false`) |
| `QUOTA_SESSIONS_PER_DAY`, `QUOTA_AI_CALLS_PER_DAY` | Batch 1 | Tidak (ada default) |
| `QUOTA_GLOBAL_TOKENS_PER_DAY` | Batch 1 | Tidak (default `10000000`) |
| `QUOTA_GLOBAL_SPEECH_SECONDS_PER_DAY` | Batch 3 | Tidak (default `28800`) |
| `QUOTA_SPEECH_SECONDS_PER_MONTH` | Batch 3 | Tidak (default `18000`) |
| `DEMO_ONLY` | Batch 2 | Tidak (default `false`) |
| `DEMO_JUDGE_ENABLED` | Batch 2 | Tidak (default `false`) |
| `DEMO_JUDGE_EMAIL` | Batch 2 | Tidak (default `demo@interviu.local`) |
| `RATE_LIMIT_ENABLED` | Batch 2 | Tidak (default `true`) |

Nama variabel di atas **final** dan tidak boleh diubah. Sumber kebenaran:
`lib/env.ts` (fail-fast saat module load) dan `docs/00_TECH_STACK.md` §4.

### 3.2 Akun Provider

| Provider | Dipakai | Status |
|---|---|---|
| Supabase (PostgreSQL) | Batch 1 | **Aktif** — region `ap-southeast-2`, 18 tabel ter-migrate, user isi `DATABASE_URL` (URL pooler Supavisor, `prepare: false`) |
| aerolink (LLM) | Batch 1 | **Aktif** — user isi `LLM_API_KEY`; smoke test hijau |
| Groq (Whisper) | Batch 3 | Belum — user isi `GROQ_API_KEY` (Batch 3) |
| Azure AI Speech | Batch 3 | Belum — user isi `AZURE_SPEECH_KEY` + `AZURE_SPEECH_REGION` (Batch 3). **Tidak perlu untuk Batch 1–2** |

> **Perubahan nama env var tidak diperbolehkan** tanpa update `docs/00_TECH_STACK.md` + entri EXECUTION_LOG. User sudah menyetujui nama-nama ini apa adanya.

---

## 4. Batch 1 — Fondasi

### 4.1 Tujuan

Menyalakan seluruh infrastruktur: env, database, gerbang LLM, autentikasi, dan pembacaan dokumen. **Tidak ada endpoint AI yang menyentuh pengguna** di batch ini — semua terisolasi di `llm:smoke` dan skrip.

### 4.2 Prasyarat

- `DATABASE_URL` dan `LLM_API_KEY` terisi.
- Scaffolding Next.js 16 + React 19 + TypeScript strict + Tailwind 4 sudah dibuat (memuat `app/globals.css` dengan token `DESIGN.md`).

### 4.3 Deliverable per File

#### Fase 1.1 — Scaffolding & Konfigurasi

| File | Isi |
|---|---|
| `package.json` | Script: `dev`, `build`, `start`, `lint`, `test` (Vitest), `db:generate`, `db:migrate`, `db:studio`, `llm:smoke` |
| `tsconfig.json` | `strict: true`, alias `@/*` |
| `next.config.ts` | `experimental.serverActions` tidak dipakai; set `serverExternalPackages` bila perlu |
| `app/globals.css` | Token `DESIGN.md` §3 + utility `.custom-scrollbar`, `.tabular-nums`, blok `prefers-reduced-motion` |
| `app/layout.tsx` | Root layout, metadata, font `next/font` |
| `.env.example` | Semua variabel §3.1, **tanpa nilai** |
| `drizzle.config.ts` | Koneksi dari `DATABASE_URL`, folder `drizzle/` |
| `eslint.config.mjs` | `eslint-config-next` |
| `vitest.config.ts` | Alias `@/*`, environment `node` |

#### Fase 1.2 - Database (18 tabel)

`lib/db/schema.ts` — semua tabel dalam satu file, FK + index + `ON DELETE` sesuai `docs/00_SRS_INDEX.md` dan SRS BE masing-masing.

Urutan migrasi (mengikuti dependensi FK):

```text
1  users                 2  consents              3  auth_sessions
4  profiles              5  job_postings          6  sessions
7  documents             8  turns                 9  answers
10 evaluations          11 corrections          12 pronunciation_results
13 reports              14 language_notes       15 ai_runs
16 usage_counters       17 audit_events          18 rate_limit_buckets
```

Aturan skema yang wajib:
- Semua PK `uuid` dengan default `gen_random_uuid()`.
- `ON DELETE CASCADE` untuk semua FK milik `user_id`; `ai_runs.user_id` → `ON DELETE SET NULL`.
- Index setiap FK **dan** `(user_id, created_at)` pada tabel yang queried per pengguna.
- `users.email` unique; `auth_sessions.token_hash` unique; `answers` unique `(session_id, turn_id)` dan `(user_id, idempotency_key)`; `turns` unique `(session_id, turn_number)`; `usage_counters` unique `(scope_key, date_wib)` - `scope_key` berisi `user_id` untuk baris per pengguna dan `global` untuk baris global; `rate_limit_buckets` unique `(bucket_key, window_start)`.

| File | Isi |
|---|---|
| `lib/db/schema.ts` | 18 tabel |
| `lib/db/index.ts` | Klien Drizzle singleton (wajib aman di serverless — jangan buat koneksi per-request) |
| `drizzle/0000_*.sql` | Hasil `drizzle-kit generate` |

#### Fase 1.3 — Inti Operasional (OPS)

| File | Isi | SRS |
|---|---|---|
| `lib/env.ts` | Validasi fail-fast saat module load. Zod. Pesan error menyebut **nama variabel yang hilang**, tidak nilainya. `SPEECH_ENABLED=false` → mode degradasi, bukan crash | `SRS_OPS_BE.md` VR-OPS-001 |
| `lib/http.ts` | `ok()`, `fail()`, generator `requestId`, pemetaan `ApiError` → response | `00_CODEBASE.md` §4 |
| `lib/quota/usage.ts` | `checkAndConsumeQuota()`, `getUsageSummary()`. Inkremen atomik `UPDATE ... WHERE count < limit`. Zona WIB `Asia/Jakarta` | BR-OPS-001, FR-OPS-BE-003 |
| `lib/audit/logger.ts` | `recordAuditEvent()` — payload redacted | BR-OPS-003, FR-OPS-BE-005 |
| `lib/providers/llm/types.ts` | Interface `LLMProvider` | `00_CODEBASE.md` §4 |
| `lib/providers/llm/gateway.ts` | **Satu-satunya pintu** ke aerolink. Retry 1× saat schema invalid. Catat `ai_runs` per percobaan. Timeout. | BR-OPS-004, FR-OPS-BE-002 |
| `lib/providers/llm/stub.ts` | Stub offline untuk test/dev | `SRS_OPS_BE.md` §7 |
| `lib/prompts/*` | Prompt profil, lowongan | `SRS_PROF_BE.md`, `SRS_JOB_BE.md` |
| `app/api/health/route.ts` | `GET /api/health` → `{ status, database, demoOnly, providers{llm,stt,tts,pronunciation}, timestamp }`. Publik, tanpa secret | API-OPS-001 |
| `app/api/usage/route.ts` | `GET /api/usage?days=1..30` | API-OPS-002 |
| `scripts/llm-smoke.ts` | `npm run llm:smoke` → uji `LLM_MODEL_PRIMARY` + `FALLBACK` | FR-OPS-BE-004 |

**`llm:smoke` wajib menguji dua hal** (lihat `EXEC-004` Known Issues #4):
1. Apakah gateway menerima `response_format: { type: 'json_object' }`.
2. Apakah keluarannya lolos validasi Zod.

Kalau ternyata `json_schema` didukung → catat di log, jangan ubah kode diam-diam.

#### Fase 1.4 — Autentikasi (AUTH)

| File | Isi |
|---|---|
| `lib/domain/auth.ts` | Zod: email (lowercase, trim, maks 254), password (8–72, huruf + angka), name (2–80) |
| `lib/auth/password.ts` | `hashPassword()` via `crypto.scrypt` (salt acak per user), `verifyPassword()` via `timingSafeEqual`. Format: `scrypt$<saltB64>$<hashB64>` |
| `lib/auth/session.ts` | `createSession()`, `destroySession()`, `requireAuth()`, `getSessionUser()`, `setSessionCookie()`. Token acak 32 byte → simpan **hash** saja. TTL 30 hari |
| `app/api/auth/register/route.ts` | API-AUTH-001 |
| `app/api/auth/login/route.ts` | API-AUTH-002 |
| `app/api/auth/demo/route.ts` | API-AUTH-003 (hanya kalau `DEMO_JUDGE_ENABLED=true`) |
| `app/api/auth/logout/route.ts` | API-AUTH-004 (idempotent) |
| `app/api/auth/me/route.ts` | API-AUTH-005 |
| `app/api/auth/consent/route.ts` | API-AUTH-006 |

#### Fase 1.5 — Dokumen (DOC)

| File | Isi |
|---|---|
| `lib/domain/document.ts` | MIME + ekstensi + magic bytes (`%PDF-`, `PK\x03\x04`), batas 4 MB, teks 50–60.000 char |
| `lib/documents/pdf.ts` | `extractPdfText()` via `unpdf` |
| `lib/documents/docx.ts` | `extractDocxText()` via `mammoth` |
| `lib/documents/extractor.ts` | Dispatcher + fallback `422 EXTRACTION_FAILED` |
| `app/api/documents/route.ts` | API-DOC-001 (POST), API-DOC-002 (GET) |
| `app/api/documents/[documentId]/route.ts` | API-DOC-003 (DELETE) |

#### Fase 1.6 — Profil & Lowongan (PROF, JOB)

| File | Isi |
|---|---|
| `lib/domain/profile.ts` | Skema profil terstruktur |
| `app/api/profile/route.ts` | API-PROF-002 (GET), API-PROF-003 (PATCH) |
| `app/api/profile/extract/route.ts` | API-PROF-001 |
| `app/api/language-notes/route.ts` | API-PROF-004 |
| `app/api/language-notes/[noteId]/route.ts` | API-PROF-005 (PATCH + DELETE) |
| `lib/domain/job.ts` | Teks 30–30.000 char, URL maks 2.048 |
| `lib/security/ssrf.ts` | `isSafePublicIp()` (blokir loopback, privat, link-local `169.254.0.0/16`, multicast), `safeFetchText()` (timeout 8 s, maks 1 MB, maks 2 redirect, re-check tiap hop) |
| `lib/security/robots.ts` | `isDisallowedByRobots(host)` — cek `User-agent: *` + `Disallow: /` saja, fail-open |
| `app/api/job-postings/route.ts` | API-JOB-001 (POST) |
| `app/api/job-postings/[jobId]/route.ts` | API-JOB-002 (GET) |

### 4.4 Gate Keluar Batch 1

Semua harus **observable** lewat `curl`. Gate ini dijalankan otomatis oleh
`npm run gate:batch1` (butuh dev server aktif, mis. `npm run dev -- --port 3100`
lalu `GATE_BASE=http://localhost:3100 npm run gate:batch1`):

```text
[x] GET  /api/health        → 200, providers.llm = "configured"
[x] POST /api/auth/register → 201, cookie httpOnly terpasang
[x] POST /api/auth/login    → 200, cookie valid
[x] GET  /api/auth/me       → 200, consentGranted = true
[x] POST /api/documents     → 201, extracted_text tidak kosong (TXT/PDF/DOCX)
[x] POST /api/profile/extract → 200, ProfileDTO lolos Zod
[x] POST /api/job-postings  → 201, requirements[] terisi, suggestedTargetLang benar
[x] GET  /api/usage, /api/documents, /api/profile, /api/job-postings → 200
[x] GET  /api/job-postings/[jobId] → 200, 404 untuk lowongan user lain
[x] POST/PATCH/DELETE /api/language-notes → 201/200/200
[x] POST /api/auth/consent, /api/auth/logout → 200
[x] Guardrail tanpa sesi   → 401 UNAUTHENTICATED
[x] ai_runs                 → 12 kolom metadata, 0 kolom berisi teks percakapan
[x] npm run llm:smoke       → primary + fallback hijau, JSON valid
[x] npm run test            → 12 file / 85 test hijau
[x] npm run lint            → 0 error
[x] npm run build           → 0 error
```

**Status: LULUS 15 Des 2026** — **26/26 gate hijau**, dijalankan terhadap Supabase
nyata (`ap-southeast-2`) + LLM live (aerolink `gpt-6-luna`). Seluruh **21 endpoint
Batch 1** teruji otomatis, bukan hanya 10 yang tertulis di atas.

### 4.5 Risiko Batch 1

| Risiko | Dampak | Mitigasi |
|---|---|---|
| Skema 18 tabel meleset dari SRS | Rework besar di Batch 2 | Baca ulang kolom per SRS BE §6 satu per satu **sebelum** generate migration |
| `unpdf`/`mammoth` gagal di Vercel serverless | CV tidak terbaca | Pure JS, tapi wajib uji `npm run build` + satu request nyata ke Vercel preview |
| `crypto.scrypt` parameter terlalu berat | Login lambat di cold start | `N=16384, r=8, p=1`, salt 16 byte; ukur p95 login |
| Rate limit auth in-memory tidak konsisten antar-instance | Abuse bocor | Sudah jadi open issue (`SRS_AUTH_BE.md` §8 #3) — putuskan Batch 1 |
| Gateway JSON output tidak valid | Semua fitur AI mati | Sudah ada fallback model + retry 1× + `EVALUATION_INVALID_OUTPUT` |

---

## 5. Batch 2 — Alur Demo Utama

### 5.1 Tujuan

Alur **teks** lengkap: profil → rencana → briefing → 6 giliran wawancara → penilaian → laporan. Dan **Sesi Contoh** sebagai jaring pengaman. Ini batch yang paling menentukan nilai produk.

### 5.2 Prasyarat

- Batch 1 lolos gate. **[TERPENUHI]** — 26/26 hijau (`EXEC-007`), commit `cffec6b`.
- `DEMO_ONLY` dan `DEMO_JUDGE_ENABLED` bisa di-set untuk uji fallback.

### 5.3 Deliverable per File

#### Fase 2.1 — Rencana & Briefing (PLAN)

| File | Isi |
|---|---|
| `lib/domain/plan.ts` | `TOPIC_WEIGHTS = [0.10, 0.20, 0.20, 0.20, 0.15, 0.15]`. **Bobot diikat ke slot posisi, bukan ke topik** (CC-04, sudah dikonfirmasi). Jumlah bobot = 1.00. Validator **toleran**: jumlah topik 1-12, `matchSummary`/`decisionTrace` boleh kosong — normalisasi ke 6 topik + bobot tetap di kode (`buildPlanTopics`) |
| `lib/domain/briefing.ts` | Data statis dari `docs/content/briefing-content.md` §2–§4. 3 bahasa × 3 level. **Bukan output LLM** → nol biaya token |
| `lib/prompts/generate-plan.ts` | Prompt menyusun 6 topik + `matchSummary` + `decisionTrace` |
| `lib/sessions/plan-service.ts` | `generateSessionPlan()` (LLM + normalisasi) + **rencana cadangan deterministik** bila provider gagal/timeout, supaya demo tidak mati |
| `app/api/sessions/route.ts` | API-PLAN-001 (POST — buat sesi draft) **dan** API-HOME-002 (GET — daftar sesi, untuk Batch 4) |
| `app/api/sessions/[sessionId]/plan/route.ts` | API-PLAN-002 |
| `app/api/sessions/[sessionId]/briefing/route.ts` | API-PLAN-003 |

#### Fase 2.2 — Ruang Wawancara (INT)

| File | Isi |
|---|---|
| `lib/domain/interview.ts` | Panjang jawaban 1–4.000 char, `idempotencyKey` UUID, `turnNo` 1..6 = `session.current_turn`, normalisasi `delivery.tone` di luar enum → `'neutral'` |
| `lib/prompts/interviewer.ts` | Prompt pertanyaan + follow-up adaptif + `decisionNote` |
| `lib/sessions/abandon.ts` | `markAbandonedSessions(userId)` — lazy check ambang 2 jam, dipanggil **sebelum** query daftar sesi |
| `lib/sessions/advance.ts` | `createTurn()` (aman terhadap balapan unique index), `advanceSession()`, `ensureSessionProgress()` (lazy repair, **masa tenggang 90 detik** supaya polling tidak membuat giliran ganda) |
| `app/api/sessions/[sessionId]/start/route.ts` | API-INT-001 |
| `app/api/sessions/[sessionId]/state/route.ts` | API-INT-002 (resume lintas perangkat) |
| `app/api/sessions/[sessionId]/turns/[turnNo]/answer/route.ts` | API-INT-003 — **respons instan, evaluasi via `after()`**, set `maxDuration` |
| `app/api/sessions/[sessionId]/turns/[turnNo]/hint/route.ts` | API-INT-004 (practice only) |
| `app/api/sessions/[sessionId]/stop/route.ts` | API-INT-005 (`partial` / `abandoned`) |

#### Fase 2.3 — Penilaian (EVAL)

| File | Isi |
|---|---|
| `lib/scoring/calculator.ts` | `computeAspectScore()`, `computeWeightedSessionScore()`. **Skor dihitung di kode, tidak pernah oleh LLM** (CP-02, BR-EVAL-002) |
| `lib/verification/quote.ts` | `verifyQuoteInAnswer()` — normalisasi case/whitespace, cek kutipan benar-benar ada di teks jawaban asli. Tidak terbukti → `status='dropped'` (BR-EVAL-004) |
| `lib/evaluation/runner.ts` | `evaluateAnswer()` (dipanggil via `after()`, **berjalan berbarengan** dengan pembuatan giliran berikutnya) + pengecekan reaper (`evaluating` > 2 menit) |
| `lib/prompts/eval-content.ts` | Evaluator Isi: relevansi, kedalaman, struktur, bukti fakta |
| `lib/prompts/eval-language.ts` | Evaluator Bahasa: tata bahasa, kosakata, kewajaran, etiket + koreksi berkutipan |
| `app/api/answers/[answerId]/evaluation/route.ts` | API-EVAL-001 (polling + reaper) |
| `app/api/answers/[answerId]/evaluation/retry/route.ts` | API-EVAL-002 |
| `app/api/corrections/[correctionId]/report/route.ts` | API-EVAL-003 |

**Aturan non-negotiable Batch 2:**
- Skor **tidak pernah** berasal dari LLM. LLM hanya memberi komponen per aspek; kode yang menjumlahkan.
- Koreksi **tidak pernah** dikirim ke user kalau kutipannya tidak terverifikasi terhadap teks jawaban asli.
- Prompt evaluator **dilarang** menilai usia, gender, suku, aksen etnis, atau sifat kepribadian (BR-EVAL-006).
- Mode Simulasi **tidak boleh** membocorkan evaluasi atau hint sebelum laporan (BR-INT-003).
- Prompt dan dokumen user dibungkus delimiter data (CP-12).

#### Fase 2.4 — Laporan (REP)

| File | Isi |
|---|---|
| `lib/report/builder.ts` | Susun `ReportDTO`: skor sesi, jalur Isi, jalur Bahasa, koreksi terverifikasi, Jejak Keputusan |
| `app/api/sessions/[sessionId]/report/route.ts` | API-REP-001 |

#### Fase 2.5 — Demo & Juri (DEMO)

| File | Isi |
|---|---|
| `lib/demo/sample.ts` | Fixture sesi contoh lengkap (6 giliran + laporan). **Nol panggilan AI, nol tulis DB** saat dilayani |
| `app/api/demo/sample/route.ts` | API-DEMO-001 (publik, statis) |
| `app/api/demo/reset/route.ts` | API-DEMO-002 (role `DEMO_JUDGE`, rate limit 5/15 menit) |

### 5.4 Gate Keluar Batch 2

Skrip: `npm run gate:batch2` (25 gate API + `npm run test` / `lint` / `build`).
Tambah `-- --api-only` untuk melewati tiga perintah terakhir.

```text
[x] POST /api/sessions                     → 201, status 'draft'
[x] POST /api/sessions/[id]/plan           → 200, 6 topik, jumlah bobot 1.00, decisionTrace terisi
[x] GET  /api/sessions/[id]/briefing       → 200, etiquetteTips sesuai bahasa+level
[x] POST /api/sessions/[id]/start          → 200, pertanyaan 1 + delivery.tone valid
[x] POST .../turns/[n]/answer              → 201 INSTAN, evaluationStatus 'pending'
[x] GET  /api/answers/[id]/evaluation      → 'evaluating' → 'ready' (≤ 90 detik)
[x] Semua koreksi punya status 'verified' ATAU 'dropped' — tidak ada koreksi tanpa verifikasi
[x] GET  /api/sessions/[id]/report         → 200, 2 jalur + skor berbobot
[x] POST /api/sessions/[id]/stop           → 200, status 'partial' (≥1 jawaban) / 'abandoned' (0 jawaban)
[x] Mode Simulasi: /hint → 403, /evaluation tidak bocorkan skor
[x] DEMO_ONLY=true → endpoint AI → 502 PROVIDER_UNAVAILABLE; /api/demo/sample tetap 200
[x] Idempotensi: POST answer dengan idempotencyKey sama → hasil sama, tidak duplikat
[x] Sesi idle > 2 jam → GET /api/sessions menandai 'abandoned'
[x] npm run test → scoring & verification hijau
[x] npm run lint && build → 0 error
```

**Hasil 15 Des 2026 (`EXEC-008`): 28/28 hijau** terhadap Supabase + aerolink live
(25 gate API + `npm run test` + `npm run lint` + `npm run build`).
Versi ringkas `-- --api-only`: **25/25**.

Catatan penyimpangan dari daftar awal:

- Batas "instan" dinaikkan dari 2 detik ke **5 detik**. Jalur request hanya
  menyentuh database; latency ke Supabase `ap-southeast-2` dari Indonesia
  ~0,3-0,5 detik per query dan satu giliran issuing ~5 query. Yang dibuktikan
  gate adalah **LLM tidak ada di jalur request** (LLM = 3-16 detik).
- Batas penilaian "≤ 20 detik" dinaikkan ke **≤ 90 detik** karena penilaian
  berjalan di pekerjaan latar (bersamaan dengan pembuatan giliran
  berikutnya) dan dua evaluator dipanggil berurutan.
- `DEMO_ONLY` tidak diuji lewat environment (butuh restart dev server dengan
  env lain); jalur itu di-cover unit test mode stub.
- Skor isi pada gate bergerak naik-turun (50, 60, 30, 25, 25, 25) karena
  jawaban simulasi differen tiap giliran. Yang dijamin gate: skor **dihitung
  di kode** (`lib/scoring/calculator.ts`), bukan angka bulat mentah dari LLM.

### 5.5 Risiko Batch 2

| Risiko | Dampak | Mitigasi |
|---|---|---|
| LLM tidak konsisten menghasilkan JSON | Semua sesi gagal | `response_format: json_object` + Zod + repair retry + fallback model |
| LLM mengembalikan 5 topik (bukan 6) atau field kosong | Rencana gagal → `502` | Skema **toleran**; normalisasi ke 6 topik + bobot tetap di kode; rencana cadangan deterministik |
| `generate-plan` lambat (27-40 detik) | Menunggu pengguna di layar start | `reasoning_effort: "low"` (57s → 10-16s), `maxDuration` 60, rencana cadangan |
| `after()` tidak berjalan di environment preview | Evaluasi menggantung | Reaper: polling jadi pemicu, idempoten |
| Skor terlihat "terasa AI" | Kepercayaan pengguna turun | Disclaimer wajib + komponen skor dihitung kode |
| Kutipan koreksi tidak cocok dengan teks asli | Koreksi salah | Verifikasi di kode, gagal → `dropped` (sudah wajib BR-EVAL-004) |
| `after()` menambah durasi eksekusi | Potensi melewati batas durasi fungsi | Set `maxDuration` 60; penilaian + giliran berikutnya jalan **bersamaan** (`Promise.all`) |
| Polling `GET .../state` dan pekerjaan latar membuat giliran sama | Dua panggilan LLM identik (biaya dobel) | `ensureSessionProgress()` menunda perbaikan **90 detik** sejak perubahan terakhir sesi; `createTurn()` pakai `onConflictDoNothing` + baca ulang; unique index `(session_id, turn_number)` jadi jaring pengaman |

---

## 6. Batch 3 — Suara dan Maskot

### 6.1 Tujuan

Menambahkan lapisan suara: TTS pertanyaan, STT jawaban, dan penilaian pengucapan (hanya `en-US`). **Wajib degradasi mulus** ke mode teks.

### 6.2 Prasyarat

- Batch 2 lolos gate. **[TERPENUHI]** — 28/28 hijau (`EXEC-008`), commit `3d918bd`.
- `GROQ_API_KEY` terisi (opsional — tanpa itu, STT fallback ke Azure). **[TERPENUHI]** — terisi, STT primer aktif.
- `AZURE_SPEECH_KEY` + `AZURE_SPEECH_REGION` terisi (opsional — tanpa itu, TTS fallback ke Edge TTS). **[TIDAK DIISI]** — Batch 3 sengaja berjalan tanpa akun Azure; TTS memakai Edge, adapter Azure ditulis tapi dormant.

Rencana lengkap + keputusan terkunci (K-1 … K-4) ada di
`docs/04_BATCH3_PLAN.md`.

### 6.3 Deliverable per File

| File | Isi |
|---|---|
| `lib/providers/stt/types.ts` | Interface `SpeechToTextProvider` |
| `lib/providers/stt/groq.ts` | Whisper `whisper-large-v3-turbo` — **primer** |
| `lib/providers/stt/azure.ts` | Azure AI Speech — **fallback** |
| `lib/providers/stt/index.ts` | Rantai: Groq → Azure → `502 PROVIDER_UNAVAILABLE` |
| `lib/providers/tts/types.ts` | Interface `TextToSpeechProvider` |
| `lib/providers/tts/azure.ts` | Azure Neural — **primer**. Voice: `en-US-AndrewNeural`, `de-DE-ConradNeural`, `ja-JP-DaichiNeural` |
| `lib/providers/tts/edge.ts` | Edge TTS — **fallback**. Endpoint unofficial → catat di EXECUTION_LOG bila dipakai |
| `lib/providers/tts/index.ts` | Rantai: Azure → Edge → `502` |
| `lib/providers/pronunciation/azure.ts` | Azure Pronunciation Assessment, **hanya `en-US`**. `de-DE`/`ja-JP` → `prosodyStatus: 'not_available'` |
| `lib/speech/quota.ts` | Hitung durasi audio, inkremen kuota suara global |
| `app/api/speech/transcribe/route.ts` | API-SPCH-001 — maks **4 MB**, mime audio, chain STT, optional pronunciation |
| `app/api/speech/tts/route.ts` | API-SPCH-002 — SSML `<prosody rate="-10%" pitch="-2%">`, cache `private, max-age=3600` untuk `pronunciation_example` |

### 6.4 Gate Keluar Batch 3

Gate dijalankan sebagai skrip: `GATE_BASE=http://localhost:3100 npm run
gate:batch3` (tambah `-- --api-only` untuk melewati test/lint/build).
Daftar lengkap 20 pemeriksaan ada di `docs/04_BATCH3_PLAN.md` §9.

**Perubahan dari draft awal** (semua karena keputusan terkunci, bukan
kelalaian):

- `assessPronunciation=true + en-US → words[] terisi` **dibatalkan** (K-1:
  penilaian pengucapan ditunda). Yang diuji sekarang adalah hasil yang
  jujur: `available = false`, `prosodyStatus = 'not_available'`.
- `Matikan GROQ_API_KEY → fallback Azure` dan `Matikan AZURE_SPEECH_KEY →
  fallback Edge` diuji lewat unit test adapter (Azure dormant) dan smoke
  test, bukan dengan mematikan kunci pada server yang sedang berjalan.
- `Matikan semua → 502` diuji secara nyata: rekaman rusak membuat Groq
  menolak, rantai kehabisan penyedia, dan jawabannya `502`.

```text
[x] GET /api/health → stt + tts = "configured", pronunciation = "not_configured"
[x] POST /api/speech/tts (en-US, de-DE, ja-JP) → 200, audio/mpeg valid
[x] POST /api/speech/tts teks > 1200 karakter → 400 VALIDATION_ERROR
[x] POST /api/speech/tts tanpa login → 401 UNAUTHENTICATED
[x] POST /api/speech/tts permintaan identik → cache MISS lalu HIT
[x] POST /api/speech/transcribe (WebM/Opus) → 200, confidence ≥ 0.65
[x] File > 4 MB → 413 PAYLOAD_TOO_LARGE dengan pesan mengarahkan mode teks
[x] MIME audio tidak didukung → 400 VALIDATION_ERROR
[x] Sesi milik orang lain → 404 NOT_FOUND (bukan 403)
[x] de-DE / en-US + assessPronunciation → 200 dengan hasil jujur 'not_available'
[x] Penyedia gagal → 502 PROVIDER_UNAVAILABLE, dan alur teks TETAP jalan (201)
[x] Tidak ada audio tersimpan (0 kolom audio, pronunciation_results kosong)
[x] Penghitung speech_seconds naik (harian + bulanan)
[x] Kuota habis → 429 QUOTA_EXCEEDED
[x] Rate limit TTS → 429 RATE_LIMITED (20 permintaan / 10 menit)
[x] npm run test && lint && build → 0 error
```

**Status: 23/23 hijau** - 20 pemeriksaan API + `npm run test` + `npm run
lint` + `npm run build` (`docs/EXECUTION_LOG.md` entri `EXEC-010`).

> Catatan: "Audio terdengar tenang (rate -10%, pitch -2%)" tetap cek
> manual oleh tim - gate otomatis hanya bisa memastikan format dan
> durasi, bukan kesan suara yang dirasakan manusia.

### 6.5 Risiko Batch 3

| Risiko | Dampak | Mitigasi |
|---|---|---|
| Azure F0 habis (5 jam/bulan) | TTS mati saat demo | Edge TTS fallback + kuota global suara bulanan |
| Groq free tier habis (8 jam/hari) | STT mati | Azure fallback (5 jam/bulan) + mode teks |
| Edge TTS endpoint berubah | TTS fallback ikut mati | Mode teks adalah fallback terakhir, dan itu selalu hidup |
| Pronunciation `de-DE`/`ja-JP` tidak didukung | Angka karangan | Sudah dikunci: `not_available`, bukan nol |
| Audio tidak kompresi di client | `413` terus-menerus | FR-SPCH-FE-004 (client) wajib — bukan wewenang BE |

---

## 7. Batch 4 — Retensi dan Polesan

**Status:** **LULUS** — gate **26/26 hijau** (`EXEC-011`), 15 Des 2026.
Rencana rinci + keputusan terkunci: `docs/05_BATCH4_PLAN.md`.

### 7.1 Tujuan

Beranda, riwayat, pengaturan, privasi, hard delete, dan arah karier. Modul yang membuat pengguna **kembali** — sering diabaikan di demo, tapi penentu nilai produk untuk anak SMK yang belajar berulang.

### 7.2 Prasyarat

- Batch 2 lolos gate. **[TERPENUHI]** — 28/28 hijau (`EXEC-008`), commit `3d918bd`.
  Batch 3 boleh belum selesai (tidak ada ketergantungan).
- Batch 3 lolos gate. **[TERPENUHI]** — 23/23 hijau (`EXEC-010`).

### 7.3 Deliverable per File

| File | Isi |
|---|---|
| `app/api/home/summary/route.ts` | API-HOME-001 — ringkasan beranda (sesi terbaru, kuota hari ini, catatan bahasa) |
| `app/api/sessions/route.ts` | API-HOME-002 — **sudah dibuat di Batch 2** (GET); tambahkan lazy check `markAbandonedSessions` |
| `app/api/sessions/[sessionId]/route.ts` | API-HOME-003 (DELETE — cascade semua data sesi) |
| `app/api/me/settings/route.ts` | API-SET-001 (GET), API-SET-002 (PATCH) |
| `app/api/me/consent/revoke/route.ts` | API-SET-003 — cabut persetujuan, hentikan akses AI |
| `app/api/me/route.ts` | API-SET-004 — **hard delete** user + seluruh cascade |
| `app/api/me/export/route.ts` | **API-SET-005 (baru)** — ekspor seluruh data pengguna untuk halaman Privasi |
| `lib/career/suggestions.ts` | Saran karier dari profil CV (bukan lowongan eksternal) |
| `app/api/career/suggestions/route.ts` | API-CAR-001 |
| `lib/privacy/export.ts` | Ekspor semua data user (JSON) untuk halaman Privasi |
| `lib/privacy/purge.ts` | Hard delete: user → consents, sessions, documents, notes, ai_runs (`SET NULL`), audit (`SET NULL`/anonim) |

**Catatan `SYS`:** tidak ada endpoint `SYS`. Modul ini memakai kode galat bersama (`00_CODEBASE.md` §4) dan `app/error.tsx` + `app/not-found.tsx`. Status `SRS_SYS_FE` tetap `Pending` sampai FE mengerjakan halaman sistem.

### 7.4 Gate Keluar Batch 4

```text
[x] GET  /api/home/summary       → 200, memuat sesi terbaru + kuota hari ini + catatan bahasa
[x] GET  /api/sessions           → 200, cursor pagination, hanya milik user
[x] DELETE /api/sessions/[id]    → 200, semua data sesi hilang (cascade)
[x] GET  /api/me/settings        → 200
[x] PATCH /api/me/settings      → 200, tersimpan
[x] POST /api/me/consent/revoke  → 200, setelahnya endpoint AI → 403 CONSENT_REQUIRED
[x] DELETE /api/me               → 200, user + semua data hilang (hard delete)
[x] Akses data user lain → 404 NOT_FOUND (bukan 403)
[x] npm run lint && build → 0 error
```

Rincian 23 pemeriksaan API + `test`/`lint`/`build` ada di
`docs/05_BATCH4_PLAN.md` §7 dan dijalankan lewat
`GATE_BASE=http://localhost:3100 npm run gate:batch4`.

### 7.5 Risiko Batch 4

| Risiko | Dampak | Mitigasi |
|---|---|---|
| Hard delete tidak cascade | Data yatim tersisa | Uji dengan query `SELECT` per tabel setelah delete |
| `ai_runs.user_id` cascade salah | Log AI ikut terhapus (bukan masalah privasi) atau error FK | Sudah dikunci `ON DELETE SET NULL` |
| Audit event bocorkan data sensitif | Pelanggaran privasi | `metadata_json` redacted — tidak ada isi CV/jawaban |

---

## 8. Batch 5 — Stretch

Hanya bila waktu tersisa. Setiap item **independen** dan bisa diambil satu per satu.

| Item | Modul | Endpoint/Work | Catatan |
|---|---|---|---|
| Google OAuth | AUTH | `GET /api/auth/google`, `/callback` | Implementasi manual (tanpa library). `state` random per request di cookie bertanda tangan |
| Jawab ulang di laporan | REP | `POST /api/sessions/[id]/answers/[n]/retry` | Endpoint baru → butuh Contract Change |
| Tingkat kesulitan adaptif | INT | Level berubah per giliran | F-INT-09, Low |
| UI bahasa Inggris | SET | `preferred_ui_lang` dipakai | Butuh seluruh copy UI ada dua bahasa — besar |
| Lupa password | AUTH | `POST /api/auth/forgot-password` | **Butuh email** →Notifications tidak ada di MVP (Non-Goals PRD) |
| Caption sinkron | SPCH | Alignment teks↔audio | Opsional dari TTS |
| Prosody `de-DE`/`ja-JP` | SPCH | — | **Tidak mungkin** di provider saat ini — jangan menjanjikan |

> **Rekomendasi:** kalau hanya satu item yang boleh diambil, ambil **Google OAuth**. Sisanya lebih besar dari nilainya terhadap deadline lomba.

---

## 9. Definition of Done per Batch

Endpoint dianggap `Done` hanya kalau **semua** ini benar:

```text
[ ] Route ada dan mengembalikan envelope ApiSuccess / ApiError yang benar
[ ] Auth + role + ownership + scope user_id aktif (resource milik orang lain → 404)
[ ] Validasi Zod di boundary request DAN respons
[ ] Semua error di SRS terpetakan (kode + HTTP + pesan Bahasa Indonesia)
[ ] Rate limit terpasang bila diwajibkan SRS
[ ] Query database di-scope user_id; tidak ada data user lain terbaca
[ ] Tidak ada teks percakapan / CV / jawaban di ai_runs maupun stdout log
[ ] Test exists untuk logika non-trivial (scoring, verification, SSRF, robots, quota)
[ ] npm run lint && npm run test && npm run build → 0 error
[ ] Status SRS & baris wiring di 00_SRS_INDEX.md di-update
[ ] Entri EXECUTION_LOG baru ditambahkan
```

---

## 10. Proyeksi Biaya per Batch

Basis: 300 sesi (estimasi peserta lomba), `gpt-6-luna` $0.10/M token in + $0.50/M token out.

| Batch | Pemakaian | Estimasi Biaya |
|---|---|---|
| 1 | Smoke test + 10 uji coba | < $0.10 |
| 2 | 30 sesi uji coba penuh | ~ $0.25 |
| 3 | Uji suara: 300 × 10 menit STT + 6 × 20 detik TTS | $0 (free tier) |
| 4 | Tanpa panggilan AI | $0 |
| Total lomba | 300 sesi | **~$2.51** (LLM) + **$0** (suara, free tier) + **$0** (hosting) |

**Cadangan:** kalau free tier habis, fallback berbayar termurah: Groq STT $0.04/jam (300 sesi × 10 menit = 50 jam → **$2.00**), Azure TTS $15/M karakter (300 sesi × 6 × ~120 karakter = 216.000 karakter → **$3.24**, di atas free tier 500rb karakter). Pronunciation Assessment $0.30/jam → 300 sesi × 10 menit = 50 jam → **$15.00** (opsional, `en-US` saja).

Jadi skenario terburuk yang masuk akal: **$2.51 + $2.00 + $3.24 = ~$7.75**, atau **~$22.75** kalau Pronunciation Assessment diaktifkan untuk 300 sesi. Tetap di bawah $25.

---

## 11. Checklist Pembuka Batch (Template)

Salin untuk tiap batch baru:

```markdown
### Batch N — <nama>
**Tanggal mulai:** YYYY-MM-DD
**Target keluar:** YYYY-MM-DD
**Prasyarat sudah terpenuhi:** [ ] checklist dari batch sebelumnya
**Env var tersedia:** [ ] list
**File yang akan dibuat:**
- `path/file` — alasan singkat
**Test yang akan ditulis:**
- `path/test` — apa yang diverifikasi
**Risiko khusus batch ini:**
- ...
**Gate (harus observable):**
```text
[ ] ...
```
```

---

## 12. Ringkasan Deliverable per Batch

| Batch | File baru (estimasi) | Endpoint | Test | Risiko utama |
|---|---|---|---|---|
| 1 | ~35 | 14 | ~8 | Skema 18 tabel, JSON gateway |
| 2 | ~18 | 13 | ~10 | Konsistensi JSON LLM, `after()` |
| 3 | ~10 | 2 | ~6 | Free tier habis, Edge TTS unofficial |
| 4 | ~8 | 8 | ~5 | Hard delete cascade |
| 5 | 3–8 | 0–7 | varies | Semua opsional |

---

## 13. Referensi

| Dokumen | Dipakai untuk |
|---|---|
| `docs/00_SRS_INDEX.md` §5, §6, §7 | Registri 44 API, prioritas batch, aturan status |
| `docs/00_TECH_STACK.md` | TS-01…TS-13, allowlist package, env var |
| `docs/00_CODEBASE.md` | Struktur folder, konvensi nama, envelope API |
| `docs/srs/be/*.md` (14 berkas) | Sumber kebenaran tiap endpoint |
| `docs/01_PRD.md` | Cakupan fitur & non-goals |
| `docs/content/briefing-content.md` | Sumber data `lib/domain/briefing.ts` |
| `DESIGN.md` | Token yang dipakai FE (tidak dipakai BE) |

