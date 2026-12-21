# InterviU — Software Requirements Specification Index

**Sumber kebenaran:** `01_PRD.md`, `00_PROJECT_CONTEXT.md`, `00_TECH_STACK.md`, `00_CODEBASE.md`
**Versi:** 1.0
**Tanggal:** 11 Desember 2026
**Implementation Status:** Specification complete (29/29 berkas SRS modul di `docs/srs/`). Sisi FE: 15 modul terimplementasi (Batch 1–4 + redesign) dan berstatus `Pending — Stub BE` — fixture sesuai DTO lewat `NEXT_PUBLIC_USE_STUB_BE`. Sisi BE: belum diimplementasikan (`Pending`). Registri wiring §5 menandai `Wired (stub)` untuk API yang sudah punya konsumen FE; belum ada `Wired (live)`.

> Dokumen ini adalah **peta kerja untuk AI agent**. Dari sini agent meneruskan penulisan SRS, membagi pekerjaan antara agent FE dan agent BE, dan melacak penyambungan (wiring) keduanya.

---

## 1. Prinsip Pembagian

1. **Satu modul, dua SRS.** Setiap modul punya `SRS_[MOD]_FE.md` dan `SRS_[MOD]_BE.md`. Isi FE dan BE **tidak boleh dicampur** dalam satu berkas.
2. **BE memiliki kontrak.** Endpoint, DTO, validasi, kode galat, dan business rule didefinisikan di SRS BE.
3. **FE memiliki pengalaman.** Rute, state layar, komponen, hook, query key, copy, dan aksesibilitas didefinisikan di SRS FE.
4. **Kunci penyambung:** Feature ID (`F-[MOD]-NN`) dan API ID (`API-[MOD]-NNN`). SRS FE mencatat API ID yang dipakainya; SRS BE mencatat FR FE yang mengonsumsinya.
5. **Registri wiring** (§5) adalah satu-satunya tempat status sambungan FE ke BE dicatat.

---

## 2. Cara Membaca

| Peran | Baca |
|---|---|
| Semua agent | `00_CODEBASE.md`, lalu bagian terkait di `00_PROJECT_CONTEXT.md` |
| Agent FE | `SRS_[MOD]_FE.md` tugasnya, lalu bagian API yang dirujuk di `SRS_[MOD]_BE.md` |
| Agent BE | `SRS_[MOD]_BE.md` tugasnya, lalu daftar FR FE yang mengonsumsinya |
| Agent penulis SRS | `01_PRD.md` (Feature Map modul), `00_TECH_STACK.md`, dan template di §8 |

Langkah kerja:
1. Pilih satu modul dan satu sisi.
2. Implementasikan sesuai FR; jangan mengubah kontrak bersama tanpa mencatat.
3. Perbarui status FR dan baris registri wiring.
4. Setelah verifikasi, tulis entri di `docs/EXECUTION_LOG.md` (berkas dibuat saat eksekusi pertama).

---

## 3. Isi Setiap Sisi

| FE (`SRS_[MOD]_FE.md`) | BE (`SRS_[MOD]_BE.md`) |
|---|---|
| Rute dan guard akses | Endpoint (method, route, auth, role, ownership) |
| Loading, empty, error, success, disabled | DTO request dan response, status code |
| Komponen dan hook | Validasi dan batas (VR) |
| Query key, `staleTime`, invalidation | Business rule (BR) |
| Copy teks (key ID/EN) | Skema DB, migrasi, index |
| Aksesibilitas, responsif, reduced motion | Pipeline AI, prompt, adapter provider |
| Audio, mikrofon, maskot di browser | Rate limit, kuota, idempotency |
| Fixture sesuai DTO (saat `Stub BE`) | Audit event, job latar, pemetaan galat |
| Acceptance criteria `AC-[MOD]-FE-NNN` | Acceptance criteria `AC-[MOD]-BE-NNN` |

---

## 4. Modul SRS

Rute dan prefix API bersifat `USULAN`; BE SRS menetapkan yang final. Kode layar H1–H14 harus dicocokkan dengan `DESIGNER_GUIDE.md`.

| No | Modul | SRS FE | SRS BE | Feature PRD | Rute FE | Prefix API (usulan) | Status FE | Status BE |
|---:|---|---|---|---|---|---|---|---|
| 01 | Akun dan Privasi | `SRS_AUTH_FE.md` | `SRS_AUTH_BE.md` | F-AUTH-01—08 | `/login`, `/register` | `/api/auth/*` | Pending — Stub BE | Pending |
| 02 | Dokumen | `SRS_DOC_FE.md` | `SRS_DOC_BE.md` | F-DOC-01—06 | `/setup` | `/api/documents` | Pending — Stub BE | Pending |
| 03 | Profil dan Memori | `SRS_PROF_FE.md` | `SRS_PROF_BE.md` | F-PROF-01—06 | `/understand/[sessionId]` | `/api/profile` | Pending — Stub BE | Pending |
| 04 | Lowongan | `SRS_JOB_FE.md` | `SRS_JOB_BE.md` | F-JOB-01—05 | `/setup`, `/understand/[sessionId]` | `/api/job-postings` | Pending — Stub BE | Pending |
| 05 | Rencana dan Briefing | `SRS_PLAN_FE.md` | `SRS_PLAN_BE.md` | F-PLAN-01—06 | `/understand/[sessionId]`, `/briefing/[sessionId]` | `/api/sessions/[id]/plan` | Pending — Stub BE | Pending |
| 06 | Ruang Wawancara | `SRS_INT_FE.md` | `SRS_INT_BE.md` | F-INT-01—09 | `/room/[sessionId]` | `/api/sessions`, `/api/sessions/[id]/turns` | Pending — Stub BE | Pending |
| 07 | Suara | `SRS_SPCH_FE.md` | `SRS_SPCH_BE.md` | F-SPCH-01—08 | tertanam | `/api/speech/*` | Pending — Stub BE | Pending |
| 08 | Maskot | `SRS_MASC_FE.md` | `SRS_MASC_BE.md` | F-MASC-01—07 | tertanam | N/A (isyarat `delivery` didefinisikan di INT BE) | Pending — Stub BE | N/A |
| 09 | Penilaian | `SRS_EVAL_FE.md` | `SRS_EVAL_BE.md` | F-EVAL-01—08 | tertanam | `/api/answers/[id]/evaluation` | Pending — Stub BE | Pending |
| 10 | Laporan dan Review | `SRS_REP_FE.md` | `SRS_REP_BE.md` | F-REP-01—07 | `/report/[sessionId]` | `/api/sessions/[id]/report` | Pending — Stub BE | Pending |
| 11 | Beranda dan Riwayat | `SRS_HOME_FE.md` | `SRS_HOME_BE.md` | F-HOME-01—05 | `/home`, `/practice`, `/history` | `/api/sessions`, `/api/language-notes` | Pending — Stub BE | Pending |
| 12 | Arah Karier | `SRS_CAR_FE.md` | `SRS_CAR_BE.md` | F-CAR-01—03 | `/career` | `/api/career` | Pending — Stub BE | Pending |
| 13 | Pengaturan dan Privasi | `SRS_SET_FE.md` | `SRS_SET_BE.md` | F-SET-01—05 | `/privacy`, `/settings` | `/api/me/*` | Pending — Stub BE | Pending |
| 14 | Sistem | `SRS_SYS_FE.md` | `SRS_SYS_BE.md` | F-SYS-01—04 | 404, error, modal | N/A (memakai kode galat bersama) | Pending — Stub BE | N/A |
| 15 | Demo dan Juri | `SRS_DEMO_FE.md` | `SRS_DEMO_BE.md` | F-DEMO-01—04 | `/contoh` | `/api/demo/*` | Pending — Stub BE | Pending |
| 16 | Operasional | `SRS_OPS_FE.md` | `SRS_OPS_BE.md` | F-OPS-01—07 | N/A | `/api/health`, `/api/usage` | N/A | Pending |

Berkas bertanda `N/A` tidak perlu dibuat selama memang tidak ada pekerjaan di sisi tersebut; bila ternyata ada, ubah status dan buat berkasnya.

Lokasi berkas: `docs/srs/be/` (Backend) dan `docs/srs/fe/` (Frontend).

---

## 5. Registri Wiring

Satu baris per API ID. Diisi oleh agent BE saat mendefinisikan endpoint dan diperbarui oleh kedua agent saat menyambungkan. Daftar periksa wiring ada di `00_CODEBASE.md` §3.5.

| API ID | Method dan Route | SRS BE (FR) | SRS FE (FR) | Hook FE | DTO (`types/`) | Wiring | Catatan |
|---|---|---|---|---|---|---|---|
| `API-OPS-001` | `GET /api/health` | `FR-OPS-BE-004` | — | — | `HealthDTO` | Not wired | Publik |
| `API-OPS-002` | `GET /api/usage` | `FR-OPS-BE-003` | `FR-HOME-FE-001` | `use-home` (via `home/summary`) | `UsageSummaryDTO` | Not wired | Kuota WIB (FE baca dari `HomeSummaryDTO.quota`) |
| `API-AUTH-001` | `POST /api/auth/register` | `FR-AUTH-BE-001` | `FR-AUTH-FE-002` | `use-auth` | `RegisterRequest`, `AuthUserResponse` | Wired (stub) | + Consent |
| `API-AUTH-002` | `POST /api/auth/login` | `FR-AUTH-BE-001` | `FR-AUTH-FE-001` | `use-auth` | `LoginRequest`, `AuthUserResponse` | Wired (stub) | — |
| `API-AUTH-003` | `POST /api/auth/demo` | `FR-AUTH-BE-004` | `FR-AUTH-FE-001` | `use-auth` | `AuthUserResponse` | Wired (stub) | Sandbox `DEMO_JUDGE` |
| `API-AUTH-004` | `POST /api/auth/logout` | `FR-AUTH-BE-001` | `FR-AUTH-FE-003` | `use-auth` | `LogoutResponse` | Wired (stub) | — |
| `API-AUTH-005` | `GET /api/auth/me` | `FR-AUTH-BE-001` | `FR-AUTH-FE-003` | `use-auth` | `AuthUserResponse` | Wired (stub) | — |
| `API-AUTH-006` | `POST /api/auth/consent` | `FR-AUTH-BE-003` | `FR-AUTH-FE-003` | `use-auth` | `ConsentRequest` | Wired (stub) | — |
| `API-AUTH-007` | `GET /api/auth/google` | `FR-AUTH-BE-002` | `FR-AUTH-FE-001` | — | OAuth redirect | Not wired | — |
| `API-DOC-001` | `POST /api/documents` | `FR-DOC-BE-001`, `FR-DOC-BE-002` | `FR-DOC-FE-001`, `FR-DOC-FE-002` | `use-documents` | `DocumentDTO` | Wired (stub) | File / paste |
| `API-DOC-002` | `GET /api/documents` | `FR-DOC-BE-002` | `FR-DOC-FE-003` | `use-documents` | `DocumentDTO` | Wired (stub) | — |
| `API-DOC-003` | `DELETE /api/documents/[documentId]` | `FR-DOC-BE-003` | `FR-DOC-FE-003` | `use-documents` | `DeleteResponse` | Wired (stub) | — |
| `API-PROF-001` | `POST /api/profile/extract` | `FR-PROF-BE-001` | `FR-PROF-FE-001` | `use-profile` | `ProfileDTO` | Wired (stub) | — |
| `API-PROF-002` | `GET /api/profile` | `FR-PROF-BE-002` | `FR-PROF-FE-001` | `use-profile` | `ProfileDTO` | Wired (stub) | — |
| `API-PROF-003` | `PATCH /api/profile` | `FR-PROF-BE-002` | `FR-PROF-FE-001` | `use-profile` | `UpdateProfileRequest`, `ProfileDTO` | Wired (stub) | — |
| `API-PROF-004` | `GET /api/language-notes` | `FR-PROF-BE-003` | `FR-PROF-FE-002`, `FR-HOME-FE-001` | `use-language-notes` | `LanguageNoteDTO` | Wired (stub) | — |
| `API-PROF-005` | `PATCH/DELETE /api/language-notes/[noteId]` | `FR-PROF-BE-003` | `FR-PROF-FE-002` | `use-language-notes` | `LanguageNoteDTO` | Wired (stub) | — |
| `API-JOB-001` | `POST /api/job-postings` | `FR-JOB-BE-001`, `FR-JOB-BE-002` | `FR-JOB-FE-001` | `use-job-posting` | `CreateJobPostingRequest`, `JobPostingDTO` | Wired (stub) | SSRF guard |
| `API-JOB-002` | `GET /api/job-postings/[jobId]` | `FR-JOB-BE-003` | `FR-JOB-FE-002` | `use-job-posting` | `JobPostingDTO` | Wired (stub) | — |
| `API-PLAN-001` | `POST /api/sessions` | `FR-PLAN-BE-001` | `FR-PLAN-FE-001` | `use-plan` | `SessionSummaryDTO` | Wired (stub) | Kuota sesi |
| `API-PLAN-002` | `POST /api/sessions/[sessionId]/plan` | `FR-PLAN-BE-002` | `FR-PLAN-FE-001`, `FR-PLAN-FE-002` | `use-plan` | `SessionPlanDTO` | Wired (stub) | 6 topik bobot |
| `API-PLAN-003` | `GET /api/sessions/[sessionId]/briefing` | `FR-PLAN-BE-003` | `FR-PLAN-FE-003` | `use-plan` | `BriefingDTO` | Wired (stub) | — |
| `API-INT-001` | `POST /api/sessions/[sessionId]/start` | `FR-INT-BE-001` | `FR-INT-FE-001` | `use-interview` | `InterviewStateDTO` | Wired (stub) | — |
| `API-INT-002` | `GET /api/sessions/[sessionId]/state` | `FR-INT-BE-002` | `FR-INT-FE-001` | `use-interview` | `InterviewStateDTO` | Wired (stub) | Resume |
| `API-INT-003` | `POST /api/sessions/[sessionId]/turns/[turnNo]/answer` | `FR-INT-BE-001` | `FR-INT-FE-002` | `use-interview` | `SubmitAnswerRequest`, `SubmitAnswerResponse` | Wired (stub) | Idempotent |
| `API-INT-004` | `POST /api/sessions/[sessionId]/turns/[turnNo]/hint` | `FR-INT-BE-003` | `FR-INT-FE-003` | `use-interview` | `HintDTO` | Wired (stub) | Practice only |
| `API-INT-005` | `POST /api/sessions/[sessionId]/stop` | `FR-INT-BE-002` | `FR-INT-FE-004` | `use-interview` | `StopSessionResponse` | Wired (stub) | Partial/abandoned |
| `API-EVAL-001` | `GET /api/answers/[answerId]/evaluation` | `FR-EVAL-BE-001`, `FR-EVAL-BE-002` | `FR-EVAL-FE-001`, `FR-EVAL-FE-002` | `use-evaluation` | `EvaluationDTO` | Wired (stub) | Polling 3s |
| `API-EVAL-002` | `POST /api/answers/[answerId]/evaluation/retry` | `FR-EVAL-BE-003` | `FR-EVAL-FE-001` | `use-evaluation` | `RetryEvaluationResponse` | Wired (stub) | — |
| `API-EVAL-003` | `POST /api/corrections/[correctionId]/report` | `FR-EVAL-BE-003` | `FR-EVAL-FE-003` | `use-evaluation` | `CorrectionDTO` | Wired (stub) | — |
| `API-REP-001` | `GET /api/sessions/[sessionId]/report` | `FR-REP-BE-001`, `FR-REP-BE-002` | `FR-REP-FE-001`—`003` | `use-report` | `ReportDTO` | Wired (stub) | — |
| `API-SPCH-001` | `POST /api/speech/transcribe` | `FR-SPCH-BE-001` | `FR-SPCH-FE-003` | `use-speech` | `TranscribeResponseDTO` | Wired (stub) | No audio stored |
| `API-SPCH-002` | `POST /api/speech/tts` | `FR-SPCH-BE-002` | `FR-SPCH-FE-002` | `use-speech` | `TtsRequest`, `audio/mpeg` | Wired (stub) | — |
| `API-HOME-001` | `GET /api/home/summary` | `FR-HOME-BE-001` | `FR-HOME-FE-001` | `use-home` | `HomeSummaryDTO` | Wired (stub) | — |
| `API-HOME-002` | `GET /api/sessions` | `FR-HOME-BE-002` | `FR-HOME-FE-002` | `use-home` | `SessionListItemDTO` | Wired (stub) | Cursor pagination |
| `API-HOME-003` | `DELETE /api/sessions/[sessionId]` | `FR-HOME-BE-002` | `FR-HOME-FE-002` | `use-home` | `DeleteResponse` | Wired (stub) | Cascade |
| `API-CAR-001` | `POST /api/career/suggestions` | `FR-CAR-BE-001` | `FR-CAR-FE-001` | `use-career` | `CareerSuggestionsDTO` | Wired (stub) | — |
| `API-SET-001` | `GET /api/me/settings` | `FR-SET-BE-001` | `FR-SET-FE-002` | `use-settings` | `UserSettingsDTO` | Wired (stub) | — |
| `API-SET-002` | `PATCH /api/me/settings` | `FR-SET-BE-001` | `FR-SET-FE-002` | `use-settings` | `UserSettingsDTO` | Wired (stub) | — |
| `API-SET-003` | `POST /api/me/consent/revoke` | `FR-SET-BE-001` | `FR-SET-FE-002` | `use-settings` | `ConsentRevokeResponse` | Wired (stub) | — |
| `API-SET-004` | `DELETE /api/me` | `FR-SET-BE-002` | `FR-SET-FE-003` | `use-settings` | `DeleteResponse` | Wired (stub) | Hard delete |
| `API-DEMO-001` | `GET /api/demo/sample` | `FR-DEMO-BE-001` | `FR-DEMO-FE-001` | `use-demo` | `SampleSessionDTO` | Wired (stub) | Publik statis |
| `API-DEMO-002` | `POST /api/demo/reset` | `FR-DEMO-BE-002` | `FR-DEMO-FE-002` | `use-demo` | `DemoResetResponse` | Wired (stub) | `DEMO_JUDGE` |

**Status wiring:** `Not wired` → `Wired (stub)` → `Wired (live)` → `Verified`.

Aturan perubahan kontrak:
- Perubahan DTO, route, atau kode galat yang sudah `Wired` dicatat sebagai *Contract Change* di EXECUTION_LOG, dan baris registri dikembalikan ke `Wired (live)` sampai diverifikasi ulang.
- Agent FE tidak mengubah DTO sendiri; ajukan permintaan di SRS FE.

---

## 6. Prioritas Implementasi

| Batch | Modul | Alasan |
|---|---|---|
| 1. Fondasi | OPS (inti), AUTH, DOC, PROF, JOB | Env, klien LLM, `llm:smoke`, login, ekstraksi profil |
| 2. Alur demo utama | PLAN, INT, EVAL, REP, DEMO | Wawancara teks sampai laporan; Sesi Contoh sebagai pengaman dini |
| 3. Suara dan maskot | SPCH, MASC | STT, TTS, pengucapan, maskot |
| 4. Retensi dan polesan | HOME, SYS, SET, CAR | Beranda, riwayat, privasi, halaman sistem |
| 5. Stretch | REP jawab ulang, INT kesulitan adaptif, SET UI Inggris, AUTH lupa password, SPCH caption sinkron | Hanya bila waktu tersisa |

Prinsip: alur teks end-to-end dan Sesi Contoh harus berfungsi sebelum suara dan maskot.

---

## 7. Status Rule

| Status | Arti |
|---|---|
| `Pending` | Belum diverifikasi ada dan berfungsi di codebase |
| `Pending — Stub BE` | FE selesai memakai fixture sesuai DTO; menunggu BE |
| `Pending — Menunggu FE` | BE selesai; belum ada konsumen |
| `Partial` | Sebagian berjalan; gap wajib ditulis di heading FR |
| `Done` | Route, UI/API, authorization, persistence, error handling, dan acceptance test diverifikasi |

Jangan mengklaim hal berikut berfungsi sebelum `Done` di kedua sisi:
- Wawancara suara (STT dan TTS), termasuk di proposal dan demo.
- Koreksi pengucapan untuk Deutsch dan 日本語 (prosody hanya en-US).
- Maskot dan sinkron bicara.
- Link lowongan otomatis.
- Penghapusan data (hard delete) dan lanjut sesi lintas perangkat.
- Skor sebagai "tes resmi" atau setara CEFR/JLPT (dilarang di semua status).

---

## 8. Template Kerangka SRS

Agent penulis SRS memakai kerangka berikut agar semua modul seragam.

### 8.1 `SRS_[MOD]_FE.md`

```markdown
# SRS [MOD] — Frontend
**Modul:** [Nama] · **Feature PRD:** F-[MOD]-NN—NN · **Versi:** 1.0
**Implementation Status:** Pending
**SRS BE terkait:** SRS_[MOD]_BE.md

## 1. Ringkasan dan Layar
(rute, guard, kode layar H#, ringkasan alur)

## 2. Functional Requirements
### FR-[MOD]-FE-001: Judul (Status: Pending)
- **Feature:** F-[MOD]-NN
- **Memakai API:** API-[MOD]-NNN
- **Layar/Komponen:** ...
- **State:** loading · empty · error + retry · success · disabled
- **Query/Mutation:** hook, query key, staleTime, invalidation
- **Copy key:** ...
- **Aksesibilitas:** ...
- **Acceptance:** AC-[MOD]-FE-001 ...

## 3. Komponen dan Hook
## 4. Mapping Error → Pesan UI
## 5. Fixture Stub (bila BE belum Done)
## 6. Open Issues dan [ISI]
```

### 8.2 `SRS_[MOD]_BE.md`

```markdown
# SRS [MOD] — Backend
**Modul:** [Nama] · **Feature PRD:** F-[MOD]-NN—NN · **Versi:** 1.0
**Implementation Status:** Pending
**SRS FE terkait:** SRS_[MOD]_FE.md

## 1. Ringkasan dan Alur (WF-[MOD]-NNN)
## 2. Business Rules
### BR-[MOD]-001: Judul
## 3. Validation Rules
### VR-[MOD]-001: Judul
## 4. API
### API-[MOD]-001: Judul
- **Method dan route:** ...
- **Auth/Role/Ownership:** ...
- **Request:** params · query · body (DTO)
- **Response:** DTO · status code
- **Error mapping:** kode → HTTP → pesan aman
- **Idempotency/Rate limit/Timeout:** ...
- **Audit:** ...
## 5. Functional Requirements
### FR-[MOD]-BE-001: Judul (Status: Pending)
- **Feature:** F-[MOD]-NN · **Implements:** API-[MOD]-001
- **Acceptance:** AC-[MOD]-BE-001 ...
## 6. Data Model dan Migrasi
## 7. Provider/AI (bila ada) — adapter, skema keluaran, guardrail
## 8. Open Issues dan [ISI]
```

---

## 9. Konvensi ID

| Item | Format | Contoh |
|---|---|---|
| Feature | `F-[MOD]-NN` | `F-REP-03` |
| FR FE | `FR-[MOD]-FE-NNN` | `FR-REP-FE-001` |
| FR BE | `FR-[MOD]-BE-NNN` | `FR-REP-BE-001` |
| Acceptance | `AC-[MOD]-FE-NNN` / `AC-[MOD]-BE-NNN` | `AC-REP-BE-001` |
| Business rule | `BR-[MOD]-NNN` | `BR-REP-001` |
| Validation | `VR-[MOD]-NNN` | `VR-INT-001` |
| API | `API-[MOD]-NNN` | `API-REP-001` |
| Workflow | `WF-[MOD]-NNN` | `WF-INT-001` |

Pemetaan ID lama dokumen 01 (`BR-01…25`) ke ID modul ada di `01_PRD.md` §9. Setiap BR di SRS BE mencantumkan ID lamanya bila ada, agar penelusuran ke dokumen 01 tidak putus.
