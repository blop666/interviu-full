# InterviU — Software Requirements Specification Index

**Sumber kebenaran:** `01_PRD.md`, `00_PROJECT_CONTEXT.md`, `00_TECH_STACK.md`, `00_CODEBASE.md`
**Versi:** 1.1
**Tanggal:** 27 Desember 2026
**Implementation Status:** Specification and implementation snapshot synchronized through commit `7cac753`. FE modules are implemented and registered FE↔BE routes are verified; remaining gaps are documented explicitly instead of being hidden behind the old `Pending — Stub BE` baseline.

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
| 01 | Akun dan Privasi | `SRS_AUTH_FE.md` | `SRS_AUTH_BE.md` | F-AUTH-01—08 | `/login`, `/register` | `/api/auth/*` | Implemented | **Verified** (`EXEC-007`) |
| 02 | Dokumen | `SRS_DOC_FE.md` | `SRS_DOC_BE.md` | F-DOC-01—06 | `/setup` | `/api/documents` | Implemented | **Verified** (`EXEC-007`) |
| 03 | Profil dan Memori | `SRS_PROF_FE.md` | `SRS_PROF_BE.md` | F-PROF-01—06 | `/understand/[sessionId]` | `/api/profile` | Implemented | **Verified** (`EXEC-007`) |
| 04 | Lowongan | `SRS_JOB_FE.md` | `SRS_JOB_BE.md` | F-JOB-01—05 | `/setup`, `/understand/[sessionId]` | `/api/job-postings` | Implemented | **Verified** (`EXEC-007`) |
| 05 | Rencana dan Briefing | `SRS_PLAN_FE.md` | `SRS_PLAN_BE.md` | F-PLAN-01—06 | `/understand/[sessionId]`, `/briefing/[sessionId]` | `/api/sessions/[id]/plan` | Implemented | **Verified** (`EXEC-008`) |
| 06 | Ruang Wawancara | `SRS_INT_FE.md` | `SRS_INT_BE.md` | F-INT-01—09 | `/room/[sessionId]` | `/api/sessions`, `/api/sessions/[id]/turns` | Implemented | **Verified** (`EXEC-008`) |
| 07 | Suara | `SRS_SPCH_FE.md` | `SRS_SPCH_BE.md` | F-SPCH-01—08 | tertanam | `/api/speech/*` | Implemented | **Verified** (`EXEC-010`) |
| 08 | Maskot | `SRS_MASC_FE.md` | `SRS_MASC_BE.md` | F-MASC-01—07 | tertanam | N/A (isyarat `delivery` didefinisikan di INT BE) | Implemented | N/A |
| 09 | Penilaian | `SRS_EVAL_FE.md` | `SRS_EVAL_BE.md` | F-EVAL-01—08 | tertanam | `/api/answers/[id]/evaluation` | Implemented | **Verified** (`EXEC-008`) |
| 10 | Laporan dan Review | `SRS_REP_FE.md` | `SRS_REP_BE.md` | F-REP-01—07 | `/report/[sessionId]` | `/api/sessions/[id]/report` | Implemented | **Verified** (`EXEC-008`) |
| 11 | Beranda dan Riwayat | `SRS_HOME_FE.md` | `SRS_HOME_BE.md` | F-HOME-01—05 | `/home`, `/history` | `/api/sessions`, `/api/language-notes` | Implemented | **Verified** (`EXEC-011`) |
| 12 | Arah Karier | `SRS_CAR_FE.md` | `SRS_CAR_BE.md` | F-CAR-01—03 | `/career` | `/api/career` | Implemented | **Verified** (`EXEC-011`) |
| 13 | Pengaturan dan Privasi | `SRS_SET_FE.md` | `SRS_SET_BE.md` | F-SET-01—05 | `/privacy`, `/settings` | `/api/me/*` | Implemented | **Verified** (`EXEC-011`) |
| 14 | Sistem | `SRS_SYS_FE.md` | `SRS_SYS_BE.md` | F-SYS-01—04 | 404, error, modal | N/A (memakai kode galat bersama) | Partial | N/A |
| 15 | Demo dan Juri | `SRS_DEMO_FE.md` | `SRS_DEMO_BE.md` | F-DEMO-01—04 | `/contoh` | `/api/demo/*` | Implemented | **Verified** (`EXEC-008`) |
| 16 | Operasional | `SRS_OPS_FE.md` | `SRS_OPS_BE.md` | F-OPS-01—07 | N/A | `/api/health`, `/api/usage` | N/A | **Verified** (`EXEC-007`) |

Berkas bertanda `N/A` tidak perlu dibuat selama memang tidak ada pekerjaan di sisi tersebut; bila ternyata ada, ubah status dan buat berkasnya.

Lokasi berkas: `docs/srs/be/` (Backend) dan `docs/srs/fe/` (Frontend).

---

## 5. Registri Wiring

Satu baris per API ID. Diisi oleh agent BE saat mendefinisikan endpoint dan diperbarui oleh kedua agent saat menyambungkan. Daftar periksa wiring ada di `00_CODEBASE.md` §3.5.

Jumlah API ID terdaftar: **44** (43 dari Batch 1-3 + `API-SET-005` yang
ditambahkan pada Batch 4 untuk portabilitas data — lihat `EXECUTION_LOG`
entri `EXEC-011`).

| API ID | Method dan Route | SRS BE (FR) | SRS FE (FR) | Hook FE | DTO (`types/`) | Wiring | Catatan |
|---|---|---|---|---|---|---|---|
| `API-OPS-001` | `GET /api/health` | `FR-OPS-BE-004` | — | — | `HealthDTO` | Verified | Publik |
| `API-OPS-002` | `GET /api/usage` | `FR-OPS-BE-003` | `FR-HOME-FE-001` | `use-home` | `UsageSummaryDTO` | Verified | Kuota WIB |
| `API-AUTH-001` | `POST /api/auth/register` | `FR-AUTH-BE-001` | `FR-AUTH-FE-002` | `use-auth` | `RegisterRequest`, `AuthUserResponse` | Verified | + Consent |
| `API-AUTH-002` | `POST /api/auth/login` | `FR-AUTH-BE-001` | `FR-AUTH-FE-001` | `use-auth` | `LoginRequest`, `AuthUserResponse` | Verified | — |
| `API-AUTH-003` | `POST /api/auth/demo` | `FR-AUTH-BE-004` | `FR-AUTH-FE-001` | `use-auth` | `DemoLoginRequest`, `AuthUserResponse` | Verified | Password diverifikasi server-side sebelum session; proteksi hard-delete dan reset sandbox teruji via gate:demo |
| `API-AUTH-004` | `POST /api/auth/logout` | `FR-AUTH-BE-001` | `FR-AUTH-FE-003` | `use-auth` | `LogoutResponse` | Verified | — |
| `API-AUTH-005` | `GET /api/auth/me` | `FR-AUTH-BE-001` | `FR-AUTH-FE-003` | `use-auth` | `AuthUserResponse` | Verified | — |
| `API-AUTH-006` | `POST /api/auth/consent` | `FR-AUTH-BE-003` | `FR-AUTH-FE-003` | `use-auth` | `ConsentRequest` | Verified | — |
| `API-AUTH-007` | `GET /api/auth/google` | `FR-AUTH-BE-002` | `FR-AUTH-FE-001` | — | OAuth redirect | Not wired | — |
| `API-DOC-001` | `POST /api/documents` | `FR-DOC-BE-001`, `FR-DOC-BE-002` | `FR-DOC-FE-001`, `FR-DOC-FE-002` | `use-documents` | `DocumentDTO` | Verified | File / paste · TXT/PDF/DOCX teruji |
| `API-DOC-002` | `GET /api/documents` | `FR-DOC-BE-002` | `FR-DOC-FE-003` | `use-documents` | `DocumentDTO` | Verified | — |
| `API-DOC-003` | `DELETE /api/documents/[documentId]` | `FR-DOC-BE-003` | `FR-DOC-FE-003` | `use-documents` | `DeleteResponse` | Verified | — |
| `API-PROF-001` | `POST /api/profile/extract` | `FR-PROF-BE-001` | `FR-PROF-FE-001` | `use-profile` | `ProfileDTO` | Verified | — |
| `API-PROF-002` | `GET /api/profile` | `FR-PROF-BE-002` | `FR-PROF-FE-001` | `use-profile` | `ProfileDTO` | Verified | — |
| `API-PROF-003` | `PATCH /api/profile` | `FR-PROF-BE-002` | `FR-PROF-FE-001` | `use-profile` | `UpdateProfileRequest`, `ProfileDTO` | Verified | — |
| `API-PROF-004` | `GET /api/language-notes` | `FR-PROF-BE-003` | `FR-PROF-FE-002`, `FR-HOME-FE-001` | `use-language-notes` | `LanguageNoteDTO` | Verified | — |
| `API-PROF-005` | `PATCH/DELETE /api/language-notes/[noteId]` | `FR-PROF-BE-003` | `FR-PROF-FE-002` | `use-language-notes` | `LanguageNoteDTO` | Verified | — |
| `API-JOB-001` | `POST /api/job-postings` | `FR-JOB-BE-001`, `FR-JOB-BE-002` | `FR-JOB-FE-001` | `use-job-posting` | `CreateJobPostingRequest`, `JobPostingDTO` | Verified | SSRF guard |
| `API-JOB-002` | `GET /api/job-postings/[jobId]` | `FR-JOB-BE-003` | `FR-JOB-FE-002` | `use-job-posting` | `JobPostingDTO` | Verified | — |
| `API-PLAN-001` | `POST /api/sessions` | `FR-PLAN-BE-001` | `FR-PLAN-FE-001` | `use-plan` | `SessionSummaryDTO` | Verified | Kuota sesi 3/hari |
| `API-PLAN-002` | `POST /api/sessions/[sessionId]/plan` | `FR-PLAN-BE-002` | `FR-PLAN-FE-001`, `FR-PLAN-FE-002` | `use-plan` | `SessionPlanDTO` | Verified | 6 topik bobot · `decisionTrace` terisi |
| `API-PLAN-003` | `GET /api/sessions/[sessionId]/briefing` | `FR-PLAN-BE-003` | `FR-PLAN-FE-003` | `use-plan` | `BriefingDTO` | Verified | Statis 3 bahasa × 3 level · nol token |
| `API-INT-001` | `POST /api/sessions/[sessionId]/start` | `FR-INT-BE-001` | `FR-INT-FE-001` | `use-interview` | `InterviewStateDTO` | Verified | — |
| `API-INT-002` | `GET /api/sessions/[sessionId]/state` | `FR-INT-BE-002` | `FR-INT-FE-001` | `use-interview` | `InterviewStateDTO` | Verified | Resume · lazy repair (tunda 90 detik) |
| `API-INT-003` | `POST /api/sessions/[sessionId]/turns/[turnNo]/answer` | `FR-INT-BE-001` | `FR-INT-FE-002` | `use-interview` | `SubmitAnswerRequest`, `SubmitAnswerResponse` | Verified | Idempotent · `nextTurn: null` + `nextTurnPending` (`CC-07`) |
| `API-INT-004` | `POST /api/sessions/[sessionId]/turns/[turnNo]/hint` | `FR-INT-BE-003` | `FR-INT-FE-003` | `use-interview` | `HintDTO` | Verified | Practice only · simulasi → 403 |
| `API-INT-005` | `POST /api/sessions/[sessionId]/stop` | `FR-INT-BE-002` | `FR-INT-FE-004` | `use-interview` | `StopSessionResponse` | Verified | Partial/abandoned |
| `API-INT-006` | `POST /api/sessions/[sessionId]/turns/[turnNo]/revise` | `FR-INT-BE-001` | `FR-INT-FE-002` | `use-interview` | `SubmitAnswerRequest`, `ReviseAnswerResponse` | Verified | Ganti jawaban pada giliran yang sama · progres tidak mundur · evaluasi diulang |
| `API-EVAL-001` | `GET /api/answers/[answerId]/evaluation` | `FR-EVAL-BE-001`, `FR-EVAL-BE-002` | `FR-EVAL-FE-001`, `FR-EVAL-FE-002` | `use-evaluation` | `EvaluationDTO` | Verified | Polling 3s · reaper bila `evaluating` > 2 menit |
| `API-EVAL-002` | `POST /api/answers/[answerId]/evaluation/retry` | `FR-EVAL-BE-003` | `FR-EVAL-FE-001` | `use-evaluation` | `RetryEvaluationResponse` | Verified | — |
| `API-EVAL-003` | `POST /api/corrections/[correctionId]/report` | `FR-EVAL-BE-003` | `FR-EVAL-FE-003` | `use-evaluation` | `CorrectionDTO` | Verified | Koreksi `dropped` tidak pernah sampai user |
| `API-REP-001` | `GET /api/sessions/[sessionId]/report` | `FR-REP-BE-001`, `FR-REP-BE-002` | `FR-REP-FE-001`—`003` | `use-report` | `ReportDTO` | Verified | Idempoten · skor dihitung di kode |
| `API-SPCH-001` | `POST /api/speech/transcribe` | `FR-SPCH-BE-001` | `FR-SPCH-FE-003` | `use-speech` | `TranscribeResponseDTO` | Verified | No audio stored · maks **4 MB** (kompresi client) · STT primer Groq · pronunciation `not_available` (K-1) |
| `API-SPCH-002` | `POST /api/speech/tts` | `FR-SPCH-BE-002` | `FR-SPCH-FE-002` | `use-speech` | `TtsRequest`, `audio/mpeg` | Verified | Primer Azure Neural · fallback Edge TTS · cache memori per user (`X-Speech-Cache`) |
| `API-HOME-001` | `GET /api/home/summary` | `FR-HOME-BE-001` | `FR-HOME-FE-001` | `use-home` | `HomeSummaryDTO` | Verified | Sesi aktif · tren skor 10 · kuota (K-11 tambah field suara) |
| `API-HOME-002` | `GET /api/sessions` | `FR-HOME-BE-002` | `FR-HOME-FE-002` | `use-home` | `SessionListItemDTO` | Verified | Cursor pagination `createdAt|id` · lazy check 2 jam |
| `API-HOME-003` | `DELETE /api/sessions/[sessionId]` | `FR-HOME-BE-002` | `FR-HOME-FE-002` | `use-home` | `DeleteResponse` | Verified | Cascade 6 tabel turunan · dokumen/lowongan tetap (K-10) |
| `API-CAR-001` | `POST /api/career/suggestions` | `FR-CAR-BE-001` | `FR-CAR-FE-001` | `use-career` | `CareerSuggestionsDTO` | Verified | 2-3 saran · `matchedFacts` difilter di kode · disclaimer "bukan tes bakat" |
| `API-SET-001` | `GET /api/me/settings` | `FR-SET-BE-001` | `FR-SET-FE-002` | `use-settings` | `UserSettingsDTO` | Verified | Preferensi default di `profiles` (K-8) |
| `API-SET-002` | `PATCH /api/me/settings` | `FR-SET-BE-001` | `FR-SET-FE-002` | `use-settings` | `UserSettingsDTO` | Verified | Upsert profil bila belum ada |
| `API-SET-003` | `POST /api/me/consent/revoke` | `FR-SET-BE-001` | `FR-SET-FE-002` | `use-settings` | `ConsentRevokeResponse` | Verified | Baris consent terakhir diperbarui (K-9) |
| `API-SET-004` | `DELETE /api/me` | `FR-SET-BE-002` | `FR-SET-FE-003` | `use-settings` | `DeleteResponse` | Verified | Hard delete · konfirmasi persis `HAPUS` |
| `API-SET-005` | `GET /api/me/export` | `FR-SET-BE-001` | `FR-SET-FE-003` | `use-settings` | `UserDataExport` | Verified | **API baru (K-6)** · portabilitas data · tanpa `passwordHash` |
| `API-DEMO-001` | `GET /api/demo/sample` | `FR-DEMO-BE-001` | `FR-DEMO-FE-001` | `use-demo` | `SampleSessionDTO` | Verified | Publik statis · nol panggilan AI |
| `API-DEMO-002` | `POST /api/demo/reset` | `FR-DEMO-BE-002` | `FR-DEMO-FE-002` | `use-demo` | `DemoResetResponse` | Verified | `DEMO_JUDGE` |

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

---

## 10. Keputusan Teknis Final (ADR)

> Dikonfirmasi user pada **14 Desember 2026**. Detail lengkap dan alasan ada di `docs/00_TECH_STACK.md` §1 dan `docs/EXECUTION_LOG.md` entri `EXEC-004`.

| ID | Keputusan | Nilai final | Modul SRS yang terdampak |
|---|---|---|---|
| TS-01 | Stack Next.js | Next.js 16 App Router + React 19 + TS strict | Seluruh modul |
| TS-02 | Autentikasi | Session cookie custom di `lib/auth/session.ts` (`crypto.scrypt`, nol library) | `AUTH` |
| TS-03 | PostgreSQL | Supabase (free tier) - **diubah 15 Des 2026**, lihat `CC-05` | Seluruh modul |
| TS-04 | LLM | aerolink `https://cgapi.aerolink.lat/v1` · `gpt-6-luna` → fallback `gpt-6.1-terra` | `OPS`, `PROF`, `JOB`, `PLAN`, `INT`, `EVAL`, `REP`, `CAR` |
| TS-05 | UI kit | HeroUI v3 | Seluruh SRS FE |
| TS-06 | Library ikon | `iconoir-react` | Seluruh SRS FE |
| TS-07 | Validasi | Zod | Seluruh SRS BE |
| TS-08 | Ekstraksi dokumen | `unpdf` (PDF) + `mammoth` (DOCX) | `DOC` |
| TS-09 | Pola akses Azure Speech | Route Handler (kunci tidak pernah ke browser) | `SPCH` |
| TS-10 | Tugas latar | Lazy check saat `GET /api/sessions` + reaper `evaluating` | `INT`, `EVAL` |
| TS-11 | Test runner | Vitest | `OPS`, `EVAL` (scoring & verification) |
| TS-12 | Batas token global | 10.000.000 token/hari | `OPS` |
| TS-13 | Stack suara | STT Groq Whisper → Azure fallback · TTS Azure Neural → Edge fallback · Pronunciation Azure (`en-US`) | `SPCH` |

### Perubahan Kontrak yang Tersimpan di Dokumen Ini

| ID | Perubahan | Dampak |
|---|---|---|
| `CC-01` | Batas audio jawaban **10 MB → 4 MB**; client wajib kompresi WebM/Opus | `SRS_SPCH_BE.md` VR-SPCH-001, `SRS_SPCH_FE.md` |
| `CC-02` | Evaluasi dijalankan asinkron lewat `after()` + reaper (bukan inline blocking) | `SRS_EVAL_BE.md`, `SRS_INT_BE.md`, `SRS_EVAL_FE.md` |
| `CC-03` | Penyedia STT/TTS/Pronunciation berubah (lihat TS-13) | `SRS_SPCH_BE.md` |
| `CC-04` | Urutan topik adaptif (bukan statis); bobot per slot ditetapkan di kode — **dikonfirmasi 15 Des 2026** | `SRS_PLAN_BE.md`, `01_PRD.md` §9 |
| `CC-05` | Penyedia database **Neon → Supabase** (free tier); driver `postgres` (postgres.js) + Drizzle ORM, **bukan** `@supabase/supabase-js`; koneksi lewat Supavisor pooler dengan `prepare: false`. Ditambah tabel ke-18 `rate_limit_buckets` untuk rate limit berbasis database | `00_TECH_STACK.md` TS-03, `SRS_OPS_BE.md`, `SRS_AUTH_BE.md` §8, `02_BATCH_ROADMAP.md` §3.2 |
| `CC-06` | Field profil `organization`, `period`, `degreeOrMajor`, `selfLevel` menjadi **nullable** (`string \| null`); "tidak diketahui" direpresentasikan `null`, bukan string kosong | `types/profile.ts`, `SRS_PROF_BE.md` §5, `00_CODEBASE.md` §11 |
| `CC-08` | `GET /api/sessions` naik ke **cursor pagination**: cursor base64url `createdAt\|id`, `limit` 1..30 (default 10), filter opsional `targetLang` & `status`. `SessionListItemDTO` adalah **superset** `SessionSummaryDTO` (field lama tidak berubah, tambah `contentScore` & `languageScore`). Client yang sebelumnya memakai offset harus pindah ke cursor | `SRS_HOME_BE.md` §4 (API-HOME-002), `types/home.ts`, `SRS_HOME_FE.md` |
| `CC-09` | `HomeSummaryDTO.quota` dan `UsageSummaryDTO` **tambah 2 field**: `speechSecondsUsed` & `speechSecondsLimit` (menutup temuan `EXEC-010` butir 4). Perubahan aditif - field lama tidak berubah | `SRS_HOME_BE.md` §4, `SRS_OPS_BE.md` §4, `types/health.ts` |
| `CC-10` | **API baru** `API-SET-005` = `GET /api/me/export` (portabilitas data). Registri wiring naik dari **43 menjadi 44** API ID. Penambahan endpoint, bukan perubahan kontrak lama | `SRS_SET_BE.md` §4, `SRS_SET_FE.md`, `docs/05_BATCH4_PLAN.md` (K-6) |

Status wiring per 17 Des 2026 (`EXEC-012`): **43 dari 44 API ID berstatus
`Verified`** (sudah diimplementasikan dan diuji gate otomatis terhadap
Supabase + LLM live). API ID yang belum `Verified`: `API-AUTH-007`
(OAuth Google - belum ada kredensial client ID/secret). `API-AUTH-003`
sudah aktif dan terverifikasi penuh (`DEMO_JUDGE`).
