# Panduan Wiring Backend — InterviU

**Versi:** 1.0 · **Tanggal:** 2026-12-21
**Acuan:** `docs/00_SRS_INDEX.md` §5, `lib/api-client.ts`, `hooks/*.ts`, `types/*.ts`

Dokumen ini menjadi panduan praktis untuk menyambungkan Route Handler Next.js (`app/api/**/route.ts`) dengan hooks Frontend yang sudah berjalan dalam mode stub.

---

## 1. Cara Switch Stub ↔ Live BE

Di `lib/api-client.ts`:
```ts
export const USE_STUB_BE = process.env.NEXT_PUBLIC_USE_STUB_BE !== "false";
```
- **Default (tanpa env):** `true` → FE membaca fixture lokal di `hooks/*.ts`.
- **Mode Live BE:** Set `NEXT_PUBLIC_USE_STUB_BE=false` di `.env.local`, lalu restart `npm run dev`.
- **Cookie & Auth:** Semua request FE mengirim `credentials: "include"`. Sesi BE wajib memakai `httpOnly` cookie di origin yang sama.

---

## 2. Kontrak Envelope & Error (Wajib)

Seluruh JSON Route Handler **wajib** memakai envelope `ApiSuccess<T>` / `ApiErrorResponse` (`types/api.ts`) karena `apiRequest<T>()` langsung melakukan `return json.data`:

```ts
// Sukses (200 / 201)
{ data: T, meta?: { requestId: string, nextCursor?: string | null } }

// Error (4xx / 5xx)
{ error: { code: string, message: string, fieldErrors?: Record<string, string[]>, requestId: string } }
```

**Pengecualian non-JSON:** `POST /api/speech/tts` mengembalikan binary `Content-Type: audio/mpeg` (dibaca FE sebagai `Blob`).

**Kode error yang memicu event bus global FE (`lib/api-client.ts`):**
- HTTP `401` pada route selain `/api/auth/*` → memicu `auth:expired` (`SessionExpiredModal`, draf tetap aman).
- `error.code === "QUOTA_EXCEEDED"` (HTTP `429`) → memicu `quota:exceeded`.
- `error.code === "CONSENT_REQUIRED"` (HTTP `403`) → memicu `consent:required` (modal persetujuan).

---

## 3. Prasyarat Sebelum Mulai Batch 1

Tutup keputusan `[ISI]` di `docs/00_TECH_STACK.md` §1:
- **Sudah terpasang di `package.json`:** `drizzle-orm` + `postgres` (ORM), `zod` v4 (`TS-07`), `@heroui/react` (`TS-05`), `iconoir-react` (`TS-06`), `vitest` (test).
- **Masih perlu diputuskan user:** `TS-02` (Auth library), `TS-03` (PostgreSQL provider), `TS-04` (LLM provider & model), `TS-08` (PDF/DOCX extractor), `TS-09` (Azure Speech mode), `TS-10` (Abandon cron vs lazy check).

---

## 4. Peta Endpoint & Exact Response Shape per Hook FE

> Catatan: Beberapa hook memakai inline return type alih-alih interface di `types/`. Pastikan `data` JSON BE cocok persis dengan kolom **Response `data`** di bawah.

### Batch 1 — Fondasi (`OPS`, `AUTH`, `DOC`, `PROF`, `JOB`)

| API ID | Route Handler (`app/api/...`) | Hook FE | Request / Params | Response `data` (Exact Shape FE) |
|---|---|---|---|---|
| `API-OPS-001` | `GET /api/health` | — | — | `{ status, database, demoOnly, providers, timestamp }` |
| `API-OPS-002` | `GET /api/usage` | *(opsional; FE baca kuota via `/api/home/summary`)* | `?days=1` | `UsageSummaryDTO` |
| `API-AUTH-001` | `POST /api/auth/register` | `useRegister` | `RegisterRequest` | `AuthUserResponse` (`{ user: AuthUserDTO }`) |
| `API-AUTH-002` | `POST /api/auth/login` | `useLogin` | `LoginRequest` | `AuthUserResponse` |
| `API-AUTH-003` | `POST /api/auth/demo` | `useDemoLogin` | `DemoLoginRequest` (`{ password }`) | `AuthUserResponse` (`role: "DEMO_JUDGE"`) |
| `API-AUTH-004` | `POST /api/auth/logout` | `useLogout` | — | `{ loggedOut: boolean }` |
| `API-AUTH-005` | `GET /api/auth/me` | `useMe` | — | `AuthUserResponse` |
| `API-AUTH-006` | `POST /api/auth/consent` | `useGrantConsent` | `ConsentRequest` | `{ consentGranted: boolean }` |
| `API-AUTH-007` | `GET /api/auth/google` | *(link OAuth langsung)* | — | OAuth redirect |
| `API-DOC-001` | `POST /api/documents` | `useUploadDocument` / `usePasteDocument` | `FormData(file, kind)` atau `CreateDocumentPasteRequest` | `DocumentDTO` |
| `API-DOC-002` | `GET /api/documents` | `useDocuments` | — | `PaginatedList<DocumentDTO>` |
| `API-DOC-003` | `DELETE /api/documents/[documentId]` | `useDeleteDocument` | — | `{ deleted: boolean, id: string }` |
| `API-PROF-001` | `POST /api/profile/extract` | `useExtractProfile` | `{ documentId: string }` | `ProfileDTO` |
| `API-PROF-002` | `GET /api/profile` | `useProfile` | — | `ProfileDTO \| null` |
| `API-PROF-003` | `PATCH /api/profile` | `useUpdateProfile` | `UpdateProfileRequest` | `ProfileDTO` |
| `API-PROF-004` | `GET /api/language-notes` | `useLanguageNotes` | `?targetLang=` | `PaginatedList<LanguageNoteDTO>` |
| `API-PROF-005` | `PATCH/DELETE /api/language-notes/[noteId]` | `useUpdateLanguageNote` / `useDeleteLanguageNote` | `PATCH`: `{ pattern?, explanationId?, isActive? }` | `PATCH`: `LanguageNoteDTO` · `DELETE`: `{ deleted: boolean, id: string }` |
| `API-JOB-001` | `POST /api/job-postings` | `useCreateJobPosting` | `CreateJobPostingRequest` | `JobPostingDTO` |
| `API-JOB-002` | `GET /api/job-postings/[jobId]` | `useJobPosting` | — | `JobPostingDTO` |

### Batch 2 — Alur Demo Utama (`PLAN`, `INT`, `EVAL`, `REP`, `DEMO`)

| API ID | Route Handler (`app/api/...`) | Hook FE | Request / Params | Response `data` (Exact Shape FE) |
|---|---|---|---|---|
| `API-PLAN-001` | `POST /api/sessions` | `useCreateSession` | `{ profileId, jobPostingId?, targetLang, level, mode }` | `SessionSummaryDTO` |
| `API-PLAN-002` | `POST /api/sessions/[sessionId]/plan` | `useGeneratePlan` | `{ targetLang, level, mode }` | `SessionPlanDTO` |
| `API-PLAN-003` | `GET /api/sessions/[sessionId]/briefing` | `useBriefing` | — | `BriefingDTO` |
| `API-INT-001` | `POST /api/sessions/[sessionId]/start` | `useStartInterview` | — | `InterviewStateDTO` |
| `API-INT-002` | `GET /api/sessions/[sessionId]/state` | `useInterviewState` | — | `InterviewStateDTO` |
| `API-INT-003` | `POST /api/sessions/[sessionId]/turns/[turnNo]/answer` | `useSubmitAnswer` | `SubmitAnswerRequest` | `SubmitAnswerResponse` |
| `API-INT-004` | `POST /api/sessions/[sessionId]/turns/[turnNo]/hint` | `useAnswerHint` | — | `AnswerHintDTO` |
| `API-INT-005` | `POST /api/sessions/[sessionId]/stop` | `useStopSession` | — | `StopSessionResponse` |
| `API-EVAL-001` | `GET /api/answers/[answerId]/evaluation` | `useAnswerEvaluation` | — | `EvaluationDTO` |
| `API-EVAL-002` | `POST /api/answers/[answerId]/evaluation/retry` | `useRetryEvaluation` | — | `{ answerId: string, status: string }` |
| `API-EVAL-003` | `POST /api/corrections/[correctionId]/report` | `useReportCorrection` | `{ reason?: string }` | `{ id: string, status: "verified" \| "reported" }` |
| `API-REP-001` | `GET /api/sessions/[sessionId]/report` | `useSessionReport` | — | `ReportDTO` (wajib sertakan `turnsReview[].evaluation` lengkap) |
| `API-DEMO-001` | `GET /api/demo/sample` | `useSampleSession` | `?lang=en-US\|de-DE\|ja-JP` | `SampleSessionDTO` |
| `API-DEMO-002` | `POST /api/demo/reset` | `useDemoReset` | — | `DemoResetResponse` |

### Batch 3 — Suara (`SPCH`)

| API ID | Route Handler (`app/api/...`) | Hook FE | Request / Params | Response `data` (Exact Shape FE) |
|---|---|---|---|---|
| `API-SPCH-001` | `POST /api/speech/transcribe` | `useTranscribeAudio` | `FormData(audio, targetLang, sessionId, turnNo, assessPronunciation)` | `TranscribeResponseDTO` |
| `API-SPCH-002` | `POST /api/speech/tts` | `usePlayTts` / `useTtsSpeaker` | `TtsRequest` | Binary `audio/mpeg` (bukan JSON envelope) |

### Batch 4 — Retensi & Pengaturan (`HOME`, `CAR`, `SET`)

| API ID | Route Handler (`app/api/...`) | Hook FE | Request / Params | Response `data` (Exact Shape FE) |
|---|---|---|---|---|
| `API-HOME-001` | `GET /api/home/summary` | `useHomeSummary` | — | `HomeSummaryDTO` (dipakai `/home` & `/practice`) |
| `API-HOME-002` | `GET /api/sessions` | `useSessionsHistory` | `?limit=10&cursor=&targetLang=&status=` | `PaginatedList<SessionListItemDTO>` (dipakai `/practice` & `/history`) |
| `API-HOME-003` | `DELETE /api/sessions/[sessionId]` | `useDeleteSession` | — | `{ deleted: boolean, id: string }` |
| `API-CAR-001` | `GET/POST /api/career/suggestions` | `useSavedCareerSuggestions` / `useCareerSuggestions` | GET tanpa body; POST `CareerSuggestionsRequest` | `CareerSuggestionsDTO` atau `null` *(GET hasil tersimpan; POST generate/regenerate eksplisit)* |
| `API-SET-001` | `GET /api/me/settings` | `useSettings` | — | `UserSettingsDTO` |
| `API-SET-002` | `PATCH /api/me/settings` | `useUpdateSettings` | `UpdateAccountRequest` | `UserSettingsDTO` |
| `API-SET-003` | `POST /api/me/consent/revoke` | `useRevokeConsent` | — | `{ status: string }` |
| `API-SET-004` | `DELETE /api/me` | `useDeleteAccount` | `DeleteAccountRequest` (`{ confirmationText: "HAPUS" }`) | `{ deleted: boolean }` |

---

## 5. Checklist Verifikasi Wiring per Batch

1. Jalankan migrasi DB (`drizzle-kit push` / `migrate`) dan `npm run llm:smoke`.
2. Uji Route Handler batch terkait via `curl` / test runner (cek `200/201`, `401`, `403`, `429`, dan ownership `user_id`).
3. Jalankan `NEXT_PUBLIC_USE_STUB_BE=false npm run dev` lalu uji alur layar FE terkait di browser:
   - Batch 1: `/login`, `/register`, `/setup`, `/understand/[sessionId]`
   - Batch 2: `/contoh`, `/briefing/[sessionId]`, `/room/[sessionId]` (mode teks/fallback), `/report/[sessionId]`
   - Batch 3: `/room/[sessionId]` (live call VAD + TTS) & tombol `"Dengar contoh"` di `/report/[sessionId]`
   - Batch 4: `/home`, `/practice`, `/history`, `/career`, `/settings`
4. Perbarui kolom **Wiring** di `docs/00_SRS_INDEX.md` §5: `Wired (stub)` → `Wired (live)` → `Verified`.
5. Catat setiap perubahan kontrak DTO (jika terpaksa ada) di `docs/EXECUTION_LOG.md` sebelum mengubah `types/*.ts`.
