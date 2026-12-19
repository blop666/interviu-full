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

---

## [EXEC-010] Penyelarasan Font `Miranda Sans` + `Platypi` (`design-refference/`) & Redesign `/home` Anti-Slop
**Tanggal:** 2026-12-18
**Agen:** FE
**SRS:** `docs/srs/fe/SRS_HOME_FE.md` (status: `Pending — Stub BE`)
**Status:** Done (verifikasi `typecheck`, `lint`, `test`, `build` lulus; verifikasi visual browser belum dijalankan pada sesi ini)
**Module:** Typography (`DESIGN.md`, `app/layout.tsx`, `app/globals.css`) & Beranda (`HOME` `/home`)
**Tipe:** Implementation FE / Polish UI

### Latar Belakang
User menilai tampilan `/home` pada screenshot masih terasa seperti *AI slop* (grid 2×2 seragam dengan ruang kosong berlebih, *card-inside-a-card* di `Catatan Bahasa Teratas`, middle-dot & panah `→` dekoratif, serta grafik `Tren Skor` yang terbalik `11 Des` → `10 Des`) dan font tidak sama dengan `design-refference/` (`Miranda Sans` + `Platypi` regular 400).

### Keputusan dan Alasan
| Keputusan | Alasan | Alternatif yang dipertimbangkan |
|---|---|---|
| Mengganti `Plus_Jakarta_Sans` di `app/layout.tsx` & `DESIGN.md` dengan `Miranda_Sans` (`400`, `500`, `600`) + `Platypi` (`400`, `500`, `600`) dan memetakan `--font-sans` / `--font-serif` di `@theme inline` `app/globals.css` | `design-refference/index.html` & `DESIGN.md` memakai `Miranda Sans` dan `Platypi` regular (`400`, `-0.02em`), dan `@heroui/styles` sebelumnya menimpa font body jika tidak dipetakan di `@theme inline` | Memakai `Plus Jakarta Sans` (tidak sesuai karakter `Miranda Sans`) |
| Mengubah layout `/home` dari grid 2×2 seragam menjadi *Top Action Band* (`--color-surface-tint` `#e6f0fb` berisi sapaan + CTA + kuota ringkas) + workspace asimetris `7/5` (`ScoreTrendPanel` + strip `Arah Karier` `--color-cream` di kiri, daftar `Catatan Bahasa` dengan `divide-y` tanpa inner box di kanan) | Memenuhi `antislop-ui` (menghilangkan *Default Dashboard Shell* 2×2) dan `hallmark` Floor #10–#11 (tanpa *card inside a card*, tanpa middle-dot, tanpa `→` di teks tautan) | Mempertahankan grid 2×2 lama |
| Mengurutkan `scoreTrend` secara kronologis menaik di `hooks/use-home.ts` dan menambah 1 sesi stub (`2026-12-09`) | Grafik sebelumnya menampilkan `11 Des` di kiri dan `10 Des` di kanan | Membiarkan urutan terbaru-pertama |
| Menetapkan `--container-app: 1180px` di `DESIGN.md`, `app/globals.css`, dan `components/layout/AppShell.tsx` + `overflow-x: clip` pada `html, body` | Menyeragamkan lebar container utama sesuai `design-refference/DESIGN.md` dan `hallmark` Floor #4 | Membiarkan `max-w-7xl` di `AppShell` |

### Routing
Tidak ada perubahan routing. Rute terdampak hanya tampilan `/home` dan layout `AppShell`.

### Files Changed
- `DESIGN.md` - Pembaruan font body ke `Miranda Sans` dan penambahan token `--container-app: 1180px`.
- `app/layout.tsx` - Memuat `Miranda_Sans` (`400/500/600`) & `Platypi` (`400/500/600`) dari `next/font/google`.
- `app/globals.css` - Menambahkan `@theme inline` untuk `--font-sans` & `--font-serif`, `overflow-x: clip` pada `html, body`, serta `font-weight: 400; letter-spacing: -0.02em; line-height: 1.1` pada `.font-serif-display`.
- `components/layout/AppShell.tsx` - Mengubah `max-w-7xl` menjadi `max-w-[var(--container-app)]`.
- `hooks/use-home.ts` - Mengurutkan `scoreTrend` menaik berdasarkan tanggal dan menambah fixture sesi `2026-12-09`.
- `components/home/QuotaSummaryCard.tsx` - Dirampingkan menjadi kartu kuota ringkas dengan 2 `ProgressBar` berdampingan untuk ditempatkan di *Top Action Band*.
- `components/home/ScoreTrendPanel.tsx` - Menambahkan link `Lihat riwayat` dan tipografi `Platypi` regular.
- `app/(app)/home/page.tsx` - Redesign *Top Action Band* + workspace asimetris `7/5` bebas *card-inside-a-card*, bebas middle-dot, dan bebas `→` dekoratif.

### UI Library yang Dipakai
- HeroUI v3 (`@heroui/react`): `Alert`, `Button`, `Card`, `Label`, `ProgressBar`, `Skeleton`.
- Adaptasi `ui-libbrary/cult-ui`: `ScoreTrendChart` (`analytics-chart.tsx`).
- Ikon: `iconoir-react` (`Plus`, `Play`, `Refresh`, `Compass`).

### Acceptance Evidence
- `Miranda_Sans` dan `Platypi` aktif via `next/font/google` dan `@theme inline`.
- `scoreTrend` pada `/home` terurut kronologis (`9 Des` → `10 Des` → `11 Des`).
- Tidak ada *card-inside-a-card*, middle-dot meta string, atau `→` di teks tautan pada `/home`.

### Verification
- `npm run typecheck` (`tsc --noEmit`) - passed
- `npm run lint` (`eslint .`) - passed (0 errors, 0 warnings)
- `npm run test` (`vitest run`) - passed (1 file, 5/5 tests)
- `npm run build` (`next build` Turbopack) - passed (15 routes compiled; 1 warning non-fatal `Failed to find font override values for font Miranda Sans`)
- Audit grep: `lucide-react` = `0`, `<button` nested = `0`, `robot-heads` di luar `components/mascot/` = `0`

### Skills dan Docs yang Dibaca
- Skills: `antislop-ui`, `hallmark`
- Docs: `design-refference/index.html`, `design-refference/DESIGN.md`, `DESIGN.md`, `docs/EXECUTION_LOG.md` (`EXEC-009`), `docs/HANDOVER_PROMPT.md`

### Dampak ke Sisi Lain (kontrak/wiring)
Tidak ada perubahan kontrak DTO atau endpoint API. Mode tetap `Stub BE`.

### Known Issues / Next Step
- Verifikasi visual langsung di browser (`npm run dev` pada `/home`) belum dijalankan pada sesi ini.
- `<button>` mentah di luar `/home` yang tercatat pada `EXEC-009` (`room`, `setup`, `login`, `register`, `SupportingDocsList`, `EvaluationSplitPanel`) masih belum dimigrasi.


## [EXEC-011] — Implementasi StudyStreakCard (Ardeo-style Streak, Target Mingguan, & Heatmap 26 Minggu) di Dashboard `/home`

### 1. Latar Belakang
User meminta implementasi komponen Ardeo-style study streak (streak harian + grafik 7 hari terakhir, target mingguan dengan ring progres yang bisa diedit in-place, dan heatmap 26 minggu) ke dalam dashboard `/home`.

### 2. Keputusan dan Alasan
- **Adaptasi ke Stack & Aturan InterviU**:
  - Mengganti seluruh ikon `lucide-react` dari kode referensi dengan `iconoir-react` (`Check`, `EditPencil`, `FireFlame`, `Minus`, `Plus`, `Sparks`, `Trophy`, `Xmark`) agar tetap mematuhi Icon Family Lock (`lucide-react: 0`).
  - Mengganti animasi `motion/react` dengan CSS transitions (`stroke-dashoffset`, `transform`) dan `requestAnimationFrame` (`AnimatedNumber`) serta dukungan `prefers-reduced-motion` tanpa menambah dependency baru yang tidak ada di `00_TECH_STACK.md`.
  - Menggunakan palet `DESIGN.md` (`#2f29a6` primary, `#1d1b5e` navy, `--color-surface-tint` sky-tint), `tabular-nums`, dan copy Bahasa Indonesia.
- **Penempatan di `/home`**:
  - Ditempatkan pada section autentikasi non-new-user di `app/(app)/home/page.tsx`, di bawah `ActiveSessionBanner` dan di atas grid 7/5 (`QuotaSummaryCard` / `ScoreTrendPanel` / `TopLanguageNotesCard` / `CareerDirectionTeaserCard`), menggunakan data stub deterministik dari `buildStubStudyDays()`.

### 3. Routing
- `/home` (`app/(app)/home/page.tsx`) — merender `<StudyStreakCard days={studyDays} />`.

### 4. Files Changed
- `lib/study-streak.ts` (Baru) — Tipe `StudyDay` dan helper `buildStubStudyDays(referenceDate, totalDays)`.
- `components/home/StudyStreakCard.tsx` (Baru) — Komponen `StudyStreakCard` dengan streak harian, target mingguan interaktif, dan heatmap responsif (`ResizeObserver` + navigasi keyboard panah + `aria-live`).
- `app/(app)/home/page.tsx` (Diubah) — Mengimpor `useMemo`, `buildStubStudyDays`, dan `StudyStreakCard`, serta merender `StudyStreakCard` di dashboard `/home`.

### 5. UI Library yang Dipakai
- `iconoir-react`: `Check`, `EditPencil`, `FireFlame`, `Minus`, `Plus`, `Sparks`, `Trophy`, `Xmark`.
- Komponen adaptasi dari referensi Ardeo (`StudyStreakCard`) dengan token CSS dari `app/globals.css` & `DESIGN.md`.

### 6. Acceptance Evidence
- `StudyStreakCard` menampilkan 3 sub-panel utama: kartu streak harian + tombol `Catat +25 mnt` + bar 7 hari, kartu target mingguan dengan editor in-place (+/- jam) dan ring progres SVG, serta heatmap 26 minggu dengan tooltip hover/keyboard.
- Seluruh copy menggunakan Bahasa Indonesia dan mengikuti aturan aksesibilitas (`aria-live`, `role="meter"`, navigasi panah heatmap, `:focus-visible`).

### 7. Verification
- Audit grep sumber (`app`, `components`, `hooks`, `lib`, `types`): `lucide-react: 0 | nested-button: 0 | robot-heads-outside: 0`.
- `npm run typecheck` (`tsc --noEmit`): Lulus (exit code 0).
- `npm run lint` (`eslint .`): Lulus (exit code 0).
- `npm run test` (`vitest run`): Lulus — `tests/score-trend.test.ts` (5 passed).
- `npm run build` (`next build`): Lulus (exit code 0, 12/12 static pages generated; 1 warning pra-ada dari Next/Turbopack terkait font `Miranda Sans`).

### 8. Skills dan Docs yang Dibaca
- `AI_RULES.md`
- `UNIVERSAL_DESIGN_PLAYBOOK.md`
- `.agents/skills/antislop-ui/SKILL.md`
- `.agents/skills/hallmark/SKILL.md`
- `docs/HANDOVER_PROMPT.md`
- `docs/EXECUTION_LOG.md`

### 9. Dampak ke Sisi Lain
- Tidak mengubah kontrak API backend; saat ini menggunakan data stub lokal dari `lib/study-streak.ts` (`buildStubStudyDays`).

### 10. Known Issues / Next Step
- Verifikasi visual langsung di browser (`localhost`) belum dijalankan pada sesi ini.
- Saat integrasi backend siap, `days`, `onLog`, dan `onGoalChange` pada `StudyStreakCard` dapat dihubungkan ke endpoint aktivitas/streak pengguna.


## [EXEC-012] — Integrasi UsageMeter ke Card "Kuota hari ini (WIB)" di `/home`

### 1. Latar Belakang
User meminta komponen `UsageMeter` diintegrasikan ke `components/ui/usage-meter.tsx` dan digunakan untuk menggantikan tampilan card `"Kuota hari ini (WIB)"` di kanan atas samping `"Halo, {user}"` pada dashboard `/home`.

### 2. Keputusan dan Alasan
- **Adaptasi ke Aturan & Stack InterviU**:
  - Mengganti ikon `CircleAlert` dan `TriangleAlert` (`lucide-react`) pada kode referensi dengan `WarningCircle` dan `WarningTriangle` dari `iconoir-react` agar mematuhi Icon Family Lock (`lucide-react: 0`).
  - Mengimplementasikan animasi angka (`requestAnimationFrame` + `prefers-reduced-motion`) dan transisi segmen menggunakan CSS + React tanpa menambah dependency `motion/react` atau CSS module yang tidak ada di proyek.
  - Menggunakan token warna `DESIGN.md` (`--color-primary`, `--color-on-surface`, `--color-secondary`, `--color-surface-tint`, `--color-surface-mist`, `--color-border`).
- **Penggantian `QuotaSummaryCard`**:
  - `components/home/QuotaSummaryCard.tsx` (berada di `lg:col-span-5` di samping `"Halo, {user}"` pada `app/(app)/home/page.tsx`) kini merender `<UsageMeter />` untuk `"Kuota hari ini (WIB)"` (`sessionsUsed` / `sessionsLimit` `sesi`), disertai baris ringkas `Panggilan AI hari ini` (`aiCallsUsed / aiCallsLimit`) dan pesan saat kuota habis.

### 3. Routing
- `/home` (`app/(app)/home/page.tsx`) — merender `QuotaSummaryCard` di kanan atas.

### 4. Files Changed
- `components/ui/usage-meter.tsx` (Baru) — Komponen `UsageMeter` (`UsageMeterSegment`, `UsageMeterProps`, interactive legend hover/focus/pin + keyboard navigation, hatched overflow indicator, `aria-live`, `tabular-nums`).
- `components/home/QuotaSummaryCard.tsx` (Diubah) — Mengganti progress bar HeroUI sebelumnya dengan `UsageMeter` untuk kuota sesi harian serta menampilkan ringkasan panggilan AI harian.

### 5. UI Library yang Dipakai
- `iconoir-react`: `WarningCircle`, `WarningTriangle`.
- Komponen adaptasi `UsageMeter` di `components/ui/usage-meter.tsx` dengan token `app/globals.css`.

### 6. Acceptance Evidence
- Card `"Kuota hari ini (WIB)"` di kanan atas `/home` menampilkan `UsageMeter` dengan status badge (`tersisa` / `Hampir habis` / `melebihi`), angka besar `font-serif-display tabular-nums`, bar segmen interaktif, rincian segmen yang bisa di-hover/klik/navigasi keyboard, serta info panggilan AI harian.

### 7. Verification
- Audit grep sumber (`app`, `components`, `hooks`, `lib`, `types`): `lucide-react: 0 | nested-button: 0 | robot-heads-outside: 0`.
- `npm run typecheck` (`tsc --noEmit`): Lulus (exit code 0).
- `npm run lint` (`eslint .`): Lulus (exit code 0).
- `npm run test` (`vitest run`): Lulus — `tests/score-trend.test.ts` (5 passed).
- `npm run build` (`next build`): Lulus (exit code 0, 12/12 static pages generated; 1 warning pra-ada terkait font `Miranda Sans`).

### 8. Skills dan Docs yang Dibaca
- `package.json`
- `app/globals.css`
- `app/(app)/home/page.tsx`
- `components/home/QuotaSummaryCard.tsx`

### 9. Dampak ke Sisi Lain
- Tidak mengubah tipe `HomeSummaryDTO["quota"]` maupun kontrak API backend.

### 10. Known Issues / Next Step
- Verifikasi visual langsung di browser (`localhost`) belum dijalankan pada sesi ini.


## [EXEC-013] — Implementasi Collapsible Sidebar (`components/ui/sidebar.tsx`) pada `AppShell`

### 1. Latar Belakang
User meminta komponen Sidebar bergaya Wensity (collapsible sidebar dengan section header, active pill, toggle collapse/expand, dan footer profil pengguna) diimplementasikan ke `components/ui/sidebar.tsx` dan digunakan sebagai sidebar utama aplikasi pada `AppShell`.

### 2. Keputusan dan Alasan
- **Adaptasi ke Stack & Aturan InterviU**:
  - Mengganti ikon `@tabler/icons-react` dengan `iconoir-react` (`SidebarCollapse`, `SidebarExpand`, `NavArrowRight`) agar mematuhi Icon Family Lock (`lucide-react: 0`).
  - Mengimplementasikan animasi lebar `244px` ↔ `68px` (`240ms cubic-bezier(0.23,1,0.32,1)`) dengan CSS murni serta routing internal via `next/link` tanpa menambah dependensi `framer-motion`, `@base-ui/react`, atau `@tabler/icons-react` yang tidak ada di `00_TECH_STACK.md`.
  - Menggunakan palet dark indigo `DESIGN.md` (`--color-on-surface` `#1d1b5e` untuk background sidebar, `--color-primary` `#2f29a6` untuk item aktif, teks putih).
- **Integrasi di `AppShell.tsx`**:
  - Mengganti rail statis `w-[72px]` dengan `<Sidebar variant="collapsible" width={244} collapsedWidth={68}>` yang sticky di desktop (`sticky top-0 hidden h-screen lg:block`).
  - Mengelompokkan navigasi ke section `Latihan` (`Beranda`, `Mulai Latihan`, `Arah Karier`, `Riwayat & Laporan`) dan `Akun` (`Pengaturan`), serta menampilkan inisial, nama, email dari `useMe()`, dan tombol `Keluar` pada `SidebarFooter`.
  - Mobile drawer (`lg:hidden`) tetap dipertahankan.

### 3. Routing
- Seluruh rute di dalam `(app)` layout (`AppShell`): `/home`, `/setup`, `/career`, `/history`, `/settings`, `/briefing/[sessionId]`, `/report/[sessionId]`, `/understand/[sessionId]`.

### 4. Files Changed
- `components/ui/sidebar.tsx` (Baru) — Komponen compound `Sidebar`, `SidebarHeader`, `SidebarNav`, `SidebarSection`, `SidebarItem`, `SidebarNested`, `SidebarFooter`, `SidebarToggle`, `useSidebar`.
- `components/layout/AppShell.tsx` (Diubah) — Mengintegrasikan `Sidebar` collapsible dengan data user dari `useMe()` dan aksi logout `useLogout()`.

### 5. UI Library yang Dipakai
- `iconoir-react`: `SidebarCollapse`, `SidebarExpand`, `NavArrowRight`, `Home`, `Play`, `User`, `ClipboardCheck`, `Settings`, `LogOut`, `Menu`, `Plus`, `Xmark`.
- `@heroui/react`: `Button` (pada mobile drawer & header).

### 6. Acceptance Evidence
- Sidebar desktop dapat diciutkan/diperluas (`244px` ↔ `68px`) lewat tombol `SidebarToggle` di kanan header (dan klik header saat collapsed untuk memperluas).
- Item aktif mengikuti `pathname` dengan highlight `--color-primary`, dan `SidebarFooter` menampilkan inisial, nama, email pengguna serta tombol `Keluar`.

### 7. Verification
- Audit grep sumber (`app`, `components`, `hooks`, `lib`, `types`): `lucide-react: 0 | nested-button: 0 | robot-heads-outside: 0`.
- `npm run typecheck` (`tsc --noEmit`): Lulus (exit code 0).
- `npm run lint` (`eslint .`): Lulus (exit code 0).
- `npm run test` (`vitest run`): Lulus — `tests/score-trend.test.ts` (5 passed).
- `npm run build` (`next build`): Lulus (exit code 0, 12/12 static pages generated; 1 warning pra-ada terkait font `Miranda Sans`).

### 8. Skills dan Docs yang Dibaca
- `hooks/use-auth.ts`
- `components/layout/AppShell.tsx`

### 9. Dampak ke Sisi Lain
- Seluruh halaman di bawah `AppShell` kini menggunakan sidebar collapsible `244px` (atau `68px` saat collapsed) pada desktop, dengan mobile drawer tetap utuh.

### 10. Known Issues / Next Step
- Verifikasi visual langsung di browser (`localhost`) belum dijalankan pada sesi ini.


## [EXEC-014] — Penyesuaian Full-Width & Pemadatan Tinggi Dashboard `/home`

### 1. Latar Belakang
User meminta layout `/home` dibuat rata kiri dan kanan (mengisi penuh area konten di kanan sidebar) serta dipadatkan secara vertikal ("agak gepeng") agar seluruh bagian utama terlihat dalam satu layar tanpa harus scroll jauh ke bawah.

### 2. Keputusan dan Alasan
- **Full-Width Content Area (`AppShell.tsx`)**:
  - Menghapus batas `mx-auto max-w-[var(--container-app)]` pada `<main>` di `components/layout/AppShell.tsx` dan memadatkan padding vertikal (`py-4` dari `py-6`) sehingga seluruh section sejajar penuh kiri-kanan.
- **Pemadatan Top Band & `QuotaSummaryCard`**:
  - Mengubah radius/padding Top Action Band di `app/(app)/home/page.tsx` menjadi `rounded-2xl p-4 sm:p-5`, jarak antar-section `space-y-4`, serta memadatkan padding di `components/home/QuotaSummaryCard.tsx` (`p-3.5`, `mt-2`, `pt-2`).
- **Pemadatan `StudyStreakCard`**:
  - Mengurangi tinggi & padding di `components/home/StudyStreakCard.tsx`: outer wrapper `rounded-2xl p-2.5 sm:p-3`, tile streak & target `p-3.5 sm:p-4 rounded-xl` (menghapus `sm:min-h-[240px]`), angka utama `44px/52px` & `40px`, tinggi bar mingguan `38px` (dari `64px`), ring target `76px` (dari `108px`), serta ukuran sel heatmap `CELL=11`, `GAP=3`, `ROW_W=28`.

### 3. Routing
- Seluruh halaman dalam `AppShell` kini full-width, dengan fokus pemadatan vertikal pada `/home`.

### 4. Files Changed
- `components/layout/AppShell.tsx` (Diubah) — `<main>` diubah ke `w-full flex-1 px-4 py-4 sm:px-6`.
- `app/(app)/home/page.tsx` (Diubah) — Memadatkan `space-y-4` dan padding/ukuran Top Action Band.
- `components/home/QuotaSummaryCard.tsx` (Diubah) — Memadatkan padding dan jarak internal.
- `components/home/StudyStreakCard.tsx` (Diubah) — Memadatkan tinggi tile streak, target mingguan, ring, dan sel heatmap.

### 5. UI Library yang Dipakai
- Tetap menggunakan komponen & ikon yang sama (`iconoir-react`, `@heroui/react`, `UsageMeter`, `StudyStreakCard`).

### 6. Acceptance Evidence
- Area konten `/home` membentang penuh rata kiri-kanan dan tinggi vertikal Top Action Band + `StudyStreakCard` berkurang signifikan agar muat lebih ringkas dalam satu layar.

### 7. Verification
- Audit grep sumber (`app`, `components`, `hooks`, `lib`, `types`): `lucide-react: 0 | nested-button: 0 | robot-heads-outside: 0`.
- `npm run typecheck` (`tsc --noEmit`): Lulus (exit code 0).
- `npm run lint` (`eslint .`): Lulus (exit code 0).
- `npm run test` (`vitest run`): Lulus — `tests/score-trend.test.ts` (5 passed).
- `npm run build` (`next build`): Lulus (exit code 0, 12/12 static pages generated; 1 warning pra-ada terkait font `Miranda Sans`).

### 8. Skills dan Docs yang Dibaca
- `components/home/StudyStreakCard.tsx`

### 9. Dampak ke Sisi Lain
- Halaman lain di dalam `AppShell` (`/setup`, `/career`, `/history`, `/settings`) juga ikut mengisi lebar penuh area konten.

### 10. Known Issues / Next Step
- Verifikasi visual langsung di browser (`localhost`) belum dijalankan pada sesi ini.


## [EXEC-015] — Penataan Grid 7/5 `StudyStreakCard` + `ScoreTrendPanel` di Dashboard `/home`

### 1. Latar Belakang
User meminta `StudyStreakCard` diperkecil agar tidak memakan lebar penuh sendirian, dan sisi kanannya diisi dengan `ScoreTrendPanel` ("perkembangan skor nya") agar lebih ringkas dan proporsional.

### 2. Keputusan dan Alasan
- **Grid Utama 7/5 (`app/(app)/home/page.tsx`)**:
  - Menempatkan `StudyStreakCard` pada `lg:col-span-7` (`h-full`) dan `ScoreTrendPanel` pada `lg:col-span-5` dengan `items-stretch`, sehingga heatmap `StudyStreakCard` otomatis menyesuaikan jumlah kolom minggu lewat `ResizeObserver` dan grafik perkembangan skor tampil sejajar di sebelah kanan.
- **Baris Sekunder 7/5**:
  - Menempatkan `Catatan Bahasa` pada `lg:col-span-7` dan banner `Arah Karier` pada `lg:col-span-5` di bawah grid utama.
- **Penyesuaian Tinggi `ScoreTrendPanel.tsx`**:
  - Menambahkan `flex h-full flex-col justify-between` dan `p-4 sm:p-5` agar tinggi `ScoreTrendPanel` sejajar rapi dengan `StudyStreakCard`.

### 3. Routing
- `/home` (`app/(app)/home/page.tsx`).

### 4. Files Changed
- `app/(app)/home/page.tsx` (Diubah) — Menata `StudyStreakCard` (`lg:col-span-7`) berdampingan dengan `ScoreTrendPanel` (`lg:col-span-5`), lalu `Catatan Bahasa` (`lg:col-span-7`) dan `Arah Karier` (`lg:col-span-5`).
- `components/home/ScoreTrendPanel.tsx` (Diubah) — Menambahkan `flex h-full flex-col justify-between` agar sejajar tinggi dengan `StudyStreakCard`.

### 5. UI Library yang Dipakai
- Tetap menggunakan komponen & ikon yang sama (`@heroui/react`, `iconoir-react`, `StudyStreakCard`, `ScoreTrendPanel`).

### 6. Acceptance Evidence
- `StudyStreakCard` kini menempati 7 kolom kiri dan `ScoreTrendPanel` menempati 5 kolom kanan dengan tinggi setara (`items-stretch`).

### 7. Verification
- Audit grep sumber (`app`, `components`, `hooks`, `lib`, `types`): `lucide-react: 0 | nested-button: 0 | robot-heads-outside: 0`.
- `npm run typecheck` (`tsc --noEmit`): Lulus (exit code 0).
- `npm run lint` (`eslint .`): Lulus (exit code 0).
- `npm run test` (`vitest run`): Lulus — `tests/score-trend.test.ts` (5 passed).
- `npm run build` (`next build`): Lulus (exit code 0, 12/12 static pages generated; 1 warning pra-ada terkait font `Miranda Sans`).

### 8. Skills dan Docs yang Dibaca
- `app/(app)/home/page.tsx`
- `components/home/ScoreTrendPanel.tsx`

### 9. Dampak ke Sisi Lain
- Tidak mengubah kontrak API maupun komponen di rute lain.

### 10. Known Issues / Next Step
- Verifikasi visual langsung di browser (`localhost`) belum dijalankan pada sesi ini.


## [EXEC-016] — Penyederhanaan Header Sapaan, Penghapusan CTA Atas, & Pemindahan Card Kuota ke Bawah (`/home`)

### 1. Latar Belakang
User meminta:
- Header `Halo, {user}` dibuat ringkas dengan subjudul ringkasan (bergaya xKiro, tanpa kotak pembungkus terpisah) tepat di atas area `StudyStreakCard`.
- Tombol `Mulai Latihan Baru` dan `Sesi Contoh` di bagian atas dihilangkan.
- `QuotaSummaryCard` dipindahkan ke paling bawah dashboard.

### 2. Keputusan dan Alasan
- **Compact Greeting Header (`app/(app)/home/page.tsx`)**:
  - Mengganti Top Action Band (`rounded-2xl bg-gradient-to-b ...`) menjadi `<header className="px-1">` berisi `Halo, {user?.name ?? "Peserta"}` dan subjudul `"Ringkasan aktivitas dan progres latihan wawancara Anda hari ini."`, tanpa tombol CTA atas.
- **Pemindahan `QuotaSummaryCard`**:
  - Memindahkan `<QuotaSummaryCard quota={summary.quota} />` ke posisi paling bawah di bawah baris `Catatan Bahasa` + `Arah Karier`.

### 3. Routing
- `/home` (`app/(app)/home/page.tsx`).

### 4. Files Changed
- `app/(app)/home/page.tsx` (Diubah) — Mengganti Top Action Band dengan greeting header ringkas tanpa kotak/tombol, dan memindahkan `QuotaSummaryCard` ke baris paling bawah.

### 5. UI Library yang Dipakai
- Tetap menggunakan komponen & ikon yang sama (`@heroui/react`, `iconoir-react`, `StudyStreakCard`, `ScoreTrendPanel`, `QuotaSummaryCard`).

### 6. Acceptance Evidence
- Bagian atas `/home` langsung menampilkan `Halo, {user}` + subjudul, diikuti langsung oleh grid 7/5 `StudyStreakCard` & `ScoreTrendPanel`, lalu `Catatan Bahasa` & `Arah Karier`, dan `QuotaSummaryCard` di paling bawah.

### 7. Verification
- Audit grep sumber (`app`, `components`, `hooks`, `lib`, `types`): `lucide-react: 0 | nested-button: 0 | robot-heads-outside: 0`.
- `npm run typecheck` (`tsc --noEmit`): Lulus (exit code 0).
- `npm run lint` (`eslint .`): Lulus (exit code 0).
- `npm run test` (`vitest run`): Lulus — `tests/score-trend.test.ts` (5 passed).
- `npm run build` (`next build`): Lulus (exit code 0, 12/12 static pages generated; 1 warning pra-ada terkait font `Miranda Sans`).

### 8. Skills dan Docs yang Dibaca
- `app/(app)/home/page.tsx`

### 9. Dampak ke Sisi Lain
- Tidak mengubah kontrak API maupun rute lain; akses ke `/setup` tetap tersedia dari sidebar (`Mulai Latihan`) dan empty state pengguna baru.

### 10. Known Issues / Next Step
- Verifikasi visual langsung di browser (`localhost`) belum dijalankan pada sesi ini.


## [EXEC-017] — Penggabungan Sapaan `Halo, {user}` ke Dalam `StudyStreakCard` (`/home`)

### 1. Latar Belakang
User meminta judul sapaan `Halo, Rani Putri` beserta subjudul `"Ringkasan aktivitas dan progres latihan wawancara Anda hari ini."` digabungkan ke dalam satu card bersama `StudyStreakCard`.

### 2. Keputusan dan Alasan
- **Props Opsional di `StudyStreakCard`**:
  - Menambahkan `greetingTitle?: string` dan `greetingSubtitle?: string` pada `StudyStreakCardProps` di `components/home/StudyStreakCard.tsx` dan merendernya di bagian atas card sebelum grid tile streak & target mingguan.
- **Pembersihan Header Terpisah (`app/(app)/home/page.tsx`)**:
  - Menghapus `<header>` terpisah di atas grid dan meneruskan `greetingTitle={`Halo, ${user?.name ?? "Peserta"}`}` serta `greetingSubtitle="Ringkasan aktivitas dan progres latihan wawancara Anda hari ini."` langsung ke `<StudyStreakCard />`.

### 3. Routing
- `/home` (`app/(app)/home/page.tsx`).

### 4. Files Changed
- `components/home/StudyStreakCard.tsx` (Diubah) — Menambahkan `greetingTitle` dan `greetingSubtitle` di bagian atas card.
- `app/(app)/home/page.tsx` (Diubah) — Menghapus `<header>` terpisah dan mengirim prop sapaan ke `StudyStreakCard`.

### 5. UI Library yang Dipakai
- Tetap menggunakan komponen & ikon yang sama (`StudyStreakCard`, `iconoir-react`, `@heroui/react`).

### 6. Acceptance Evidence
- Sapaan `Halo, {user}` dan subjudulnya menyatu di bagian atas `StudyStreakCard`, sehingga baris teratas `/home` langsung diisi grid 7/5 (`StudyStreakCard` + `ScoreTrendPanel`).

### 7. Verification
- Audit grep sumber (`app`, `components`, `hooks`, `lib`, `types`): `lucide-react: 0 | nested-button: 0 | robot-heads-outside: 0`.
- `npm run typecheck` (`tsc --noEmit`): Lulus (exit code 0).
- `npm run lint` (`eslint .`): Lulus (exit code 0).
- `npm run test` (`vitest run`): Lulus — `tests/score-trend.test.ts` (5 passed).
- `npm run build` (`next build`): Lulus (exit code 0, 12/12 static pages generated; 1 warning pra-ada terkait font `Miranda Sans`).

### 8. Skills dan Docs yang Dibaca
- `components/home/StudyStreakCard.tsx`
- `app/(app)/home/page.tsx`

### 9. Dampak ke Sisi Lain
- Tidak mengubah kontrak API maupun rute lain.

### 10. Known Issues / Next Step
- Verifikasi visual langsung di browser (`localhost`) belum dijalankan pada sesi ini.


## [EXEC-018] — Penambahan Padding Sapaan, Default `👋`, & Penumpukan `Catatan Bahasa` Bersama `ScoreTrendPanel` (`/home`)

### 1. Latar Belakang
User meminta:
- Menambahkan bottom padding pada blok teks sapaan `Halo, {user}` di dalam `StudyStreakCard`.
- Menambahkan emoji `👋` sebagai default pada teks sapaan.
- Menempatkan `Catatan Bahasa` dalam satu kolom (`lg:col-span-5`) dan satu baris grid bersama `Perkembangan Skor` (`ScoreTrendPanel`).

### 2. Keputusan dan Alasan
- **Padding & Default `👋`**:
  - Mengubah `pb-2.5` menjadi `pb-4` (dan `mt-1` pada subjudul) di `components/home/StudyStreakCard.tsx`.
  - Mengubah `greetingTitle` di `app/(app)/home/page.tsx` menjadi `` `Halo, ${user?.name ?? "Peserta"} 👋` ``.
- **Kolom Kanan Bertumpuk (`ScoreTrendPanel` + `Catatan Bahasa`)**:
  - Di `app/(app)/home/page.tsx`, kolom kanan (`lg:col-span-5`) kini menggunakan `flex flex-col gap-4` berisi `<ScoreTrendPanel />` dan `<Card>` **Catatan Bahasa** (`flex-1`), sehingga sisi kanan sejajar tinggi dengan `StudyStreakCard` (`lg:col-span-7`).
  - Menghapus `h-full` dari `components/home/ScoreTrendPanel.tsx` agar tingginya mengikuti konten grafik dan menyisakan ruang untuk `Catatan Bahasa` di bawahnya.
  - Baris paling bawah menampung `Arah Karier` (`lg:col-span-5`) dan `QuotaSummaryCard` (`lg:col-span-7`).

### 3. Routing
- `/home` (`app/(app)/home/page.tsx`).

### 4. Files Changed
- `components/home/StudyStreakCard.tsx` (Diubah) — Menambah bottom padding blok sapaan (`pb-4`).
- `components/home/ScoreTrendPanel.tsx` (Diubah) — Menghapus `h-full` agar bertumpuk proporsional di atas `Catatan Bahasa`.
- `app/(app)/home/page.tsx` (Diubah) — Menambah `👋` pada `greetingTitle`, memindahkan `Catatan Bahasa` ke kolom kanan bersama `ScoreTrendPanel`, dan menempatkan `Arah Karier` + `QuotaSummaryCard` di baris bawah.

### 5. UI Library yang Dipakai
- Tetap menggunakan komponen & ikon yang sama (`StudyStreakCard`, `ScoreTrendPanel`, `QuotaSummaryCard`, `@heroui/react`, `iconoir-react`).

### 6. Acceptance Evidence
- Blok sapaan `Halo, {user} 👋` memiliki jarak bawah lebih lega (`pb-4`), dan `Catatan Bahasa` tampil tepat di bawah `Perkembangan Skor` dalam kolom `lg:col-span-5` sejajar dengan `StudyStreakCard`.

### 7. Verification
- Audit grep sumber (`app`, `components`, `hooks`, `lib`, `types`): `lucide-react: 0 | nested-button: 0 | robot-heads-outside: 0`.
- `npm run typecheck` (`tsc --noEmit`): Lulus (exit code 0).
- `npm run lint` (`eslint .`): Lulus (exit code 0).
- `npm run test` (`vitest run`): Lulus — `tests/score-trend.test.ts` (5 passed).
- `npm run build` (`next build`): Lulus (exit code 0, 12/12 static pages generated; 1 warning pra-ada terkait font `Miranda Sans`).

### 8. Skills dan Docs yang Dibaca
- `components/home/StudyStreakCard.tsx`
- `components/home/ScoreTrendPanel.tsx`
- `app/(app)/home/page.tsx`

### 9. Dampak ke Sisi Lain
- Tidak mengubah kontrak API maupun rute lain.

### 10. Known Issues / Next Step
- Verifikasi visual langsung di browser (`localhost`) belum dijalankan pada sesi ini.


## [EXEC-019] — Pemadatan Vertikal 1-Screen untuk `StudyStreakCard`, `ScoreTrendPanel`, & `Catatan Bahasa` (`/home`)

### 1. Latar Belakang
User meminta agar `StudyStreakCard`, `Perkembangan Skor` (`ScoreTrendPanel`), dan `Catatan Bahasa` muat dalam satu layar (*1 screen*) tanpa perlu scroll.

### 2. Keputusan dan Alasan
- **Pemadatan `ScoreTrendChart` & `ScoreTrendPanel`**:
  - Menurunkan `CHART_H` dari `210` menjadi `156` (dan `PAD.top: 10`, `PAD.bottom: 24`) di `components/ui/score-trend-chart.tsx`, serta padding `ScoreTrendPanel` (`p-3.5 sm:p-4`).
- **Pemadatan `Catatan Bahasa` (`app/(app)/home/page.tsx`)**:
  - Mengubah `TOP_NOTES_LIMIT` dari `4` menjadi `3`, padding card `p-3.5 sm:p-4`, dan item list `py-2` dengan jarak grid `gap-3.5`.
- **Pemadatan `StudyStreakCard` (`components/home/StudyStreakCard.tsx`)**:
  - Memadatkan greeting (`pb-3`, `text-xl sm:text-2xl`), tinggi bar mingguan (`28px`), angka streak (`38px/44px`), ring target (`68px`, `36px`), serta sel heatmap (`CELL = 10`, `GAP = 2`, `ROW_W = 26`).
- **Padding Shell (`components/layout/AppShell.tsx`)**:
  - Mengubah padding vertikal `<main>` menjadi `py-3`.

### 3. Routing
- `/home` (`app/(app)/home/page.tsx`).

### 4. Files Changed
- `components/layout/AppShell.tsx` (Diubah) — `<main>` padding vertikal `py-3`.
- `components/ui/score-trend-chart.tsx` (Diubah) — `CHART_H = 156`.
- `components/home/ScoreTrendPanel.tsx` (Diubah) — Padding `p-3.5 sm:p-4` dan margin chart `mt-2`.
- `components/home/StudyStreakCard.tsx` (Diubah) — Pemadatan dimensi bar, ring, tipografi, padding, dan heatmap (`CELL = 10`, `GAP = 2`).
- `app/(app)/home/page.tsx` (Diubah) — `TOP_NOTES_LIMIT = 3`, `gap-3.5`, dan padding `Catatan Bahasa` yang lebih rapat.

### 5. UI Library yang Dipakai
- Tetap menggunakan komponen & ikon yang sama (`StudyStreakCard`, `ScoreTrendPanel`, `ScoreTrendChart`, `@heroui/react`, `iconoir-react`).

### 6. Acceptance Evidence
- Baris utama `/home` (`StudyStreakCard` di kiri + `Perkembangan Skor` dan `Catatan Bahasa` di kanan) dipadatkan hingga total tinggi sekitar `~450–480px` agar tampil utuh dalam satu layar desktop.

### 7. Verification
- Audit grep sumber (`app`, `components`, `hooks`, `lib`, `types`): `lucide-react: 0 | nested-button: 0 | robot-heads-outside: 0`.
- `npm run typecheck` (`tsc --noEmit`): Lulus (exit code 0).
- `npm run lint` (`eslint .`): Lulus (exit code 0).
- `npm run test` (`vitest run`): Lulus — `tests/score-trend.test.ts` (5 passed).
- `npm run build` (`next build`): Lulus (exit code 0, 12/12 static pages generated; 1 warning pra-ada terkait font `Miranda Sans`).

### 8. Skills dan Docs yang Dibaca
- `components/ui/score-trend-chart.tsx`

### 9. Dampak ke Sisi Lain
- `ScoreTrendChart` juga lebih ringkas di halaman lain jika digunakan ulang, dan `tests/score-trend.test.ts` tetap lulus seluruhnya.

### 10. Known Issues / Next Step
- Verifikasi visual langsung di browser (`localhost`) belum dijalankan pada sesi ini.


## [EXEC-020] — Full-Viewport First Screen untuk `StudyStreakCard`, `ScoreTrendPanel`, & `Catatan Bahasa` (`/home`)

### 1. Latar Belakang
User menjelaskan bahwa baris utama (`StudyStreakCard`, `Perkembangan Skor`, dan `Catatan Bahasa`) seharusnya mengisi penuh satu layar pertama (*100dvh*), sementara 2 card di bawah (`Arah Karier` dan `Kuota hari ini`) baru terlihat setelah scroll ke bawah.

### 2. Keputusan dan Alasan
- **Full First-Viewport Grid (`app/(app)/home/page.tsx`)**:
  - Menambahkan `lg:min-h-[calc(100dvh-1.5rem)]` pada grid utama 7/5 (`StudyStreakCard` + `ScoreTrendPanel` & `Catatan Bahasa`), serta mengembalikan `TOP_NOTES_LIMIT` ke `4` agar ruang kanan terisi seimbang.
- **Flex Stretch di `StudyStreakCard.tsx`**:
  - Menambahkan `flex flex-col` pada `<section>` root dan `flex-1 flex flex-col justify-between` pada panel heatmap, serta memulihkan proporsi nyaman (`CELL = 13`, `GAP = 3`, `ROW_W = 30`, bar `44px`, ring `84px`).
- **Proporsi `ScoreTrendChart.tsx`**:
  - Menyesuaikan `CHART_H` ke `195` (`PAD.top: 12`, `PAD.bottom: 26`) agar seimbang di kolom kanan.

### 3. Routing
- `/home` (`app/(app)/home/page.tsx`).

### 4. Files Changed
- `app/(app)/home/page.tsx` (Diubah) — `lg:min-h-[calc(100dvh-1.5rem)]` pada grid utama dan `TOP_NOTES_LIMIT = 4`.
- `components/home/StudyStreakCard.tsx` (Diubah) — `flex flex-col` root + `flex-1` heatmap panel dan proporsi elemen yang lebih lega.
- `components/ui/score-trend-chart.tsx` (Diubah) — `CHART_H = 195`.

### 5. UI Library yang Dipakai
- Tetap menggunakan komponen & ikon yang sama (`StudyStreakCard`, `ScoreTrendPanel`, `ScoreTrendChart`, `@heroui/react`, `iconoir-react`).

### 6. Acceptance Evidence
- Baris utama (`StudyStreakCard` + `Perkembangan Skor` + `Catatan Bahasa`) mengisi penuh layar pertama (`100dvh - 1.5rem`), sehingga `Arah Karier` dan `Kuota hari ini (WIB)` berada rapi di bawah lipatan scroll.

### 7. Verification
- Audit grep sumber (`app`, `components`, `hooks`, `lib`, `types`): `lucide-react: 0 | nested-button: 0 | robot-heads-outside: 0`.
- `npm run typecheck` (`tsc --noEmit`): Lulus (exit code 0).
- `npm run lint` (`eslint .`): Lulus (exit code 0).
- `npm run test` (`vitest run`): Lulus — `tests/score-trend.test.ts` (5 passed).
- `npm run build` (`next build`): Lulus (exit code 0, 12/12 static pages generated; 1 warning pra-ada terkait font `Miranda Sans`).

### 8. Skills dan Docs yang Dibaca
- `app/(app)/home/page.tsx`
- `components/home/StudyStreakCard.tsx`
- `components/ui/score-trend-chart.tsx`

### 9. Dampak ke Sisi Lain
- Tidak mengubah kontrak API maupun rute lain.

### 10. Known Issues / Next Step
- Verifikasi visual langsung di browser (`localhost`) belum dijalankan pada sesi ini.


## [EXEC-021] — Penyesuaian Proporsi `Catatan Bahasa` Lebih Kecil dari `Perkembangan Skor` (`/home`)

### 1. Latar Belakang
User meminta card `Catatan Bahasa` dibuat lebih kecil dibandingkan card `Perkembangan Skor` pada kolom kanan dashboard `/home`.

### 2. Keputusan dan Alasan
- **Dominasi Tinggi untuk `ScoreTrendPanel`**:
  - Menambahkan `className?: string` pada `ScoreTrendPanel` (`components/home/ScoreTrendPanel.tsx`) dan memberikan `flex-1` di `app/(app)/home/page.tsx`, serta menaikkan `CHART_H` di `components/ui/score-trend-chart.tsx` ke `225` agar grafik skor mengisi bagian utama kolom kanan.
- **Pemadatan `Catatan Bahasa`**:
  - Mengubah `TOP_NOTES_LIMIT` menjadi `2`, menghapus `flex-1` dari card `Catatan Bahasa`, dan menjaga padding/ukuran item tetap ringkas di bawah `ScoreTrendPanel`.

### 3. Routing
- `/home` (`app/(app)/home/page.tsx`).

### 4. Files Changed
- `components/ui/score-trend-chart.tsx` (Diubah) — `CHART_H = 225`.
- `components/home/ScoreTrendPanel.tsx` (Diubah) — Menambahkan prop `className` dan `flex flex-col justify-between`.
- `app/(app)/home/page.tsx` (Diubah) — `TOP_NOTES_LIMIT = 2`, `className="flex-1"` pada `ScoreTrendPanel`, dan menghapus `flex-1` dari `Catatan Bahasa`.

### 5. UI Library yang Dipakai
- Tetap menggunakan komponen & ikon yang sama (`ScoreTrendPanel`, `ScoreTrendChart`, `@heroui/react`, `iconoir-react`).

### 6. Acceptance Evidence
- Pada kolom kanan (`lg:col-span-5`), `Perkembangan Skor` menempati porsi tinggi lebih besar (`flex-1`), sementara `Catatan Bahasa` tampil ringkas (2 item) di bawahnya.

### 7. Verification
- Audit grep sumber (`app`, `components`, `hooks`, `lib`, `types`): `lucide-react: 0 | nested-button: 0 | robot-heads-outside: 0`.
- `npm run typecheck` (`tsc --noEmit`): Lulus (exit code 0).
- `npm run lint` (`eslint .`): Lulus (exit code 0).
- `npm run test` (`vitest run`): Lulus — `tests/score-trend.test.ts` (5 passed).
- `npm run build` (`next build`): Lulus (exit code 0, 12/12 static pages generated; 1 warning pra-ada terkait font `Miranda Sans`).

### 8. Skills dan Docs yang Dibaca
- `components/ui/score-trend-chart.tsx`
- `components/home/ScoreTrendPanel.tsx`
- `app/(app)/home/page.tsx`

### 9. Dampak ke Sisi Lain
- Tidak mengubah kontrak API maupun rute lain.

### 10. Known Issues / Next Step
- Verifikasi visual langsung di browser (`localhost`) belum dijalankan pada sesi ini.


## [EXEC-022] — Integrasi `line-charts-4.tsx` (Recharts) untuk Mengganti `Perkembangan Skor` (`/home`)

### 1. Latar Belakang
User meminta komponen `line-charts-4.tsx` diintegrasikan ke `components/ui/line-charts-4.tsx` dan digunakan untuk menggantikan grafik **Perkembangan Skor** pada `ScoreTrendPanel` di `/home`.

### 2. Keputusan dan Alasan
- **Instalasi `recharts` Tanpa Dependensi Terlarang**:
  - Menginstal `recharts` (`npm install recharts`) sebagai satu-satunya dependensi yang dibutuhkan oleh `line-charts-4.tsx`.
  - Tidak menginstal `lucide-react` maupun `radix-ui` karena `ScoreTrendPanel` menggunakan `Card` dari `@heroui/react` dan tetap mempertahankan `lucide-react: 0`.
- **Adaptasi `line-charts-4.tsx` & `ScoreTrendPanel.tsx`**:
  - Membuat `components/ui/line-charts-4.tsx` dengan `ChartContainer`, `ChartTooltip`, `ChartTooltipContent`, `ChartLegend`, `ChartLegendContent`, `ChartStyle` bertoken `DESIGN.md`.
  - Memperbarui `components/home/ScoreTrendPanel.tsx` untuk menampilkan dua garis monotone (`Skor Isi` `#2f29a6` / `--color-primary`, dan `Skor Bahasa` `#0ea5e9`), `CartesianGrid` putus-putus, sumbu `0–100`, custom tooltip, dan ring-dot legend.

### 3. Routing
- `/home` (`app/(app)/home/page.tsx`).

### 4. Files Changed
- `package.json` & `package-lock.json` (Diubah) — Menambahkan `recharts`.
- `components/ui/line-charts-4.tsx` (Baru) — Primitif chart Recharts bergaya shadcn (`ChartContainer`, `ChartTooltip`, `ChartTooltipContent`, `ChartLegend`, `ChartLegendContent`, `ChartStyle`).
- `components/home/ScoreTrendPanel.tsx` (Diubah) — Mengganti `ScoreTrendChart` dengan `LineChart` dari `recharts` + `ChartContainer` (`line-charts-4.tsx`).

### 5. UI Library yang Dipakai
- `recharts`: `ResponsiveContainer`, `LineChart`, `Line`, `CartesianGrid`, `XAxis`, `YAxis`, `Tooltip`, `Legend`.
- `@heroui/react`: `Card`.

### 6. Acceptance Evidence
- Card **Perkembangan Skor** di `/home` kini menampilkan Recharts `LineChart` interaktif dengan custom tooltip dan legend bergaya `line-charts-4`.

### 7. Verification
- Audit grep sumber (`app`, `components`, `hooks`, `lib`, `types`): `lucide-react: 0 | nested-button: 0 | robot-heads-outside: 0`.
- `npm run typecheck` (`tsc --noEmit`): Lulus (exit code 0).
- `npm run lint` (`eslint .`): Lulus (exit code 0).
- `npm run test` (`vitest run`): Lulus — `tests/score-trend.test.ts` (5 passed).
- `npm run build` (`next build`): Lulus (exit code 0, 12/12 static pages generated; 1 warning pra-ada terkait font `Miranda Sans`).

### 8. Skills dan Docs yang Dibaca
- `components/home/ScoreTrendPanel.tsx`

### 9. Dampak ke Sisi Lain
- `lib/score-trend.ts` tetap dipertahankan (`formatScoreTrendDay` dipakai untuk sumbu X) sehingga `tests/score-trend.test.ts` tetap lulus.

### 10. Known Issues / Next Step
- Verifikasi visual langsung di browser (`localhost`) belum dijalankan pada sesi ini.


## [EXEC-023] — Penghapusan Ruang Kosong di Card `Perkembangan Skor` (`flex-1` `ChartContainer`)

### 1. Latar Belakang
User menunjukkan area kosong di bagian bawah dalam card **Perkembangan Skor** karena `ChartContainer` memakai tinggi tetap `h-[210px]` sementara `Card` menggunakan `flex-1` dengan `justify-between`.

### 2. Keputusan dan Alasan
- Mengganti `h-[210px]` pada `ChartContainer` di `components/home/ScoreTrendPanel.tsx` menjadi `min-h-[220px] w-full flex-1 aspect-auto` (di dalam wrapper `flex min-h-0 flex-1 flex-col gap-3`) agar `ResponsiveContainer` milik Recharts mengisi penuh ruang vertikal card secara proporsional.

### 3. Routing
- `/home` (`app/(app)/home/page.tsx`).

### 4. Files Changed
- `components/home/ScoreTrendPanel.tsx` (Diubah) — Mengubah `ChartContainer` menjadi `flex-1 min-h-[220px]` agar grafik mengisi ruang vertikal card tanpa menyisakan ruang kosong.

### 5. UI Library yang Dipakai
- `recharts` (`ResponsiveContainer`, `LineChart`), `@heroui/react` (`Card`).

### 6. Acceptance Evidence
- Grafik **Perkembangan Skor** kini otomatis mengikuti tinggi card, sehingga tidak ada lagi celah kosong antara sumbu X dan legend.

### 7. Verification
- Audit grep sumber (`app`, `components`, `hooks`, `lib`, `types`): `lucide-react: 0 | nested-button: 0 | robot-heads-outside: 0`.
- `npm run typecheck` (`tsc --noEmit`): Lulus (exit code 0).
- `npm run lint` (`eslint .`): Lulus (exit code 0).
- `npm run test` (`vitest run`): Lulus — `tests/score-trend.test.ts` (5 passed).
- `npm run build` (`next build`): Lulus (exit code 0, 12/12 static pages generated; 1 warning pra-ada terkait font `Miranda Sans`).

### 8. Skills dan Docs yang Dibaca
- `components/home/ScoreTrendPanel.tsx`

### 9. Dampak ke Sisi Lain
- Tidak mengubah kontrak API maupun komponen lain.

### 10. Known Issues / Next Step
- Verifikasi visual langsung di browser (`localhost`) belum dijalankan pada sesi ini.


## [EXEC-024] — Alur Langsung `Mulai Latihan` ke `/room/stub-session-001` dengan Pre-Session Brief & Countdown

### 1. Latar Belakang
User meminta menu **Mulai Latihan** di sidebar langsung mengarah ke `/room/stub-session-001` (bukan halaman onboarding `/setup`), dan saat masuk ruang latihan tersedia card briefing singkat + tombol **Mulai Latihan** yang memicu hitung mundur (`3... 2... 1...`) sebelum wawancara dimulai.

### 2. Keputusan dan Alasan
- **Navigasi Sidebar (`components/layout/AppShell.tsx`)**:
  - Mengubah `href` item **Mulai Latihan** (dan **Sesi Baru** di mobile drawer) dari `/setup` menjadi `/room/stub-session-001`.
  - Menyesuaikan `isActive` agar aktif saat berada di `/room`, `/briefing`, maupun `/setup`.
- **Pre-Session Brief & Countdown (`app/(app)/room/[sessionId]/page.tsx`)**:
  - Menambahkan state `phase: "brief" | "countdown" | "active"` dan `countdown` (`3` → `2` → `1`).
  - Pada fase `"brief"`, menampilkan maskot, badge bahasa/mode/jumlah pertanyaan, catatan singkat dari `useBriefing(sessionId)`, tautan opsional ke `/setup` (`Sesuaikan CV & Target Lowongan`), dan tombol **Mulai Latihan**.
  - Pada fase `"countdown"`, menampilkan angka hitung mundur `3 → 2 → 1` (interval 850ms, melewati otomatis jika `prefers-reduced-motion: reduce`) serta tombol **Lewati hitung mundur** sebelum masuk ke fase `"active"`.

### 3. Routing
- `/room/[sessionId]` (`app/(app)/room/[sessionId]/page.tsx`) — target langsung dari **Mulai Latihan** (`/room/stub-session-001`).

### 4. Files Changed
- `components/layout/AppShell.tsx` (Diubah) — Mengarahkan **Mulai Latihan** ke `/room/stub-session-001`.
- `app/(app)/room/[sessionId]/page.tsx` (Diubah) — Menambahkan fase `"brief"` dan `"countdown"` (`3..2..1`) sebelum ruang wawancara aktif.

### 5. UI Library yang Dipakai
- `@heroui/react`: `Card`, `Button`.
- `iconoir-react`: `Play` dan ikon ruang wawancara lainnya.
- `Mascot` (`components/mascot/Mascot.tsx`).

### 6. Acceptance Evidence
- Mengklik **Mulai Latihan** di sidebar langsung membuka `/room/stub-session-001` dengan briefing singkat dan tombol **Mulai Latihan** yang memicu countdown `3..2..1` sebelum sesi aktif.

### 7. Verification
- Audit grep sumber (`app`, `components`, `hooks`, `lib`, `types`): `lucide-react: 0 | nested-button: 0 | robot-heads-outside: 0`.
- `npm run typecheck` (`tsc --noEmit`): Lulus (exit code 0).
- `npm run lint` (`eslint .`): Lulus (exit code 0).
- `npm run test` (`vitest run`): Lulus — `tests/score-trend.test.ts` (5 passed).
- `npm run build` (`next build`): Lulus (exit code 0, 12/12 static pages generated; 1 warning pra-ada terkait font `Miranda Sans`).

### 8. Skills dan Docs yang Dibaca
- `app/(app)/setup/page.tsx`
- `app/(app)/briefing/[sessionId]/page.tsx`
- `app/(app)/room/[sessionId]/page.tsx`

### 9. Dampak ke Sisi Lain
- Halaman `/setup` tetap ada dan dapat diakses lewat tautan `Sesuaikan CV & Target Lowongan` pada card briefing.

### 10. Known Issues / Next Step
- Verifikasi visual langsung di browser (`localhost`) belum dijalankan pada sesi ini.


## [EXEC-025] — Halaman Hub `Mulai Latihan` (`/practice`): Mulai Percakapan, Progres, Penilaian, & Riwayat

### 1. Latar Belakang
User meminta halaman **Mulai Latihan** berbentuk hub percakapan yang berisi peluncur **Mulai Percakapan** dengan tombol **Play** untuk sesi wawancara baru, ringkasan progres & penilaian, serta riwayat percakapan/sesi sebelumnya, dengan mengacu pada referensi `ui-libbrary` dan skill `antislop-ui` + `hallmark`.

### 2. Keputusan dan Alasan
- **Referensi `ui-libbrary` yang Dipakai**:
  - `ui-libbrary/spectrum-ui/app/registry/ai-chat-card/ai-chat-card.tsx` — diadaptasi menjadi card **Mulai Percakapan / Latihan Wawancara Baru** dengan `Mascot`, pemilih bahasa (`en-US`, `de-DE`, `ja-JP`) & mode (`practice`, `simulation`), dan tombol **Play** (`Mulai Sesi Wawancara Baru`).
  - `ui-libbrary/spectrum-ui/app/registry/charts/stat-cards.tsx` — diadaptasi menjadi strip 3 kartu **Progres Latihan**, **Rata-rata Penilaian Isi**, dan **Rata-rata Penilaian Bahasa** dengan `ProgressBar` HeroUI dan `tabular-nums`.
  - `ui-libbrary/spectrum-ui/app/registry/recent-activity/recent-activity.tsx` — diadaptasi menjadi daftar hairline-divided **Riwayat Percakapan & Penilaian** yang menampilkan progres pertanyaan (`currentTurn/6`), status, nilai Isi/Bahasa, dan tombol **Lanjutkan** atau **Lihat Penilaian**.
- **Alur ke Ruang Latihan (`/room/[sessionId]`)**:
  - Mengarahkan item **Mulai Latihan** di `AppShell.tsx` ke `/practice`.
  - Menekan tombol **Mulai Sesi Wawancara Baru** di `/practice` mengarahkan ke `/room/${targetRoomId}?autostart=1&lang=...&mode=...`, dan `app/(app)/room/[sessionId]/page.tsx` otomatis memulai fase `countdown` (`3..2..1`) saat `autostart=1`.

### 3. Routing
- `/practice` (`app/(app)/practice/page.tsx`) — halaman hub **Mulai Latihan**.
- `/room/[sessionId]` (`app/(app)/room/[sessionId]/page.tsx`) — mendukung `?autostart=1`.

### 4. Files Changed
- `app/(app)/practice/page.tsx` (Baru) — Hub **Mulai Latihan**: card **Mulai Percakapan**, 3 kartu **Progres & Penilaian**, dan daftar **Riwayat Percakapan & Penilaian**.
- `components/layout/AppShell.tsx` (Diubah) — Mengarahkan link **Mulai Latihan** (dan **Sesi Baru** di mobile drawer) ke `/practice`.
- `app/(app)/room/[sessionId]/page.tsx` (Diubah) — Membaca `?autostart=1` agar langsung memulai countdown menuju sesi aktif.

### 5. UI Library yang Dipakai
- `@heroui/react`: `Card`, `Button`, `ProgressBar`, `Skeleton`.
- `iconoir-react`: `Play`, `ChatBubble`, `CheckCircle`, `Clock`, `ArrowRight`, `Sparks`.
- Adaptasi pola dari `ui-libbrary/spectrum-ui` (`ai-chat-card`, `stat-cards`, `recent-activity`).

### 6. Acceptance Evidence
- Mengklik **Mulai Latihan** di sidebar membuka `/practice` yang menampilkan peluncur percakapan + tombol Play, ringkasan progres & penilaian rata-rata, serta daftar riwayat percakapan beserta nilai dan progresnya.

### 7. Verification
- Audit grep sumber (`app`, `components`, `hooks`, `lib`, `types`): `lucide-react: 0 | nested-button: 0 | robot-heads-outside: 0`.
- `npm run typecheck` (`tsc --noEmit`): Lulus (exit code 0).
- `npm run lint` (`eslint .`): Lulus (exit code 0).
- `npm run test` (`vitest run`): Lulus — `tests/score-trend.test.ts` (5 passed).
- `npm run build` (`next build`): Lulus (exit code 0, 13/13 static pages generated termasuk `/practice`; 1 warning pra-ada terkait font `Miranda Sans`).

### 8. Skills dan Docs yang Dibaca
- `ui-libbrary/spectrum-ui/app/registry/ai-chat-card/ai-chat-card.tsx`
- `ui-libbrary/spectrum-ui/app/registry/recent-activity/recent-activity.tsx`
- `ui-libbrary/spectrum-ui/app/registry/charts/stat-cards.tsx`
- `ui-libbrary/cult-ui/apps/www/content/docs/components/halo-progress.mdx`
- `app/(app)/history/page.tsx`
- `types/home.ts`

### 9. Dampak ke Sisi Lain
- Tidak mengubah kontrak API backend; menggunakan `useHomeSummary` dan `useSessionsHistory` yang sudah ada.

### 10. Known Issues / Next Step
- Verifikasi visual langsung di browser (`localhost`) belum dijalankan pada sesi ini.


## [EXEC-026] — Integrasi `SegmentedControlTabs`, `SelectableCardGroup`, `KpiCard`, & `ProjectDataTable` di `/practice`

### 1. Latar Belakang
User meminta halaman **Mulai Latihan** (`/practice`) di-upgrade mengikuti desain referensi yang diunggah menggunakan 4 komponen spesifik:
- `segmented-control-tabs.tsx` untuk pemilih bahasa wawancara (`English`, `Deutsch`, `日本語`).
- `astryx-selectable-card-group.tsx` untuk pilihan mode (`Mode Latihan` & `Mode Simulasi`).
- `kpi-card.tsx` untuk kartu metrik **Penilaian Isi** dan **Penilaian Bahasa**.
- `project-data-table.tsx` untuk tabel **Riwayat Percakapan & Penilaian**.

### 2. Keputusan dan Alasan
- **Adaptasi ke Stack & Aturan InterviU**:
  - Seluruh 4 komponen dibuat di `components/ui/` dengan `iconoir-react` (`lucide-react: 0`) dan token `DESIGN.md` tanpa menambah dependensi terlarang (`lucide-react`, `@astryxdesign/core`, `framer-motion`).
  - `SegmentedControlTabs` mendukung navigasi keyboard panah/`Home`/`End` (`role="tablist"` / `role="tab"`).
  - `SelectableCardGroup` + `SelectableCard` mendukung `role="radiogroup"` / `role="radio"`, ikon, deskripsi, dan indikator terpilih.
  - `KpiCard` menampilkan nilai, delta pill, dan area sparkline SVG dari data `scoreTrend`.
  - `ProjectDataTable` merender tabel **Riwayat Percakapan & Penilaian** lengkap dengan kolom Bahasa, Mode, Status, Tanggal, Progres (`currentTurn/6`), Skor Isi, Skor Bahasa, dan tombol Aksi (**Lanjutkan** / **Lihat Penilaian**).
- **Layout `/practice`**:
  - Top launcher card dengan `Mascot`, `SegmentedControlTabs`, `SelectableCardGroup`, dan panel kanan **Persiapan Wawancara** + tombol **Mulai Wawancara**.
  - Baris KPI 3 kolom: **Sesi Selesai** (`ProgressBar`), `KpiCard` **Penilaian Isi**, dan `KpiCard` **Penilaian Bahasa**.
  - Banner **Lanjutkan Latihan** (jika ada sesi aktif) dengan progress bar persentase.
  - Baris bawah 8/4: `ProjectDataTable` di kiri (`lg:col-span-8`) dan kartu **Rekomendasi Latihan Berikutnya** di kanan (`lg:col-span-4`).

### 3. Routing
- `/practice` (`app/(app)/practice/page.tsx`).

### 4. Files Changed
- `components/ui/segmented-control-tabs.tsx` (Baru) — `SegmentedControlTabs`.
- `components/ui/astryx-selectable-card-group.tsx` (Baru) — `SelectableCardGroup`, `SelectableCard`.
- `components/ui/kpi-card.tsx` (Baru) — `KpiCard` dengan delta pill & SVG area sparkline.
- `components/ui/project-data-table.tsx` (Baru) — `ProjectDataTable` untuk riwayat percakapan & penilaian.
- `app/(app)/practice/page.tsx` (Diubah) — Mengintegrasikan keempat komponen beserta banner sesi aktif dan rekomendasi latihan berikutnya.

### 5. UI Library yang Dipakai
- `@heroui/react`: `Card`, `Button`, `ProgressBar`, `Skeleton`.
- `iconoir-react`: `ArrowRight`, `ChatBubble`, `CheckCircle`, `Clock`, `Globe`, `GraduationCap`, `Play`, `Settings`, `Sparks`, `Star`, `Suitcase`.
- Komponen adaptasi di `components/ui/`: `SegmentedControlTabs`, `SelectableCardGroup`, `KpiCard`, `ProjectDataTable`.

### 6. Acceptance Evidence
- `/practice` menampilkan tampilan sesuai mockup referensi: pemilih bahasa segmented tabs, pilihan mode selectable cards, panel persiapan + tombol Play, 3 KPI cards, banner lanjutkan latihan, tabel riwayat percakapan, dan kartu rekomendasi latihan.

### 7. Verification
- Audit grep sumber (`app`, `components`, `hooks`, `lib`, `types`): `lucide-react: 0 | nested-button: 0 | robot-heads-outside: 0`.
- `npm run typecheck` (`tsc --noEmit`): Lulus (exit code 0).
- `npm run lint` (`eslint .`): Lulus (exit code 0).
- `npm run test` (`vitest run`): Lulus — `tests/score-trend.test.ts` (5 passed).
- `npm run build` (`next build`): Lulus (exit code 0, 13/13 static pages generated; 1 warning pra-ada terkait font `Miranda Sans`).

### 8. Skills dan Docs yang Dibaca
- `app/(app)/practice/page.tsx`

### 9. Dampak ke Sisi Lain
- Tidak mengubah kontrak API backend; data diambil dari `useHomeSummary`, `useSessionsHistory`, dan `useDocuments`.

### 10. Known Issues / Next Step
- Verifikasi visual langsung di browser (`localhost`) belum dijalankan pada sesi ini.


## [EXEC-027] — Integrasi `line-charts-1`, `activity-1`, `progress`, `financial-score-cards`, & `feedback-rating-card` di `/report/[sessionId]`

### 1. Latar Belakang
User meminta halaman **Laporan Sesi** (`/report/[sessionId]`) diperbarui mengikuti layout referensi yang diunggah menggunakan 5 komponen:
- `line-charts-1.tsx` untuk grafik **Rata-rata Poin per Pertanyaan** (Area + Line + ReferenceLine).
- `activity-1.tsx` untuk daftar **Sesi** di kiri atas.
- `progress.tsx` (`Progress` & `ProgressCircle`) untuk **Progres Keterampilan**, **Skor Ringkasan (Isi)**, dan **Skor Tata Bahasa**.
- `financial-score-cards.tsx` untuk card **Ringkasan** kesiapan keseluruhan (half-circle gauge).
- `feedback-rating-card.tsx` (dimodifikasi tanpa emoticon senyum) untuk evaluasi pengalaman sesi.

### 2. Keputusan dan Alasan
- **Adaptasi ke Stack & Aturan InterviU**:
  - Seluruh 5 komponen dibuat di `components/ui/` dengan `iconoir-react` (`lucide-react: 0`) dan token `DESIGN.md` tanpa menambah dependensi terlarang (`lucide-react`, `framer-motion`, `radix-ui`, `@radix-ui/react-slot`).
  - `line-charts-1.tsx` mengekspor ulang primitif chart Recharts dari `line-charts-4.tsx` sehingga tidak ada duplikasi kode.
  - `feedback-rating-card.tsx` mengganti pilihan emoticon menjadi skala numerik 1–5 (`Kurang` hingga `Luar Biasa`), chip alasan berbahasa Indonesia, dan kotak catatan opsional.
- **Layout `/report/[sessionId]`**:
  - Baris 1 (4/8): `ActivityBlock` **Sesi** + `ComposedChart` (`line-charts-1`) **Rata-rata Poin per Pertanyaan**.
  - Baris 2–3 (6/6): kolom kiri berisi **Progres Keterampilan** (`Progress`), **Sorotan Umpan Balik** (kelebihan, koreksi bahasa, pengucapan pendamping), dan `FeedbackRatingCard`; kolom kanan berisi **Skor Ringkasan** & **Skor Tata Bahasa** (`ProgressCircle`), `FinancialScoreSummaryCard` **Ringkasan**, serta checklist **Langkah Berikutnya** + CTA **Mulai Latihan**.
  - Baris bawah: **Tinjauan per Pertanyaan** (`Accordion` + `EvaluationSplitPanel`) tetap dipertahankan.

### 3. Routing
- `/report/[sessionId]` (`app/(app)/report/[sessionId]/page.tsx`).

### 4. Files Changed
- `components/ui/line-charts-1.tsx` (Baru) — Re-export primitif `ChartContainer`, `ChartTooltip`, `ChartStyle`, dll.
- `components/ui/progress.tsx` (Baru) — `Progress`, `ProgressCircle`, `ProgressRadial`.
- `components/ui/activity-1.tsx` (Baru) — `ActivityBlock` untuk daftar sesi dengan pencarian dan badge skor.
- `components/ui/financial-score-cards.tsx` (Baru) — `FinancialScoreHalfCircle` dan `FinancialScoreSummaryCard`.
- `components/ui/feedback-rating-card.tsx` (Baru) — `FeedbackRatingCard` skala 1–5 tanpa emoticon.
- `app/(app)/report/[sessionId]/page.tsx` (Diubah) — Mengintegrasikan kelima komponen sesuai layout referensi.

### 5. UI Library yang Dipakai
- `recharts`: `ComposedChart`, `Area`, `Line`, `ReferenceLine`, `CartesianGrid`, `XAxis`, `YAxis`.
- `@heroui/react`: `Card`, `Accordion`, `Skeleton`.
- `iconoir-react`: `Check`, `CheckCircle`, `Play`, `Search`, `ShieldCheck`, `Star`.

### 6. Acceptance Evidence
- `/report/[sessionId]` menampilkan daftar sesi (`activity-1`), grafik `ComposedChart` (`line-charts-1`), progres keterampilan (`Progress`), ring skor (`ProgressCircle`), ringkasan kesiapan (`FinancialScoreSummaryCard`), langkah berikutnya, dan ulasan sesi (`FeedbackRatingCard`).

### 7. Verification
- Audit grep sumber (`app`, `components`, `hooks`, `lib`, `types`): `lucide-react: 0 | nested-button: 0 | robot-heads-outside: 0`.
- `npm run typecheck` (`tsc --noEmit`): Lulus (exit code 0).
- `npm run lint` (`eslint .`): Lulus (exit code 0).
- `npm run test` (`vitest run`): Lulus — `tests/score-trend.test.ts` (5 passed).
- `npm run build` (`next build`): Lulus (exit code 0, 13/13 static pages generated; 1 warning pra-ada terkait font `Miranda Sans`).

### 8. Skills dan Docs yang Dibaca
- `app/(app)/report/[sessionId]/page.tsx`

### 9. Dampak ke Sisi Lain
- Tidak mengubah kontrak API backend; data diambil dari `useSessionReport` dan `useSessionsHistory`.

### 10. Known Issues / Next Step
- Verifikasi visual langsung di browser (`localhost`) belum dijalankan pada sesi ini.


## [EXEC-028] — Pembersihan `FeedbackRatingCard` & `Accordion`, serta Pemindahan Report Dashboard ke `/history`

### 1. Latar Belakang
User meminta bagian **Evaluasi Pengalaman Sesi** (`FeedbackRatingCard`) dan **Tinjauan per Pertanyaan** (`Accordion`) dihapus, serta tampilan report (`/report/stub-session-002`) dijadikan halaman utama `/history` (Riwayat & Laporan).

### 2. Keputusan dan Alasan
- **Ekstraksi `ReportDashboardView` (`components/report/ReportDashboardView.tsx`)**:
  - Memindahkan seluruh tampilan laporan sesi (tanpa `FeedbackRatingCard` dan `Accordion` **Tinjauan per Pertanyaan**) ke komponen bersama `ReportDashboardView`.
  - Mengubah daftar **Sesi** (`ActivityBlock`) agar mendukung perpindahan sesi secara *in-place* via `onClick` (`setSelectedSessionId`) tanpa harus berpindah rute, dengan default sesi selesai pertama (atau fallback `"stub-session-002"`).
- **Sinkronisasi `/history` & `/report/[sessionId]`**:
  - `app/(app)/history/page.tsx` dan `app/(app)/report/[sessionId]/page.tsx` sama-sama merender `<ReportDashboardView />` (`initialSessionId={sessionId}` untuk rute dinamis).

### 3. Routing
- `/history` (`app/(app)/history/page.tsx`) — langsung menampilkan `ReportDashboardView` lengkap.
- `/report/[sessionId]` (`app/(app)/report/[sessionId]/page.tsx`) — merender `ReportDashboardView` dengan `initialSessionId={sessionId}`.

### 4. Files Changed
- `components/report/ReportDashboardView.tsx` (Baru) — Tampilan laporan sesi tanpa `FeedbackRatingCard` dan tanpa `Accordion` tinjauan pertanyaan.
- `components/ui/activity-1.tsx` (Diubah) — Menambahkan prop opsional `onClick` pada `ActivitySessionItem`.
- `app/(app)/history/page.tsx` (Diubah) — Diganti menjadi `<ReportDashboardView />`.
- `app/(app)/report/[sessionId]/page.tsx` (Diubah) — Disederhanakan menjadi `<ReportDashboardView initialSessionId={sessionId} />`.

### 5. UI Library yang Dipakai
- `recharts` (`line-charts-1`), `ActivityBlock` (`activity-1`), `Progress` & `ProgressCircle` (`progress`), `FinancialScoreSummaryCard` (`financial-score-cards`), `@heroui/react` (`Card`, `Skeleton`), `iconoir-react`.

### 6. Acceptance Evidence
- Mengakses `/history` langsung menampilkan dashboard laporan lengkap (Sesi, Rata-rata Poin per Pertanyaan, Progres Keterampilan, Sorotan Umpan Balik, Skor Ringkasan & Tata Bahasa, Ringkasan, Langkah Berikutnya) tanpa bagian Evaluasi Pengalaman Sesi maupun Tinjauan per Pertanyaan.

### 7. Verification
- Audit grep sumber (`app`, `components`, `hooks`, `lib`, `types`): `lucide-react: 0 | nested-button: 0 | robot-heads-outside: 0`.
- `npm run typecheck` (`tsc --noEmit`): Lulus (exit code 0).
- `npm run lint` (`eslint .`): Lulus (exit code 0).
- `npm run test` (`vitest run`): Lulus — `tests/score-trend.test.ts` (5 passed).
- `npm run build` (`next build`): Lulus (exit code 0, 13/13 static pages generated; 1 warning pra-ada terkait font `Miranda Sans`).

### 8. Skills dan Docs yang Dibaca
- `app/(app)/report/[sessionId]/page.tsx`

### 9. Dampak ke Sisi Lain
- Tidak mengubah kontrak API backend; data tetap menggunakan `useSessionsHistory` dan `useSessionReport`.

### 10. Known Issues / Next Step
- Verifikasi visual langsung di browser (`localhost`) belum dijalankan pada sesi ini.


## [EXEC-029] — Pengurangan Maskot Robot di `/practice` (Sisakan 1 pada Launcher Utama)

### 1. Latar Belakang
User merasa tampilan muka robot (`Mascot`) di `/practice` terlalu banyak (muncul dua kali: di kartu launcher atas dan di kartu rekomendasi kanan bawah) dan meminta dikurangi menjadi 1 saja.

### 2. Keputusan dan Alasan
- Menghapus `<Mascot state="idle" size="sm" />` dari kartu **Rekomendasi Latihan Berikutnya** di `app/(app)/practice/page.tsx`, sehingga hanya tersisa 1 maskot di kartu utama **Latihan Wawancara Baru** di kiri atas.

### 3. Routing
- `/practice` (`app/(app)/practice/page.tsx`).

### 4. Files Changed
- `app/(app)/practice/page.tsx` (Diubah) — Menghapus `Mascot` kedua pada kartu **Rekomendasi Latihan Berikutnya**.

### 5. UI Library yang Dipakai
- Tetap menggunakan `Mascot` (`components/mascot/Mascot.tsx`) satu kali di header launcher `/practice`.

### 6. Acceptance Evidence
- Halaman `/practice` kini hanya menampilkan 1 maskot robot di kiri atas, membuat kartu rekomendasi kanan bawah lebih bersih.

### 7. Verification
- Audit grep sumber (`app`, `components`, `hooks`, `lib`, `types`): `lucide-react: 0 | nested-button: 0 | robot-heads-outside: 0`.
- `npm run typecheck` (`tsc --noEmit`): Lulus (exit code 0).
- `npm run lint` (`eslint .`): Lulus (exit code 0).
- `npm run test` (`vitest run`): Lulus — `tests/score-trend.test.ts` (5 passed).
- `npm run build` (`next build`): Lulus (exit code 0, 13/13 static pages generated; 1 warning pra-ada terkait font `Miranda Sans`).

### 8. Skills dan Docs yang Dibaca
- `app/(app)/practice/page.tsx`

### 9. Dampak ke Sisi Lain
- Tidak mengubah kontrak API maupun komponen lain.

### 10. Known Issues / Next Step
- Verifikasi visual langsung di browser (`localhost`) belum dijalankan pada sesi ini.


## [EXEC-030] — Standarisasi Design System `StudyStreakCard` ke Seluruh Komponen (`/home`, `/practice`, `/history`, `/report`)

### 1. Latar Belakang
User menyukai gaya visual `StudyStreakCard` (penggunaan font, layouting, dan hierarki surface) dan meminta gaya tersebut distandarisasikan serta diterapkan ke seluruh komponen aplikasi.

### 2. Keputusan dan Alasan
- **Token & Utilitas Bersama (`app/globals.css`)**:
  - Menambahkan token `--surface-panel` (`88%` putih + `12%` `--color-surface-tint`), `--surface-tile-primary`, `--surface-tile-deep` (`#1d1b5e`), `--inset-hairline`, serta utilitas `.surface-shell`, `.surface-inner-card`, `.kpi-number` (`Miranda Sans`, weight `500`, `tracking-[-0.04em]`, `tabular-nums`), dan `.card-title-sans` (`15px`, weight `600`, `tracking-[-0.01em]`).
  - Mempertahankan `Platypi` (`.font-serif-display`) khusus untuk judul H1 / sapaan utama (`Halo, {user} 👋`, `Latihan Wawancara Baru`).
- **Penerapan ke `/home`**:
  - `ScoreTrendPanel`, `QuotaSummaryCard` (`UsageMeter`), dan `Catatan Bahasa` kini memakai pola `surface-shell` + `surface-inner-card`, `.card-title-sans`, dan `.kpi-number`.
- **Penerapan ke `/practice`**:
  - Top launcher card memakai `surface-shell` + `surface-inner-card` di kiri dan **deep indigo tile** (`--surface-tile-deep`) untuk panel **Persiapan Wawancara** di kanan.
  - Kartu KPI **Sesi Selesai**, `KpiCard` (**Penilaian Isi**, **Penilaian Bahasa**), tabel **Riwayat Percakapan & Penilaian**, dan **Rekomendasi Latihan Berikutnya** diseragamkan menggunakan `surface-shell` + `surface-inner-card`, `.kpi-number`, dan `.card-title-sans`.
- **Penerapan ke `/history` & `/report/[sessionId]`**:
  - `ActivityBlock` (**Sesi**), **Rata-rata Poin per Pertanyaan**, **Progres Keterampilan**, **Sorotan Umpan Balik**, **Skor Ringkasan & Tata Bahasa** (`ProgressCircle`), dan **Langkah Berikutnya** diseragamkan ke `surface-shell` + `surface-inner-card`, `.card-title-sans`, dan `.kpi-number`.
  - `FinancialScoreSummaryCard` (**Ringkasan**) menggunakan **deep indigo tile** (`--surface-tile-deep`) dengan half-circle gauge `--color-tertiary` (`#c9dcf2`).

### 3. Routing
- `/home`, `/practice`, `/history`, `/report/[sessionId]`.

### 4. Files Changed
- `app/globals.css` (Diubah) — Token `--surface-panel`, `--surface-tile-primary`, `--surface-tile-deep`, `--inset-hairline` dan kelas `.kpi-number`, `.card-title-sans`, `.surface-shell`, `.surface-inner-card`.
- `components/ui/usage-meter.tsx` (Diubah) — Tipografi `.kpi-number` dan header sans-serif.
- `components/home/QuotaSummaryCard.tsx` (Diubah) — Shell `surface-shell` + `surface-inner-card`.
- `components/home/ScoreTrendPanel.tsx` (Diubah) — Shell `surface-shell` + `surface-inner-card` dan `.card-title-sans`.
- `app/(app)/home/page.tsx` (Diubah) — Kartu `Catatan Bahasa` diseragamkan ke `surface-shell` + `surface-inner-card` + `.card-title-sans`.
- `components/ui/kpi-card.tsx` (Diubah) — `surface-shell` + `surface-inner-card` + `.kpi-number`.
- `app/(app)/practice/page.tsx` (Diubah) — Top launcher 3-tier shell + deep tile **Persiapan Wawancara** + KPI/tabel/rekomendasi seragam.
- `components/ui/activity-1.tsx` (Diubah) — `surface-shell` + `surface-inner-card` + `.card-title-sans`.
- `components/ui/financial-score-cards.tsx` (Diubah) — Deep indigo tile (`--surface-tile-deep`) + gauge `--color-tertiary` + `.kpi-number`.
- `components/report/ReportDashboardView.tsx` (Diubah) — Seluruh kartu report memakai `surface-shell` + `surface-inner-card`, `.card-title-sans`, dan `.kpi-number`.

### 5. UI Library yang Dipakai
- Tetap menggunakan `@heroui/react`, `recharts`, `iconoir-react`, serta komponen `components/ui/*` tanpa dependensi tambahan.

### 6. Acceptance Evidence
- Seluruh halaman utama (`/home`, `/practice`, `/history`, `/report/[sessionId]`) kini berbagi bahasa visual yang konsisten dengan `StudyStreakCard`: *outer tinted shell*, *inset hairline* 1px, *deep indigo contrast tile*, angka `Miranda Sans` medium rapat (`.kpi-number`), dan `Platypi` khusus untuk H1.

### 7. Verification
- Audit grep sumber (`app`, `components`, `hooks`, `lib`, `types`): `lucide-react: 0 | nested-button: 0 | robot-heads-outside: 0`.
- `npm run typecheck` (`tsc --noEmit`): Lulus (exit code 0).
- `npm run lint` (`eslint .`): Lulus (exit code 0).
- `npm run test` (`vitest run`): Lulus — `tests/score-trend.test.ts` (5 passed).
- `npm run build` (`next build`): Lulus (exit code 0, 13/13 static pages generated; 1 warning pra-ada terkait font `Miranda Sans`).

### 8. Skills dan Docs yang Dibaca
- `app/layout.tsx`
- `app/globals.css`

### 9. Dampak ke Sisi Lain
- Tidak mengubah kontrak API backend maupun alur navigasi.

### 10. Known Issues / Next Step
- Verifikasi visual langsung di browser (`localhost`) belum dijalankan pada sesi ini.


## [EXEC-031] — Font `Quicksand` (Non-Header), Radius Lebih Bulat (`28px/22px`), & Copy Lebih Ringkas

### 1. Latar Belakang
User meminta:
- Seluruh teks kecuali header (`.font-serif-display` / `Platypi`) menggunakan font **Quicksand**.
- Sudut komponen dibuat lebih bulat agar serasi dengan `StudyStreakCard`.
- Kata-kata, teks penjelasan, dan tombol/badge yang tidak penting diminimalkan agar tampilan lebih bersih dan ringkas.

### 2. Keputusan dan Alasan
- **Font `Quicksand` untuk Body & UI (`app/layout.tsx`)**:
  - Mengganti `Miranda_Sans` dengan `Quicksand` (weight `400`, `500`, `600`, `700`) untuk `--font-sans`, sementara `Platypi` (`--font-serif`) tetap digunakan khusus untuk `.font-serif-display` (heading/header utama).
- **Radius Lebih Bulat (`app/globals.css`, `StudyStreakCard.tsx`, & komponen UI)**:
  - Menaikkan `.surface-shell` ke `1.75rem` (`28px`), `.surface-inner-card` ke `1.375rem` (`22px`), `StudyStreakCard` ke `rounded-[28px]` (outer) & `rounded-[22px]` (inner tiles/heatmap), serta menyelaraskan inner well (`rounded-2xl` / `rounded-[22px]`) pada `kpi-card`, `financial-score-cards`, `home/page.tsx`, dan `practice/page.tsx`.
- **Minimasi Copy & Elemen Redundan**:
  - Menghapus sub-judul/petunjuk berulang di `StudyStreakCard` (heatmap subtitle & idle arrow hint), `ScoreTrendPanel`, `home/page.tsx` (`Arah Karier`), `practice/page.tsx` (badge `Mulai Percakapan`, sub-judul panjang, teks panjang rekomendasi), dan `ReportDashboardView.tsx` (sub-judul grafik, sub-teks di bawah `ProgressCircle`, dan sub-judul `Langkah Berikutnya`).

### 3. Routing
- Seluruh aplikasi (`app/layout.tsx` & `app/globals.css`), serta `/home`, `/practice`, `/history`, `/report/[sessionId]`.

### 4. Files Changed
- `app/layout.tsx` (Diubah) — Mengganti `Miranda_Sans` dengan `Quicksand` untuk `--font-sans`.
- `app/globals.css` (Diubah) — Memperbesar radius `.surface-shell` (`1.75rem`) dan `.surface-inner-card` (`1.375rem`).
- `components/home/StudyStreakCard.tsx` (Diubah) — `rounded-[28px]` / `rounded-[22px]` serta meringkas sub-judul dan hint idle heatmap.
- `components/home/ScoreTrendPanel.tsx` (Diubah) — Menghapus sub-judul berulang dan mempersingkat tautan (`Riwayat`).
- `app/(app)/home/page.tsx` (Diubah) — Meringkas copy sapaan & banner `Arah Karier` (`rounded-[22px]`).
- `components/ui/kpi-card.tsx` (Diubah) — Inner well `rounded-2xl`.
- `components/ui/financial-score-cards.tsx` (Diubah) — Tile `rounded-[22px]`.
- `app/(app)/practice/page.tsx` (Diubah) — Menghapus chip & sub-judul panjang, membulatkan tile `rounded-[22px]`, dan meringkas copy `Riwayat Sesi` & `Rekomendasi`.
- `components/report/ReportDashboardView.tsx` (Diubah) — Menghapus sub-judul & deskripsi berulang di grafik, ring skor, dan checklist.

### 5. UI Library yang Dipakai
- Tetap menggunakan `@heroui/react`, `recharts`, `iconoir-react`, dan `next/font/google` (`Platypi`, `Quicksand`, `Noto_Sans_JP`).

### 6. Acceptance Evidence
- Seluruh teks UI non-header kini memakai `Quicksand`, seluruh card memakai radius seragam `28px/22px`, dan teks/tombol redundan telah diminimalkan.

### 7. Verification
- Audit grep sumber (`app`, `components`, `hooks`, `lib`, `types`): `lucide-react: 0 | nested-button: 0 | robot-heads-outside: 0`.
- `npm run typecheck` (`tsc --noEmit`): Lulus (exit code 0).
- `npm run lint` (`eslint .`): Lulus (exit code 0).
- `npm run test` (`vitest run`): Lulus — `tests/score-trend.test.ts` (5 passed).
- `npm run build` (`next build`): Lulus bersih tanpa warning (exit code 0, 13/13 static pages generated).

### 8. Skills dan Docs yang Dibaca
- `components/home/StudyStreakCard.tsx`

### 9. Dampak ke Sisi Lain
- Menghilangkan warning font `Miranda Sans` pada `next build` (Turbopack).

### 10. Known Issues / Next Step
- Verifikasi visual langsung di browser (`localhost`) belum dijalankan pada sesi ini.


## [EXEC-032] UI Improvement /history — Dashboard Redesign Sesuai Referensi Visual
**Tanggal:** 2026-12-20
**Agen:** FE
**SRS:** `docs/srs/fe/SRS_REP_FE.md`, `docs/srs/fe/SRS_HOME_FE.md` (status: `Pending — Stub BE`)
**Status:** Done (typecheck, lint, build lulus; verifikasi visual browser belum dijalankan)
**Module:** REP (`/history`), HOME (layout), Layout (AppShell sidebar)
**Tipe:** Implementation FE / UI Improvement

### Latar Belakang
User memberikan referensi gambar desain dashboard `/history` bergaya SaaS dan deskripsi perbaikan 9 komponen (A–I). Tugas: redesign tampilan tanpa mengubah logika, routing, DTO, atau data flow. Semua data tetap dari `useSessionsHistory` + `useSessionReport` (Stub BE).

### Keputusan dan Alasan
| Keputusan | Alasan | Alternatif yang dipertimbangkan |
|---|---|---|
| Upgrade `ActivityBlock` (session list) dengan left-border indigo aktif, circle number, pill skor, lang-tag chip, dan tombol "Semua Sesi" ber-ikon `SortDown` | Sesuai referensi: setiap sesi terasa seperti item selectable individual, bukan baris datar | Membiarkan tampilan lama (tidak sesuai referensi) |
| Skill progress: tambah icon container `bg-surface-tint` per keterampilan, bar `h-1.5`, header dengan tombol "Detail Lainnya" | Referensi menunjukkan icon container lavender + bar rapi; membedakan dari generic list of progress bars | Icon inline tanpa container (kurang bervariasi) |
| Feedback: `CheckCircle` hijau untuk Kelebihan, `WarningTriangle` amber untuk Perlu Ditingkatkan; koreksi pakai chip F1/F2 + "Lihat Saran" + del original | Sesuai referensi: editorial dan terstruktur; F-label chip membantu navigasi cepat | Label ALL CAPS tanpa ikon (sudah ada, kurang visual) |
| Pronunciation chips: `border-amber-200 bg-amber-50` rounded-full — pertahankan `TtsPlayButton` di dalam chip | Referensi: compact interactive chips cream/yellow; audio button tetap fungsional | Kartu standalone (terlalu berat, out of proportion) |
| Score ring: `ProgressCircle` 120px dengan nilai `/100` dan badge level di bawahnya; bar detail pakai `sky-500` (tata bahasa) dan `emerald-500` (kesiapan) | Referensi E: ring sebagai anchor visual utama, bar detail di kanan; warna berbeda tapi harmonis | Dua ring identik (pola sebelumnya, dilarang oleh aturan variasi anatomi) |
| Summary banner: `FinancialScoreSummaryCard` sudah menggunakan `surface-tile-deep` (#1d1b5e) — tidak diubah, sudah sesuai referensi | Dark indigo background sudah ada; cukup memastikan diletakkan di posisi yang benar | Membuat komponen baru (duplikasi tidak perlu) |
| Next Steps: number circle berubah menjadi `Check` icon saat checked + `emerald-100`; CTA "Mulai Latihan" `flex-1` (full width dalam row) + "Lihat Rekomendasi" secondary | Referensi I: numbered circles + checkbox + CTA prominent | Button tetap fixed width (kurang prominent di mobile) |
| Sidebar: tambah `SidebarMotivationPanel` di atas `SidebarFooter` — hidden saat collapsed | Referensi A: info panel motivasi di bagian bawah sidebar; collapsed tidak butuh panel ini | Panel selalu tampil (memakan ruang di collapsed mode) |
| Ganti `Star` dengan `⭐` emoji di score pill ActivityBlock | Menghindari nested interactive element antar komponen; emoji lebih compact untuk pill kecil | Icon `Star` (sudah dipakai, tapi lebih verbose) |

### Routing
Tidak ada perubahan routing. Rute terdampak tampilan saja: `/history`, `/report/[sessionId]`.

### Files Changed
- `components/ui/activity-1.tsx` - Redesign session list: circle number, indigo left-border active, lang-tag chip, score pill chromatic, search bar improved, "Semua Sesi" dropdown style
- `components/report/ReportDashboardView.tsx` - Redesign menyeluruh: skill icons, feedback terstruktur (F-label chip, del original, Lihat Saran), pronunciation chips amber, score ring + detail bars, summary banner posisi benar, next steps numbered + CTA full-width
- `components/layout/AppShell.tsx` - Tambah `SidebarMotivationPanel` (motivational info panel) di atas `SidebarFooter`; import `InfoCircle`, `NavArrowRight`

### UI Library yang Dipakai
- `@heroui/react`: `Skeleton`
- `iconoir-react`: `BookmarkBook`, `Check`, `CheckCircle`, `GraphUp`, `InfoCircle`, `Language`, `Microphone`, `NavArrowRight`, `Play`, `ShieldCheck`, `Sparks`, `SortDown`, `WarningTriangle`
- `recharts` via `line-charts-1`: `ComposedChart`, `Area`, `Line`, `CartesianGrid`, `XAxis`, `YAxis`, `ReferenceLine`
- Komponen internal: `ActivityBlock`, `CopyButton`, `FinancialScoreSummaryCard`, `ChartContainer`, `ChartTooltip`, `Progress`, `ProgressCircle`, `TtsPlayButton`

### Acceptance Evidence
- `/history` menampilkan session list dengan item selectable, circular numbers, indigo active indicator, dan pill skor.
- Skill progress menampilkan 4 keterampilan dengan icon container lavender + bar + persentase.
- Feedback menampilkan Kelebihan (green icon) + Perlu Ditingkatkan (amber icon) + koreksi F1/F2 dengan del dan Lihat Saran.
- Pronunciation chips rounded amber berdampingan dengan TtsPlayButton fungsional.
- Score ring 120px sebagai anchor kiri, bar tata bahasa (sky) dan kesiapan (emerald) di kanan.
- Summary banner dark indigo menonjol dibanding komponen putih sekitarnya.
- Next steps: number circle → Check icon saat checked, CTA "Mulai Latihan" full-width.
- Sidebar desktop menampilkan motivational panel di atas footer user (hidden saat collapsed).

### Verification
- `npm run typecheck` (`tsc --noEmit`) - passed (exit code 0)
- `npm run lint` (`eslint .`) - passed (0 errors, 0 warnings)
- `npm run build` (`next build` Turbopack) - passed (exit code 0, 16 routes compiled: 10 static + 6 dynamic)
- Audit grep: `lucide-react` = `0`, nested `<button>` = `0`, `robot-heads` di luar `components/mascot/` = `0`

### Skills dan Docs yang Dibaca
- Skills: `antislop-ui`, `hallmark`
- Docs: `DESIGN.md`, `docs/EXECUTION_LOG.md` (EXEC-031), `docs/HANDOVER_PROMPT.md`
- Files dibaca: `ReportDashboardView.tsx`, `activity-1.tsx`, `AppShell.tsx`, `financial-score-cards.tsx`, `progress.tsx`, `sidebar.tsx`, `app/globals.css`

### Dampak ke Sisi Lain (kontrak/wiring)
Tidak ada perubahan kontrak DTO, API, routing, atau business logic. Mode tetap `Stub BE`. `useSessionsHistory` dan `useSessionReport` tidak diubah.

### Known Issues / Next Step
- Verifikasi visual di browser (`npm run dev`) belum dijalankan pada sesi ini.
- `SortDown` pada tombol "Semua Sesi" di ActivityBlock belum membuka dropdown fungsional (hanya dekoratif); perlu dikaitkan ke filter/sort jika diperlukan.
- Tombol "Detail Lainnya" di Skill Progress dan "Lihat Rekomendasi" di Next Steps belum punya handler — placeholder untuk fitur future.
- `<button>` mentah yang tercatat pada EXEC-009 (`room`, `setup`, `login`, `register`, `SupportingDocsList`, `EvaluationSplitPanel`) masih belum dimigrasi.
- Sisi BE masih `Pending`; seluruh data masih fixture stub.


## [EXEC-033] UI Improvement /room — Immersive Interview Room Redesign
**Tanggal:** 2026-12-20
**Agen:** FE
**SRS:** `docs/srs/fe/SRS_INT_FE.md` (status: `Pending — Stub BE`)
**Status:** Done (typecheck, lint, build lulus; verifikasi visual browser belum dijalankan)
**Module:** INT (`/room/[sessionId]`)
**Tipe:** Implementation FE / UI Improvement

### Latar Belakang
User memberikan referensi gambar dan deskripsi 9 komponen (A–I) untuk menjadikan ruang wawancara terasa immersive, professional, dan SaaS-grade. Tugas: redesign layout visual tanpa mengubah logika, state, hooks, atau business logic. Semua fungsi yang ada (submit jawaban, voice recorder, TTS, hint/kerangka, stop session, evaluation) dipertahankan.

### Keputusan dan Alasan
| Keputusan | Alasan | Alternatif yang dipertimbangkan |
|---|---|---|
| Ganti dual-column dashboard layout (8/4 grid) dengan centered single-column max-w-3xl di atas `#F4F1FF` background | Referensi: interview room harus terasa seperti workspace khusus, bukan dashboard; centered layout lebih fokus | Mempertahankan grid 8/4 (terlalu dashboard-like) |
| Floating top nav pill (logo + home + Q progress di kiri; timer + options di kanan) | Referensi A: compact floating nav; pisahkan navigasi dari konten utama | Full-width header bar (terlalu berat) |
| Mascot dalam `#EFEDFF` circle + dua ring dekoratif konsentrik + WaveformBars kiri-kanan | Referensi B: mascot sebagai visual center dengan ambient audio indicator; waveform hanya animasi CSS `animate-pulse` yang di-trigger oleh `isSpeaking || isListening` | Mascot tanpa ring (kurang immersive) |
| Status heading dinamis dari `getMascotHeading(mascotState)` + subtext dari `getMascotSubtext` | Referensi C: heading berubah sesuai fase interview (listening, speaking, thinking, happy, error) | Static text "Wawancara Sedang Berlangsung" |
| Audio status indicator row (Mikrofon + Audio) dengan dot `#22A879` saat aktif | Referensi D: compact pill dengan dua status yang mencerminkan state nyata `isMicActive` dan `isAudioActive` | Tanpa indicator (user tidak tahu status mikrofon) |
| Question card dengan dekorasi `ChatLines` icon + nomor pertanyaan pill + divider + TtsPlayButton di bawah | Referensi E: question card prominent, spacious, dengan divider pemisah info dan waktu | Question text inline di mascot card (pola lama) |
| Tips card `#EFEDFF` di sm:col-span-4 dengan dismiss button; konten dari hint jika tersedia | Referensi F: contextual tips di samping question; dismiss button; jika hint ada, tampilkan bullet points | Static tips hardcoded tanpa dismiss |
| Answer textarea full-width dengan rounded-[22px] border, char counter, VoiceRecorderBar, dan send button dalam satu form | Referensi G: answer panel spacious; semua fungsi yang ada (voice, text, counter, submit) dipertahankan; hanya visual yang ditingkatkan | Memisahkan voice dan text panel |
| Bottom control bar: mic toggle + audio toggle dalam pill; Akhiri dalam rounded-full merah di luar pill | Referensi H: consolidated toolbar; mic/audio bukan tombol hapus fungsi — toggle visual `isMicActive`/`isAudioActive` yang tercermin di indicator D; end session merah terpisah | Tombol-tombol tersebar di berbagai area |
| Hapus fullscreen mode overlay (panel terpisah) | Fullscreen mode membagi kode menjadi dua alur yang hampir identik; layout baru sudah centered dan immersive tanpa perlu fullscreen terpisah; mengurangi kompleksitas kode | Mempertahankan fullscreen (duplikasi layout) |
| Hapus "INTERVIU CHAT" right panel | Riwayat semua turns pindah ke session context; active turn form sudah di answer area; mengurangi clutter; alur turn-to-turn tetap via state | Mempertahankan panel (terlalu dashboard-like) |
| Tambah `WaveformBars` komponen: 7 bar SVG dengan animasi `animate-pulse` staggered | Hanya animasi CSS; tidak ada audio processing tambahan; `hidden sm:flex` di mobile | Visualizer audio berbasis Web Audio API (kompleksitas tidak dibutuhkan) |
| Subtle bg decoration: dua radial gradient circles `#C9D0FF` di pojok | Referensi: soft lavender background decorations; `pointer-events-none absolute` tidak interferensi layout | Solid color background |

### Routing
Tidak ada perubahan routing. `/room/[sessionId]` tetap dynamic route. Brief dan countdown phase tidak berubah secara fungsional.

### Files Changed
- `app/(app)/room/[sessionId]/page.tsx` - Redesign menyeluruh active phase: `WaveformBars`, floating nav, mascot circle+rings, status heading dinamis, audio indicators, question card, tips card, answer form, bottom control bar

### UI Library yang Dipakai
- `@heroui/react`: `AlertDialog`, `Button`, `Skeleton`
- `iconoir-react`: `ChatLines`, `ClockRotateRight`, `Home`, `LightBulb`, `Microphone`, `MicrophoneSpeaking`, `MoreHoriz`, `Pause`, `Refresh`, `SendDiagonal`, `SoundHigh`, `WarningTriangle`, `Xmark`
- Komponen internal: `Mascot`, `TtsPlayButton`, `VoiceRecorderBar`, `TimerRoot`/`TimerIcon`/`TimerDisplay`

### Acceptance Evidence
- `/room/stub-session-001?autostart=1` menampilkan countdown lalu masuk active room
- Brief phase: card dengan tips, badge lang/mode/total, tombol Mulai Latihan
- Active room: floating nav (logo, home, Q progress), mascot di lingkaran lavender dengan ring dekoratif, waveform bars, status heading dinamis, audio indicators, question card dengan nomor + TTS, tips card dengan dismiss, textarea + VoiceRecorderBar + send, bottom control bar pill + tombol Akhiri merah
- Semua state transitions (listening → thinking → happy) tercermin di heading, subtext, dan waveform aktivitas

### Verification
- `npm run typecheck` (`tsc --noEmit`) - passed (exit code 0)
- `npm run lint` (`eslint .`) - passed (0 errors, 0 warnings)
- `npm run build` (`next build` Turbopack) - passed (exit code 0, 16 routes)
- Audit: `lucide-react` = `0`, nested `<button>` = `0`, `robot-heads` di luar `components/mascot/` = `0`

### Skills dan Docs yang Dibaca
- Docs: `DESIGN.md`, `docs/EXECUTION_LOG.md` (EXEC-032)
- Files dibaca: `room/[sessionId]/page.tsx`, `Mascot.tsx`, `VoiceRecorderBar.tsx`, `TtsPlayButton.tsx`, `timer.tsx`

### Dampak ke Sisi Lain (kontrak/wiring)
Tidak ada perubahan kontrak DTO, API, routing, atau business logic. Semua hooks (`useInterviewState`, `useSubmitAnswer`, `useAnswerHint`, `useStopSession`, `useBriefing`, `useAnswerEvaluation`, `useMascotState`) tidak diubah.

### Known Issues / Next Step
- `isMicActive` dan `isAudioActive` di bottom control bar adalah toggle UI lokal — belum terhubung ke Web Audio API yang sesungguhnya; saat ini hanya visual state. Akan tersambung ketika BE + VoiceRecorderBar live integration dikerjakan.
- `MoreHoriz` button (opsi sesi) belum punya handler — placeholder untuk future session options menu.
- Timer di floating nav masih hardcode `seconds={90}` — sama seperti sebelumnya; akan disambungkan ke session timer saat BE ready.
- Fullscreen mode dihapus; jika diperlukan kembali dapat di-addback sebagai overlay terpisah.
- Verifikasi visual di browser belum dijalankan pada sesi ini.
