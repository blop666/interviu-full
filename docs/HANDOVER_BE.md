# HANDOVER — Panduan Develop Backend (InterviU)

> Salin atau rujuk dokumen ini sebagai prompt awal sesi AI / developer Backend.

---

## 1. Status Proyek Saat Ini

- **Frontend:** Selesai dalam mode stub (`EXEC-001`…`EXEC-048`), seluruh 19 rute (`/`…`/settings`, `/icon.png`, `/apple-icon.png`) lolos `typecheck`, `lint`, `test`, `build`.
- **Backend:** Belum dibuat (`app/api/**` kosong; belum ada `lib/db/schema.ts`, `lib/env.ts`, `lib/domain/**`, `lib/providers/**`).
- **Mode saat ini:** `USE_STUB_BE = process.env.NEXT_PUBLIC_USE_STUB_BE !== "false"` di `lib/api-client.ts` (default `true`).
- **Switch ke Live BE:** Set `NEXT_PUBLIC_USE_STUB_BE=false` di `.env.local` dan restart `npm run dev`.

---

## 2. Dokumen Wajib Dibaca (Urutan)

1. `docs/BE_WIRING_GUIDE.md` — Kontrak envelope JSON, error event bus FE, peta lengkap **43 API ID** → Route Handler → Hook FE → exact response shape (termasuk inline type di `hooks/*.ts`).
2. `docs/00_SRS_INDEX.md` — Registri Wiring (§5), pembagian modul, dan aturan status.
3. `docs/00_TECH_STACK.md` — Package allowlist, env vars, dan keputusan `[ISI]`.
4. `docs/00_CODEBASE.md` — Struktur folder target (`lib/domain`, `lib/scoring`, `lib/providers`, `lib/db`).
5. `docs/srs/be/SRS_[MOD]_BE.md` — Spesifikasi detail per modul (sudah disinkronkan ke UI v1.1 pada `EXEC-048`).

---

## 3. Keputusan `[ISI]` yang Harus Dikonfirmasi Sebelum Batch 1

Di `package.json`, paket berikut **sudah terpasang**: `drizzle-orm`, `postgres`, `drizzle-kit`, `zod` (v4 — `TS-07`), `vitest`, `dotenv`, `@heroui/react` (`TS-05`), `iconoir-react` (`TS-06`).

Konfirmasi ke user sebelum memasang paket baru untuk:
- `TS-02`: Library autentikasi (Auth.js / Better Auth / custom JWT cookie `httpOnly`)
- `TS-03`: Penyedia PostgreSQL (`DATABASE_URL`)
- `TS-04`: Provider & model LLM (`LLM_BASE_URL`, `LLM_API_KEY`, `LLM_MODEL_PRIMARY`, `LLM_MODEL_FALLBACK`)
- `TS-08`: Library ekstraksi PDF & DOCX (untuk `POST /api/documents`)
- `TS-09`: Pola Azure Speech (`microsoft-cognitiveservices-speech-sdk` vs REST)
- `TS-10`: Mekanisme penandaan sesi `abandoned` (cron vs lazy check saat dibaca)

---

## 4. Urutan Implementasi per Batch

### Batch 1 — Fondasi (`OPS`, `AUTH`, `DOC`, `PROF`, `JOB`)
- `lib/env.ts` (validasi fail-fast saat startup) & `.env.example`.
- `lib/db/schema.ts` + migrasi Drizzle (`users`, `consents`, `documents`, `profiles`, `job_postings`, `sessions`, `turns`, `answers`, `evaluations`, `corrections`, `pronunciation_results`, `language_notes`, `ai_runs`, `usage_counters`, `audit_events`).
- `lib/http.ts` (helper `ApiSuccess<T>` / `ApiErrorResponse` + `requestId` + `requireAuth()`).
- `lib/providers/llm/gateway.ts` (satu pintu LLM + log `ai_runs` tanpa isi teks + kuota WIB `Asia/Jakarta` + `scripts/llm-smoke.ts`).
- Route Handlers: `/api/health`, `/api/auth/*`, `/api/documents/*`, `/api/profile/*`, `/api/language-notes/*`, `/api/job-postings/*`.

### Batch 2 — Alur Demo Utama (`PLAN`, `INT`, `EVAL`, `REP`, `DEMO`)
- `lib/domain/plan.ts` (6 topik dengan bobot tetap `[0.10, 0.20, 0.20, 0.20, 0.15, 0.15]`), `lib/domain/briefing.ts`.
- `lib/scoring/calculator.ts` (skor Isi & Bahasa dihitung di kode, mendukung sesi `partial`).
- Route Handlers: `/api/sessions`, `/api/sessions/[sessionId]/plan`, `/briefing`, `/start`, `/state`, `/turns/[turnNo]/answer` (idempotent + trigger evaluasi async), `/turns/[turnNo]/hint`, `/stop`, `/api/answers/[answerId]/evaluation`, `/retry`, `/api/corrections/[correctionId]/report`, `/api/sessions/[sessionId]/report`, `/api/demo/*`.
- **Penting (`SRS_REP_BE` v1.1):** `GET /api/sessions/[sessionId]/report` wajib mengisi `turnsReview[].evaluation` secara penuh karena `/report/[sessionId]` merender review per giliran langsung dari endpoint ini.

### Batch 3 — Suara (`SPCH`)
- Adapter terisolasi di `lib/providers/stt/`, `lib/providers/pronunciation/`, `lib/providers/tts/`.
- `POST /api/speech/transcribe`: Azure STT + Pronunciation Assessment dalam satu request (di memori, audio **tidak disimpan**). `prosodyStatus = "not_available"` untuk `de-DE` & `ja-JP`. Jika transkrip kosong (klip hening VAD), kembalikan `400 VALIDATION_ERROR`.
- `POST /api/speech/tts`: ElevenLabs mengembalikan binary `audio/mpeg` (bukan JSON envelope), cache `Cache-Control: private, max-age=3600` untuk `purpose: "pronunciation_example"`.

### Batch 4 — Retensi & Pengaturan (`HOME`, `CAR`, `SET`)
- `GET /api/home/summary` (dipakai `/home` & `/practice` — termasuk `quota` harian WIB), `GET /api/sessions` (cursor pagination, dipakai `/practice` & `/history`), `DELETE /api/sessions/[sessionId]` (cascade).
- `GET /api/career/suggestions` membaca hasil arah karier tersimpan; `POST /api/career/suggestions` hanya dipanggil saat belum ada hasil atau pengguna memilih regenerate. Hasil aktif disimpan per profil di `career_suggestions` untuk menghemat kuota AI.
- `/api/me/settings`, `/api/me/consent/revoke`, `DELETE /api/me` (hard delete dengan konfirmasi `"HAPUS"`).

---

## 5. Aturan Keras Backend (Tidak Boleh Dilanggar)

1. **Ownership wajib:** Setiap query & mutasi resource user wajib memfilter `user_id = authorizedUserId`.
2. **Privasi ketat:**
   - Dilarang menyimpan file biner CV atau audio rekaman ke disk/DB/storage.
   - `ai_runs` dan stdout log dilarang memuat isi CV, lowongan, prompt, transkrip, atau jawaban.
   - Tidak ada secret dengan prefix `NEXT_PUBLIC_`.
3. **Integritas AI:**
   - Skor sesi & bobot topik dihitung di kode (`lib/scoring/calculator.ts`, `lib/domain/plan.ts`), bukan oleh LLM.
   - Semua panggilan LLM wajib lewat `lib/providers/llm/gateway.ts` dengan validasi skema `zod` + retry 1x.
4. **Kontrak FE:** Jangan mengubah bentuk `data` di `types/*.ts` / `hooks/*.ts` tanpa mencatat *Contract Change* di `docs/EXECUTION_LOG.md`.

---

## 6. Verifikasi & Serah Terima

- Setelah tiap batch: uji endpoint (`curl` / Vitest), jalankan `NEXT_PUBLIC_USE_STUB_BE=false npm run dev` dan uji alur layar FE terkait.
- Jalankan `npm run typecheck && npm run lint && npm run test && npm run build`.
- Update status wiring di `docs/00_SRS_INDEX.md` §5 (`Wired (stub)` → `Wired (live)` → `Verified`).
- Tambah 1 entri per unit kerja di `docs/EXECUTION_LOG.md` (berikutnya **`EXEC-049`**).
