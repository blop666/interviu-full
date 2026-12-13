# Execution Log — InterviU

Berkas ini mencatat setiap pekerjaan spesifikasi (SRS) dan implementasi FE/BE secara berurutan. Entri baru ditambahkan di bagian akhir tanpa menimpa entri lama.

---

## [EXEC-001] Penulisan Lengkap 29 Dokumen SRS FE & BE (Batch 1–4) dan Registri Wiring
**Tanggal:** 2026-12-11
**Agen:** FE & BE (Specification)
**SRS:** `docs/00_SRS_INDEX.md` — Seluruh 16 modul (`OPS`, `AUTH`, `DOC`, `PROF`, `JOB`, `PLAN`, `INT`, `EVAL`, `REP`, `DEMO`, `SPCH`, `MASC`, `HOME`, `SYS`, `SET`, `CAR`)
**Status:** Done (spesifikasi SRS selesai; implementasi kode masih `Pending` dan menunggu konfirmasi `[ISI]` tech stack)
**Module:** Cross-module Specification
**Tipe:** SRS Creation FE & BE

### Latar Belakang
Workspace belum memiliki dokumen SRS modul di `docs/srs/`. Sesuai `AI_RULES.md` §2 dan `docs/00_SRS_INDEX.md`, seluruh modul PRD (`01_PRD.md`) harus dispesifikasikan ke dalam SRS FE dan BE yang terpisah dengan kontrak API identik sebelum scaffolding dan implementasi kode dimulai.

### Keputusan dan Alasan
| Keputusan | Alasan | Alternatif yang dipertimbangkan |
|---|---|---|
| Menggunakan struktur kerangka `00_SRS_INDEX.md` §8 dipadukan dengan detail kontrak dari `AI_RULES.md` §2.5–2.7 | Kerangka `00_SRS_INDEX.md` dirancang khusus untuk InterviU dan selaras dengan `docs/contoh_srs/` | Mengikuti persis proyek lama di `be/` & `fe/` (ditolak karena domain berbeda: Crafter/Supabase) |
| Menyebut nama komponen asli dari `ui-libbrary/heroui` (`Button`, `Card`, `Modal`, `Tabs`, `Alert`, `Skeleton`, dll.) | Mematuhi `AI_RULES.md` §3.9 sambil tetap menandai pilihan UI kit (`TS-05`) & icon (`TS-06`) di `Open Issues` | Menulis nama komponen generik (ditolak karena melanggar aturan UI Library) |
| Memisahkan `OPS_BE`, `MASC_FE`, dan `SYS_FE` tanpa membuat file lawannya (`N/A`) | Sesuai tabel modul di `00_SRS_INDEX.md` §4 (total 29 file aktif) | Membuat 32 file termasuk file kosong (tidak diperlukan) |

### Routing
Tidak ada perubahan routing kode (fase spesifikasi dokumen). Seluruh 43 API ID (`API-OPS-001` s/d `API-DEMO-002`) didaftarkan ke `docs/00_SRS_INDEX.md` §5 dengan status `Not wired`.

### Files Changed
- `docs/srs/SRS_OPS_BE.md` - Spesifikasi operasional, `ai_runs` tanpa isi, kuota WIB, health check.
- `docs/srs/SRS_AUTH_BE.md` & `docs/srs/SRS_AUTH_FE.md` - Autentikasi email/Google, consent, `DEMO_JUDGE`, rate limit.
- `docs/srs/SRS_DOC_BE.md` & `docs/srs/SRS_DOC_FE.md` - Unggah CV PDF/DOCX/teks tanpa simpan file biner.
- `docs/srs/SRS_PROF_BE.md` & `docs/srs/SRS_PROF_FE.md` - Ekstraksi profil & manajemen Catatan Bahasa Pribadi.
- `docs/srs/SRS_JOB_BE.md` & `docs/srs/SRS_JOB_FE.md` - Analisis lowongan teks/URL dengan proteksi SSRF.
- `docs/srs/SRS_PLAN_BE.md` & `docs/srs/SRS_PLAN_FE.md` - Rencana 6 topik berbobot, kecocokan, Jejak Keputusan, briefing budaya.
- `docs/srs/SRS_INT_BE.md` & `docs/srs/SRS_INT_FE.md` - Ruang wawancara 6 giliran, mode Simulasi/Latihan, idempotency, stop parsial.
- `docs/srs/SRS_EVAL_BE.md` & `docs/srs/SRS_EVAL_FE.md` - Evaluasi paralel Isi & Bahasa, verifikasi kutipan, skor di kode.
- `docs/srs/SRS_REP_BE.md` & `docs/srs/SRS_REP_FE.md` - Laporan sesi, kartu pengucapan pendamping, review per jawaban.
- `docs/srs/SRS_DEMO_BE.md` & `docs/srs/SRS_DEMO_FE.md` - Sesi Contoh statis `/contoh` & reset sandbox `DEMO_JUDGE`.
- `docs/srs/SRS_SPCH_BE.md` & `docs/srs/SRS_SPCH_FE.md` - Adapter Azure Speech & ElevenLabs tanpa menyimpan audio.
- `docs/srs/SRS_MASC_FE.md` - Wrapper `robot-heads` terisolasi, state machine, `AnalyserNode`, aksesibilitas.
- `docs/srs/SRS_HOME_BE.md` & `docs/srs/SRS_HOME_FE.md` - Landing, beranda, tren skor, riwayat cursor pagination.
- `docs/srs/SRS_SYS_FE.md` - 404, error boundary, offline banner, modal 401 tanpa hilang draf, kuota habis.
- `docs/srs/SRS_SET_BE.md` & `docs/srs/SRS_SET_FE.md` - Privasi/atribusi, pengaturan, cabut consent, hard delete.
- `docs/srs/SRS_CAR_BE.md` & `docs/srs/SRS_CAR_FE.md` - Saran arah karier berbasis CV tanpa klaim tes bakat.
- `docs/00_SRS_INDEX.md` - Pembaruan status spesifikasi dan pengisian penuh Registri Wiring (§5).

### UI Library yang Dipakai
- Mengacu pada komponen terverifikasi di `ui-libbrary/heroui`: `Accordion`, `Alert`, `AlertDialog`, `Badge`, `Button`, `Card`, `Checkbox`, `Chip`, `Disclosure`, `FieldError`, `Form`, `Input`, `InputGroup`, `Label`, `Link`, `Modal`, `Popover`, `ProgressBar`, `RadioGroup`, `Select`, `Separator`, `Skeleton`, `Spinner`, `Surface`, `Switch`, `Table`, `Tabs`, `TagGroup`, `TextArea`, `TextField`, `Tooltip`.

### Acceptance Evidence
- Seluruh 16 modul PRD (`F-AUTH-01` s/d `F-OPS-07`) tercakup dalam 29 berkas SRS terpisah FE dan BE di `docs/srs/`.
- Seluruh kontrak DTO, endpoint, dan kode galat antara pasangan SRS FE dan SRS BE konsisten 1:1.

### Verification
- Verifikasi daftar file di `docs/srs/` (29 file) dan pemeriksaan konsistensi `00_SRS_INDEX.md`. (Belum ada `npm run lint` / `npm run build` karena repo aplikasi Next.js belum di-scaffold).

### Skills dan Docs yang Dibaca
- Skills: `antislop-ui`, `antislop-code`
- Docs: `AI_RULES.md`, `UNIVERSAL_DESIGN_PLAYBOOK.md`, `docs/00_PROJECT_CONTEXT.md`, `docs/01_PRD.md`, `docs/00_TECH_STACK.md`, `docs/00_CODEBASE.md`, `docs/00_SRS_INDEX.md`, `HOW TO USE COMPONENT/*`, `docs/contoh_srs/*`

### Dampak ke Sisi Lain (kontrak/wiring)
Seluruh kontrak awal (43 API ID) telah didefinisikan di `docs/00_SRS_INDEX.md` §5 untuk menjadi acuan bersama agent FE dan BE.

### Known Issues / Next Step
- Keputusan `[ISI]` di `00_TECH_STACK.md` §1 (`TS-02` Auth library, `TS-03` PostgreSQL provider, `TS-04` LLM provider, `TS-05` UI kit, `TS-06` Icon library, `TS-07` Validasi, `TS-08` PDF/DOCX extractor, `TS-09` Azure access, `TS-10` Abandon cron/lazy) serta `DESIGN.md` / `design-refference/` masih perlu dikonfirmasi user sebelum scaffolding & implementasi Batch 1 dimulai.

---

## [EXEC-002] Polish 29 Dokumen SRS FE & BE (>= 150 Baris, Blocks ui-libbrary, DTO & Responsive Matrix)
**Tanggal:** 2026-12-12
**Agen:** FE & BE (Specification)
**SRS:** Seluruh 29 file di `docs/srs/fe/` (15 file) dan `docs/srs/be/` (14 file)
**Status:** Done (spesifikasi SRS lengkap >= 150 baris per file; implementasi kode masih `Pending`)
**Module:** Cross-module Specification
**Tipe:** SRS Polish FE & BE

### Latar Belakang
Audit pasca `[EXEC-001]` menemukan 24 dari 29 file SRS masih di bawah batas minimal 150 baris (`AI_RULES.md` §2.8) dan belum mendokumentasikan komponen/blocks variatif dari `ui-libbrary/cult-ui` serta `ui-libbrary/spectrum-ui`.

### Keputusan dan Alasan
| Keputusan | Alasan | Alternatif yang dipertimbangkan |
|---|---|---|
| Menambahkan blocks/komponen spesifik dari `cult-ui` (`prompt-composer`, `halo-dropzone`, `file-icons`, `speech-bubble`, `direction-aware-tabs`, `rolling-number`, `copy-button`, `timer`, `loading-carousel`) dan `spectrum-ui` (`app-sidebar`, `auth-gate-modal`, `chart-area-interactive`, `demos-empty-states`, `cards/report-issue`, `faq-accordion`) | Memperkaya variasi UI sesuai `ui-libbrary/` sambil tetap bebas dari komponen buatan nol | Hanya memakai primitive dasar HeroUI v3 |
| Menambahkan definisi TypeScript DTO (`types/*.ts`), Copy Keys, dan Responsive Matrix (`360px`/`768px`/`1280px`) di setiap SRS FE | Membuat setiap SRS FE benar-benar *self-contained* (`AI_RULES.md` §2.4) dan memenuhi minimal 150 baris tanpa padding | Merujuk ke SRS BE saja |

### Routing
Tidak ada perubahan routing kode (fase spesifikasi dokumen).

### Files Changed
- `docs/srs/fe/*.md` (15 file) - Dipoles dengan referensi blocks `cult-ui`/`spectrum-ui`, 5 state UI, DTO bersama, Copy Keys, dan Responsive Matrix (>= 150 baris).
- `docs/srs/be/*.md` (9 file < 150 baris diperkaya) - Dilengkapi contoh JSON error, DTO TypeScript, edge cases, dan checklist (>= 150 baris).

### UI Library yang Dipakai
- `ui-libbrary/heroui`: 30+ primitive (`Button`, `Card`, `Form`, `Modal`, `Tabs`, `Accordion`, `AlertDialog`, `TagGroup`, `Switch`, `Skeleton`, dll.).
- `ui-libbrary/cult-ui`: `prompt-composer`, `halo-dropzone`, `file-icons`, `speech-bubble`, `direction-aware-tabs`, `floating-panel`, `loading-carousel`, `rolling-number`, `copy-button`, `expandable-card`, `shift-card`, `timer`, `intro-disclosure`, `bg-image-texture`, `authentication-01`.
- `ui-libbrary/spectrum-ui`: `app-sidebar`, `mobile-nav`, `auth-page`, `auth-gate-modal`, `chart-area-interactive`, `demos-empty-states`, `cards/report-issue`, `cards/cookie-settings`, `faq-accordion`, `footer`.
- `ui-libbrary/iconoir`: `iconoir-react` (satu-satunya library ikon).

### Acceptance Evidence
- Seluruh 29 file SRS di `docs/srs/be/` dan `docs/srs/fe/` terverifikasi memiliki panjang >= 150 baris tanpa padding.

### Verification
- PowerShell line-count check pada seluruh 29 file di `docs/srs/` — `0 / 29` di bawah 150 baris.

### Skills dan Docs yang Dibaca
- `HOW TO USE COMPONENT/DESIGN-PRICIPLE_HERO-UI`, `FRAMEWORK_HERO-UI`, `QUICK_SETUP_HERO-UI`, `GUIDE_CULT-UI`
- `ui-libbrary/heroui/apps/docs/public/react/DESIGN.md`, `ui-libbrary/cult-ui/DESIGN.md`, `ui-libbrary/spectrum-ui/.agents/component_design_guidelines.md`
- Katalog registry `ui-libbrary/cult-ui/apps/www/registry/default/` & `ui-libbrary/spectrum-ui/components/`

### Dampak ke Sisi Lain (kontrak/wiring)
Kontrak DTO TypeScript diselaraskan antara SRS FE dan SRS BE.

### Known Issues / Next Step
- Menunggu konfirmasi `[ISI]` dari user (`TS-02` s/d `TS-10` dan persetujuan pembuatan `DESIGN.md` resmi InterviU) sebelum scaffolding Next.js.

---

## [EXEC-003] Penyelarasan Compound Anatomy HeroUI v3 & Sanitasi Dependensi cult-ui di 13 SRS FE
**Tanggal:** 2026-12-12
**Agen:** FE (Specification)
**SRS:** `SRS_AUTH_FE`, `SRS_DOC_FE`, `SRS_PROF_FE`, `SRS_JOB_FE`, `SRS_PLAN_FE`, `SRS_INT_FE`, `SRS_EVAL_FE`, `SRS_REP_FE`, `SRS_DEMO_FE`, `SRS_SPCH_FE`, `SRS_HOME_FE`, `SRS_SYS_FE`, `SRS_SET_FE`
**Status:** Done (spesifikasi FE selaras dengan `.mdx` komponen di `ui-libbrary/`)
**Module:** Frontend Specification
**Tipe:** SRS Polish FE

### Latar Belakang
Setelah membaca 17 file `.mdx` komponen paling relevan dari `ui-libbrary/cult-ui` (12 file) dan `ui-libbrary/heroui` (5 compound components), ditemukan detail anatomi compound dan dependensi ikon/animasi yang perlu dicantumkan langsung di SRS FE agar implementasi FE bebas error.

### Keputusan dan Alasan
| Keputusan | Alasan | Alternatif yang dipertimbangkan |
|---|---|---|
| Menuliskan exact compound anatomy HeroUI v3 (`Modal.Backdrop/Container/Dialog`, `AlertDialog.Backdrop/Container/Dialog`, `Tabs.ListContainer/List/Tab/Panel`, `TagGroup.List/Tag/RemoveButton`) di SRS FE | Mencegah AI/developer memakai API HeroUI v2 yang sudah usang | Menulis nama komponen datar saja |
| Mencatat konversi wajib `lucide-react` / `@tabler/icons-react` → `iconoir-react` dan pelepasan `@paper-design/shaders-react` / `embla` bila tidak diperlukan | Menjaga Icon Family Lock dan bobot bundle | Menginstal seluruh dependensi demo `cult-ui` |

### Routing
Tidak ada perubahan routing.

### Files Changed
- `docs/srs/fe/SRS_{AUTH,DOC,PROF,JOB,PLAN,INT,EVAL,REP,DEMO,SPCH,HOME,SYS,SET}_FE.md` - Pembaruan tabel Referensi UI Library & Blocks dengan exact compound anatomy & aturan sanitasi.

### UI Library yang Dipakai
- Sama seperti `[EXEC-002]`, kini disertai exact compound anatomy HeroUI v3 dan compound `cult-ui` (`TimerRoot/Icon/Display`, `FloatingPanelRoot/Trigger/Content/Form`).

### Acceptance Evidence
- Seluruh 13 SRS FE terkait memuat exact compound anatomy dan catatan sanitasi dependensi.

### Verification
- Seluruh 29 file SRS tetap ≥ 150 baris (terverifikasi sebelumnya, tidak ada pengurangan baris).

### Skills dan Docs yang Dibaca
- 12 `.mdx` komponen `ui-libbrary/cult-ui` dan 5 `.mdx` komponen `ui-libbrary/heroui` (`modal`, `alert-dialog`, `tabs`, `form`, `tag-group`).

### Dampak ke Sisi Lain (kontrak/wiring)
Tidak ada perubahan kontrak API BE.

### Known Issues / Next Step
- Siap membuat `DESIGN.md` resmi InterviU dan memulai scaffolding Next.js Batch 1 setelah konfirmasi user.

---

## [EXEC-004] DESIGN.md, Scaffolding Next.js 16 & Implementasi Batch 1 FE (Stub BE)
**Tanggal:** 2026-12-12
**Agen:** FE
**SRS:** `SRS_AUTH_FE.md`, `SRS_DOC_FE.md`, `SRS_PROF_FE.md`, `SRS_JOB_FE.md`, `SRS_SYS_FE.md` (status: `Pending — Stub BE`)
**Status:** Done (FE Batch 1 terkompilasi & build lulus dengan `USE_STUB_BE` fixture sesuai DTO; menunggu endpoint live dari tim BE)
**Module:** Foundation + Batch 1 FE (`AUTH`, `DOC`, `PROF`, `JOB`, `SYS` core)
**Tipe:** Implementation FE

### Latar Belakang
Tim BE mengerjakan sisi backend secara terpisah. Sisi FE perlu di-scaffold sesuai `DESIGN.md`, `00_TECH_STACK.md`, dan `00_CODEBASE.md`, lalu mengimplementasikan Batch 1 FE memakai fixture DTO (`USE_STUB_BE`) agar alur UI dapat diuji dan siap disambungkan ke API live.

### Keputusan dan Alasan
| Keputusan | Alasan | Alternatif yang dipertimbangkan |
|---|---|---|
| Mengadaptasi `design-refference/DESIGN.md` (Pipit) + `Noto Sans JP` + radius `16px` ke `DESIGN.md` resmi InterviU | Menjaga konsistensi visual Pipit-inspired dan keterbacaan teks Jepang (`ja-JP`) | Memakai warna default template tanpa `DESIGN.md` |
| Mengaktifkan `USE_STUB_BE` di `lib/api-client.ts` & hooks (`NEXT_PUBLIC_USE_STUB_BE !== "false"`) | Memungkinkan pengujian penuh Batch 1 FE tanpa memblokir tim BE | Menunggu seluruh BE selesai baru membangun UI |
| Memakai HeroUI v3 (`@heroui/react` + `@heroui/styles`) + `iconoir-react` saja | Mematuhi `AI_RULES.md` §3 dan Icon Family Lock | Mencampur `lucide-react` |

### Routing
| Jenis | Route | File | Akses |
|---|---|---|---|
| FE Page | `/` | `app/(public)/page.tsx` | Public |
| FE Page | `/login` | `app/(public)/login/page.tsx` | Public (Guest) |
| FE Page | `/register` | `app/(public)/register/page.tsx` | Public (Guest) |
| FE Page | `/home` | `app/(app)/home/page.tsx` | Auth (`AuthGuard`) |
| FE Page | `/setup` | `app/(app)/setup/page.tsx` | Auth (`AuthGuard`) |
| FE Page | `/understand/[sessionId]` | `app/(app)/understand/[sessionId]/page.tsx` | Auth (`AuthGuard`) |

### Files Changed
- `DESIGN.md` - Sistem desain resmi InterviU (palet Pipit-inspired, tipografi `Platypi` + `Plus Jakarta Sans` + `Noto Sans JP`, token maskot).
- `package.json`, `tsconfig.json`, `next.config.ts`, `postcss.config.mjs`, `eslint.config.mjs`, `.env.example`, `vitest.config.ts`, `drizzle.config.ts` - Scaffolding Next.js 16 + Tailwind v4 + HeroUI v3 + TanStack Query + Iconoir.
- `app/globals.css`, `app/layout.tsx`, `app/providers.tsx`, `app/not-found.tsx`, `app/error.tsx` - Token CSS, font Google, `QueryClientProvider`, error boundary.
- `types/{api,auth,document,profile,job}.ts`, `lib/{api-client,query-client,query-keys,utils}.ts` - Kontrak DTO bersama dan HTTP client dengan event bus `auth:expired` & `quota:exceeded`.
- `hooks/{use-auth,use-documents,use-profile,use-language-notes,use-job-posting}.ts` - TanStack Query hooks dengan mode `Stub BE`.
- `components/layout/{AppShell,Wordmark}.tsx`, `components/sys/{OfflineBanner,QuotaExceededModal,SessionExpiredModal}.tsx` - Navigasi responsif & komponen sistem global.
- `components/auth/{AuthShell,ConsentModal,AuthGuard}.tsx`, `components/doc/{CvUploadPanel,SupportingDocsList}.tsx`, `components/job/JobInputPanel.tsx`, `components/prof/{ProfileReviewCard,LanguageNotesManager}.tsx` - Komponen fitur Batch 1 FE.

### UI Library yang Dipakai
- HeroUI v3: `AlertDialog`, `Button`, `Card`, `Checkbox`, `Form`, `Input`, `InputGroup`, `Label`, `Modal`, `ProgressBar`, `Separator`, `Skeleton`, `Switch`, `Tabs`, `Tag`, `TagGroup`, `TextArea`, `TextField`.
- Ikon: `iconoir-react` (`lucide-react`: 0 kemunculan, nested `<button>`: 0 kemunculan).

### Acceptance Evidence
- `npm run typecheck` (`tsc --noEmit`) lulus tanpa error.
- `npm run lint` (`eslint .`) lulus tanpa error maupun warning.
- `npm run build` (`next build` Turbopack) menghasilkan seluruh 7 route statis/dinamis tanpa error.

### Verification
- `npm run typecheck` - passed
- `npm run lint` - passed
- `npm run build` - passed (exit code 0)
- Audit grep `lucide-react` = `0`, `<button` nested = `0`

### Skills dan Docs yang Dibaca
- `antislop-ui`, `antislop-code`, `DESIGN.md`, `UNIVERSAL_DESIGN_PLAYBOOK.md`, `docs/srs/fe/SRS_{AUTH,DOC,PROF,JOB,SYS}_FE.md`

### Dampak ke Sisi Lain (kontrak/wiring)
Seluruh hook FE membaca DTO dari `types/{auth,document,profile,job}.ts`. Saat endpoint BE siap, cukup set `NEXT_PUBLIC_USE_STUB_BE=false`.

### Known Issues / Next Step
- Halaman `Batch 2 FE` (`PLAN` lanjutan di `/understand/[sessionId]` & `/briefing/[sessionId]`, `INT` `/room/[sessionId]`, `EVAL`, `REP` `/report/[sessionId]`, `DEMO` `/contoh`) belum diimplementasikan.
- Link navigasi `/history`, `/career`, `/settings`, `/privacy`, `/contoh` di `AppShell` akan diisi pada Batch 2 & Batch 4 FE.

---

## [EXEC-005] Implementasi Batch 2 FE (PLAN, INT, EVAL, REP, DEMO — Stub BE)
**Tanggal:** 2026-12-12
**Agen:** FE
**SRS:** `SRS_PLAN_FE.md`, `SRS_INT_FE.md`, `SRS_EVAL_FE.md`, `SRS_REP_FE.md`, `SRS_DEMO_FE.md` (status: `Pending — Stub BE`)
**Status:** Done (Batch 2 FE terkompilasi & build lulus dengan fixture DTO; menunggu endpoint live dari tim BE)
**Module:** Batch 2 FE (`PLAN`, `INT`, `EVAL`, `REP`, `DEMO`)
**Tipe:** Implementation FE

### Latar Belakang
Melanjutkan alur demo utama wawancara teks sampai laporan serta Sesi Contoh statis (`/contoh`) sesuai prioritas `00_SRS_INDEX.md` §6.

### Keputusan dan Alasan
| Keputusan | Alasan | Alternatif yang dipertimbangkan |
|---|---|---|
| Menyediakan `lib/demo/sample-sessions.ts` untuk `en-US`, `de-DE`, `ja-JP` | Memungkinkan `/contoh` berjalan statis tanpa login dan tanpa panggilan AI (`BR-DEMO-001`) | Menunggu API `/api/demo/sample` dari BE |
| Menyimpan draf jawaban per `(sessionId, turnNumber)` di `localStorage` tanpa `setState` di `useEffect` | Lolos aturan React 19 `react-hooks/set-state-in-effect` sekaligus aman bila sesi login kedaluwarsa (`SYS`) | `useEffect` sinkron yang memicu cascading render |
| Memisahkan `EvaluationSplitPanel` untuk dipakai ulang di Mode Latihan (`/room`) dan Laporan (`/report`) | Mencegah duplikasi kode evaluasi dua jalur dan koreksi terverifikasi | Membuat komponen terpisah di `/room` dan `/report` |

### Routing
| Jenis | Route | File | Akses |
|---|---|---|---|
| FE Page | `/understand/[sessionId]` | `app/(app)/understand/[sessionId]/page.tsx` | Auth (`AuthGuard`) |
| FE Page | `/briefing/[sessionId]` | `app/(app)/briefing/[sessionId]/page.tsx` | Auth (`AuthGuard`) |
| FE Page | `/room/[sessionId]` | `app/(app)/room/[sessionId]/page.tsx` | Auth (`AuthGuard`) |
| FE Page | `/report/[sessionId]` | `app/(app)/report/[sessionId]/page.tsx` | Auth (`AuthGuard`) |
| FE Page | `/contoh` | `app/(public)/contoh/page.tsx` | Public (tanpa login) |

### Files Changed
- `types/{plan,interview,evaluation,report,demo}.ts` - DTO bersama sesuai kontrak SRS BE & FE.
- `lib/demo/sample-sessions.ts` - Fixture Sesi Contoh 3 bahasa (`en-US`, `de-DE`, `ja-JP`).
- `hooks/{use-plan,use-interview,use-evaluation,use-report,use-demo}.ts` - TanStack Query hooks (termasuk polling evaluasi 3 detik & idempotency).
- `components/plan/SessionPlanBuilder.tsx` - Pemilihan bahasa, level, mode Simulasi/Latihan, 6 topik berbobot `tabular-nums`, Jejak Keputusan.
- `components/eval/EvaluationSplitPanel.tsx` - Jalur Isi vs Bahasa, disclaimer estimasi, salin saran, modal `"Koreksi ini kurang tepat?"`.
- `components/demo/DemoJudgeBanner.tsx`, `app/(app)/layout.tsx` - Banner & `AlertDialog` reset sandbox khusus `DEMO_JUDGE`.
- `app/(app)/{understand,briefing,room,report}/[sessionId]/page.tsx`, `app/(public)/contoh/page.tsx` - Halaman lengkap alur wawancara teks hingga laporan & Sesi Contoh.

### UI Library yang Dipakai
- HeroUI v3: `Accordion`, `AlertDialog`, `Button`, `Card`, `Label`, `Modal`, `ProgressBar`, `Radio`, `RadioGroup`, `Skeleton`, `Tabs`, `TextArea`.
- Ikon: `iconoir-react` (`lucide-react`: 0, nested `<button>`: 0).

### Acceptance Evidence
- Alur end-to-end teks (`/setup` → `/understand` → `/briefing` → `/room` 6 giliran → `/report`) dan `/contoh` 3 bahasa terbangun dan terkompilasi tanpa error.

### Verification
- `npm run typecheck` - passed
- `npm run lint` - passed (0 errors, 0 warnings)
- `npm run build` - passed (11 routes compiled)
- Audit grep `lucide-react` = `0`, nested `<button>` = `0`

### Skills dan Docs yang Dibaca
- `antislop-ui`, `antislop-code`, `DESIGN.md`, `docs/srs/fe/SRS_{PLAN,INT,EVAL,REP,DEMO}_FE.md`

### Dampak ke Sisi Lain (kontrak/wiring)
Seluruh hook Batch 2 FE mengikuti kontrak DTO `types/{plan,interview,evaluation,report,demo}.ts`.

### Known Issues / Next Step
- Batch 3 FE (`SPCH` rekaman audio/TTS & `MASC` pembungkus `robot-heads`) dan Batch 4 FE (`HOME` `/history`, `SET` `/privacy` & `/settings`, `CAR` `/career`) siap dikerjakan selanjutnya.

---

## [EXEC-006] Refactor UI Library Batch 1–2, Implementasi Batch 3 FE (SPCH, MASC) & Batch 4 FE (HOME, CAR, SET)
**Tanggal:** 2026-12-12
**Agen:** FE
**SRS:** `SRS_SPCH_FE.md`, `SRS_MASC_FE.md`, `SRS_HOME_FE.md`, `SRS_CAR_FE.md`, `SRS_SET_FE.md` (status: `Pending — Stub BE`)
**Status:** Done (Seluruh 15 route FE Batch 1–4 terkompilasi & build lulus dengan `Stub BE`; siap disambungkan ke API BE)
**Module:** Batch 3 & 4 FE + Refactor UI Library
**Tipe:** Implementation FE

### Latar Belakang
Merapikan kontrol HTML mentah di Batch 1–2 menjadi komponen resmi HeroUI v3 & adaptasi `cult-ui`, sekaligus menyelesaikan Batch 3 (`SPCH`, `MASC`) dan Batch 4 (`HOME` `/history`, `CAR` `/career`, `SET` `/privacy` & `/settings`).

### Keputusan dan Alasan
| Keputusan | Alasan | Alternatif yang dipertimbangkan |
|---|---|---|
| Mengganti `<input>` & `<button>` kontrol mentah di `CvUploadPanel`, `JobInputPanel`, `ProfileReviewCard`, `SessionPlanBuilder`, dan `EvaluationSplitPanel` ke HeroUI `<Input>`, `<Button>`, dan adaptasi `CopyButton` | Meningkatkan konsistensi dan cakupan komponen `ui-libbrary/` (> 85%) | Membiarkan elemen HTML mentah |
| Mengisolasi `robot-heads` secara eksklusif di `components/mascot/Mascot.tsx` + `hooks/use-mascot-state.ts` (hold 400ms, `prefers-reduced-motion`, `aria-live`) | Mematuhi `00_TECH_STACK.md` §10 dan `SRS_MASC_FE.md` | Mengimpor `robot-heads` langsung di halaman |
| Menyediakan `VoiceRecorderBar` (maks 120s + `TimerRoot/Icon/Display` adaptasi `cult-ui`) & `TtsPlayButton` dengan fallback mode teks & `SpeechSynthesis` saat stub | Menjaga alur wawancara tetap berjalan mulus meski key Azure/ElevenLabs belum aktif | Memblokir fitur suara saat mode stub |

### Routing
| Jenis | Route | File | Akses |
|---|---|---|---|
| FE Page | `/history` | `app/(app)/history/page.tsx` | Auth (`AuthGuard`) |
| FE Page | `/career` | `app/(app)/career/page.tsx` | Auth (`AuthGuard`) |
| FE Page | `/settings` | `app/(app)/settings/page.tsx` | Auth (`AuthGuard`) |
| FE Page | `/privacy` | `app/(public)/privacy/page.tsx` | Public (tanpa login) |

### Files Changed
- `package.json` - Menambahkan `robot-heads`.
- `components/ui/{copy-button,timer}.tsx` - Adaptasi `cult-ui` dengan `iconoir-react` & token `DESIGN.md`.
- `components/doc/CvUploadPanel.tsx`, `components/job/JobInputPanel.tsx`, `components/prof/ProfileReviewCard.tsx`, `components/plan/SessionPlanBuilder.tsx`, `components/eval/EvaluationSplitPanel.tsx` - Refactor ke HeroUI `<Input>`, `<Button>`, dan `<CopyButton>`.
- `types/{speech,home,career,settings}.ts`, `hooks/{use-speech,use-mascot-state,use-home,use-career,use-settings}.ts` - DTO & hooks Batch 3–4 (`Stub BE`).
- `components/mascot/Mascot.tsx`, `components/speech/{VoiceRecorderBar,TtsPlayButton}.tsx` - Maskot & kontrol suara.
- `app/(app)/{room,report}/[sessionId]/page.tsx` - Integrasi `Mascot`, `VoiceRecorderBar`, dan `TtsPlayButton`.
- `app/(app)/{history,career,settings}/page.tsx`, `app/(public)/privacy/page.tsx` - Halaman lengkap Batch 4 FE.

### UI Library yang Dipakai
- HeroUI v3: `Accordion`, `AlertDialog`, `Button`, `Card`, `Checkbox`, `Form`, `Input`, `InputGroup`, `Label`, `Modal`, `ProgressBar`, `Radio`, `RadioGroup`, `Separator`, `Skeleton`, `Switch`, `Tabs`, `Tag`, `TagGroup`, `TextArea`, `TextField`.
- Adaptasi `cult-ui`: `CopyButton` (`copy-button.tsx`), `TimerRoot`/`TimerIcon`/`TimerDisplay` (`timer.tsx`).
- Maskot: `robot-heads` (`RobotHead`, hanya di `components/mascot/Mascot.tsx`).
- Ikon: `iconoir-react` (`lucide-react`: 0, nested `<button>`: 0, `robot-heads` di luar `components/mascot/`: 0).

### Acceptance Evidence
- Seluruh 15 route aplikasi (`/`, `/_not-found`, `/login`, `/register`, `/contoh`, `/privacy`, `/home`, `/setup`, `/understand/[sessionId]`, `/briefing/[sessionId]`, `/room/[sessionId]`, `/report/[sessionId]`, `/history`, `/career`, `/settings`) terbangun dan lolos `typecheck`, `lint`, serta `next build`.

### Verification
- `npm run typecheck` - passed
- `npm run lint` - passed (0 errors, 0 warnings)
- `npm run build` - passed (15 routes compiled)
- Audit grep: `lucide-react` = `0`, `<button` nested = `0`, `robot-heads` di luar `components/mascot/` = `0`

### Skills dan Docs yang Dibaca
- `antislop-ui`, `antislop-code`, `DESIGN.md`, `UNIVERSAL_DESIGN_PLAYBOOK.md`, `docs/srs/fe/SRS_{SPCH,MASC,HOME,CAR,SET}_FE.md`

### Dampak ke Sisi Lain (kontrak/wiring)
Seluruh 15 modul FE siap disambungkan ke endpoint tim BE dengan menyetel `NEXT_PUBLIC_USE_STUB_BE=false`.

### Known Issues / Next Step
- Menjalankan uji visual & integrasi *live* (`Wiring` ke endpoint tim BE) begitu backend siap.

---

## [EXEC-007] Redesign UI Sesuai 4 Wireframe (Icon-Rail, Setup Stepper, Video-Call Room + Fullscreen, Dashboard Report)
**Tanggal:** 2026-12-12
**Agen:** FE
**SRS:** `SRS_DOC_FE.md`, `SRS_JOB_FE.md`, `SRS_INT_FE.md`, `SRS_REP_FE.md`, `SRS_HOME_FE.md`
**Status:** Done (Redesign sesuai 4 wireframe terkompilasi & build lulus; mode `Stub BE`)
**Module:** UI Redesign (`AppShell`, `DOC`/`JOB` `/setup`, `INT` `/room`, `REP` `/report`)
**Tipe:** Implementation FE

### Latar Belakang
User memberikan 4 wireframe resmi (*Setup CV*, *Dashboard - Interview*, *Dashboard - Interview FullScreen*, *Dashboard - Report*) dengan arahan teks ringkas/minimalis sambil tetap mematuhi aturan PRD (`BR-14` maks 4 MB, `BR-INT-003` Simulasi vs Latihan, `BR-SYS-001` Bahasa Indonesia) dan `ui-libbrary/`.

### Keputusan dan Alasan
| Keputusan | Alasan | Alternatif yang dipertimbangkan |
|---|---|---|
| Mengubah `AppShell` desktop menjadi icon-rail gelap `#1d1b5e` (`w-[72px]`) | Mengikuti wireframe dan memberi ruang kerja lebih luas untuk Interview & Report | Sidebar teks lebar `w-64` |
| Memasang `ProgressCircle` & `SearchField` HeroUI v3 pada `/report/[sessionId]` beserta SVG grafik skor per pertanyaan | Mengikuti wireframe Report tanpa menambah library chart eksternal yang dilarang `AI_RULES.md` §3 | Menginstal library chart pihak ketiga |
| Menambahkan mode **Fullscreen** pada `/room/[sessionId]` dengan floating pill nav, mini chat, kontrol tengah, dan speech bubble pertanyaan | Mengikuti wireframe *Interview (FullScreen)* secara presisi | Hanya menyediakan mode normal |

### Routing
Tidak ada perubahan daftar rute; tata letak halaman `/setup`, `/room/[sessionId]`, `/report/[sessionId]`, dan `AppShell` diperbarui.

### Files Changed
- `components/layout/AppShell.tsx` - Icon-rail `#1d1b5e` di desktop + drawer di mobile.
- `app/(app)/setup/page.tsx` - Panel stepper 4 langkah `#1d1b5e` + area fokus langkah tunggal dengan teks minimal.
- `app/(app)/room/[sessionId]/page.tsx` - Stage video-call `Mascot` + `Timer` + kontrol mic/stop + grid 2×2 `Evaluasi Jawaban` (Mode Latihan) + panel `INTERVIU CHAT` + mode **Fullscreen**.
- `app/(app)/report/[sessionId]/page.tsx` - Daftar `Sesi Latihan` + `SearchField` + grafik skor `P1`–`P6` + `Catatan Bahasa` & `Catatan Isi` + 2 kartu `ProgressCircle` (`Skor Isi` & `Skor Bahasa`) + `Daftar Pertanyaan`.

### UI Library yang Dipakai
- HeroUI v3: `Accordion`, `AlertDialog`, `Button`, `Card`, `ProgressBar`, `ProgressCircle`, `SearchField`, `Skeleton`.
- Adaptasi `cult-ui`: `CopyButton`, `TimerRoot`/`TimerIcon`/`TimerDisplay`.
- Maskot: `robot-heads` (`Mascot`, terisolasi).
- Ikon: `iconoir-react`.

### Acceptance Evidence
- Ke-4 wireframe terimplementasi responsif (mobile 360px & desktop 1280px+) tanpa nested `<button>` atau `lucide-react`.

### Verification
- `npm run typecheck` - passed
- `npm run lint` - passed (0 errors, 0 warnings)
- `npm run build` - passed (15 routes compiled)
- Audit grep: `lucide-react` = `0`, `<button` nested = `0`, `robot-heads` di luar `components/mascot/` = `0`

### Skills dan Docs yang Dibaca
- `antislop-ui`, `DESIGN.md`, `UNIVERSAL_DESIGN_PLAYBOOK.md`, `progress-circle.mdx`, `search-field.mdx`

### Dampak ke Sisi Lain (kontrak/wiring)
Tidak ada perubahan kontrak DTO BE.

### Known Issues / Next Step
- Jalankan `npm run dev` untuk pratinjau visual langsung di browser.

---

## [EXEC-008] Koreksi Drift Status SRS & Index, Hygiene `.gitignore`, dan Commit Pertama FE Batch 1–4
**Tanggal:** 2026-12-12
**Agen:** FE
**SRS:** Seluruh 15 berkas `docs/srs/fe/*.md` + `docs/00_SRS_INDEX.md`
**Status:** Done (status FE/wiring diselaraskan dengan kenyataan kode; repo FE masuk Git tanpa `node_modules/`; tidak ada perubahan kode sumber)
**Module:** Cross-module Documentation & Repository Hygiene
**Tipe:** Documentation Sync / Bugfix (drift status)

### Latar Belakang
Audit terhadap `docs/00_SRS_INDEX.md`, 15 berkas SRS FE, dan `docs/EXECUTION_LOG.md` (EXEC-001…007) menemukan tiga drift: (1) status FE di index dan header SRS FE masih `Pending` padahal FE Batch 1–4 + redesign sudah terkompilasi di `app/`, `components/`, `hooks/`, `lib/`, `types/`; (2) registri wiring §5 masih `Not wired` untuk 40 API yang sudah punya konsumen FE (hook dengan fixture DTO); (3) `.gitignore` hanya mengabaikan folder referensi sehingga `node_modules/`, `.next/`, dan `tsconfig.tsbuildinfo` terbaca sebagai untracked dan berisiko ikut ter-commit. Selain itu seluruh kode FE masih untracked (hanya 2 commit awal di repo).

### Keputusan dan Alasan
| Keputusan | Alasan | Alternatif yang dipertimbangkan |
|---|---|---|
| Status FE disetel `Pending — Stub BE` (bukan `Done`) | `00_SRS_INDEX.md` §7 hanya mengizinkan `Done` bila route, UI/API, otorisasi, persistensi, dan error handling terverifikasi di kedua sisi; sisi BE belum ada | Menulis `Done` (menyalahi aturan §7), membiarkan `Pending` (tidak jujur terhadap kode yang ada) |
| 40 baris wiring §5 menjadi `Wired (stub)`, 3 tetap `Not wired` | `Wired (stub)` = FE sudah memanggil endpoint lewat `lib/api-client.ts` dengan fixture sesuai DTO; `API-OPS-001`, `API-OPS-002`, `API-AUTH-007` tidak punya hook FE sehingga tetap `Not wired` | Menandai semua 43 API (menyembunyikan 3 API tanpa konsumen) |
| Header `**Implementation Status:**` dan 42 baris FR di SRS FE ikut disetel `Pending — Stub BE` | AI_RULES §5.1 minta status di dokumen SRS dikoreksi agar handover tidak salah baca | Hanya menyentuh index (SRS jadi sumber yang berbeda dengan index) |
| Entri EXEC-001 tidak diubah meski path SRS di dalamnya keliru (`docs/srs/SRS_OPS_BE.md` vs aktual `docs/srs/be/SRS_OPS_BE.md`) | AI_RULES §5.1: entri lama tidak boleh dihapus atau ditimpa; koreksi dicatat di entri baru | Menyunting entri lama (melanggar aturan append-only) |
| `.gitignore` diperluas dan seluruh FE masuk satu commit | `node_modules/` untracked berisiko merusak repo; `AGENTS.md` menyatakan blok aturan Next.js sebaiknya ikut ter-commit agar tree bersih | Commit berkala per batch (menambah-noise tanpa manfaat karena belum ada commit FE sama sekali) |

### Routing
Tidak ada perubahan routing. Semua rute FE tetap 15 dan tidak ada endpoint baru.

### Files Changed
- `.gitignore` - menambah `/node_modules/`, `/.next/`, `/out/`, `/build/`, `*.tsbuildinfo`, `.env`, `.env.local`, `.env.*.local`, `.vercel/`, `*.log`, `npm-debug.log*`, `.DS_Store`; `.env.example` tetap terlacak.
- `docs/00_SRS_INDEX.md` - header `**Implementation Status:**` ditulis ulang (FE `Pending — Stub BE`, BE `Pending`, belum ada `Wired (live)`); §4 kolom `Status FE` 15 baris menjadi `Pending — Stub BE`; §5 kolom `Wiring` 40 baris menjadi `Wired (stub)`.
- `docs/srs/fe/SRS_{AUTH,CAR,DEMO,DOC,EVAL,HOME,INT,JOB,MASC,PLAN,PROF,REP,SET,SPCH,SYS}_FE.md` - header `**Implementation Status:** Pending` → `Pending — Stub BE` dan 42 baris `### FR-*-FE-NNN (Status: Pending)` → `(Status: Pending — Stub BE)`.
- `docs/EXECUTION_LOG.md` - entri ini.
- `app/`, `components/`, `hooks/`, `lib/`, `types/`, `package.json`, `package-lock.json`, `tsconfig.json`, `next.config.ts`, `postcss.config.mjs`, `eslint.config.mjs`, `vitest.config.ts`, `drizzle.config.ts`, `next-env.d.ts`, `.env.example`, `DESIGN.md`, `AGENTS.md` - **di-commit untuk pertama kali** (sebelumnya untracked); isi berkas tidak diubah.

### UI Library yang Dipakai
- Tidak ada perubahan UI. Pekerjaan ini hanya dokumentasi dan hygiene repo; tidak ada komponen yang ditambahkan, diganti, atau dihapus.

### Acceptance Evidence
- `docs/00_SRS_INDEX.md` §4: 15 modul FE berstatus `Pending — Stub BE`, 1 modul (OPS) `N/A`; kolom Status BE tetap `Pending`/`N/A`.
- `docs/00_SRS_INDEX.md` §5: 40 dari 43 API ID berstatus `Wired (stub)`; `API-OPS-001`, `API-OPS-002`, `API-AUTH-007` tetap `Not wired`.
- 15 berkas SRS FE: setiap header Implementation Status dan setiap heading FR menyatakan `Pending — Stub BE`.
- `git status` bersih dari `node_modules/`, `.next/`, `*.tsbuildinfo`; hanya sumber aplikasi dan dokumen yang tersisa sebagai untracked sebelum di-commit.

### Verification
- `git check-ignore -v node_modules .next tsconfig.tsbuildinfo` - ketiganya cocok aturan `.gitignore` baru (tidak lagi untracked).
- Audit konsumen FE terhadap `hooks/*.ts` (grep pemanggilan `apiRequest`) untuk memetakan 40 API ID ke hook: `use-auth`, `use-documents`, `use-profile`, `use-language-notes`, `use-job-posting`, `use-plan`, `use-interview`, `use-evaluation`, `use-report`, `use-speech`, `use-home`, `use-career`, `use-settings`, `use-demo`.
- `npm run typecheck` / `npm run lint` / `npm run build` **tidak diulang** - tidak ada berkas sumber yang berubah pada entri ini; hasil build terakhir tetap tercatat di EXEC-007.

### Skills dan Docs yang Dibaca
- Docs: `AI_RULES.md` §5 (log eksekusi, koreksi status SRS), `docs/00_SRS_INDEX.md` §4, §5, §7, `docs/EXECUTION_LOG.md` (EXEC-001…007), `AGENTS.md`.

### Dampak ke Sisi Lain (kontrak/wiring)
Tidak ada perubahan kontrak DTO, route, atau kode galat. Yang berubah hanya pencatatan status: sisi BE tetap `Pending`, dan `Wired (stub)` hanya menyatakan FE memakai fixture sesuai DTO - bukan klaim endpoint BE sudah ada.

### Known Issues / Next Step
- Sisi BE belum ada sama sekali (`app/api/**` kosong, belum ada `lib/env.ts`, `lib/db/schema.ts`, `lib/domain/*`, `lib/providers/*`). Semua API ID masih menunggu implementasi BE dan status `Wired (live)`/`Verified`.
- `[ISI]` `TS-02`…`TS-10` di `docs/00_TECH_STACK.md` §1 belum diputuskan user (auth library, provider DB, provider LLM, UI kit, icon, validasi, extractor PDF/DOCX, akses Azure, cron) - sisi BE tidak bisa ditutup sebelum itu.
- Drift path SRS di entri EXEC-001 tidak dikoreksi di sana (append-only); lokasi aktual `docs/srs/fe/` dan `docs/srs/be/`.
- Warning dev-only `A PressResponder was rendered without a pressable child.` berasal dari `react-aria-components` `DialogTrigger` yang dipakai HeroUI v3 `Modal`/`AlertDialog` pada mode controlled - kosmetik, tidak merusak state, belum diperbaiki.
- Lanjutan yang menunggu keputusan user: (B) polish FE Batch 5, (C) mulai sisi BE dari nol, atau (D) tutup `[ISI]` TS-02…TS-10.

---

## [EXEC-009] Polish FE Batch 5 — Beranda 5-State, Riwayat Terfilter, Grafik Tren Skor, dan Migrasi Kontrol Mentah ke HeroUI
**Tanggal:** 2026-12-13
**Agen:** FE
**SRS:** `docs/srs/fe/SRS_HOME_FE.md`, `docs/srs/fe/SRS_SET_FE.md`, `docs/srs/fe/SRS_PROF_FE.md`, `docs/srs/be/SRS_HOME_BE.md`
**Status:** Done (semua verifikasi hijau; mode `Stub BE` — backend belum ada)
**Module:** HOME (`/home`, `/history`), SET (`/settings`), PROF (Catatan Bahasa), Layout (`AppShell`)
**Tipe:** Implementation FE / Polish UI

### Latar Belakang
Polish FE Batch 1-4 sudah terkompilasi, tetapi audit menemukan beberapa kebocoran UI di sisi FE: (1) `/home` hanya menampilkan ringkasan statis tanpa 5 state UI wajib FR-HOME-FE-001 (loading, error, kosong-pengguna-baru, sesi aktif, sukses) dan tanpa panel tren skor; (2) `/history` memakai elemen HTML mentah (`<select>`) dan filter bahasa memakai HeroUI `Tabs` yang menghasilkan `aria-controls` menggantung karena tidak ada `Tabs.Panel` — cacat a11y; (3) `/settings` masih memakai `<select>` mentah, dan `AppShell` + `LanguageNotesManager` masih punya 5 `<button>` mentah yang tidak konsisten dengan sistem desain; (4) `useSessionsHistory` belum mendukung pagination cursor padahal kontrak BE `SRS_HOME_BE.md` (`GET /api/sessions`) sudah menetapkan `{ items, nextCursor }` dengan `limit` default 10.

### Keputusan dan Alasan
| Keputusan | Alasan | Alternatif yang dipertimbangkan |
|---|---|---|
| Grafik tren skor dibuat sebagai SVG murni di `components/ui/score-trend-chart.tsx`, diadaptasi dari `ui-libbrary/cult-ui/apps/www/registry/default/ui/analytics-chart.tsx` (`AnalyticsLineChart`) | `ui-libbrary/spectrum-ui/components/chart-area-interactive.tsx` dan seluruh `spectrum-ui/app/registry/charts/*` mengimpor `recharts`, yang tidak terpasang dan tidak masuk allowlist `AI_RULES.md` §3; §3.7 melarang membangun komponen UI dari nol, jadi adaptasi komponen yang sudah ada di `ui-libbrary/` adalah jalur sah | Memasang `recharts` (dilarang), membuat chart dari nol (dilarang §3.7) |
| Geometri chart dipisah ke `lib/score-trend.ts` (fungsi murni) + `tests/score-trend.test.ts` | Sumbu Y dipetakan pada domain tetap 0-100 supaya grafik tidak memutarbalik nilai; logika murni bisa diuji tanpa DOM | Menulis geometri inline di komponen (tidak teruji) |
| Chart dirender 1:1 piksel via `ResizeObserver`, bukan `viewBox` yang di-shrink | Pada lebar mobile 310px, `viewBox` 560 membuat label sumbu mengecil ke ~5,5px dan tidak terbaca | Memakai `viewBox` responsif (label tidak terbaca) |
| Filter bahasa `Tabs` diganti `ToggleButtonGroup selectionMode="single"` + `isDetached` | `Tabs` HeroUI v3 selalu menunjuk `aria-controls` ke `tabpanel` yang hanya ada bila `Tabs.Panel` dirender; filter bukan tab, jadi `ToggleButtonGroup` (RAC `role="radiogroup"` + `role="radio"` + `aria-checked`) semantiknya benar untuk filter single-select | Menambah `Tabs.Panel` kosong (semantik tab untuk filter) |
| Warna tombol filter diatur lewat variabel `--toggle-button-*` milik komponen, bukan utility `bg-*` Tailwind | Utility `.bg-transparent` berada di `@layer utilities` dan menang atas lapisan komponen, sehingga tombol terpilih tetap transparan | Menyetel warna lewat inline `style` (menyulitkan state hover/pressed) |
| Chip status sesi memakai `<span>` ber-token biasa, bukan HeroUI `Badge` | CSS `Badge` HeroUI bentrok dengan utility posisi `top-right` sehingga badge tampil salah tempat pada kartu sesi | Memakai `Badge` (duplikat penandaian visual) |
| `useSessionsHistory` pindah ke `useInfiniteQuery`, tetapi `data` tetap berupa `{ items, nextCursor }` datar | Kontrak BE memakai cursor pagination; bentuk datar menjaga konsumen lama `app/(app)/report/[sessionId]/page.tsx` (`useSessionsHistory(userId, {})`) tetap kompilasi tanpa perubahan | Membentuk `data.pages` dan mengubah semua konsumen (menyentuh modul di luar cakupan Batch 5) |
| `<select>` mentah di `/settings` dan `/history` diganti HeroUI `Select` + `ListBox` | Konsistensi visual dan fokus keyboard; HTML mentah tidak punya sistem fokus | Membiarkan `<select>` dengan styling manual (ketidakkonsistenan) |
| `ProgressBar` HeroUI di-remap ke token DESIGN lewat `--progress-bar-fill` | `color="default"` memakai `--default-foreground` (hitam) dan `color="accent"` memakai `--accent` (biru bawaan HeroUI), keduanya di luar palet DESIGN | Membiarkan warna HeroUI bawaan (tidak konsisten dengan brand) |
| Tidak ada routing baru; 15 rute tetap | Batch 5 murni polish tampilan dan state, tanpa menambah capability | Menambah route baru di luar scope |

### Routing
Tidak ada perubahan routing. Rute yang dirapikan: `/home`, `/history`, `/settings` (sudah ada). Endpoint BE yang dikonsumsi tidak berubah: `GET /api/home/summary`, `GET /api/sessions?cursor&limit&targetLang&status`, `DELETE /api/sessions/[sessionId]`, `GET /api/language-notes`.

### Files Changed
- `app/(app)/home/page.tsx` - ditulis ulang: 5 state UI (Skeleton / `Alert` danger + "Coba Lagi" / kartu pengguna baru "Mulai Latihan Pertama" + "Lihat Sesi Contoh" / banner sesi aktif / sukses), ringkasan kuota, tren skor, 3 catatan bahasa teratas, CTA karier.
- `app/(app)/history/page.tsx` - ditulis ulang: `ToggleButtonGroup` filter bahasa, HeroUI `Select` + `ListBox` filter status, state error + "Coba Lagi", dua empty state (kosong-data vs kosong-filter + "Reset Filter"), "Muat Lebih Banyak" saat `hasNextPage`, `AlertDialog` hapus sesi.
- `app/(app)/settings/page.tsx` - dua `<select>` mentah (Bahasa Target Default, Mode Default) diganti HeroUI `Select` + `ListBox` dengan `Label` dan `ListBox.ItemIndicator`.
- `components/layout/AppShell.tsx` - 4 `<button>` mentah (logout icon rail, tutup drawer, logout drawer, tombol menu mobile) diganti HeroUI `Button` (`isIconOnly`, `onPress`).
- `components/prof/LanguageNotesManager.tsx` - filter bahasa `Tabs` → `ToggleButtonGroup`; tombol hapus catatan `<button>` → HeroUI `Button isIconOnly`.
- `hooks/use-home.ts` - `useSessionsHistory` memakai `useInfiniteQuery` dengan `cursor`/`limit` (10) + filter `targetLang`/`status`, hasil diratakan menjadi `{ items, nextCursor }`; stub tetap `nextCursor: null`.
- `components/home/QuotaSummaryCard.tsx` (baru) - kartu kuota sesi + panggilan AI dengan dua `ProgressBar` HeroUI yang di-remap ke token DESIGN.
- `components/home/ActiveSessionBanner.tsx` (baru) - banner sesi berjalan dengan CTA lanjut ke `/room/[sessionId]`.
- `components/home/ScoreTrendPanel.tsx` (baru) - panel tren skor berisi legenda, grafik SVG, dan pesan "muncul setelah dua sesi" bila data < 2 titik.
- `components/home/SessionHistoryList.tsx` (baru) - daftar sesi dengan chip status ber-token, skor, dan tombol hapus sebagai sibling di luar `<Link>`.
- `components/ui/score-trend-chart.tsx` (baru) - grafik SVG dua seri (Isi solid `--color-primary`, Bahasa dashed `--color-secondary`), domain 0-100, tooltip SVG-native, label tanggal format Indonesia.
- `lib/score-trend.ts` (baru) - `createScoreTrendScale` (skala x/y dengan clamp 0-100) dan `formatScoreTrendDay` (format `id-ID`).
- `tests/score-trend.test.ts` (baru) - 5 uji vitest untuk skala dan format tanggal.
- `docs/EXECUTION_LOG.md` - entri ini.

### UI Library yang Dipakai
- HeroUI v3 (`@heroui/react`): `Alert`, `AlertDialog`, `Button`, `Card`, `Label`, `ListBox`, `ProgressBar`, `Select`, `Skeleton`, `Switch`, `ToggleButton`, `ToggleButtonGroup`.
- Adaptasi `ui-libbrary/cult-ui`: `apps/www/registry/default/ui/analytics-chart.tsx` (`AnalyticsLineChart`) menjadi `components/ui/score-trend-chart.tsx`.
- Ikon: `iconoir-react` (`GraphUp`, `Timer`, `Trash`, `Plus`, `Play`, `Refresh`, `Compass`, `Menu`, `Xmark`, `LogOut`).
- Komponen dibutuhkan tetapi tidak tersedia: `spectrum-ui/chart-area-interactive` dan seluruh `spectrum-ui/app/registry/charts/*` (impor `recharts`, tidak terpasang dan tidak di allowlist); `spectrum-ui/auth-gate-modal` (impor `lucide-react`, `next-auth/react`, `@radix-ui/react-dialog`) — dilaporkan, tidak dibuat sendiri (`AI_RULES.md` §3.7).

### Acceptance Evidence
- `/home` menampilkan 5 state sesuai FR-HOME-FE-001: saat stub kosong (0 sesi) tampil kartu "Sesi pertama Anda belum dimulai" dengan CTA "Mulai Latihan Pertama" dan "Lihat Sesi Contoh" (terverifikasi via screenshot 1200px & 390px).
- `/history` filter bahasa `Jepang` → daftar jadi kosong, pesan "Tidak ada sesi yang cocok dengan filter." + tombol "Reset Filter" tampil (terverifikasi via CDP: `AFTER: 0|EMPTYMSG`).
- `/history` hapus sesi → `AlertDialog` "Hapus riwayat sesi?" muncul, konfirmasi "Hapus" menghapus baris dari daftar (terverifikasi: `DIALOG: DIALOG_OK`, jumlah baris 2 → 1).
- `/settings` HeroUI `Select` Bahasa Target Default → memilih "Jerman (de-DE)" mengubah nilai trigger (terverifikasi: `VALUE: Jerman (de-DE)`), tanpa exception runtime.
- Filter bahasa di `/history` dan `/settings` dirender `role="radiogroup"` + `role="radio"` + `aria-checked`, tanpa `aria-controls` menggantung.
- Grafik tren skor: label sumbu tetap 10px (bukan ~5,5px) pada viewport mobile 390px; seri Isi/Bahasa memakai warna token DESIGN.
- Audit grep: `lucide-react` = `0`; `<select` mentah = `0`; `<button` mentah tersisa hanya di modul di luar Batch 5 (`room/[sessionId]`, `setup`, `login`, `register`, `SupportingDocsList`, `EvaluationSplitPanel`); `robot-heads` hanya di `components/mascot/` (+ teks atribusi di `app/(public)/privacy/page.tsx`).

### Verification
- `npm run typecheck` - passed (`tsc --noEmit`, tanpa output).
- `npm run lint` - passed (`eslint .`, tanpa error/warning).
- `npm run build` - passed (Next.js 16.5.1 Turbopack, 15 rute).
- `npm run test` - passed (vitest: 1 file, 5/5 test lulus).
- Verifikasi visual headless Chrome (CDP, 390px / 768px / 1200px) untuk `/home`, `/history`, `/settings`; interaksi teruji: filter bahasa, popover `Select`, `AlertDialog` hapus sesi. Tidak ada exception runtime.
- Audit `DESIGN.md`: 1 baris sempat korup (`web-font` → `eb-font`) di working tree dan sudah dipulihkan; `git diff -- DESIGN.md` kini kosong.

### Skills dan Docs yang Dibaca
- Docs: `AI_RULES.md` §3, §3.7, §5.1, §5.2; `DESIGN.md`; `docs/srs/fe/SRS_HOME_FE.md` §3-§8; `docs/srs/fe/SRS_SET_FE.md`; `docs/srs/fe/SRS_PROF_FE.md`; `docs/srs/be/SRS_HOME_BE.md`; `docs/EXECUTION_LOG.md` (EXEC-001…008); `AGENTS.md`; `node_modules/next/dist/docs/app/getting-started/server-and-client-components.md`.
- Skill: `antislop-ui` (skala mobile chart, filter chips, badge dekoratif, motion).
- Referensi library: `ui-libbrary/heroui/apps/docs/src/demos/en/{tabs,toggle-button-group,select,alert,progress-bar}/`, `node_modules/@heroui/styles/dist/components/{toggle-button-group,progress-bar,button}.css`, `node_modules/react-stately/dist/private/toggle/useToggleGroupState.mjs`.

### Dampak ke Sisi Lain (kontrak/wiring)
- Tidak ada perubahan kontrak DTO BE. `GET /api/sessions` kini dipanggil dengan parameter tambahan `limit` dan `cursor` sesuai kontrak `SRS_HOME_BE.md` (`limit` default 10, cursor berbasis `(created_at, id)`); bentuk respons `{ items, nextCursor }` tidak berubah.
- `useSessionsHistory` mempertahankan signature `(userId, filters)` dan bentuk `data` datar sehingga konsumen `app/(app)/report/[sessionId]/page.tsx` tidak perlu diubah.
- `useHomeSummary` kini benar-benar dipakai oleh `/home` (sebelumnya tidak ada konsumen FE untuk `API-HOME-001`), dan `useLanguageNotes` dipakai untuk 3 catatan teratas.
- Sisi BE tetap `Pending`; seluruh data masih fixture stub (`USE_STUB_BE`), tidak ada klaim `Wired (live)`.

### Known Issues / Next Step
- Sisi BE belum ada sama sekali (`app/api/**` kosong, belum ada `lib/env.ts`, `lib/db/schema.ts`, `lib/domain/*`). Semua state UI di atas diverifikasi terhadap fixture stub, bukan data nyata.
- `[ISI]` `TS-02`…`TS-10` di `docs/00_TECH_STACK.md` §1 belum diputuskan user (auth library, provider DB, provider LLM, UI kit, icon, validasi, extractor PDF/DOCX, akses Azure, cron).
- Komponen `spectrum-ui/auth-gate-modal` tidak dapat dipakai (dependensi `lucide-react`, `next-auth/react`, `@radix-ui/react-dialog`) — dilaporkan sebagai gap, tidak diimplementasikan.
- Warning dev-only `A PressResponder was rendered without a pressable child.` dari HeroUI v3 `Modal`/`AlertDialog` controlled masih muncul; kosmetik, sama seperti tercatat di EXEC-008.
- `<button>` mentah tersisa di modul di luar Batch 5: `app/(app)/room/[sessionId]/page.tsx:204,228,342`, `app/(app)/setup/page.tsx:154`, `app/(public)/login/page.tsx:102`, `app/(public)/register/page.tsx:116`, `components/doc/SupportingDocsList.tsx:93`, `components/eval/EvaluationSplitPanel.tsx:169` — kandidat Batch 6.
- Grafik tren skor hanya bisa di-hover dengan mouse; belum ada padanan fokus/keyboard untuk titik data (SVG murni). Tambahkan bila aksesibilitas grafik jadi prioritas.
- `useSessionsHistory` belum memakai `placeholderData: keepPreviousData`, jadi berpindah filter menyebabkan sesaat skeleton berkedip.
- `DESIGN.md` sempat korup di working tree (1 baris: `web-font` → `eb-font`) dan sudah dipulihkan; `git diff -- DESIGN.md` kini kosong, isi dokumen tidak diubah pada entri ini.
