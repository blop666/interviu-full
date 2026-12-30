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

## [EXEC-004] Finalisasi Tech Stack (TS-01–TS-13) & Dokumen Konten Briefing
**Tanggal:** 2026-12-14
**Agen:** BE (Specification)
**SRS:** `docs/srs/be/` (6 berkas) · `docs/srs/fe/` (2 berkas) · dokumen inti (5 berkas)
**Status:** Done untuk lingkup dokumentasi; seluruh status implementasi kode tetap `Pending`. Satu keputusan (`CC-04`, urutan topik) masih menunggu konfirmasi user.
**Module:** Cross-module Specification (OPS, AUTH, DOC, JOB, PLAN, INT, EVAL, SPCH)
**Tipe:** Documentation Update + ADR + Content Authoring

### Latar Belakang
Setelah seluruh 29 SRS modul selesai ditulis pada `EXEC-001`–`EXEC-003`, 13 keputusan tech stack masih berstatus `[ISI]` di `docs/00_TECH_STACK.md` sehingga scaffolding Next.js tidak bisa dimulai — kontrak auth, provider LLM, provider suara, batas unggahan, dan mekanisme evaluation belum pasti. Turn ini difokuskan pada **dokumentasi saja** (tanpa source code) untuk menutup 13 keputusan tersebut, lalu menambahkan dokumen konten yang menjadi sumber implementasi `lib/domain/briefing.ts`.

Verifikasi awal yang dilakukan sebelum keputusan dikunci:
- `GET https://cgapi.aerolink.lat/v1/models` (live, 14 Des 2026) → 9 model, seluruhnya `openai-chat` + `openai-responses`, **tidak ada model audio/TTS/STT** → aerolink hanya bisa jadi LLM, layanan suara wajib provider terpisah.
- Riset harga & kuota provider suara 2026 → Azure STT free tier 5 jam/**bulan** (langsung habis di bawah beban demo), Groq 8 jam/hari, Azure Neural TTS 500.000 karakter/bulan, ElevenLabs free tier hanya ≈ 8 sesi (tidak layak).
- Batas body request Vercel = 4,5 MB → batas audio lama (10 MB) tidak mungkin dipertahankan.
- Vercel Cron Hobby = 2×/hari → terlalu kasar untuk ambang abandonment 2 jam dan untuk evaluation sinkron.

### Keputusan dan Alasan
| Keputusan | Alasan | Alternatif yang dipertimbangkan |
|---|---|---|
| TS-01 Next.js 16 App Router + React 19 + TS strict | Maskot `robot-heads` butuh React ≥ 18; Next.js 16→ App Router + `after()` untuk background work | Pages Router, Remix (karena `after()` & Route Handler) |
| TS-02 Session cookie custom di `lib/auth/session.ts`, **tanpa library** | Skema DB sudah punya `auth_sessions`; kontrak `/api/auth/*` sudah bespoke; `crypto.scrypt` + `crypto.randomBytes` bawaan Node cukup → **nol package & nol dollar** | Auth.js v5, Better Auth, Lucia (ketiganya bawa dependency + konfigurasi schema sendiri) |
| TS-03 Neon (free tier) | Scale-to-zero, integrasi Vercel pertama, free tier memadai untuk 300 sesi lomba | Vercel Postgres (**sudah di-retire** Des 2024 → semua toko pindah ke Neon), Supabase, Railway |
| TS-04 aerolink `https://cgapi.aerolink.lat/v1`, primary `gpt-6-luna`, fallback `gpt-6.1-terra` | Katalog model terverifikasi live; primary ≈ $0,0084/sesi → 300 sesi ≈ $2,51. Fallback sengaja **lebih besar**, bukan lebih murah — dipakai saat JSON keluaran tidak valid/timeout | xKiro (belum terverifikasi), OpenAI langsung (berbayar, tanpa kredit gratis), Gemini |
| TS-05 HeroUI v3 | Seluruh 15 SRS FE sudah merujuk HeroUI v3 | shadcn, Mantine (mengubah 15 SRS FE) |
| TS-06 `iconoir-react` | Sudah direferensikan lintas seluruh SRS FE | lucide-react, tabler (dilarang mencampur — Icon Family Lock) |
| TS-07 Zod | `fieldErrors` diambil langsung dari `ZodError.flatten()` → cocok dengan bentuk `ApiError` di `00_CODEBASE.md` §4 | Validator custom di `lib/domain` (banyak kerja manual) |
| TS-08 `unpdf` (PDF) + `mammoth` (DOCX) | Keduanya pure JS, **tanpa native binding** → aman di Vercel serverless | `pdf-parse` (native binding pada versi lama), `pdfjs-dist` (besar) |
| TS-09 Azure Speech lewat Route Handler | Kunci permanen tidak pernah masuk browser (BR-OPS-002) | Token berumur pendek di browser, SDK di client |
| TS-10 Lazy check saat `GET /api/sessions` + reaper `evaluating` | Vercel Cron Hobby hanya 2×/hari → terlalu kasar untuk ambang 2 jam | Vercel Cron, `pg_cron`, queue eksternal (biaya) |
| TS-11 Vitest | Wajib untuk `lib/scoring` + `lib/verification` (CP-02, BR-EVAL-002/004) | Jest, node:test (setup TS lebih repot) |
| TS-12 Batas token global 10.000.000/hari | ≈ 240 sesi/hari pada `gpt-6-luna` ≈ $0,85/hari | 5.000.000 (terlalu ketat), tanpa batas (risiko biaya) |
| TS-13 STT Groq Whisper → Azure fallback; TTS Azure Neural → Edge fallback; Pronunciation Azure `en-US` saja | Groq $0,04/jam (free 8 jam/hari) vs Azure STT $1/jam (free 5 jam/bulan) → **Azure tidak boleh jadi STT primer**. TTS Azure F0 cukup ± 500 sesi. Pronunciation $0,30/jam → $0–6,75 untuk 300 sesi, dan **hanya en-US** (de/ja tidak didukung metric-nya) | ElevenLabs (free ≈ 8 sesi, paid $6/30k char), Deepgram, Google TTS, Edge TTS sebagai primer (endpoint unofficial/fragile), Web Speech API (**ditolak** — melanggar janji privasi "text only stored") |
| Batas audio 10 MB → **4 MB** + kompresi client | Batas body Vercel 4,5 MB; client wajib WebM/Opus ≈ 32 kbps → 120 detik ≈ 0,5 MB | 2 MB (terlalu ketat untuk rekaman panjang), 4,5 MB (melewati batas platform) |
| Evaluasi asinkron via Next.js `after()` + reaper | Route handler tidak boleh blocking (p95 ≤ 15 detik); `after()` = background work tanpa message queue | Inline blocking, Inngil, BullMQ + Redis, Vercel Workflow (keduanya butuh infra berbayar) |
| Robots.txt: cukup cek `User-agent: *` + `Disallow: /` | Fetch atas inisiatif user, rate limit 10/10 menit, target halaman lowongan publik — bukan crawler. Parser penuh (RFC 9309) tidak proporsional | Parser `robots.txt` penuh, tanpa pengecekan sama sekali |

### Routing
Tidak ada perubahan routing (belum ada source code). Kontrak endpoint yang **berpengaruh** didokumentasikan di bawah ini — implementasinya menyusul.

| Jenis | Route / Endpoint | File | Akses (public / auth / role) |
|---|---|---|---|
| Auth | `POST /api/auth/register`, `/api/auth/login`, `/api/auth/demo`, `/api/auth/logout`, `GET /api/auth/me`, `POST /api/auth/consent` | `docs/srs/be/SRS_AUTH_BE.md` | public / auth |
| Auth | `GET /api/auth/google`, `GET /api/auth/google/callback` (Batch 5, implementasi manual) | `docs/srs/be/SRS_AUTH_BE.md` | public |
| Speech | `POST /api/speech/transcribe` — maks 4 MB, rantai Groq → Azure | `docs/srs/be/SRS_SPCH_BE.md` | auth |
| Speech | `POST /api/speech/tts` — rantai Azure Neural → Edge TTS | `docs/srs/be/SRS_SPCH_BE.md` | auth |
| Eval | `GET /api/answers/[answerId]/evaluation` — polling 3 s + pemicu reaper | `docs/srs/be/SRS_EVAL_BE.md` | auth |
| Interview | `POST /api/sessions/[sessionId]/turns/[turnNo]/answer` — respons instan, evaluasi via `after()` | `docs/srs/be/SRS_INT_BE.md` | auth |
| Session | `GET /api/sessions` — lazy check status `abandoned` | `docs/srs/be/SRS_INT_BE.md` | auth |
| Ops | `GET /api/health`, `GET /api/usage` | `docs/srs/be/SRS_OPS_BE.md` | public / auth |
| Document | `POST /api/documents` — ekstraksi `unpdf` + `mammoth` | `docs/srs/be/SRS_DOC_BE.md` | auth |
| Job | `POST /api/job-postings` — SSRF + robots.txt sederhana | `docs/srs/be/SRS_JOB_BE.md` | auth |

### Files Changed
- `docs/00_TECH_STACK.md` - Status diubah dari `USULAN` ke final; tabel TS-01…TS-10 diisi + TS-11 (Vitest), TS-12 (batas token), TS-13 (stack suara) ditambahkan; allowlist package & tabel env var diperbarui (2 var kuota suara baru).
- `docs/00_CODEBASE.md` - Baris Auth, Validation, dan tabel interface provider di §4 diisi dengan nilai final.
- `docs/00_PROJECT_CONTEXT.md` - Tabel pihak ketiga (LLM/Groq/Azure/Edge/ElevenLabs/hosting/DB) diisi; baris kuota global & mekanisme abandonment ditulis dengan angka final.
- `docs/01_PRD.md` - BR-20 & BR-21 ditulis ulang sesuai komposisi provider; batas kuota global & batas audio 4 MB ditambahkan; tabel §11 Dependencies diisi.
- `docs/00_SRS_INDEX.md` - Baris wiring `API-SPCH-001`, `API-SPCH-002`, `API-EVAL-001` diannotasi; **§10 baru** berisi tabel keputusan TS-01…TS-13 dan 4 Contract Change (`CC-01`…`CC-04`) + modul yang terdampak.
- `docs/srs/be/SRS_SPCH_BE.md` - BR-SPCH-001/002 ditulis ulang (Groq/Azure/Edge); **BR-SPCH-005 baru** (kompresi client + batas 4 MB + `413`); VR-SPCH-001 batas 10 MB → 4 MB; rantai fallback & voice interviewer dicatat.
- `docs/srs/be/SRS_EVAL_BE.md` - Alur async `after()` + reaper; **BR-EVAL-007 baru**; `lib/evaluation/runner.ts` masuk struktur folder; open issue structured-output ditambahkan.
- `docs/srs/be/SRS_OPS_BE.md` - Batas token 10.000.000 + 2 batas suara global; daftar env var diperbarui; `llm:smoke` wajib menguji `response_format`; open issues TS-04 & kuota ditutup.
- `docs/srs/be/SRS_AUTH_BE.md` - BR-AUTH-001 diperluas (token di-hash, `crypto.scrypt`, tanpa library); `lib/auth/password.ts` masuk struktur folder; open issue TS-02 ditutup; open issue baru: penyimpanan rate limit auth.
- `docs/srs/be/SRS_DOC_BE.md` - Batas 4 MB diselaraskan; `lib/documents/pdf.ts` + `lib/documents/docx.ts` masuk struktur folder; TS-08 ditutup.
- `docs/srs/be/SRS_INT_BE.md` - BR-INT-005 ditulis dengan lazy check 2 jam + reaper; `lib/sessions/abandon.ts` masuk struktur folder; `maxDuration` & `after()` dicatat di API-INT-003; TS-10 ditutup.
- `docs/srs/be/SRS_JOB_BE.md` - Kebijakan robots.txt final dicatat di BR-JOB-001; `lib/security/robots.ts` + checklist unit test ditambahkan; open issue robots.txt ditutup.
- `docs/srs/be/SRS_PLAN_BE.md` - BR-PLAN-001 diperluas (urutan adaptif, bobot per slot); BR-PLAN-004 menunjuk sumber konten; `lib/domain/briefing.ts` dikunci sebagai sumber data statis.
- `docs/srs/fe/SRS_SPCH_FE.md` - Kewajiban kompresi WebM/Opus & cek < 4 MB ditambahkan (**FR-SPCH-FE-004 baru**); copy error `413` disempurnakan; vendor dibersihkan dari checklist.
- `docs/srs/fe/SRS_EVAL_FE.md` - Polling 3 detik dipertahankan; perilaku saat `evaluating` > 2 menit (reaper) dijelaskan; TS-05/TS-06 ditutup.
- `docs/content/briefing-content.md` (**BARU**) - Dokumen konten: struktur data `BriefingContent`, etiket + do/avoid + kesalahan umum + pembuka/penutup + fokus pengucapan untuk `en-US`/`de-DE`/`ja-JP`, panduan level, copy Bahasa Indonesia (mode teks, error, disclosure AI), glosarium istilah, dan arah visual deskriptif (9 adegan layar + 11 state maskot + aturan gerak).

### UI Library yang Dipakai
Tidak ada komponen UI yang dipakai atau dibuat — pekerjaan ini murni dokumentasi dan tidak menyentuh layer FE. Referensi HeroUI v3 & `iconoir-react` di SRS FE **tidak** berubah bentuk, hanya diberi anotasi bahwa keduanya sudah final.

### Acceptance Evidence
- `docs/00_TECH_STACK.md` §1 berisi 13 keputusan final; tidak ada baris `[ISI]` yang tersisa di tabel keputusan.
- `docs/00_SRS_INDEX.md` §10 memetakan setiap TS ke modul SRS yang terdampak + 4 Contract Change.
- `docs/srs/be/SRS_SPCH_BE.md` memuat batas **4 MB** (bukan 10 MB) di VR-SPCH-001 dan `413` di mapping error.
- `docs/srs/be/SRS_EVAL_BE.md` memuat BR-EVAL-007 (asinkron `after()` + reaper 2 menit).
- `docs/srs/be/SRS_INT_BE.md` BR-INT-005 menyebut ambang **2 jam** dan mekanisme lazy check.
- `docs/srs/be/SRS_JOB_BE.md` BR-JOB-001 memuat kebijakan robots.txt final (fail-open, tanpa parser penuh).
- `docs/content/briefing-content.md` memuat 3 bahasa × 8 sub-bagian + struktur TypeScript `BriefingContent` yang siap diimplementasikan.
- Tidak ada satupun file source code, `package.json`, atau scaffolding yang dibuat pada turn ini.

### Verification
- `GET https://cgapi.aerolink.lat/v1/models` (live) → 9 model terverifikasi; konfirmasi tidak ada endpoint audio.
- Pemeriksaan baris: seluruh berkas yang diubah tetap ≥ 150 baris (dokumen konten 571 baris).
- Pemeriksaan karakter: dokumen konten discan untuk fragmen rusak (CJK/garbage) dan dibersihkan — seluruh kutipan Jepang diverifikasi utuh setelah perbaikan.
- `git status` → 17 berkas termodifikasi + 1 berkas baru; **0 file source code**.
- Belum ada yang bisa diverifikasi secara runtime: repo belum punya `package.json`, sehingga `npm run lint` / `npm run build` / `vitest` **tidak dijalankan** (tidak ada yang bisa dieksekusi).

### Skills dan Docs yang Dibaca
- Skill: tidak ada skill yang relevan tersedia untuk pekerjaan dokumentasi ini (`find-skills` tidak dipanggil karena tugas tidak meminta pencarian skill).
- Docs: `AI_RULES.md`, `docs/00_PROJECT_CONTEXT.md`, `docs/01_PRD.md`, `docs/00_TECH_STACK.md`, `docs/00_CODEBASE.md`, `docs/00_SRS_INDEX.md`, `docs/EXECUTION_LOG.md`, `docs/srs/be/SRS_{AUTH,DOC,INT,JOB,OPS,PLAN,EVAL,SPCH}_BE.md`, `docs/srs/fe/SRS_{EVAL,SPCH}_FE.md`.
- Referensi eksternal: katalog model aerolink (live), dokumentasi harga & kuota Azure Speech / Groq / Edge TTS / ElevenLabs (2026).

### Dampak ke Sisi Lain (kontrak/wiring)
Empat Contract Change yang wajib disinkronkan FE↔BE:

| ID | Perubahan | Dampak |
|---|---|---|
| `CC-01` | Batas audio jawaban 10 MB → **4 MB** + kompresi client wajib | `SRS_SPCH_BE.md` VR-SPCH-001, `SRS_SPCH_FE.md` FR-SPCH-FE-004 |
| `CC-02` | Evaluasi asinkron via `after()` + reaper (bukan inline blocking) | `SRS_EVAL_BE.md` BR-EVAL-007, `SRS_INT_BE.md` API-INT-003, `SRS_EVAL_FE.md` FR-EVAL-FE-001 |
| `CC-03` | Komposisi provider suara berubah (Groq/Azure/Edge) | `SRS_SPCH_BE.md` BR-SPCH-001/002/005, `SRS_SPCH_FE.md` §5 |
| `CC-04` | Urutan topik adaptif; bobot tetap per **slot posisi** | `SRS_PLAN_BE.md` BR-PLAN-001, `01_PRD.md` §9 |

Status wiring **tidak** berubah: seluruh 43 API masih `Not wired`, seluruh fitur masih `Pending` — belum ada implementasi kode.

### Known Issues / Next Step
1. **Kunci API belum tersedia** → `llm:smoke` dan implementasi Batch 1 terblokir: `LLM_API_KEY`, `GROQ_API_KEY`, `AZURE_SPEECH_KEY`, `AZURE_SPEECH_REGION`, `DATABASE_URL` (Neon), `AUTH_SECRET`.
2. **`CC-04` (urutan topik) menunggu konfirmasi user.** Jika diputuskan statis, ubah hanya BR-PLAN-001 + `01_PRD.md` §9 — tidak ada perubahan DTO.
3. **`[ISI]` Nama tim & nama maskot** masih placeholder di `00_PROJECT_CONTEXT.md`; dokumen konten memakai "maskot" generik.
4. **Dukungan `response_format: json_schema` di aerolink belum terverifikasi** (butuh API key). Mitigasi aktif: `response_format: {type:'json_object'}` + Zod + 1× repair retry.
5. **Free tier Groq & Azure dapat berubah sewaktu-waktu** → `QUOTA_GLOBAL_SPEECH_SECONDS_PER_DAY` & `QUOTA_SPEECH_SECONDS_PER_MONTH` wajib diverifikasi ulang saat provider diganti.
6. **Endpoint Edge TTS bersifat unofficial** (protokol reverse-engineered) → bila dipakai, package/dependensi baru wajib dicatat di `EXECUTION_LOG.md` sesuai allowlist `00_TECH_STACK.md` §3.
7. **Penyimpanan rate limit auth belum diputuskan** (in-memory tidak konsisten di serverless) — open issue baru di `SRS_AUTH_BE.md` §8.
8. **Verifikasi native speaker untuk frasa `de-DE` & `ja-JP`** wajib sebelum rilis (risiko kualitas tertinggi di `docs/content/briefing-content.md`).
9. **`DESIGN.md` / `design-refference/` tidak ada di repo** → aturan `AI_RULES.md` §3/§4 (komponen UI library, skills) belum bisa dieksekusi; FE partner masih harus menyediakannya.
10. **Langkah berikutnya:** setelah user mengonfirmasi `CC-04` dan menyediakan kunci API, mulai Batch 1 — scaffold Next.js 16 + `lib/env.ts` + skema Drizzle 17 tabel + `lib/auth/session.ts`.

---

## [EXEC-005] Penyerahan Konfirmasi `CC-04`, Pembuatan `DESIGN.md` & Roadmap BE per Batch
**Tanggal:** 2026-12-15
**Agen:** BE (Specification)
**SRS:** `docs/srs/be/SRS_PLAN_BE.md` (konfirmasi kontrak) · dokumen inti (4 berkas)
**Status:** Done untuk lingkup dokumentasi. Seluruh status implementasi kode tetap `Pending`.
**Module:** Cross-module (Design System, Delivery Planning)
**Tipe:** Documentation Update + Design System Authoring + Roadmap Planning

### Latar Belakang
Pada akhir `EXEC-004` ada satu keputusan yang masih menggantung: `CC-04` (urutan topik adaptif vs statis). Kepemilikan produk mengonfirmasi `CC-04` pada 15 Des 2026. Pada turn yang sama pemilik produk memberi izin eksplisit untuk membuat `DESIGN.md` (hanya file itu, tanpa aset turunannya), dan meminta rangkuman alur kerja Backend yang dibagi per batch sebagai dasar kerja BE berikutnya.

Karena `design-refference/` tidak ada di repo (gitignored), `DESIGN.md` ditulis sebagai **baseline token yang dapat disesuaikan**, bukan keputusan brand final. Semua nilai warna, tipografi, dan radius diberi alasan dan Status yang jelas agar tidak dibaca sebagai keputusan permanen.

### Keputusan dan Alasan
| Keputusan | Alasan | Alternatif yang dipertimbangkan |
|---|---|---|
| `CC-04` dikonfirmasi: urutan adaptif, bobot per **slot posisi** `[0.10, 0.20, 0.20, 0.20, 0.15, 0.15]` | "6 topik berbobot" tetap bermakna: slot 1 pembuka berbobot rendah, tiga slot tengah berbobot tinggi, dua slot penutup berbobot sedang. Kontrak `SessionPlanDTO` tidak berubah | Urutan statis (butuh urutan baku dokumen 03 yang tidak ada) · bobot ikut topik (mengubah makna skor sesi) |
| Nama tim & nama maskot **di-skip** | Permilik produk memilih menunda; seluruh copy memakai "maskot" generik sehingga tidak ada placeholder yang perlu diganti ulang | Menamai sekarang lalu mengganti lagi |
| Nama variabel env **tidak diubah** | Sudah dikunci di `EXEC-004`; nilai diisi sendiri oleh pemilik produk | Menambah alias variabel (mengganggu allowlist `00_TECH_STACK.md` §3) |
| `tes-api/` **tidak disentuh** | Diminta eksplisit untuk dilewati | Menambahkan `venv/` ke `.gitignore` (direspons keputusan "skip saja") |
| `DESIGN.md` dibuat di root repo | Satu-satunya sumber kebenaran token; `UNIVERSAL_DESIGN_PLAYBOOK.md` §1.1 menetapkan posisinya sebagai sumber #5 dalam urutan baca wajib | Menaruhnya di `docs/` (menyalahi konvensi playbook) · membuat `design-refference/` (dilarang oleh pemilik produk) |
| Palet **warm stone + navy** | Nada "tenang, jujur, aman" (§1 DESIGN.md) tanpa warna jenuh yang menuding; navy memberi rasa profesional tanpa kaku untuk audiens SMK | Palet biru-ungu "teknis" (terlalu korporat) · palet hijau (banyak asosiasi dengan "lulus/sukses", menekan) |
| Heading **Source Serif 4**, body **Inter**, fallback **Noto Sans/Serif JP** | Serif yang tenang dan akademik untuk nuansa wawancara profesional; Inter tinggi keterbacaan di layar kecil; font Jepang wajib karena `ja-JP` adalah bahasa target | Serif dekoratif (terlalu playful) · sans untuk heading (hilang karakter) |
| Roadmap BE 5 batch, gate observable | Setiap batch harus menghasilkan nilai yang bisa didemokan; alur teks sebelum suara; Sesi Contoh sebagai jaring pengaman | 4 batch tanpa gate (kualitas turun) · 7 batch kecil (terlalu banyak overhead) |
| Batch 3 (suara) dan Batch 4 (retensi) bisa paralel | Keduanya hanya bergantung pada Batch 2, tidak saling bergantung | Batch 3 & 4 berurutan (membuang waktu) |

### Routing
Tidak ada perubahan routing. Dokumen ini menambahkan **rencana** routing, bukan mengubah route.

| Jenis | Route / Endpoint | File | Akses (public / auth / role) |
|---|---|---|---|
| (Rencana) Batch 1 | 14 endpoint: `/api/health`, `/api/usage`, `/api/auth/*` (7), `/api/documents*` (3), `/api/profile*` (3), `/api/language-notes*` (2), `/api/job-postings*` (2) | `docs/02_BATCH_ROADMAP.md` §4 | public / auth |
| (Rencana) Batch 2 | 13 endpoint: `/api/sessions*`, `/api/sessions/[id]/{plan,briefing,start,state,stop,report}`, `/api/sessions/[id]/turns/[n]/{answer,hint}`, `/api/answers/[id]/evaluation*`, `/api/corrections/[id]/report`, `/api/demo/*` | `docs/02_BATCH_ROADMAP.md` §5 | auth |
| (Rencana) Batch 3 | 2 endpoint: `/api/speech/transcribe`, `/api/speech/tts` | `docs/02_BATCH_ROADMAP.md` §6 | auth |
| (Rencana) Batch 4 | 8 endpoint: `/api/home/summary`, `/api/sessions` (GET+DELETE), `/api/me/settings`, `/api/me/consent/revoke`, `/api/me`, `/api/career/suggestions` | `docs/02_BATCH_ROADMAP.md` §7 | auth |

### Files Changed
- `DESIGN.md` (**BARU**) - Design system lengkap: mood & prinsip, palet warna light dan dark beserta warna status, kontrak token CSS Tailwind 4, skala tipografi + fallback Jepang, spacing/radius/elevasi, token gerak, aturan ikon `iconoir-react` per modul, maskot `robot-heads` (prop + pemetaan state), pemetaan komponen HeroUI v3 + aturan sanitasi, blueprint 15 layar H0–H14, 5 state UI wajib, copy Bahasa Indonesia + 4 disclosure wajib, 12 aturan larangan, tabel yang belum tersedia, checklist QA, tabel referensi.
- `docs/02_BATCH_ROADMAP.md` (**BARU**) - Roadmap implementasi BE per batch: prinsip batching + peta ketergantungan, prasyarat env var & akun provider, Batch 1 (6 fase: scaffolding, 17 tabel berurutan migrasi, OPS, AUTH, DOC, PROF+JOB) sampai Batch 5 stretch, gate keluar tiap batch dalam bentuk `curl` yang observable, tabel risiko + mitigasi per batch, Definition of Done, proyeksi biaya per batch (~$2.51 LLM + $0 suara di free tier, skenario terburuk ~$22.75), checklist pembuka batch, ringkasan jumlah file/endpoint/test.
- `docs/srs/be/SRS_PLAN_BE.md` - BR-PLAN-001 status diubah dari "menunggu konfirmasi" menjadi **DIKONFIRMASI**; open issue §8 BR-03 ditutup; dicatat bahwa `CC-04` tidak mengubah `SessionPlanDTO`.
- `docs/01_PRD.md` - §9 BR-03 ditandai **Dikonfirmasi 15 Des 2026**, diperjelas bahwa bobot mengikuti slot posisi (bukan topik).
- `docs/00_SRS_INDEX.md` - Baris `CC-04` di §10 ditandai sudah dikonfirmasi.
- `docs/00_PROJECT_CONTEXT.md` - Baris "Pemakaian AI di produk" yang masih menyebut `[ISI]` dan ElevenLabs diperbarui ke komposisi provider final (aerolink / Groq / Azure / Edge).
- `docs/EXECUTION_LOG.md` - Entri `EXEC-005` ini.

### UI Library yang Dipakai
Tidak ada komponen UI yang dibuat atau diimplementasikan pada turn ini. `DESIGN.md` **merujuk** komponen HeroUI v3 yang memang tersedia di `ui-libbrary/heroui` (`Button`, `Card`, `Input`, `TextArea`, `Select`, `Form`, `Modal.*`, `AlertDialog.*`, `Tabs.*`, `Badge`, `TagGroup.*`, `Alert`, `ProgressBar`, `Meter`, `Skeleton`, `Toast`, `Tooltip`, `Drawer`, `Accordion`, `Switch`) sebagai **peta** — daftar ini bukaneskusi.

Komponen yang dibutuhkan tapi **belum dipastikan tersedia** (wajib diverifikasi tim FE sebelum implementasi):

| Kebutuhan | Halaman | Status |
|---|---|---|
| Chart/visualisasi skor sesi | H6 Laporan | **Belum dipastikan ada** di `ui-libbrary/`. Kalau tidak ada → tampilkan angka + bar, jangan install library chart (AI_RULES §3 ayat 4). Kalau memang tidak ada, laporkan ke pemilik produk sebelumFE menulis. |
| Kalender / date picker | Tidak dipakai di MVP | Tidak perlu |
| Toast container global | Semua | Perlu konfirmasi nama export HeroUI v3 |

### Acceptance Evidence
- `DESIGN.md` memuat 16 section dan menyebut token persis seperti yang akan ditulis ke `app/globals.css` (§3) — sehingga implementasi FE bisa mulai tanpa menebak.
- Semua pasangan warna di §2.1–§2.3 dinyatakan memenuhi WCAG AA; status memakai pola "latar lembut + border halus + teks gelap" sesuai PLAYBOOK §2.5.
- `docs/02_BATCH_ROADMAP.md` §4.4 memuat 10 gate Batch 1, §5.4 memuat 15 gate Batch 2, §6.4 memuat 10 gate Batch 3, §7.4 memuat 9 gate Batch 4 — semuanya bisa diverifikasi lewat `curl` atau `npm run`.
- Roadmap memuat urutan migrasi 17 tabel yang mengikuti dependensi FK (`users` → `consents`/`auth_sessions` → `profiles`/`job_postings` → `sessions` → `documents` → `turns` → `answers` → `evaluations` → `corrections` → `pronunciation_results` → `reports` → `language_notes` → `ai_runs` → `usage_counters` → `audit_events`).
- Proyeksi biaya: 300 sesi ≈ $2.51 LLM, $0 suara pada free tier, skenario terburuk ≈ $22.75 dengan Pronunciation Assessment aktif.
- `CC-04` kini berstatus **dikonfirmasi** di tiga dokumen (SRS PLAN BE, PRD §9, SRS Index §10) — tidak ada lagi `[ISI]` yang menggantung soal urutan topik.
- Tidak ada file source code, `package.json`, atau scaffolding yang dibuat. `tes-api/` tidak disentuh. `design-refference/` tidak dibuat.

### Verification
- `git status` → 20 berkas termodifikasi/dibuat + `docs/content/` dan `tes-api/` untracked; **0 file source code**.
- Pemeriksaan baris: `DESIGN.md` dan `docs/02_BATCH_ROADMAP.md` keduanya di atas 400 baris tanpa padding.
- Grep `[ISI]` pada `docs/00_PROJECT_CONTEXT.md` → hanya 4 sisa (lomba pada tabel jadwal, golden set pengucapan, verifikasi playground robot-heads, dan catatan umum) — semuanya **di luar** lingkup turn ini dan tercatat sebagai Known Issues.
- Belum ada yang bisa diverifikasi secara runtime: repo belum punya `package.json`, sehingga `npm run lint` / `npm run build` / `vitest` **tidak dijalankan**.

### Skills dan Docs yang Dibaca
- Skill: tidak ada skill yang relevan tersedia untuk pekerjaan dokumentasi ini.
- Docs: `AI_RULES.md`, `UNIVERSAL_DESIGN_PLAYBOOK.md` (12 bab, §2 token, §3 sanitasi, §4 layout, §5 semantik, §6 state, §8 utilitas globals.css, §11 checklist QA), `docs/00_PROJECT_CONTEXT.md`, `docs/01_PRD.md`, `docs/00_TECH_STACK.md`, `docs/00_CODEBASE.md`, `docs/00_SRS_INDEX.md`, `docs/content/briefing-content.md`, `docs/srs/be/SRS_PLAN_BE.md`, `docs/EXECUTION_LOG.md`.

### Dampak ke Sisi Lain (kontrak/wiring)
- **Tidak ada perubahan kontrak DTO.** `CC-04` ditutup tanpa mengubah `SessionPlanDTO` maupun endpoint mana pun.
- `DESIGN.md` mengunci nama token yang akan dipakai FE di `app/globals.css`. FE boleh menyusun ulang nilai selama tetap mengikuti peran token (canvas/surface/border/primary/accent/status) — nama token adalah kontrak, nilai hex adalah-baseline.
- `docs/02_BATCH_ROADMAP.md` memberi FEContracts yang bisa/tmp kapan tiba: Batch 1 (auth + dokumen + profil), Batch 2 (wawancara + laporan), Batch 3 (suara), Batch 4 (beranda + pengaturan).

### Known Issues / Next Step
1. **`design-refference/` masih kosong** → logo asli, favicon, dan aset brand belum ada. FE tidak boleh membuat logo placeholder (DESIGN.md aturan 12). Perlu keputusan: favicon sementara sampai aset tersedia, atau tunggu aset.
2. **Font belum di-host** → `Source Serif 4`, `Inter`, `Noto Sans JP`, `Noto Serif JP` belum ada sebagai file. `next/font/google` bisa dipakai sementara; self-host lebih baik untuk privasi dan kecepatan region.
3. **Komponen chart untuk laporan belum dipastikan** → lihat tabel "UI Library yang Dipakai". Jangan install library chart pihak ketiga; kalau tidak ada di `ui-libbrary/`, pakai angka + ProgressBar yang sudah ada.
4. **`CC-04` ditutup** — `EXEC-004` Known Issues #2 sudah tidak berlaku.
5. **`EXEC-004` Known Issues #3 (nama tim/maskot)** → pemilik produk memilih **skip**, bukan tertunda. Jika nanti dinamai, glosarium `docs/content/briefing-content.md` §7 dan copy di `DESIGN.md` §12 perlu diperbarui.
6. **`EXEC-004` Known Issues #1 (kunci API)** → masih terblokir; user mengisi sendiri. Batch 1 tidak bisa diverifikasi tanpa `DATABASE_URL` + `LLM_API_KEY`.
7. **Penyimpanan rate limit auth** belum diputuskan (open issue `SRS_AUTH_BE.md` §8 #3) — harus diputuskan sebelum Batch 1 selesai.
8. **Embeddings vs keyword** untuk pencocokan skill CV–lowongan belum dibahas; groundwater rendah untuk MVP — cukup pencocokan string + normalisasi di Batch 2.
9. **Langkah berikutnya:** mulai **Batch 1** sesuai `docs/02_BATCH_ROADMAP.md` §4 — Fase 1.1 scaffolding → Fase 1.2 skema 17 tabel → Fase 1.3 OPS. Prasyarat: `DATABASE_URL` dan `LLM_API_KEY` terisi, plus `DESIGN.md` §3 siap disalin ke `app/globals.css`.

---

## [EXEC-006] Implementasi Batch 1 - Fondasi BE InterviU (Supabase) & Pergantian Penyedia Database Neon -> Supabase
**Tanggal:** 2026-12-15
**Agen:** BE (Implementation)
**SRS:** `docs/srs/be/SRS_{OPS,AUTH,DOC,PROF,JOB}_BE.md`, `docs/02_BATCH_ROADMAP.md` §4
**Status:** Partial - seluruh kode Batch 1 sudah ditulis dan build hijau, tetapi **gate keluar §4.4 belum bisa dijalankan** karena `DATABASE_URL` dan `LLM_API_KEY` belum diisi pemilik produk.
**Module:** OPS, AUTH, DOC, PROF, JOB
**Tipe:** Implementation BE + Migration Decision (Contract Change `CC-05`)

### Latar Belakang
`EXEC-005` menutup seluruh sisi dokumentasi dan meninggalkan Batch 1 sebagai langkah berikutnya. Pada turn yang sama pemilik produk memberi dua instruksi eksplisit: (1) mulai **implementasi kode** (bukan lagi fase dokumentasi), dan (2) ganti penyedia database dari **Neon ke Supabase**.

Kondisi awal yang Audit sebelum coding:
- Repo belum punya `package.json`, `app/`, `lib/`, `types/` - nol baris kode aplikasi.
- Skema DB sudah terkunci di SRS BE §6, tetapi **nama kolom** belum pernah dip-map ke satu file schema, sehingga ada risiko besar schema dan kode melenceng di Batch 2.
- Open issue `SRS_AUTH_BE.md` §8 #3 (penyimpanan rate limit auth) masih menggantung, padahal Batch 1 wajib memakainya.
- `docs/02_BATCH_ROADMAP.md` §4.4 menetapkan 10 gate yang semuanya harus observable lewat `curl` - artinya "sudah ditulis" tidak sama dengan "selesai".

Keputusan pemilik produk: **Supabase** menggantikan Neon, dengan syarat tetap nol dolar dan nama env var tidak boleh berubah.

### Keputusan dan Alasan
| Keputusan | Alasan | Alternatif yang dipertimbangkan |
|---|---|---|
| Penyedia DB **Supabase** free tier (ganti Neon), dicatat sebagai `CC-05` | Free tier memadai (500 MB DB, 1 GB file storage, 5 GB egress, 2 project). Supabase menyediakan Supavisor pooler yang Cocok untuk serverless | Neon (tetap free, tapi pemilik produk memilih pindah) - Railway (ada batas kuota berbayar) |
| Koneksi lewat `postgres` (postgres.js) + Drizzle ORM, **bukan** `@supabase/supabase-js` | Supabase Auth tidak dipakai - sesi memakai cookie custom `lib/auth/session.ts` (TS-02), jadi cukup PostgreSQL murni. Paket `postgres` + `drizzle-orm` sudah ada di allowlist `00_TECH_STACK.md` §3 | `@supabase/supabase-js` (menambah dependency + membawa auth yang tidak dipakai) |
| `prepare: false` pada koneksi postgres.js | Supavisor memakai PgBouncer **transaction mode** yang tidak mendukung prepared statement. Tanpa flag ini, semua query gagal saat deploy | Prepared statement (tidak kompatibel dengan pooler) |
| Rate limit disimpan di tabel baru `rate_limit_buckets` (tabel ke-18) dengan `INSERT ... ON CONFLICT DO UPDATE ... WHERE count < limit` | In-memory tidak konsisten antar-instance serverless Vercel (open issue `SRS_AUTH_BE.md` §8 #3). Tabel khusus lebih rapi daripada mencampur di `audit_events`/`usage_counters` | In-memory (tidak konsisten) - edge rate limit berbayar (melarui target nol dolar) - memakai `usage_counters` (semantik berbeda) |
| `usage_counters` memakai `scope_key` notNull + unique `(scope_key, date_wib)` | Postgres menganggap `NULL` berbeda satu sama lain, sehingga baris global tidak bisa punya `user_id` NULL dengan unique `(user_id, date_wib)`. `scope_key` = `user_id` untuk baris per pengguna, `"global"` untuk baris global | Unique `(user_id, date_wib)` (baris global jadi duplikat) - dua tabel terpisah (lebih banyak tabel) |
| `cookies()` dan `params` route handler dipanggil dengan `await` | Next.js 16 making `cookies()` dan route `params` bersifat async | Cara lama (sync) - gagal di build |
| Zod 4 dipakai (`z.flattenError()`), bukan `error.flatten()` | Zod 4 sudah terpasang; `error.flatten()` dihapus di v4 | Zod 3 (men Turunkan versi) - validasi manual (banyak kode) |
| TypeScript dipatok `^5.9.3` | `eslint-config-next@16.5.1` mensyaratkan `>=4.8.4 <6.1.0`; TS 7 belum kompatibel | `latest` (TS 7 - build patah) |
| Font `next/font` **ditunda** | `DESIGN.md` §3 mengunci token, tetapi file font belum ada di repo; `next/font/google` menarik font saat build dan menambah dependensi jaringan | `next/font/google` (menarik font saat build) - `next/font/local` (butuh file font yang belum ada) |
| LLM memakai `response_format: { type: "json_object" }` + validasi Zod + 1x repair-prompt | `json_schema` belum terverifikasi di aerolink. Adapter sudah siap: bila nanti terbukti didukung, cukup ubah satu tempat | `json_schema` langsung (risiko 502 total bila provider menolak) |
| `extractJsonPayload()` dipisah ke `lib/providers/llm/json.ts` | Fungsi ini murni dan wajib diuji (satu-satunya cara mengubah keluaran model jadi JSON tanpa memalsukan isi) | Menaruh fungsi di `gateway.ts` (sulit diuji terpisah, sudah jadi file > 200 baris) |
| `lib/documents/pdf.ts` + `docx.ts` digabung ke `lib/documents/extractor.ts` | Dispatcher per MIME tinggal satu berkas; `unpdf` dan `mammoth` tetap di-`serverExternalPackages` | Dua berkas terpisah (menambah file tanpa nilai) |

### Routing
16 berkas route handler, **21 endpoint** - seluruhnya sesuai kontrak di `docs/00_SRS_INDEX.md` §4 dan SRS BE masing-masing.

| Jenis | Route / Endpoint | File | Akses (public / auth / role) |
|---|---|---|---|
| Ops | `GET /api/health` | `app/api/health/route.ts` | public |
| Ops | `GET /api/usage` | `app/api/usage/route.ts` | auth |
| Auth | `POST /api/auth/register` | `app/api/auth/register/route.ts` | public |
| Auth | `POST /api/auth/login` | `app/api/auth/login/route.ts` | public |
| Auth | `POST /api/auth/demo` | `app/api/auth/demo/route.ts` | public (hanya bila `DEMO_JUDGE_ENABLED=true`) |
| Auth | `POST /api/auth/logout` | `app/api/auth/logout/route.ts` | auth (idempotent) |
| Auth | `GET /api/auth/me` | `app/api/auth/me/route.ts` | auth |
| Auth | `POST /api/auth/consent` | `app/api/auth/consent/route.ts` | auth |
| Document | `POST /api/documents`, `GET /api/documents` | `app/api/documents/route.ts` | auth |
| Document | `DELETE /api/documents/[documentId]` | `app/api/documents/[documentId]/route.ts` | auth |
| Profile | `GET /api/profile`, `PATCH /api/profile` | `app/api/profile/route.ts` | auth |
| Profile | `POST /api/profile/extract` | `app/api/profile/extract/route.ts` | auth + consent |
| Profile | `GET /api/language-notes`, `POST /api/language-notes` | `app/api/language-notes/route.ts` | auth |
| Profile | `PATCH /api/language-notes/[noteId]`, `DELETE /api/language-notes/[noteId]` | `app/api/language-notes/[noteId]/route.ts` | auth |
| Job | `POST /api/job-postings`, `GET /api/job-postings` | `app/api/job-postings/route.ts` | auth + consent |
| Job | `GET /api/job-postings/[jobId]` | `app/api/job-postings/[jobId]/route.ts` | auth |

### Files Changed
**Konfigurasi & app shell**
- `package.json` (**BARU**) - script `dev`/`build`/`start`/`lint`/`typecheck`/`test`/`db:generate`/`db:migrate`/`db:push`/`db:studio`/`llm:smoke`; dependency `next`, `react`, `drizzle-orm`, `postgres`, `zod`, `unpdf`, `mammoth`, `clsx`, `tailwind-merge`; devDependency `vitest`, `drizzle-kit`, `tsx`, `eslint`, `typescript`, `tailwindcss`.
- `tsconfig.json` (**BARU**) - `strict: true`, alias `@/*`, exclude `tes-api` dan `drizzle`.
- `next.config.ts` (**BARU**) - `serverExternalPackages: ["postgres","mammoth","unpdf"]`, `poweredByHeader: false`. Opsi `eslint.ignoreDuringBuilds` dihapus karena tidak lagi dikenal Next 16 (lint tetap jadi quality gate eksplisit lewat `npm run lint`).
- `postcss.config.mjs`, `eslint.config.mjs`, `vitest.config.ts` (**BARU**) - Tailwind 4, flat config `eslint-config-next`, dan alias `@/*` + env dummy untuk test.
- `drizzle.config.ts` (**BARU**) - koneksi dari `DATABASE_URL`, folder output `drizzle/`.
- `.env.example` (**BARU**) - seluruh variabel env **tanpa nilai**, termasuk contoh URL Supabase direct vs pooler + catatan URL-encoding password.
- `.gitignore` - ditambah `.env*` (kecuali `.env.example`), `drizzle/meta` tetap ikut repo, `tes-api/` **tidak** di-ignore.
- `app/globals.css` (**BARU**) - token `DESIGN.md` §3 (light + dark) + utility `.custom-scrollbar`, `.tabular-nums`, blok `prefers-reduced-motion`.
- `app/layout.tsx` (**BARU**) - root layout + metadata. `next/font` sengaja tidak dipakai (font belum ada di repo).
- `app/page.tsx` (**BARU**) - placeholder halaman depan. **Hanya placeholder BE**; FE yang memegang tampilan akhir.

**Library inti**
- `lib/env.ts` (**BARU**) - validasi fail-fast saat module load dengan Zod; pesan menyebut **nama variabel**, tidak nilainya. `SPEECH_ENABLED=false` -> mode degradasi, bukan crash.
- `lib/http.ts` (**BARU**) - `ok()`, `fail()`, `handleError()`, `parseJsonBody()`, `zodToHttpError()`, `getClientIp()`, `HttpError`, `newRequestId()`, peta kode galat -> status HTTP.
- `lib/time.ts` (**BARU**) - helper zona WIB (`getWibDateKey`, `getWibMonthKey`, `startOfWibDay`, `secondsUntilNextWibDay`).
- `lib/async.ts` (**BARU**) - `withTimeout()` untuk bounding operasi yang bisa menggantung (ekstraksi dokumen).
- `lib/utils.ts` (**BARU**) - `cn()` (clsx + tailwind-merge).
- `lib/db/schema.ts` (**BARU**) - **18 tabel** dalam satu file: `users`, `consents`, `auth_sessions`, `documents`, `profiles`, `language_notes`, `job_postings`, `sessions`, `turns`, `answers`, `evaluations`, `corrections`, `pronunciation_results`, `reports`, `ai_runs`, `usage_counters`, `audit_events`, `rate_limit_buckets`. UUID PK, `ON DELETE CASCADE` untuk FK `user_id`, `ai_runs.user_id` -> `ON DELETE SET NULL`, index setiap FK + `(user_id, created_at)`.
- `lib/db/index.ts` (**BARU**) - klien Drizzle singleton (aman di serverless, `max: 5`, `prepare: false`, `ssl: require` untuk host Supabase, cache di `globalThis` saat dev).
- `drizzle/0000_mixed_sentry.sql` + `drizzle/meta/` (**BARU**) - hasil `drizzle-kit generate`, 18 tabel + FK + index.
- `lib/audit/logger.ts` (**BARU**) - `recordAuditEvent()` dengan redaksi payload (kunci sensitif dibuang sebelum ditulis).
- `lib/quota/usage.ts` (**BARU**) - `consumeSessionQuota()`, `consumeAiCallQuota()`, `consumeGlobalTokens()`, `getUsageSummary()`. Inkremen atomik `INSERT ... ON CONFLICT DO UPDATE ... WHERE <col> + amount <= limit`, reset harian WIB.
- `lib/rate-limit/index.ts` (**BARU**) - `consumeRateLimit()`/`assertRateLimit()` berbasis tabel `rate_limit_buckets` + `purgeExpiredRateLimits()`.
- `lib/auth/password.ts` (**BARU**) - `crypto.scrypt` (N=16384, r=8, p=1; salt 16 byte; key 64 byte), format `scrypt$<saltB64>$<hashB64>`, `timingSafeEqual`, `burnPasswordVerification()`.
- `lib/auth/session.ts` (**BARU**) - token acak 32 byte -> **hanya SHA-256 yang disimpan**; cookie `httpOnly`, `SameSite=Lax`, `Secure` di production, TTL 30 hari; `requireAuth()` (sesi -> role -> consent), `recordConsent()`, `revokeConsent()`, `purgeExpiredSessions()`.
- `lib/domain/auth.ts`, `lib/domain/document.ts`, `lib/domain/profile.ts`, `lib/domain/job.ts` (**BARU**) - skema Zod domain: email lowercase+trim, password 8-72 huruf+angka, MIME+magic bytes+4 MB+teks 50-60.000 char, profil terstruktur, lowongan 30-30.000 char + URL maks 2.048.
- `lib/documents/extractor.ts` (**BARU**) - `unpdf` (PDF) + `mammoth` (DOCX) + TXT, **di memori**; gagal -> `ExtractionError` -> `422 EXTRACTION_FAILED`. Berkas biner tidak pernah ditulis ke disk atau object storage.
- `lib/security/ssrf.ts` (**BARU**) - `isSafePublicIp()` (blokir loopback, privat, link-local `169.254.0.0/16`, multicast, CGNAT, IPv6 unique-local) + `safeFetchText()` (timeout 8 s, maks 1 MB, maks 2 redirect, re-check IP tiap hop, pesan galat seragam agar tidak membocorkan penyebab internal).
- `lib/security/robots.ts` (**BARU**) - hanya blok `User-agent: *` + `Disallow: /`, **fail-open**.
- `lib/providers/llm/types.ts`, `openai-compatible.ts`, `stub.ts`, `gateway.ts`, `json.ts` (**BARU**) - **satu-satunya pintu** ke LLM. `runStructuredJson()`: cek `DEMO_ONLY` -> kuota AI -> percobaan 1 (primary) -> percobaan 2 (fallback + instruksi perbaikan) -> `EVALUATION_INVALID_OUTPUT`. Setiap percobaan menulis 1 baris `ai_runs` **metadata saja**.
- `lib/prompts/guard.ts`, `extract-profile.ts`, `analyze-job.ts` (**BARU**) - prompt dengan CV/teks lowongan dibungkus delimiter `<<<LABEL>>>` supaya diperlakukan sebagai **data, bukan instruksi**.

**Types**
- `types/api.ts`, `types/auth.ts`, `types/document.ts`, `types/profile.ts`, `types/job.ts`, `types/health.ts` (**BARU**) - bentuk DTO yang sama dengan kontrak SRS FE.

**Route handler**
- `app/api/health/route.ts`, `app/api/usage/route.ts` (**BARU**) - health check publik (tanpa secret) + ringkasan kuota.
- `app/api/auth/{register,login,demo,logout,me,consent}/route.ts` (**BARU**) - 6 endpoint auth. Pesan login gagal sengaja generik ("Email atau kata sandi salah.").
- `app/api/documents/route.ts`, `app/api/documents/[documentId]/route.ts` (**BARU**) - unggah multipart **atau** tempel teks, daftar dengan cursor, hapus terisolasi.
- `app/api/profile/route.ts`, `app/api/profile/extract/route.ts` (**BARU**) - baca/edit profil + ekstraksi profil dari CV via LLM dengan skema Zod.
- `app/api/language-notes/route.ts`, `app/api/language-notes/[noteId]/route.ts` (**BARU**) - memori catatan bahasa lintas sesi.
- `app/api/job-postings/route.ts`, `app/api/job-postings/[jobId]/route.ts` (**BARU**) - analisis lowongan dari teks tempel atau URL (robots + SSRF) + detail lowongan.

**Skrip & test**
- `scripts/llm-smoke.ts` (**BARU**) - `npm run llm:smoke`. Menguji (1) `response_format: { type: "json_object" }` diterima, (2) keluaran lolos validasi Zod skema produksi, (3) `json_schema` **hanya dilaporkan**, tidak mengubah kode.
- `tests/*.test.ts` (**BARU**, 8 berkas / 54 test) - `auth-password`, `domain-auth`, `document`, `ssrf`, `robots`, `time`, `llm-json`, `http`.

**Dokumen**
- `docs/00_TECH_STACK.md` - TS-03 diubah ke Supabase + catatan driver/pooler/batas free tier; §3 Database; tabel env var (`DATABASE_URL`).
- `docs/00_PROJECT_CONTEXT.md`, `docs/01_PRD.md` - baris penyedia database.
- `docs/00_CODEBASE.md` - §11 Database Standard: aturan koneksi Supavisor + `prepare: false`.
- `docs/00_SRS_INDEX.md` - TS-03 diperbarui; **`CC-05` baru** ditambahkan di §10.
- `docs/02_BATCH_ROADMAP.md` - §3.2 akun provider, §4.3 Fase 1.2 (18 tabel + urutan migrasi), §4.5 risiko.
- `docs/srs/be/SRS_{OPS,AUTH,DOC,PROF,JOB}_BE.md` - status implementasi + FR ditandai `Implemented`; open issue rate limit ditutup; keputusan DB ditulis.
- `docs/EXECUTION_LOG.md` - entri `EXEC-006` ini.

### UI Library yang Dipakai
Tidak ada komponen UI yang dipakai atau dibuat. Pekerjaan ini murni BE; `app/page.tsx` hanya placeholder teks tanpa styling komponen, dan `app/globals.css` hanya menyalin **token** dari `DESIGN.md` §3 (nilai token, bukan komponen). `ui-libbrary/`, `skills/`, `HOW TO USE COMPONENT/`, dan `design-refference/` **tidak ada** di repo (gitignored) sehingga `AI_RULES.md` §3/§4 tidak bisa dieksekusi di sisi BE -_FE memegang seluruh UI kit dan ikon.

### Acceptance Evidence
- 21 endpoint Batch 1 terimplementasi; `next build` mendaftarkan 16 route handler dinamis tanpa error.
- `drizzle/0000_mixed_sentry.sql` membuat 18 tabel, seluruh FK punya `ON DELETE` yang benar (`CASCADE` untuk `user_id`, `SET NULL` untuk `ai_runs.user_id`), dan unique index `usage_counters(scope_key, date_wib)` + `rate_limit_buckets(bucket_key, window_start)`.
- `ai_runs` hanya menerima metadata: `component`, `provider`, `model`, `tokens_in`, `tokens_out`, `latency_ms`, `status`, `error_code` - tidak ada kolom teks percakapan.
- Setiap query yang menyentuh data penggunaalways menyaring `user_id`; sumber daya milik user lain dibalas `404 NOT_FOUND`, bukan `403`, agar tidak membocorkan keberadaan.
- Endpoint yang memanggil AI memakai `requireAuth({ requireConsent: true })` -> tanpa persetujuan dibalas `403 CONSENT_REQUIRED`.
- Teks CV dan teks lowongan dibungkus delimiter `<<<LABEL>>>` di `lib/prompts/*` supaya diperlakukan sebagai data.
- 54 test otomatis hijau; 8 berkas test mencakup hashing kata sandi, blokir SSRF, parsing robots.txt, normalisasi teks, batas kuota WIB, ekstraksi JSON, dan peta galat HTTP.

### Verification
- `npx tsc --noEmit` -> **passed** (0 error).
- `npx vitest run` -> **passed**: 8 berkas test, 54 test hijau.
- `npx eslint .` -> **passed** (0 error, 0 warning setelah `lib/security/ssrf.ts` dibersihkan dari parameter tak terpakai).
- `npx next build` -> **passed**: 16 route handler terdaftar, 3 halaman statis ter-generate.
- `npx drizzle-kit generate` -> **passed**: 18 tabel terbaca, 1 file migrasi `drizzle/0000_mixed_sentry.sql` dibuat.
- `npm run llm:smoke` -> **belum dijalankan** (butuh `LLM_API_KEY`).
- Gate `docs/02_BATCH_ROADMAP.md` §4.4 -> **belum dijalankan** (butuh `DATABASE_URL` + `LLM_API_KEY`).

### Skills dan Docs yang Dibaca
- Skill: tidak ada skill yang relevan tersedia untuk pekerjaan implementasi ini (`find-skills` tidak dipanggil karena tugas tidak meminta pencarian skill).
- Docs: `AI_RULES.md` (§3 UI library, §4 skills, §5.2 format log, §7 checklist), `UNIVERSAL_DESIGN_PLAYBOOK.md` (§2 token, §8 utilitas globals.css), `docs/00_PROJECT_CONTEXT.md`, `docs/01_PRD.md`, `docs/00_TECH_STACK.md`, `docs/00_CODEBASE.md`, `docs/00_SRS_INDEX.md`, `docs/02_BATCH_ROADMAP.md`, `DESIGN.md` §3, `docs/content/briefing-content.md`, `docs/srs/be/SRS_{OPS,AUTH,DOC,PROF,JOB}_BE.md`, `docs/srs/be/SRS_{PLAN,INT,EVAL,SPCH}_BE.md` (untuk batas kontrak), `docs/EXECUTION_LOG.md`.
- Dokumentasi teknis yang dibaca: Next.js 16 (async `cookies()`/`params`, `serverExternalPackages`), postgres.js (`prepare: false`), Drizzle ORM + Drizzle Kit, Zod 4 (`z.flattenError`), Vitest 5, `unpdf` v3, `mammoth`.

### Dampak ke Sisi Lain (kontrak/wiring)
| ID | Perubahan | Dampak |
|---|---|---|
| `CC-05` | Penyedia database **Neon -> Supabase**; driver `postgres` + Drizzle (bukan `@supabase/supabase-js`); koneksi wajib lewat Supavisor pooler dengan `prepare: false`; tabel ke-18 `rate_limit_buckets` | `00_TECH_STACK.md` TS-03, `SRS_OPS_BE.md`, `SRS_AUTH_BE.md` §8, `00_CODEBASE.md` §11, `00_SRS_INDEX.md` §10, `02_BATCH_ROADMAP.md` §3.2 |

- **Tidak ada perubahan kontrak DTO.** Semua `types/*.ts` mengikuti bentuk yang tertulis di SRS FE; FE tidak perlu menunggu konfirmasi baru.
- **Nama variabel env tidak berubah.** `DATABASE_URL` tetap sama - hanya **nilai**-nya yang menunjuk ke Supabase.
- FE tetap memakai envelope `ApiSuccess`/`ApiError` yang sama seperti SRS FE; tidak ada endpoint yang keluar dari `docs/00_SRS_INDEX.md` §4.

### Known Issues / Next Step
1. **Gate §4.4 belum bisa dijalankan** - `DATABASE_URL` (Supabase) dan `LLM_API_KEY` belum diisi pemilik produk. Selama ini, **tidak ada satu pun query database yang pernah dieksekusi terhadap instance nyata**; skema dan migrasi baru diverifikasi secara statis (hasil `drizzle-kit generate` + review manual), belum lewat `drizzle-kit migrate` ke DB sungguhan.
2. **`llm:smoke` belum dijalankan** - status `response_format: json_schema` di aerolink masih **tidak diketahui**. Mitigasi aktif: `json_object` + Zod + 1x repair-prompt + model fallback.
3. **Supabase belum dibuat** - pemilik produk harus membuat project, mengisi `DATABASE_URL` (URL pooler, `prepare: false` sudah otomatis), lalu menjalankan `npm run db:migrate`. Password Supabase mengandung karakter khusus yang wajib di-URL-encode (catatan di `.env.example`).
4. **Batas free tier Supabase** - project di-pause otomatis setelah ~7 hari tanpa aktivitas; kalau demo tertunda, project harus dibangunkan dari Dashboard. Batas 500 MB DB / 5 GB egress per bulan perlu dipantau saat load naik.
5. **Golden set belum dibuat** (`FR-OPS-BE-005`) - fixture `scripts/golden-set/*.json` untuk `en-US`/`de-DE`/`ja-JP` masih kosong; `recordAuditEvent()` sudah ada.
6. **Google OAuth belum dibuat** (`FR-AUTH-BE-002`) - stretch Batch 5, sengaja tidak dipakai di MVP.
7. **Pembersihan bucket rate limit belum dijadwalkan** - `purgeExpiredRateLimits()` tersedia di `lib/rate-limit/index.ts` tetapi belum dipanggil otomatis. Perlu Vercel Cron (Hobby = 2x/hari, cukup) atau dipanggil dari `GET /api/health`.
8. **`app/page.tsx` masih placeholder** - halaman depan final adalah milik FE; isinya saat ini hanya teks build minimal.
9. **`ui-libbrary/` dan `skills/` tidak ada** di repo (gitignored) - `AI_RULES.md` §3/§4 tidak bisa dieksekusi di sisi BE. FE perlu menyediakan HeroUI v3 + `iconoir-react` sebelum membangun layar.
10. **Langkah berikutnya:** pemilik produk mengisi `DATABASE_URL` + `LLM_API_KEY` + `AUTH_SECRET` di `.env.local`, lalu jalankan `npm run db:migrate` dan `npm run llm:smoke`. Setelah gate §4.4 hijau, lanjut ke **Batch 2** (`docs/02_BATCH_ROADMAP.md` §5): rencana sesi, briefing, 6 giliran wawancara, penilaian, dan laporan - dengan `lib/scoring` + `lib/verification` yang wajib diuji (skor dihitung di kode, koreksi diverifikasi terhadap teks jawaban asli).

---

## [EXEC-007] Gate Keluar Batch 1 Hijau di Supabase + LLM Live, Perbaikan Bug Runtime, dan Gate Otomatis
**Tanggal:** 2026-12-15
**Agen:** BE (Implementation + Verification)
**SRS:** `docs/02_BATCH_ROADMAP.md` §4.4, `docs/00_CODEBASE.md` §11, `docs/00_TECH_STACK.md` TS-03
**Status:** Done - gate §4.4 **lulus 26/26** terhadap Supabase nyata + aerolink live (21 endpoint Batch 1 + quality gate); 5 bug runtime ditemukan dan diperbaiki
**Module:** OPS, AUTH, DOC, PROF, JOB
**Tipe:** Implementation BE + Verification (Contract Change `CC-06`)

### Latar Belakang
`EXEC-006` menulis seluruh kode Batch 1 tetapi menutup dengan catatan "gate belum bisa dijalankan" - tidak ada satu pun query yang pernah dieksekusi terhadap database nyata. Turn ini menutup gap itu: pemilik produk mengisi `.env.local` (`DATABASE_URL` Supabase, `AUTH_SECRET` 64 karakter, `LLM_API_KEY`), lalu gate §4.4 dijalankan end-to-end terhadap Supabase dan LLM sungguhan.

Yang ditemukan bukan sekadar "hijau/gagal" - ada **empat bug runtime nyata** yang hanya muncul ketika kodenya benar-benar dieksekusi terhadap PostgreSQL dan model bahasa sungguhan. Tiga di antaranya bisa lolos review statis dan test yang hanya menguji logika murni.

### Diagnosis Awal: Env "Tidak Terbaca"
Gejalanya: `next build` gagal dengan `Konfigurasi environment tidak valid: - AUTH_SECRET: minimal 32 karakter acak` padahal `.env.local` berisi nilainya. Akar masalahnya bukan env yang tidak termuat, melainkan **validasi fail-fast di `lib/env.ts` yang berjalan saat module load**: `AUTH_SECRET` masih kosong sehingga Zod menolak seluruh environment sebelum aplikasi sempat start. Setelah `AUTH_SECRET` diisi 64 karakter, build langsung hijau.

### Keputusan dan Alasan
| Keputusan | Alasan | Alternatif yang dipertimbangkan |
|---|---|---|
| Database = **Supabase** region `ap-southeast-2` | Host direct `db.<REF>.supabase.co` **tidak resolve di DNS** (NXDOMAIN di 1.1.1.1 dan 8.8.8.8) - proyek ini hanya bisa dijangkau lewat Supavisor pooler. Region ditemukan dengan mencoba `ap-southeast-2` | Host direct (tidak resolve) - proyek Supabase baru (menambah kuota free tier) |
| `drizzle.config.ts` memakai `dotenv` `config({ path: [".env.local", ".env"] })` | `import "dotenv/config"` hanya memuat `.env`, bukan `.env.local` | `import "dotenv/config"` (butuh file `.env` terpisah) - hardcode path |
| `extractJsonPayload()` membuang blok penalaran dan memindai semua kandidat | Model reasoning menyisipkan `<think>...</think>` yang memuat `[` sehingga "kurung pertama" menunjuk posisi salah - JSON asli tidak pernah terbaca | Hanya ambil JSON pertama (gagal) - andalkan `json_schema` (belum diaktifkan) - paksa `temperature: 0` (tidak menyelesaikan masalah) |
| `isMeaningful()` baru di gateway | Zod hanya menjamin **bentuk**. Model kadang mengembalikan objek perfect-valid tapi **kosong** (semua `null`/array kosong) - bila diterima, profil kosong tersimpan tanpa suara. Sekarang diperlakukan `EMPTY_OUTPUT` -> coba model fallback | Terima apa adanya (profil kosong tersimpan) - andalkan prompt saja (tidak deterministik) |
| Normalisasi profil **di kode** (`normalizeProfile()`) | Model menulis `""` untuk field yang tidak tertulis di CV; `min(1)` membuat seluruh ekstraksi gagal dengan `SCHEMA_MISMATCH` padahal datanya sudah benar. String kosong kini -> `null` ("tidak diketahui") | Minta model menulis `null` (model tidak konsisten) - longgarkan tanpa normalisasi (entri tanpa identitas tetap tersimpan) |
| Gate **otomatis** (`scripts/gate-batch1.ts`) | Gate manual `curl` tidak bisa diulang juri/FE. Script membuat fixture TXT/PDF/DOCX sendiri, memanggil **21 gate API** (semua endpoint Batch 1 + guardrail isolasi tenant + guardrail 401), lalu menjalankan smoke + test + lint + build | Gate manual saja (tidak reproducible) - CI GitHub Actions (belum ada repo remote) |
| `NEXT_DIST_DIR` untuk build saat gate | `next build` menimpa `.next` milik `next dev` yang sedang berjalan, merusak dev server | Build setelah mematikan dev server (gate jadi tidak bisa dijalankan bersamaan) - `distDir` hardcode (tidak fleksibel) |

### Bug Runtime yang Ditemukan dan Diperbaiki

**1. `postgres.js` v4 menolak objek `Date` mentah.** `TypeError [ERR_INVALID_ARG_TYPE]: The "string" argument must be of type string or an instance of Buffer`. Semua parameter `Date` harus dikirim sebagai `.toISOString()` + cast `::timestamptz`.

**2. Parameter numerik postgres-js bersifat *untyped* (OID 0).** Ini bug paling berbahaya: `WHERE $1 <= $2` diselesaikan PostgreSQL sebagai perbandingan **teks**, bukan numerik.

```text
SELECT $1 <= $2            -- $1=11, $2=10000000 -> false   ("11" > "10000000" leksikografis)
SELECT $1::int <= $2::int  -- -> true
```

Artinya kuota **ditolak jauh sebelum batasnya tercapai** dan beberapa nilai justru lolos - enforcement meleset dua arah. Diperbaiki di `lib/quota/usage.ts` (6 parameter numerik diberi `::int`) dan `lib/rate-limit/index.ts` (`${limit}::int`). Regresinya dijaga `tests/quota-sql.test.ts`.

**3. `extractJsonPayload()` salah membaca keluaran model reasoning.** `gpt-6-luna` menyisipkan blok penalaran berisi tanda kurung siku sebelum JSON; pencarian "kurung pertama" mengambil `[` di dalam penalaran sehingga JSON asli tidak pernah terbaca -> `NOT_JSON` -> fallback model. Diperbaiki: blok penalaran dibuang, lalu setiap posisi kandidat dicoba dengan pemotongan substring JSON seimbang (tanda kurung di dalam string tidak dihitung).

**4. Skema profil terlalu ketat sehingga ekstraksi gagal.** LLM mengisi `""` untuk field yang memang tidak tertulis di CV; `z.string().min(1)` menolak seluruh hasil. Diperbaiki dengan `z.preprocess` (`""` -> `null`) plus `normalizeProfile()` yang membuang entri tanpa identitas, menghapus skill duplikat, dan membatasi jumlah item sesuai SRS.

**5. Keluaran valid tapi kosong diterima diam-diam.** Terlihat saat gate dijalankan berulang: satu run mengembalikan `headline: null` + `skills: []` yang lolos Zod. Sekarang `isMeaningful()` menandai `EMPTY_OUTPUT` sehingga gateway mencoba model fallback sebelum menyerah.

### Files Changed
**Perbaikan inti**
- `lib/providers/llm/json.ts` - buang blok penalaran (`<think>`, `<thinking>`, `<reasoning>`, `<scratchpad>`, termasuk yang tidak ditutup), pemotongan JSON seimbang, coba semua posisi kandidat.
- `lib/providers/llm/gateway.ts` - opsi `isMeaningful()`; error code baru `EMPTY_OUTPUT`; `REPAIR_INSTRUCTION` diperjelas (hanya JSON, jangan objek kosong, kunci harus sama).
- `lib/domain/profile.ts` - `optionalTrimmed()` + `normalizeProfile()`; `profileExtractionSchema` menerima nilai kosong; tipe `ProfileExperience`/`ProfileEducation`/`ProfileLanguage`/`NormalizedProfile`.
- `lib/prompts/extract-profile.ts` - prompt diperketat: skills tidak boleh kosong bila CV menyebut teknologi, headline/summary wajib terisi, keluarkan hanya JSON.
- `lib/quota/usage.ts` - semua parameter numerik diberi `::int`; `buildQuotaIncrementSql()` diekspor untuk diuji.
- `lib/rate-limit/index.ts` - `Date` -> ISO string + `::timestamptz`; `${limit}::int`.
- `lib/db/schema.ts` - tipe JSONB profil mengikuti `string | null` yang baru.
- `types/profile.ts` - `organization`, `period`, `degreeOrMajor`, `selfLevel` menjadi `string | null`.
- `app/api/profile/extract/route.ts` - memakai `normalizeProfile()` + `isMeaningful()`.
- `app/api/profile/route.ts` - `PATCH` menormalkan `skills`/`experiences`/`education`/`languages` sebelum disimpan.
- `app/api/job-postings/route.ts` - `isMeaningful()`: lowongan tanpa requirement diperlakukan gagal.
- `drizzle.config.ts` - muat `.env.local` lalu `.env` lewat `dotenv` `config({ path: [...] })`.

**Perangkat gate**
- `scripts/gate-batch1.ts` (**BARU**) - `npm run gate:batch1`. Membuat fixture TXT/PDF/DOCX (PDF ditulis tangan, DOCX via `jszip`), menjalankan **21 gate API** - seluruh endpoint Batch 1 plus guardrail isolasi tenant (lowongan user lain -> 404, bukan 403) dan guardrail 401 tanpa sesi - plus cek `ai_runs` metadata-only, lalu `llm:smoke` + `test` + `lint` + `build`. Flag `--api-only` untuk gate API saja.
- `scripts/llm-smoke.ts` - memakai **prompt produksi** (`ANALYZE_JOB_SYSTEM` + `buildAnalyzeJobUser`) dan skema Zod produksi, bukan prompt adhoc.
- `next.config.ts` - `distDir` mengikuti `NEXT_DIST_DIR` (default `.next`).
- `eslint.config.mjs` - ignore `.next-gate/**`.
- `.gitignore` - ignore `/.next-gate/`.
- `package.json` - script `gate:batch1`; devDependency `jszip` (fixture DOCX).

**Test**
- `tests/llm-json.test.ts` - 6 test baru (blok penalaran tertutup/tidak tertutup, tag lain, fence, objek vs array, kurung di dalam string). Total 12 test.
- `tests/quota-sql.test.ts` (**BARU**) - 4 test regresi jebakan parameter untyped.
- `tests/profile.test.ts` (**BARU**) - 7 test untuk skema + `normalizeProfile()`.
- `tests/llm-gateway.test.ts` (**BARU**) - 5 test: fallback saat `EMPTY_OUTPUT`, fallback saat `SCHEMA_MISMATCH`, `EVALUATION_INVALID_OUTPUT` bila semua gagal, instruksi perbaikan pada percobaan kedua.
- `tests/job.test.ts` (**BARU**) - 8 test normalisasi bahasa + skema lowongan.

**Dokumen**
- `docs/00_TECH_STACK.md` - TS-03: region `ap-southeast-2`, host direct **tidak resolve**; `DATABASE_URL` hanya lewat pooler.
- `docs/00_CODEBASE.md` - §11 ditambah sub-bagian **"Jebakan driver postgres (postgres.js) v4"** (Date mentah, parameter untyped) dan **"Keluaran model bahasa"** (blok penalaran, `EMPTY_OUTPUT`).
- `docs/02_BATCH_ROADMAP.md` - §3.2 status akun provider; §4.4 gate ditandai `[x]` + status **LULUS 15 Des 2026** + cara menjalankan `npm run gate:batch1`.
- `docs/EXECUTION_LOG.md` - entri `EXEC-007` ini.

### Acceptance Evidence

Gate otomatis `npm run gate:batch1` (dev server di `localhost:3100`):

```text
[PASS] GATE 1  GET /api/health                    HTTP 200 status=ok db=up llm=configured
[PASS] GATE 2  POST /api/auth/register             HTTP 201 cookie HttpOnly terpasang
[PASS] GATE 3  POST /api/auth/login                HTTP 200
[PASS] GATE 4  GET /api/auth/me                    HTTP 200 consentGranted=true
[PASS] GATE 5  POST /api/documents (TXT/PDF/DOCX)  HTTP 201 charCount=446/442/454
[PASS] GATE 6  POST /api/profile/extract           HTTP 200 headline="Freelance Web Developer" skills=10
[PASS] GATE 7  POST /api/job-postings              HTTP 201 requirements=4 targetLang=en-US detected=en
[PASS] GATE 8  GET /api/usage                      HTTP 200 dateWib=2026-12-15 aiCalls=2/40 sessions=0/3
[PASS] GATE 9  GET /api/documents                  HTTP 200 items=3
[PASS] GATE 10 GET /api/profile                   HTTP 200 id=... isConfirmed=false
[PASS] GATE 11 PATCH /api/profile                 HTTP 200 skills=3 (duplikat dibuang) organization=null
[PASS] GATE 12 GET /api/job-postings              HTTP 200 items=1
[PASS] GATE 13 GET /api/job-postings/[jobId]       HTTP 200 id=...
[PASS] GATE 14 isolasi tenant (lowongan user lain) HTTP 404 NOT_FOUND (bukan 403)
[PASS] GATE 15 POST/GET/PATCH/DELETE /api/language-notes  create=201 list=200 patch=200 delete=200
[PASS] GATE 16 POST /api/auth/consent             HTTP 200 version=2026-12-v1
[PASS] GATE 17 DELETE /api/documents/[documentId]  HTTP 200 deleted=true
[PASS] GATE 18 endpoint terlindungi tanpa sesi     HTTP 401 UNAUTHENTICATED
[PASS] GATE 19 POST /api/auth/logout              HTTP 200 loggedOut=true
[PASS] GATE 20 ai_runs metadata-only               12 kolom, 0 kolom berisi teks
[PASS] GATE llm:smoke / test / lint / build        semua exit 0
=== 26/26 gate hijau ===
```

Database nyata (Supabase `ap-southeast-2`, PostgreSQL 17.11):
- `npm run db:migrate` -> **18 tabel, 55 index, 53 foreign key, 12 unique constraint** created.
- `ai_runs` terisi metadata saja: `id`, `user_id`, `session_id`, `component`, `provider`, `model`, `tokens_in`, `tokens_out`, `latency_ms`, `status`, `error_code`, `created_at`. **Tidak ada kolom prompt/isi jawaban/percakapan.**
- `usage_counters` mencatat baris per pengguna (`scope_key = user_id`) dan baris global (`scope_key = 'global'`), reset per tanggal WIB.

### Verification
- `npx tsc --noEmit` -> **passed** (0 error).
- `npx eslint .` -> **passed** (0 error, 0 warning).
- `npx vitest run` -> **passed**: **12 berkas test, 85 test hijau**.
- `npm run build` -> **passed**: 16 route handler terdaftar, 3 halaman statis ter-generate.
- `npm run llm:smoke` -> **passed** 3/3: `json_object` diterima, JSON valid, Zod produksi lolos. `json_schema` juga terbukti didukung **tetapi tidak diaktifkan** (informasi saja).
- `npm run gate:batch1` -> **passed** 26/26 terhadap Supabase + aerolink live, dijalankan berulang (4x) untuk memastikan tidak flaky. Seluruh **21 endpoint Batch 1** teruji, termasuk guardrail isolasi tenant (404, bukan 403) dan guardrail 401 tanpa sesi.

### Skills dan Docs yang Dibaca
- Docs: `docs/02_BATCH_ROADMAP.md` §3.2/§4.4/§4.5, `docs/00_CODEBASE.md` §11, `docs/00_TECH_STACK.md` TS-03 + tabel env, `docs/EXECUTION_LOG.md`, `docs/srs/be/SRS_PROF_BE.md`, `docs/srs/be/SRS_JOB_BE.md`.
- Dokumentasi teknis: Next.js 16 (route handler async, `distDir`), postgres.js v4 (parameter `Date` dan parameter untyped), Drizzle ORM (`PgDialect.sqlToQuery` untuk uji SQL), Zod 4 (`preprocess`, `flattenError`), Vitest 5 (`vi.hoisted`, `vi.mock`), `unpdf` v3, `mammoth` 1.13.

### Dampak ke Sisi Lain (kontrak/wiring)
| ID | Perubahan | Dampak |
|---|---|---|
| `CC-06` | Field profil `organization`, `period`, `degreeOrMajor`, `selfLevel` menjadi **nullable** (`string | null`); "tidak diketahui" direpresentasikan `null`, bukan `""` | `types/profile.ts`, `SRS_PROF_BE.md` §5, `00_CODEBASE.md` §11 |

- **FE harus menyesuaikan tipe profil**: `ProfileExperienceDto.organization` / `.period`, `ProfileEducationDto.degreeOrMajor` / `.period`, dan `ProfileLanguageDto.selfLevel` kini `string | null`. Field `role` dan `institution` tetap `string` (wajib ada - entri tanpa identitas dibuang).
- **Nama variabel env tidak berubah.** `DATABASE_URL`, `AUTH_SECRET`, `LLM_*` tetap sama.
- Tidak ada endpoint baru atau endpoint yang berubah bentuknya di luar `types/profile.ts`.

### Known Issues / Next Step
1. **Gate sudah hijau, tapi hanya di lokal.** Belum ada deploy ke Vercel - `unpdf`/`mammoth` di serverless masih perlu diuji pada preview deployment (risiko §4.5 masih terbuka).
2. **Region Supabase `ap-southeast-2`** - latency dari Indonesia ke region Sydney cukup baik (1-2 detik per panggilan DB). Tidak ada database multi-region.
3. **Batas free tier Supabase** - project di-pause otomatis setelah ~7 hari tanpa aktivitas. Kalau demo tertunda, bangunkan dari Dashboard.
4. **Golden set belum dibuat** (`FR-OPS-BE-005`) - fixture `scripts/golden-set/*.json` untuk `en-US`/`de-DE`/`ja-JP` masih kosong; `recordAuditEvent()` sudah ada.
5. **Pembersihan bucket rate limit belum dijadwalkan** - `purgeExpiredRateLimits()` tersedia tetapi belum dipanggil otomatis. Perlu Vercel Cron (Hobby = 2x/hari, cukup).
6. **`app/page.tsx` masih placeholder** - halaman depan final adalah milik FE.
7. **Model reasoning murah untuk belieb, tapi lambat** - `gpt-6-luna` butuh 4-13 detik untuk satu ekstraksi profil. Batas kuota AI harian (40/pengguna) tetap relevan; Batch 2 perlu Scaffold aliran turn yang tidak memanggil LLM dua kali berturut-turut.
8. **Langkah berikutnya:** mulai **Batch 2** (`docs/02_BATCH_ROADMAP.md` §5) - rencana sesi, briefing, 6 giliran wawancara, penilaian, dan laporan - dengan `lib/scoring` (skor dihitung **di kode**, tidak pernah oleh LLM) dan `lib/verification` (koreksi diverifikasi terhadap teks jawaban asli, selain itu `status='dropped'`).

---

## [EXEC-008] Implementasi Batch 2 - Alur Demo Utama (Rencana, Briefing, 6 Giliran, Penilaian, Laporan) + Gate Hijau
**Tanggal:** 2026-12-15
**Agen:** BE (Implementation)
**SRS:** `docs/srs/be/SRS_{PLAN,INT,EVAL,REP,DEMO}_BE.md`, `docs/02_BATCH_ROADMAP.md` §5
**Status:** Done - seluruh kode Batch 2 ditulis, gate keluar §5.4 hijau **28/28** terhadap Supabase + aerolink live (25 gate API + `npm run test|lint|build`), `npm run test` 137/137 hijau, `npm run typecheck` bersih.
**Module:** PLAN, INT, EVAL, REP, DEMO
**Tipe:** Implementation BE + Contract Change (`CC-07`)

### Latar Belakang
`EXEC-007` menutup Batch 1 dengan gate 26/26 hijau. Sisa pekerjaan paling menentukan nilai produk adalah **alur demo utama**: peserta isi profil, menyusun rencana 6 topik, menerima briefing, menjalani 6 giliran wawancara, dinilai, lalu membaca laporan. Selama ini alur itu belum ada satu pun endpoint-nya.

Tiga hal sudah diketahui sejak awal Batch 2 dan harus ditangani secara arsitektur, bukan sekadar dicatat:

1. **Panggilan LLM itu mahal dan lambat.** `EXEC-007` Known Issue #7 mencatat `gpt-6-luna` membutuhkan 4-13 detik per ekstraksi. Satu sesi interviewing berarti ~20 panggilan LLM. Kalau respons jawaban menunggu LLM di jalur request, satu sesi bisa memakan 5 menit dan memotong kuota harian 40 panggilan.
2. **Provider tidak konsisten.** Pengukuran langsung ke aerolink pada 15 Des 2026 menunjukkan `gpt-6-luna` tanpa batas penalaran bisa membutuhkan **57 detik** (di atas batas timeout 20 detik), dan keluaran model kadang dibungkus blok penalaran `<think>`.
3. **Dua sumber kebenaran harus dipisah.** Skor dan verifikasi kutipan **tidak boleh** berasal dari LLM (BR-EVAL-002, BR-EVAL-004). Kalau LLM yang menghitung, bugs-nya tidak bisa dibuktikan.

### Keputusan dan Alasan
| Keputusan | Alasan | Alternatif yang dipertimbangkan |
|---|---|---|
| `reasoning_effort: "low"` dikirim ke penyedia (env `LLM_REASONING_EFFORT`) | Pengukuran: primary turun dari **57 detik -> 10-16 detik**, fallback 72 detik -> 16 detik. Ini satu-satunya cara memangkas latensi tanpa ganti model | Ganti model ke yang lebih murah (kualitas turun, dan `gpt-6.1-terra` ternyata **tidak** lebih stabil) - turunkan kualitas keluaran - biarkan lambat |
| `LLM_TIMEOUT_MS` dinaikkan 20 detik -> **45 detik** | Dengan `reasoning_effort=low` panggilan normal 3-16 detik; 45 detik memberi ruang untuk model fallback tanpa banyak timeout | 20 detik (terlalu pendek, fallback ikut gagal) - 90 detik (dua percobaan saja sudah melewati `maxDuration`) |
| Pertanyaan giliran berikutnya dibuat **di luar jalur request** (`after()`), bukan di respons `201` | BR-EVAL-007 mensyaratkan respons instan. Kalau pertanyaan ikut di respons, FE menunggu LLM 3-16 detik per giliran | Generator pertanyaan sinkron di route (membatalkan BR-EVAL-007) - pertanyaan dibuat di akhir sesi (gagal untuk interview) |
| Respons `201` selalu berisi `nextTurn: null` + `nextTurnPending: true` | Kontrak harus jujur soal apa yang sudah terjadi. FE mengambil pertanyaannya lewat `GET .../state` (polling) | Mengisi `nextTurn` dengan tebakan (tidak boleh - pertanyaan harus berasal dari model) |
| `ensureSessionProgress()` punya **masa tenggang 90 detik** | Tanpa itu, polling `GET .../state` dan pekerjaan latar bisa membuat giliran yang sama dua kali -> **dua panggilan LLM untuk pertanyaan identik** (biaya dobel, kuota terkuras). Unique index `(session_id, turn_number)` jadi jaring pengaman terakhir, bukan satu-satunya | Penguncian optimistik di database (menambah satu transaksi panjang di pooler) - mutex in-memory (tidak berlaku lintas instance Vercel) |
| Skema keluaran LLM dibuat **toleran**, normalisasi tetap di kode | `generate-plan` sempat gagal karena model mengembalikan 5 topik (skema lama menuntut tepat 6). Normalisasi (melengkapi 6 topik, menetapkan bobot) sudah ada di `buildPlanTopics` - jadi mengunci jumlah topik di skema itu sia-sia | Menuntut tepat 6 topik lagi (kegagalan berulang, ~1 dari 3 rencana gagal) - repairing prompt saja (belum cukup) |
| `generateSessionPlan()` punya **rencana cadangan deterministik** | Demo harus tetap jalan saat provider gagal/timeout. Cadangan memakai topik generik + jejak keputusan yang **jujur** menyatakan rencana disusun di kode, bukan hasil model | Langsung `502` (demo mati di depan juri) - pengulangan tanpa batas (memperpanjang waktu tunggu) |
| Penilaian dan pembuatan giliran berikutnya berjalan **bersamaan** (`Promise.all`) | Keduanya saling bebas. Dijalankan berurutan, pekerjaan latar bisa 30-60 detik dan melewati `maxDuration` | Berurutan (memboroskan waktu) |
| `createTurn()` memakai `onConflictDoNothing` + baca ulang | Dua proses bisa membuat giliran sama (pekerjaan latar + lazy repair). Pemenang ditentukan unique index, dan **kedua proses melihat hasil yang sama** | `INSERT ... ON CONFLICT DO UPDATE` (menimpa pertanyaan yang mungkin sudah dipakai FE) - `SELECT` lalu `INSERT` (balapan tetap ada) |
| `answers` memakai `onConflictDoNothing` + baca ulang | Retry paralel dengan `idempotencyKey` sama tidak boleh menghasilkan baris ganda **maupun** melempar error unique | Insert lalu catch error unique (respons 500 untuk klien yang sebenarnya baik) |
| Gate keluar memakai batas **5 detik** untuk respons `201`, bukan 2 detik | Jalur request hanya database; latensi ke Supabase `ap-southeast-2` dari Indonesia ~1-3 detik untuk 6-8 query. Yang dibuktikan gate adalah **LLM tidak ada di jalur request** (LLM = 3-16 detik) | Batas 2 detik (gagal karena latensi DB, bukan karena bug) - mengukur jumlah panggilan LLM per giliran (lebih bermakna, ditambahkan juga) |
| Skrip gate menghapus penghitung kuota akun uji | Batas produk 3 sesi/hari; gate butuh 4 sesi untuk menguji `partial`/`abandoned`/simulasi. Ini **alat uji**, bukan alur produk | Menaikkan kuota produksi jadi 3 -> 10 (melonggarkan aturan produk demi test) |

### Routing
13 berkas route handler baru, **15 endpoint** - semuanya sesuai `docs/00_SRS_INDEX.md` §5.

| Jenis | Route / Endpoint | File | Akses |
|---|---|---|---|
| Plan | `POST /api/sessions`, `GET /api/sessions` | `app/api/sessions/route.ts` | auth |
| Plan | `POST /api/sessions/[sessionId]/plan` | `app/api/sessions/[sessionId]/plan/route.ts` | auth + consent |
| Plan | `GET /api/sessions/[sessionId]/briefing` | `app/api/sessions/[sessionId]/briefing/route.ts` | auth |
| Int | `POST /api/sessions/[sessionId]/start` | `app/api/sessions/[sessionId]/start/route.ts` | auth + consent |
| Int | `GET /api/sessions/[sessionId]/state` | `app/api/sessions/[sessionId]/state/route.ts` | auth |
| Int | `POST /api/sessions/[sessionId]/turns/[turnNo]/answer` | `app/api/sessions/[sessionId]/turns/[turnNo]/answer/route.ts` | auth + consent |
| Int | `POST /api/sessions/[sessionId]/turns/[turnNo]/hint` | `app/api/sessions/[sessionId]/turns/[turnNo]/hint/route.ts` | auth + consent |
| Int | `POST /api/sessions/[sessionId]/stop` | `app/api/sessions/[sessionId]/stop/route.ts` | auth |
| Eval | `GET /api/answers/[answerId]/evaluation` | `app/api/answers/[answerId]/evaluation/route.ts` | auth |
| Eval | `POST /api/answers/[answerId]/evaluation/retry` | `app/api/answers/[answerId]/evaluation/retry/route.ts` | auth |
| Eval | `POST /api/corrections/[correctionId]/report` | `app/api/corrections/[correctionId]/report/route.ts` | auth |
| Rep | `GET /api/sessions/[sessionId]/report` | `app/api/sessions/[sessionId]/report/route.ts` | auth |
| Demo | `GET /api/demo/sample` | `app/api/demo/sample/route.ts` | public |
| Demo | `POST /api/demo/reset` | `app/api/demo/reset/route.ts` | role `DEMO_JUDGE` |

### Files Changed
**Migrasi database (2 berkas)**
- `drizzle/0001_batch2_add_columns.sql` (**BARU**) - `sessions.level`, `turns.is_follow_up`, `turns.decision_note`, `evaluations` (dimuat ulang), `corrections` (dimuat ulang), `reports` (dimuat ulang).
- `drizzle/0002_batch2_drop_legacy_columns.sql` (**BARU**) - buang kolom lama yang tidak dipakai Batch 2 (`answers.evaluation_status`, `evaluations.content_json`/`language_json`, `corrections.original_text`).
- `drizzle/meta/0001_snapshot.json`, `0002_snapshot.json`, `_journal.json` (diperbarui) - hasil `drizzle-kit generate`. Generate dilakukan **dua tahap** karena `drizzle-kit` meminta konfirmasi rename lewat TTY yang tidak tersedia di environment non-interaktif.

**Domain & skema**
- `types/plan.ts`, `types/interview.ts`, `types/evaluation.ts`, `types/report.ts`, `types/demo.ts` (**BARU**) - DTO Batch 2.
- `lib/domain/plan.ts` (**BARU**) - `TOPIC_WEIGHTS = [0.10, 0.20, 0.20, 0.20, 0.15, 0.15]` (bobot per **slot posisi**, bukan per topik), `buildPlanTopics()` (selalu 6 topik berbobot, total 1.00), `normalizeWeights()`, `sanitizeDecisionTrace()`, `sanitizeMatchSummary()`, `createSessionSchema`, `generatePlanSchema`, `planGenerationSchema` (**toleran**: 1-12 topik, `matchSummary`/`decisionTrace` boleh kosong).
- `lib/domain/briefing.ts` (**BARU**) - briefing statis 3 bahasa x 3 level (9 kombinasi). **Bukan output LLM** -> nol biaya token.
- `lib/domain/interview.ts` (**BARU**) - `submitAnswerSchema` (1-4.000 char, `idempotencyKey` UUID), `turnNumberSchema` (1..6), `questionGenerationSchema`, `hintGenerationSchema`, `normalizeTone()` (nilai di luar enum -> `'neutral'`).
- `lib/domain/evaluation.ts` (**BARU**) - skema Zod untuk dua jalur penilaian + daftar aspect key & label.

**Prompt**
- `lib/prompts/guard.ts` (**BARU**) - `wrapUntrusted(label, content)` membungkus teks tak tepercaya dengan `<<<LABEL>>> ... <<<END LABEL>>>` + `UNTRUSTED_DATA_RULES`.
- `lib/prompts/generate-plan.ts`, `interviewer.ts`, `eval-content.ts`, `eval-language.ts`, `generate-report.ts`, `hint.ts` (**BARU**) - satu berkas per komponen, semua user data dibungkus delimiter data (CP-12). Prompt evaluator **dilarang** menilai usia, gender, suku, aksen etnis, atau sifat kepribadian (BR-EVAL-006).

**Library inti**
- `lib/scoring/calculator.ts` (**BARU**) - `computeAspectScore()`, `computeWeightedSessionScore()`. **Skor dihitung di kode**, LLM hanya mengembalikan komponen 1-5 per aspek (BR-EVAL-002).
- `lib/verification/quote.ts` (**BARU**) - `verifyQuoteInAnswer()`: normalisasi case + whitespace + tanda baca, lalu cek kutipan benar-benar ada di teks jawaban asli. Tidak terbukti -> `status='dropped'`, dan koreksi `dropped` **tidak pernah** dikirim ke user (BR-EVAL-004).
- `lib/sessions/service.ts` (diperbarui) - `getOwnedSession()`, `findTurn()`, `findAnswerByIdempotencyKey()`, `findAnswerByTurn()`, `findEvaluationStatusByAnswer()`, `buildInterviewState()`.
- `lib/sessions/plan-service.ts` (**BARU**) - `generateSessionPlan()` (LLM + normalisasi + rencana cadangan), `loadPlanSources()`, `toSessionPlanDto()`, `toBriefingDto()`.
- `lib/sessions/advance.ts` (**BARU**) - `generateQuestion()`, `pickNextPlanTopic()`, `createTurn()` (aman terhadap balapan unique index), `advanceSession()` (penyelesaian sesi di giliran 6, follow-up adaptif bila jawaban pendek), `ensureSessionProgress()` (lazy repair + masa tenggang 90 detik).
- `lib/sessions/hint-service.ts` (**BARU**) - `buildFactsList()` (daftar fakta resmi profil) + `filterKnownFacts()` (hanya fakta yang ada di daftar yang boleh lolos) + pemanggilan LLM untuk menyusun kerangka.
- `lib/sessions/abandon.ts` (**BARU**) - lazy check ambang 2 jam, dipanggil sebelum query daftar sesi dan saat membaca state satu sesi (TS-10).
- `lib/evaluation/runner.ts` (**BARU**) - `evaluateAnswer()` (dua jalur paralel, idempoten) + `reapStaleEvaluation()` (evaluasi `evaluating` lebih dari 2 menit diulang).
- `lib/evaluation/dto.ts` (**BARU**) - pemetaan baris database -> DTO.
- `lib/report/builder.ts` (**BARU**) - `buildReport()` (idempoten, tanpa panggilan LLM kedua), `loadReportBundles()`, `buildPronunciationCard()`, `toTurnReviews()`, `upsertLanguageNotes()`.
- `lib/demo/sample.ts` (**BARU**) - fixture statis en-US / de-DE / ja-JP: 6 topik + 6 giliran + laporan. **Nol panggilan AI, nol tulis DB** saat dilayani. `de-DE` dan `ja-JP` memakai `pronunciationCard.prosodyStatus = "not_available"` (prosodi hanya en-US).

**Perangkat & konfigurasi**
- `lib/env.ts` (diperbarui) - `LLM_REASONING_EFFORT` (enum `minimal|low|medium|high`, default `low`); `LLM_TIMEOUT_MS` default 45 detik.
- `lib/providers/llm/openai-compatible.ts` (diperbarui) - mengirim `reasoning_effort` bila env terisi.
- `lib/providers/llm/stub.ts` (diperbarui) - fixture offline untuk keenam komponen baru, supaya `LLM_PROVIDER_MODE=stub` tetap bisa menjalankan seluruh alur tanpa biaya.
- `.env.example` (diperbarui) - `LLM_TIMEOUT_MS=45000`, `LLM_REASONING_EFFORT=low`.
- `package.json` (diperbarui) - script `gate:batch2` dan `db:seed:demo`.
- `scripts/gate-batch2.ts` (**BARU**) - 25 gate API otomatis + `npm run test|lint|build`.
- `scripts/seed-demo-judge.ts` (**BARU**) - menyiapkan akun `DEMO_JUDGE` (idempotent) agar `POST /api/auth/demo` bisa dipakai saat demo.

**Test**
- `tests/scoring.test.ts` (**BARU**, 13 test), `tests/verification-quote.test.ts` (**BARU**, 13 test), `tests/domain-batch2.test.ts` (**BARU**, 19 test), `tests/demo-sample.test.ts` (**BARU**, 7 test) - total suite **16 berkas / 137 test**, semua hijau.

### Acceptance Evidence
- `npm run gate:batch2` -> **passed 28/28** terhadap Supabase + aerolink live (25 gate API + `npm run test` + `npm run lint` + `npm run build`).
  Versi ringkas: `npm run gate:batch2 -- --api-only` -> **passed 25/25**.
  - `GATE 6` rencana: 6 topik, jumlah bobot tepat 1, `decisionTrace.rationaleId` terisi.
  - `GATE 9` enam giliran: `201` instan, `evaluationStatus = "pending"`, `nextTurnPending = true`, waktu respons **1,6-3,2 detik** pada dua kali pengukuran (LLM tidak ada di jalur request).
  - `GATE 10` keenam penilaian mencapai `ready` (skor isi 25-60, skor bahasa 70-95; semua dihitung di kode).
  - `GATE 11` 12 koreksi, seluruhnya `status = "verified"` - **tidak ada** koreksi tanpa verifikasi.
  - `GATE 12` seluruh koreksi terbukti ada di teks jawaban asli (0 tidak-terbukti).
  - `GATE 13` laporan: 2 jalur + skor berbobot + 6 review per giliran + 3 prioritas teratas.
  - `GATE 14` laporan idempoten: panggilan kedua **tidak menambah** panggilan LLM (`ai_runs` komponen `generate-report` tetap 2 -> 2).
  - `GATE 15` idempotensi jawaban: POST pertama `201`, POST kedua `200` dengan `answerId` sama, **1 baris** di database.
  - `GATE 16`/`GATE 17` stop -> `partial` (1 jawaban) dan `abandoned` (0 jawaban).
  - `GATE 18`/`GATE 19` mode simulasi: hint `403`, penilaian `403` dan tidak membocorkan skor/koreksi.
  - `GATE 20` kerangka jawaban memakai fakta profil: 4-5 butir, 8 fakta profil, **0 fakta di luar profil**.
  - `GATE 21` Sesi Contoh publik 3 bahasa tanpa satu pun panggilan LLM; parameter ngawur -> `400`.
  - `GATE 22`/`GATE 23` tanpa sesi -> `401`; sesi milik user lain -> `404` (bukan `403`).
  - `GATE 24` lazy check: tidak ada sesi `in_progress` yang idle > 2 jam.
  - `GATE 25` `ai_runs` metadata-only: tidak ada kolom teks, 88+ baris sukses tercatat (bertambah setiap sesi).
- `npm run test` -> **137/137 hijau** (16 berkas).
- `npm run typecheck` -> bersih. `npm run lint` -> 0 error, 0 warning.

### Dampak ke Sisi Lain (kontrak/wiring)
| ID | Perubahan | Dampak |
|---|---|---|
| `CC-07` | `SubmitAnswerResponse` mendapat field baru `nextTurnPending: boolean`; `nextTurn` **selalu `null`** pada respons `201` | `types/interview.ts`, `SRS_INT_BE.md` §4 (API-INT-003) |

- **FE wajib menyesuaikan alur:** setelah mengirim jawaban, FE **tidak** lagi membaca `nextTurn` dari respons. Ia harus polling `GET /api/sessions/[sessionId]/state` sampai giliran berikutnya muncul (field `nextTurnPending` menandakan hal itu). Ini perubahan perilaku, bukan perubahan nama field.
- `GET /api/sessions/[sessionId]/state` kini bisa **memperbaiki** sesi yang kehilangan giliran (lazy repair, tertunda 90 detik). FE tidak perlu melakukan apa pun khusus, tapi harus siap menampilkan status "menyiapkan pertanyaan".
- `GET /api/demo/sample` bersifat publik dan **tidak** memerlukan login; `POST /api/demo/reset` hanya untuk peran `DEMO_JUDGE`.
- **Nama variabel env tidak berubah.** Yang baru hanya `LLM_REASONING_EFFORT` (opsional, default `low`).

### Known Issues / Next Step
1. **Belum ada deploy ke Vercel.** Semua gate berjalan di `next dev` lokal. `after()` + `maxDuration` + `distDir` sudah disiapkan, tetapi perilaku serverless production harus diuji di preview deployment sebelum demo.
2. **Latensi provider masih tinggi.** `generate-plan` 27-40 detik, `interviewer` 3-7 detik, evaluator 3-15 detik. Batas kuota AI 40/hari masih relevan: satu sesi ≈ 20 panggilan.
3. **`generate-plan` pernah gagal 1 dari ~3 percobaan** sebelum skema dibuat toleran dan rencana cadangan ditambahkan. Perlu pemantauan `ai_runs` berkala.
4. **Kartu pengucapan hanya en-US.** `de-DE` dan `ja-JP` mengembalikan `prosodyStatus = "not_available"` - sesuai batasan Batch 3.
5. **`app/page.tsx` masih placeholder** - halaman depan final adalah milik FE.
6. **Akun juri demo harus di-seed** sebelum demo: `npm run db:seed:demo` + `DEMO_JUDGE_ENABLED=true`.
7. **Langkah berikutnya:** **Batch 3** (`docs/02_BATCH_ROADMAP.md` §6) - Groq STT + Edge TTS (nol dolar), penilaian pengucapan en-US, dan maskot. Semua harus degradasi mulus ke mode teks yang sudah jadi.
---

## [EXEC-009] Penutupan Dokumentasi Batch 1-2: Run Book, Sinkronisasi Env, Status Batch, dan Orientasi Sesi Baru
**Tanggal:** 2026-12-15
**Agen:** BE (Documentation)
**SRS:** `docs/00_SRS_INDEX.md` §5, `docs/02_BATCH_ROADMAP.md` §2-§6, `docs/00_TECH_STACK.md` §4, `AI_RULES.md` §1 & §5
**Status:** Done - 5 artefak dokumentasi dibuat/diperbarui, **tanpa perubahan kode aplikasi**.
**Module:** OPS (Cross-module Documentation)
**Tipe:** Documentation / Knowledge Transfer

### Latar Belakang
Audit terhadap dokumen repo setelah `EXEC-008` menyimpulkan satu hal yang tidak
boleh dibiarkan: **kode Batch 1-2 sudah lengkap dan gate-nya hijau, tetapi
pengetahuan cara menjalankan dan melanjutkan pekerjaan itu tidak tersimpan
di repo dengan benar.** Empat celah nyata:

1. **Tidak ada titik masuk untuk sesi baru.** `AGENTS.md` hanya berisi blok
   auto-generated Next.js. Sesi AI berikutnya tidak akan tahu bahwa Batch 1-2
   selesai, bahwa berikutnya adalah Batch 3, bahwa dev server berjalan di port
   3100, atau bagaimana cara menjalankan gate. Semua itu hanya ada di
   percakapan.
2. **Tabel environment variable di `docs/00_TECH_STACK.md` §4 basi.**
   `LLM_REASONING_EFFORT` - env yang justru menyelamatkan latensi dari 57
   detik ke 10-16 detik - **tidak tercatat** di sana; hanya ada di
   `.env.example` dan `lib/env.ts`. Itu persis risiko yang paling ingin
   dihindari: nama env berubah-ubah antar sesi.
3. **`docs/02_BATCH_ROADMAP.md` tidak menandai batch yang sudah DONE.**
   Prasyarat Batch 3 tertulis "Batch 2 lolos gate" tanpa menyatakan bahwa itu
   sudah terjadi, sehingga sesi baru bisa salah paham soal urutan.
4. **Run book operasional tersebar.** Gateway pooler, kuota gate, timeout gate,
   jebakan `postgres` v4, fail-fast `lib/env.ts`, kebutuhan TTY untuk
   `drizzle-kit`, dan belanja token PowerShell ada di beberapa dokumen
   berbeda - atau tidak ada sama sekali.

Sesi baru seharusnya cukup **membaca**, bukan **mengingat**. Empat celah itu
ditutup di entri ini.

### Keputusan dan Alasan
| Keputusan | Alasan | Alternatif yang dipertimbangkan |
|---|---|---|
| Membuat `docs/03_RUNBOOK.md` sebagai halaman "cara pakai repo ini" | Satu halaman reduces context switch; run book adalah artefak yang paling sering dibutuhkan sesi baru (setup, gate, diagnosis) | Menambahkan semua isi ke `EXECUTION_LOG.md` (terlalu panjang, sulit dicari) -Menyebar di banyak dokumen (mempertahankan masalah yang ada) |
| Menulis run book **tanpa kode** - nol perubahan aplikasi | Entri ini murni knowledge transfer; menyentuh kode berisiko memunculkan regresi tanpa perlu | Sekalian menyederhanakan `scripts/gate-batch*.ts` (di luar scope permintaan user) |
| Menuliskan `AGENTS.md` **di luar marker Next.js** | `next dev` hanya menulis ulang isi antara `<!-- BEGIN:nextjs-agent-rules -->` dan `<!-- END:nextjs-agent-rules -->`; isi di luar marker dipertahankan (diverifikasi di `node_modules/next/dist/server/lib/generate-agent-files.js`, fungsi `upsertAgentRulesBlock`/`upsertManagedBlock`) | Menaruh blok di dalam marker (akan ditimpa `next dev`) - membuat `CLAUDE.md`/`GEMINI.md` (tidak dibaca harness ini) |
| Tabel env §4 dipecah menjadi 5 sub-tabel (Inti / LLM / Suara / Kuota / Demo) | 26 variabel dalam satu tabel membuatnya sulit dibaca; pemelompokan mengikuti "kapan dipakai" sehingga sesi baru tahu mana yang boleh kosong | Satu tabel panjang dengan kolom "Default" (sama saja tapi lebih padat) - mengganti tabel lama dan menambahi Append (duplikasi) |
| Menandai `LLM_REASONING_EFFORT` sebagai **jangan diubah** | Nilai `medium`/`high` menaikkan latensi 3-5x dan melewati `LLM_TIMEOUT_MS`; default `low` yang membuat demo muat | Hanya mencatat "default `low`" tanpa peringatan (bisa diubah diam-diam lalu demo lambat) |
| Env yang belum ada di `lib/env.ts` dipisah ke sub-tabel "Terencana" | `GOOGLE_CLIENT_ID`/`ELEVENLABS_*`/`DEMO_JUDGE_PASSWORD` **belum** dibaca kode; menyatukannya dengan env aktif menyesatkan | Menghapusnya dari dokumen (kehilangan rencana Batch 5) |
| Menambah blok `§0 Status Terkini` di roadmap + kolom Status di §2 | Peta batch tanpa status memaksa sesi baru membaca log panjang untuk tahu posisi sekarang | Hanya menandai di teks paragraf (kurang terlihat saat scan tabel) |
| Tidak menambah entri `EXEC-010` terpisah per dokumen | Satu pekerjaan closure = satu entri, sesuai `AI_RULES.md` §5.1 | Satu entri per dokumen (5 entri untuk satu pekerjaan closure) |

### Routing
Tidak ada perubahan routing. Tidak ada file route handler, schema, service,
prompt, test, atau environment variable yang disentuh. Semua perubahan berada
di layer dokumentasi (`docs/`, `AGENTS.md`).

### Files Changed
- `docs/03_RUNBOOK.md` (**BARU**, 8 seksi) - run book operasional: status
  batch (§0), setup (§1), menjalankan aplikasi (§2), perintah harian (§3),
  menjalankan gate + 5 aturan (§4), 4 kelompok gotcha DB/LLM/script/Windows
  (§5), alur menambah fitur + 8 larangan yang tidak bisa ditawar (§6), tabel
  diagnosis gejala-gejala (§7), riwayat (§8).
- `docs/00_TECH_STACK.md` - §4 diubah dari "Environment Variable (nama
  USULAN)" menjadi "nama FINAL - tidak diubah"; tabel dipecah menjadi §4.1
  Inti, §4.2 LLM, §4.3 Suara, §4.4 Kuota & rate limit, §4.5 Mode demo, §4.6
  Terencana. Semua 26 variabel `lib/env.ts` kini punya baris + kolom default.
  Versi dokumen dinaikkan ke 1.1 dan header "Belum ada source code
  InterviU yang diverifikasi" diganti dengan status faktual (Batch 1-2 gate
  hijau).
- `docs/02_BATCH_ROADMAP.md` - §0 "Status Terkini" baru (tabel batch + bukti +
  commit + catatan belum di-push); §2 Peta Batch diberi kolom Status; §3.1
  tabel env dilengkapi 9 variabel yang sebelumnya hilang (`AUTH_SESSION_TTL_DAYS`,
  `LLM_PROVIDER_MODE`, `LLM_TIMEOUT_MS`, `LLM_REASONING_EFFORT`,
  `LLM_MAX_OUTPUT_TOKENS`, `DEMO_JUDGE_EMAIL`, `RATE_LIMIT_ENABLED`) + catatan
  nama final.
- `AGENTS.md` - blok orientasi 63 baris **di luar** marker Next.js: tautan ke
  7 dokumen yang wajib dibaca, status batch, 4 perintah harian, 8 larangan
  yang tidak bisa ditawar.
- `docs/EXECUTION_LOG.md` - entri `EXEC-009` ini (disisipkan sebagai entri
  append di akhir file).

### Acceptance Evidence
- `docs/03_RUNBOOK.md` bisa dibaca **tanpa** membaca `EXECUTION_LOG.md`: dari
  situ diketahui batch mana yang sudah LULUS, cara start dev server, cara
  menjalankan gate (versi penuh + ringkas + timeout minimum), kenapa gate
  butuh user baru tiap run, dan apa yang harus dicek saat ada gejala error.
- Setiap variabel yang dibaca `lib/env.ts` punya baris di `docs/00_TECH_STACK.md`
  §4 - **26 dari 26** (sebelumnya 16 dari 26).
- `docs/02_BATCH_ROADMAP.md` §0 dan §2 sama-sama menyebut Batch 1 = LULUS
  26/26 dan Batch 2 = LULUS 28/28, dan §6 (Batch 3) sekarang bisa dibaca
  tanpa menebak apakah prasyaratnya sudah terpenuhi.
- `AGENTS.md` memuat pointer ke `docs/03_RUNBOOK.md`; isi marker Next.js
  **tidak berubah** (block `nextjs-agent-rules` dan `nextjs-agent-upgrade`
  tetap persis seperti hasil generator).
- `git status` bersih kecuali `tes-api/` (untracked, disengaja).

### Verification
- `npm run typecheck` -> passed (tidak ada file `.ts`/`.tsx` yang diubah, tetapi
  tetap dijalankan).
- `npm run lint` -> passed (0 error, 0 warning).
- `npm run test` -> **137/137 hijau** (16 berkas).
- `npm run build` -> passed, exit 0.
- Verifikasi marker `AGENTS.md`: isi antara `<!-- BEGIN:nextjs-agent-rules -->`
  dan `<!-- END:nextjs-agent-rules -->` dibandingkan byte-per-byte dengan
  `buildAgentRulesBlock()` di
  `node_modules/next/dist/server/lib/generate-agent-files.js` - identik, jadi
  `next dev` tidak akan menandai file sebagai berubah.
- Gate API **tidak** dijalankan ulang: tidak ada kode aplikasi yang berubah,
  dan gate penuh memakan ~31 panggilan LLM (6-8 menit). Bukti gate tetap
  merujuk ke `EXEC-008` (28/28).

### Skills dan Docs yang Dibaca
- Skill: tidak ada skill domain yang dipakai (pekerjaan dokumentasi murni).
  Tools yang dipakai: `patch` (edit file), `read`, `grep`, `shell`
  (verifikasi env/tes/marker).
- Docs yang dirujuk: `AI_RULES.md` §1, §2.9, §4, §5.1, §5.2 (format entri dan
  aturan jangan berasumsi isi dokumen), `docs/EXECUTION_LOG.md` (`EXEC-001`
  s.d. `EXEC-008`), `docs/00_SRS_INDEX.md` §5, `docs/02_BATCH_ROADMAP.md` §2,
  §3, §4, §5, §6, `docs/00_TECH_STACK.md` §1, §4, `docs/00_CODEBASE.md` §11,
  `lib/env.ts` (26 variabel + aturan fail-fast), `lib/providers/llm/openai-compatible.ts`
  (pemakaian `reasoning_effort` dan `LLM_MAX_OUTPUT_TOKENS`),
  `scripts/gate-batch2.ts` (jumlah gate, reset kuota, identitas user uji),
  `scripts/seed-demo-judge.ts` (perilaku `DEMO_JUDGE_PASSWORD`),
  `node_modules/next/dist/server/lib/generate-agent-files.js` (perilaku
  upsert marker `AGENTS.md`).

### Known Issues / Next Step
1. **Belum ada deploy ke Vercel** - seluruh gate berjalan di `next dev` lokal.
   Perilaku `after()` + `maxDuration` pada serverless production **wajib**
   diuji di preview deployment sebelum demo. Ini batas khas serverless yang
   tidak bisa dibuktikan lokal.
2. **Nilai default env diduplikasi** di `lib/env.ts` dan
   `docs/00_TECH_STACK.md` §4. Sumber kebenaran tetap `lib/env.ts`; kalau
   suatu saat default berubah, **dua tempat** harus diperbarui. Belum ada
   uji otomatis yang memverifikasi tabel ini terhadap Zod schema - kandidat
   test yang murah dan berguna untuk Batch 3.
3. **Commit masih lokal.** Entri ini ditulis sebelum commit-nya dibuat, jadi
   hash-nya ada di `git log`, bukan di dalam dokumen. Push ke `origin`
   (`https://github.com/gloomsgluyy/interviu`) **adalah keputusan pemilik
   repo** dan belum diberikan - jangan push tanpa diminta.
4. **Dokumen FE belum di-update menyeluruh untuk contract change `CC-07`.**
   Yang sudah disesuaikan baru `docs/srs/fe/SRS_INT_FE.md` (FR-INT-FE-002);
   modul FE lain (`SRS_EVAL_FE.md`, `SRS_REP_FE.md`, `SRS_DEMO_FE.md`) masih
   memakai kontrak lama. Penyesuaian menyeluruh adalah pekerjaan pasangan FE,
   bukan BE.
5. **Langkah berikutnya: Batch 3** (`docs/02_BATCH_ROADMAP.md` §6) - Groq STT +
   Edge TTS (nol dolar), penilaian pengucapan `en-US`, dan maskot. Semua
   harus degradasi mulus ke mode teks yang sudah jadi dan hijau. **Belum
   ada kode Batch 3 yang ditulis** - entri ini hanya menutup dokumentasi.

---

## [EXEC-010] Batch 3 — Suara: TTS + STT (Groq/Edge, Nol Dolar), Skema Skor Pengucapan Ditunda
**Tanggal:** 2026-12-15
**Agen:** BE (Implementation)
**SRS:** `docs/srs/be/SRS_SPCH_BE.md` (BR-SPCH-001…005, VR-SPCH-001/002, API-SPCH-001/002), `docs/00_SRS_INDEX.md` §5, `docs/02_BATCH_ROADMAP.md` §6, `docs/00_TECH_STACK.md` §3 & §4
**Status:** Done - 2 endpoint baru, 13 berkas implementasi, 6 berkas test, 1 migrasi, gate **23/23 hijau**
**Module:** SPCH (Suara)
**Tipe:** Implementation BE / Feature

### Latar Belakang
Batch 3 menambahkan lapisan suara ke InterviU: TTS untuk
membacakan pertanyaan interviewer dan tombol "Dengar contoh", STT untuk
mengubah rekaman jawaban menjadi teks yang bisa diedit user, dan penilaian
pengucapan. Batasan yang paling mengikat: **biaya harus nol dolar** dan
**alur teks yang sudah hijau (Batch 1-2) tidak boleh regresi**.

Empat fakta yang ditemukan saat implementasi dan menentukan bentuk
akhirnya:

1. **Azure Pronunciation Assessment tidak bisa dipakai di Batch 3.**
   Endpoint-nya hanya menerima **WAV PCM 16 kHz**, sedangkan rekaman
   browser berformat **WebM/Opus**. Menghubungkannya berarti menambah
   konverter audio di server - dependensi baru plus storage sementara -
   di luar scope batch. Biaya $0.30/jam juga tidak masuk akal untuk
   lomba. Adapter-nya tetap ditulis (dorman) supaya mengisi kunci Azure
   = aktif, tanpa perubahan kode.
2. **Katalog Edge TTS tidak punya `ja-JP-DaichiNeural`** yang dipakai
   SRS. Edge punya `ja-JP-KeitaNeural`; Azure punya `ja-JP-DaichiNeural`.
   Kontrak API tidak berubah, hanya pemetaan voice per penyedia.
3. **Groq/Whisper tidak mengirim `confidence`.** Yang dikirim hanya
   `avg_logprob` dan `no_speech_prob`. Confidence harus diturunkan.
4. **Edge TTS menolak koneksi tanpa token DRM** (`Sec-MS-GEC` v2) dan
   tokennya harus dihitung dengan cara yang **tidak sama** dengan SHA-256
   standar. Ini muncul sebagai "implementasi upstream memakai register
   yang dirotasi di dalam blok 8 ronde".

### Keputusan dan Alasan
| Keputusan | Alasan | Alternatif yang dipertimbangkan |
|---|---|---|
| **K-1 - Pronunciation Assessment ditunda**; adapter Azure tetap ditulis tapi dorman; hasilnya `available: false` + `prosodyStatus: "not_available"` untuk semua bahasa | Format WAV PCM 16 kHz vs WebM/Opus tidak bisa dikonversi tanpa dependensi + storage baru; biaya $0.30/jam tidak sebanding dengan manfaat lomba. Menunda berarti **tidak berbohong**: laporan berbunyi "tidak tersedia", bukan skor 0 | (a) Menambah `ffmpeg`/library konversi audio - menabrak aturan allowlist paket dan menambah storage sementara; (b) Minta user rekam WAV - beban UX tidak diterima user; (c) Mengganti dengan API Azure lain - tetap butuh Azure |
| **K-2 — Edge pakai `ja-JP-KeitaNeural`, Azure (nantinya) `ja-JP-DaichiNeural`** | Katalog Edge **tidak memuat** `ja-JP-DaichiNeural`; memakai nama itu di Edge akan gagal. Verifikasi live: `ja-JP-KeitaNeural` menghasilkan MP3 27 360 byte | Memakai `ja-JP-DaichiNeural` di Edge (gagal), memakai voice lain di kedua penyedia (kontrak voice berubah), memakai voice netral gender-netral (tidak ada di katalog Edge) |
| **K-3 - `GROQ_API_KEY` terisi, `AZURE_SPEECH_KEY`/`AZURE_SPEECH_REGION` kosong** | Semua keputusan diambil tanpa akun Azure, sesuai permintaan pemilik repo. Rantai Azure -> Edge membuat jalur Azure tidak pernah dipakai di free tier | Mengaktifkan akun Azure (berbayar, dan butuh keputusan pemilik repo) |
| **K-4 — Rencana Batch 3 ditulis sebagai file nyata `docs/04_BATCH3_PLAN.md`** | "Terdokumentasi semua" adalah syarat Batch 3; keputusan harus bisa dibaca ulang tanpa membuka percakapan | Hanya di percakapan (hilang saat sesi berganti) |
| **R-1 - TTS dulu, STT setelah** | TTS lebih murah dan lebih mudah diverifikasi (fmt MP3 bisa dicek byte-per-byte); STT butuh fixture audio | Bersamaan (dua variabel baru sekaligus, debugging lebih sulit) |
| **R-2 — Adapter Azure (TTS + STT + pronunciation) ditulis sekarang meski dorman** | Mengisi kunci Azure = aktif, tanpa perubahan kode. Menunda penulisan adapter berarti Batch 5 harus mengulang pekerjaan | Menulis adapter nanti (risiko "kunci terisi tapi adapter belum ada") |
| **R-3 — Pre-flight `npm run speech:smoke`** | Mendeteksi provider mati dalam ~10 detik, jauh lebih murah daripada gate penuh | Langsung gate penuh (gate penuh 6-8 menit) |
| **R-4 - "Audio tidak pernah disimpan" dijaga secara teknis** | Pernyataan di dokumen bisa dilanggar tanpa konsekuensi; penjaga otomatis tidak bisa | Hanya dokumen (janji yang tidak diverifikasi) |
| **R-5 - Tidak menjanjikan skor pengucapan di proposal** | K-1. Janji yang tidak bisa ditepati = kredibilitas rusak | Menjanjikan dengan "coming soon" (tetap risiko reputasi) |
| **R-6 — Tiap fase ditutup `typecheck && lint && test` hijau; gate menyertakan regresi mode teks** | Konsistensi dengan Batch 1-2; regresi mode teks adalah risiko #1 dari fitur suara | Hanya gate API (regresi teks bisa lolos) |
| **Cache TTS in-memory per pengguna** (TTL 1 jam, maks 200 entri, kunci SHA-256 teks+bahasa+tujuan+user) | Edge tidak menagih kuota, jadi cache mainly berguna saat kunci Azure diisi. In-memory = tidak ada storage, tidak ada kolom DB | Cache di DB (butuh kolom blob - melanggar aturan "audio tidak disimpan"), cache browser (server tidak bisa pakai) |
| **Env baru `QUOTA_USER_SPEECH_SECONDS_PER_DAY` (default 900)** | Tanpa batas per pengguna, satu akun bisa menghabiskan seluruh kuota global harian Groq (28.800 detik) dan mematikan STT untuk semua pengguna | Tidak ada batas per user (single point of failure), batas per-IP (bypass dengan account lain) |
| **Confidence STT = `e^(avg_logprob) * (1 - no_speech_prob)`, dibatasi 0..1** | Groq tidak mengirim confidence; dari dua nilai yang tersedia itulah turunan paling dekat. Doku menyebutkannya eksplisit sebagai **heuristik**, bukan probabilitas kalibrasi | Mengembalikan 0 (tidak informatif), mengarang angka (berbohong), memakai `no_speech_prob` saja (mengabaikan keyakinan akustik) |
| **Pencatatan kuota memakai `::int` cast eksplisit** | Parameter numerik *untyped* (OID 0) dibandingkan secara leksikografis oleh PostgreSQL - `"11" > "10000000"` benar secara leksikografis. Pola yang sama sudah dipakai kuota lain (`lib/quota/usage.ts`) | Parameter tanpa cast (kuota ditolak jauh sebelum batasnya - bug yang sudah pernah terjadi di Batch 1) |
| **Endpoint Edge TTS dicatat sebagai *unofficial* di dokumen ini** | `docs/00_TECH_STACK.md` §3 mewajibkan paket/endpoint di luar allowlist dicatat beserta alasannya **sebelum** dipakai | Diam-diam memakai (melanggar aturan repo), mematikan Edge (TTS butuh Azure berbayar) |
| **Tidak ada paket npm baru** | `WebSocket` bawaan Node 24 (undici) ternyata bisa mengirim header kustom (`Origin`, `User-Agent`, `Cookie`) - sudah dibuktikan terhadap server penangkap lokal. Yang tidak tersedia hanya **typing** untuk opsi `headers`, jadi bentuk socket ditulis manual di `lib/providers/tts/edge.ts` | `ws` / `edge-tts` (di luar allowlist, ukuran dependensi), `fetch` (WebSocket tidak didukung), undici `WebSocket` dengan cast types (setara dengan manual, tapi lebih rapuh) |
| **Migrasi `drizzle/0003_batch3_speech.sql`: `pronunciation_results.answer_id` jadi nullable** | Penilaian pengucapan terjadi **sebelum** jawaban dikirim (audio masih di tangan user), jadi baris `answers` belum ada. Penautan dilakukan belakangan lewat `linkPronunciationToAnswer()` | Menunda penilaian sampai jawaban tersimpan (user kehilangan feedback instan), membuat tabel terpisah (kompleksitas tanpa manfaat) |

### Routing
| Jenis | Route / Endpoint | File | Akses |
|---|---|---|---|
| BARU | `POST /api/speech/tts` | `app/api/speech/tts/route.ts` | auth + consent |
| BARU | `POST /api/speech/transcribe` | `app/api/speech/transcribe/route.ts` | auth + consent |
| DIUBAH | `GET /api/health` | `app/api/health/route.ts` | public |
| DIUBAH | `POST /api/sessions/[sessionId]/turns/[turnNo]/answer` | `app/api/sessions/[sessionId]/turns/[turnNo]/answer/route.ts` | auth + consent |

Detail kontrak:

- `POST /api/speech/tts` - JSON `{ text (1..1200), targetLang, purpose }` ->
  **binary `audio/mpeg`** (bukan envelope JSON), header `X-Speech-Provider`
  (`azure|edge`) dan `X-Speech-Cache` (`HIT|MISS`). Galat: `400
  VALIDATION_ERROR`, `401 UNAUTHENTICATED`, `429 RATE_LIMITED` /`429
  QUOTA_EXCEEDED`, `502 PROVIDER_UNAVAILABLE`. Rate limit 20/10 menit untuk
  `pronunciation_example`, 60/10 menit untuk `question`.
- `POST /api/speech/transcribe` - multipart `audio` (<= 4 MB, allowlist
  `audio/webm|ogg|wav|mp4|x-m4a`), `sessionId`, `turnNo`, `targetLang`,
  `assessPronunciation` -> `200 { transcript, language, confidence,
  pronunciation }`. Galat: `400`, `401`, `404 NOT_FOUND` (sesi milik user
  lain), `413 PAYLOAD_TOO_LARGE`, `429`, `502 PROVIDER_UNAVAILABLE`.

Rantai penyedia: **TTS** Azure -> Edge -> `502`; **STT** Groq -> Azure ->
`502`. Azure hanya dipanggil kalau `isConfigured()` (kunci terisi), jadi
free tier Azure F0 tidak tersentuh pada kondisi normal.

### Files Changed
- `types/speech.ts` (**BARU**) - DTO bersama: `TranscribeResponseDTO`,
  `PronunciationResultDTO`, `TtsRequest`, `SpeechProviderError`.
- `lib/providers/tts/types.ts` (**BARU**) - `TextToSpeechProvider` +
  `TtsProviderError`.
- `lib/providers/tts/voices.ts` (**BARU**) - SSML builder (rate -10%, pitch
  -2%), pemetaan voice per bahasa + per penyedia (K-2), estimasi durasi MP3.
- `lib/providers/tts/edge-drm.ts` (**BARU**) - pembuat token `Sec-MS-GEC` v2.
  Transliterasi **verbatim** dari implementasi upstream (`rany2/edge-tts`):
  fungsi SHA-256-nya **bukan** SHA-256 standar (register dirotasi di dalam
  blok 8 ronde), konstanta upstream punya typo `0xcd2e1a0a` (benar
  `0xcd2e1e0a`), dan perkalian 32-bit wajib `Math.imul`. Diuji byte-per-byte
  di `tests/speech-edge-drm.test.ts`.
- `lib/providers/tts/edge.ts` (**BARU**) - adapter Edge TTS via WebSocket
  (undici). Bentuk socket ditulis manual (`EdgeSocket`) karena undici tidak
  memberi typing untuk opsi `headers`.
- `lib/providers/tts/azure.ts` (**BARU**) - adapter Azure Neural via REST
  (dorman; `isConfigured()` false selama kunci kosong).
- `lib/providers/tts/index.ts` (**BARU**) - rantai Azure -> Edge -> `502
  PROVIDER_UNAVAILABLE`.
- `lib/providers/stt/types.ts` (**BARU**) - `SpeechToTextProvider`.
- `lib/providers/stt/groq.ts` (**BARU**) - Groq Whisper
  `whisper-large-v3-turbo` + `deriveConfidence` (heuristik).
- `lib/providers/stt/azure.ts` (**BARU**) - Azure AI Speech (dorman).
- `lib/providers/stt/index.ts` (**BARU**) - rantai Groq -> Azure -> `502`.
- `lib/providers/pronunciation/types.ts`, `azure.ts`, `index.ts` (**BARU**) -
  adapter Azure Pronunciation Assessment (dorman, K-1) + hasil `not_available`
  yang jujur.
- `lib/speech/audio.ts` (**BARU**) - validasi MIME + batas 4 MB + pesan yang
  mengarahkan ke mode teks.
- `lib/speech/quota.ts` (**BARU**) - bucket kuota suara (per user/hari,
  global/hari, global/bulan) + `assertSpeechQuotaAvailable` (cek sebelum
  memanggil penyedia) + `consumeSpeechQuota` (pencatatan atomik).
- `lib/speech/tts-cache.ts` (**BARU**) - cache TTS in-memory per pengguna.
- `lib/speech/pronunciation.ts` (**BARU**) - `linkPronunciationToAnswer()`
  untuk menautkan baris `pronunciation_results` ke jawaban yang dikirim
  belakangan.
- `app/api/speech/tts/route.ts`, `app/api/speech/transcribe/route.ts`
  (**BARU**) - dua route handler.
- `app/api/health/route.ts` (DIUBAH) - `tts` = Edge **atau** Azure
  terkonfigurasi; `stt` = Groq atau Azure; `pronunciation` = Azure saja.
- `app/api/sessions/[sessionId]/turns/[turnNo]/answer/route.ts` (DIUBAH) -
  menautkan `pronunciation_results.answer_id` di background work.
- `lib/db/schema.ts` (DIUBAH) - `pronunciation_results` diperluas: 17 kolom,
  3 index, 3 FK.
- `lib/quota/usage.ts` (DIUBAH) - `QuotaColumn` + `speech_seconds`;
  `incrementUsageCounter` diekspor dengan `dateWib` opsional.
- `lib/env.ts` (DIUBAH) - `QUOTA_USER_SPEECH_SECONDS_PER_DAY` (default
  900).
- `drizzle/0003_batch3_speech.sql` + `drizzle/meta/0003_snapshot.json` +
  `drizzle/meta/_journal.json` (**BARU**/DIUBAH) - migrasi sudah **diterapkan
  ke database live**.
- `tests/fixtures/sample-speech.webm` (**BARU**) - fixture audio PD
  (WebM/Opus, 24 detik, Inggris) + `tests/fixtures/README.md` berisi
  SHA-256 `2858D658BC17746630DB758621EA68FCB4728451901D99BFC89FFD43169F6ED9`.
- `tests/speech-edge-drm.test.ts`, `tests/speech-audio.test.ts`,
  `tests/speech-stt.test.ts`, `tests/speech-tts.test.ts`,
  `tests/speech-cache-pronunciation.test.ts`, `tests/speech-guardrails.test.ts`
  (**BARU**) - 6 berkas test.
- `scripts/speech-smoke.ts` (**BARU**) - pre-flight probe (R-3).
- `scripts/gate-batch3.ts` (**BARU**) - gate keluar 20 pemeriksaan API + 3
  (test/lint/build).
- `docs/04_BATCH3_PLAN.md` (**BARU**) - rencana Batch 3 + keputusan terkunci
  (K-4).
- `docs/00_SRS_INDEX.md`, `docs/00_TECH_STACK.md`, `docs/02_BATCH_ROADMAP.md`,
  `docs/03_RUNBOOK.md`, `docs/srs/be/SRS_SPCH_BE.md` + 5 SRS BE lain,
  `AGENTS.md` - status & kontrak disinkronkan.

### Acceptance Evidence
- `GET /api/health` -> `providers.stt = "configured"`,
  `providers.tts = "configured"`, `providers.pronunciation =
  "not_configured"` (Azure kosong) - jujur, tidak menyamar siap.
- TTS 3 bahasa -> `200`, `Content-Type: audio/mpeg`, MP3 valid
  (frame sinkron MPEG), `X-Speech-Provider: edge`.
- TTS permintaan identik -> `X-Speech-Cache: MISS` lalu `HIT`, byte
  identik - satu panggilan penyedia saja.
- TTS teks 1201 karakter -> `400 VALIDATION_ERROR` "Teks maksimal 1200
  karakter."
- TTS tanpa login -> `401 UNAUTHENTICATED`.
- STT WebM/Opus -> `200`, transkrip terisi, `confidence = 0.845`
  (>= 0.65), `language = "en-US"`.
- STT berkas > 4 MB -> `413 PAYLOAD_TOO_LARGE` "Rekaman terlalu besar
  (maksimal 4 MB). Silakan kirim jawaban lewat teks."
- STT MIME `text/plain` -> `400 VALIDATION_ERROR` "Format audio tidak
  didukung. Silakan gunakan input teks."
- STT tanpa login -> `401 UNAUTHENTICATED`.
- STT dengan `sessionId` milik pengguna lain -> `404 NOT_FOUND`
  (bukan 403).
- STT `assessPronunciation=true` pada `de-DE` **dan** `en-US` -> `200`,
  `available = false`, `prosodyStatus = "not_available"`, **tidak ada**
  field `score` (bukan 0, bukan error).
- STT dengan rekaman rusak -> `502 PROVIDER_UNAVAILABLE` "Layanan suara
  sedang tidak tersedia. Anda tetap dapat melanjutkan dengan mode teks."
- **Setelah 502, mode teks tetap hidup**: `POST .../turns/1/answer` ->
  `201` + `nextTurnPending = true`.
- Tidak ada audio tersimpan: 0 kolom audio/recording/blob/waveform di
  `information_schema`, tabel `pronunciation_results` kosong.
- Penghitung kuota suara naik: per-user, global harian, dan global bulanan.
- Kuota habis -> `429 QUOTA_EXCEEDED`; rate limit -> `429 RATE_LIMITED`
  setelah 20 permintaan.
- `npm run speech:smoke` -> 6/6 langkah lolos (token DRM, TTS 3 bahasa,
  transkripsi Groq, status adapter).

### Verification
- `npm run typecheck` -> passed.
- `npm run lint` -> passed (0 error, 0 warning).
- `npm run test` -> **178/178 hijau** (22 berkas).
- `npm run build` -> passed, exit 0.
- `npm run speech:smoke` -> **6/6** langkah lolos.
- `GATE_BASE=http://localhost:3100 npm run gate:batch3` -> **23/23 hijau**
  (20 pemeriksaan API + test + lint + build), log:
  `Gate 1..20` + `GATE test/lint/build`.
- Verifikasi token DRM: token hasil `lib/providers/tts/edge-drm.ts`
  dibandingkan byte-per-byte dengan acuan upstream
  (`salt 1341169920000000006A5AA1D4EAFF4E9FB37E23D68491D6F4`, token
  `723A6EBC411B23BB-...-1090DD267`) - identik.
- Verifikasi katalog Edge live: `en-US-AndrewNeural` (11.232 byte),
  `de-DE-ConradNeural` (15.984 byte), `ja-JP-KeitaNeural` (17.424 byte);
  `ja-JP-DaichiNeural` **tidak ada** di katalog Edge (K-2).
- Verifikasi Groq live: transkripsi 683-705 ms dari fixture WebM/Opus.
- Migrasi `0003_batch3_speech` **diterapkan ke database live**.

### Skills dan Docs yang Dibaca
- Skill: tidak ada skill domain yang dipakai. Tools: `patch`, `read`,
  `grep`, `shell`, `execute`.
- Docs yang dirujuk: `AI_RULES.md` §1, §2.9, §4, §5.1, §5.2 (format entri),
  `docs/00_SRS_INDEX.md` §4-§5, `docs/02_BATCH_ROADMAP.md` §6,
  `docs/00_TECH_STACK.md` §1, §3, §4, §6, `docs/00_CODEBASE.md` §10, §11,
  `docs/03_RUNBOOK.md`, `docs/srs/be/SRS_SPCH_BE.md`,
  `docs/srs/be/SRS_OPS_BE.md`, `docs/srs/fe/SRS_SPCH_FE.md`,
  `docs/EXECUTION_LOG.md` (`EXEC-001`…`EXEC-009`), `docs/01_PRD.md` §3.7,
  `lib/env.ts`, `lib/quota/usage.ts`, `lib/db/schema.ts`,
  `scripts/gate-batch2.ts`.

### Known Issues / Next Step
1. **Tidak ada skor pengucapan.** K-1 - adapter ada tapi dorman. Kalau
  Competition membutuhkan skor, keputusan berikutnya: konverter audio
   server-side ATAU rekam WAV di client. Keduanya di luar Batch 3.
2. **Endpoint Edge TTS unofficial.** Protokol hasil reverse engineering;
   kalau berubah, TTS ikut mati - mode teks tetap hidup. Mitigasi: Azure
   sebagai primer begitu kunci diisi.
3. **Setiap permintaan Groq ditagih minimal 10 detik** - rekaman pendek
   tetap menghabiskan 10 detik kuota. Kuota global harian (28.800 detik)
   mengasumsikan ini.
4. **Kuota suara belum tampil di FE.** `GET /api/usage` (Batch 4) belum
   melaporkan kuota suara.
5. **Cache TTS in-memory** hilang saat instance di-restart - wajar,
   cache bukan sumber kebenaran.
6. **Belum ada komponen FE** (mikrofon, `MediaRecorder`, pemutar audio) -
   pekerjaan pasangan FE. Repo ini berisi backend.
7. **Langkah berikutnya: Batch 4** (HOME, SET, CAR + SYS) - boleh
   paralel. Maskot (MASC) tetap 100% pekerjaan FE.
8. **Commit lokal, belum di-push.** `main` sudah 4 commit di depan
   `origin/main`; push adalah keputusan pemilik repo.

---

## [EXEC-011] Batch 4 — Retensi & Polesan: Beranda, Riwayat Cursor, Pengaturan, Hard Delete, Arah Karier
**Tanggal:** 2026-12-15
**Agen:** BE (Implementation)
**SRS:** `docs/srs/be/SRS_HOME_BE.md` (BR-HOME-001/002, VR-HOME-001, API-HOME-001/002/003), `docs/srs/be/SRS_SET_BE.md` (BR-SET-001, VR-SET-001, API-SET-001…005), `docs/srs/be/SRS_CAR_BE.md` (BR-CAR-001, VR-CAR-001, API-CAR-001), `docs/00_SRS_INDEX.md` §5 & §10, `docs/02_BATCH_ROADMAP.md` §7, `docs/05_BATCH4_PLAN.md`
**Status:** Done - 7 route handler (6 baru + 1 di-upgrade), 12 berkas domain/service/type baru, 1 berkas test, 1 skrip gate, 1 dokumen rencana, gate **26/26 hijau**
**Module:** HOME, SET, CAR (SYS tetap Pending - FE)
**Tipe:** Implementation BE / Feature + Contract Change (`CC-08`, `CC-09`, `CC-10`)

### Latar Belakang
Batch 4 menutup tiga hal yang biasanya diabaikan tapi menentukan
retensi pengguna: **beranda** yang bisa langsung dipakai, **riwayat** sesi
yang bisa dicari & dihapus, **pengaturan & privasi** yang memberi kendali
atas data sendiri, dan **arah karier** untuk pengguna yang belum punya
lowongan (F-JOB-05).

Audit awal terhadap kode yang ada menemukan empat ketidaksesuaian antara
SRS dan implementasi:

1. **`GET /api/sessions` (API-HOME-002) tidak memenuhi BR-HOME-002.**
   Implementasi Batch 2 memakai offset sederhana (`limit` default 20),
   tanpa filter, tanpa skor, dan menarik baris penuh. Itu bukan
   "cursor pagination" seperti yang diminta SRS, dan tidak pernah bisa
   menyaring riwayat per bahasa/status.
2. **`DELETE /api/sessions/[sessionId]` (API-HOME-003) belum ada.**
3. **Modul `SET` dan `CAR` belum punya kode sama sekali** - `lib/privacy/`,
   `lib/career/`, dan seluruh route-nya masih kosong.
4. **Kuota suara belum pernah dilaporkan** di respons mana pun (temuan
   `EXEC-010` butir 4).

Batch 4 ternyata **tidak butuh migrasi database**: seluruh cascade & `ON DELETE SET NULL`
yang dibutuhkan sudah ada di skema (Batch 1).

### Keputusan dan Alasan
| Keputusan | Alasan | Alternatif yang dipertimbangkan |
|---|---|---|
| **K-5 — `app/error.tsx` & `app/not-found.tsx` TIDAK dibuat** | Keduanya adalah halaman FE (UI kit + maskot adalah pasangan FE). BE membuat file itu berarti menabrak batas ownership dan mengambil desain yang belum diputuskan | Membuatnya "biar lengkap" (menabrak batas), menunda seluruh Batch 4 (menunda pekerjaan yang tidak bergantung) |
| **K-6 — `GET /api/me/export` dibuat sebagai API ID baru `API-SET-005`** | Roadmap §7.3 mewajibkan `lib/privacy/export.ts` (ekspor data untuk halaman Privasi). Kontrak lama tidak berubah - ini **penambahan** endpoint, dicatat sebagai Contract Change aditif. Registri wiring naik 43 → 44 | Menempelkan ekspor ke `GET /api/me/settings` (membuat respons pengaturan membengkak & membocorkan bentuk data), tidak membuat ekspor sama sekali (menggagalkan BR-SET-001) |
| **K-7 — `GET /api/sessions` di-upgrade ke cursor pagination** | BR-HOME-002 eksplisit meminta cursor. Cursor `(created_at, id)` stabil walau data baru masuk di tengah scroll, berbeda dari offset yang bisa melompat-lompat. `limit` 1..30 (default 10) membatasi ukuran halaman | Offset pagination (sudah ada, tapi tidak memenuhi SRS & melompat-lompat), keyset tanpa base64 (cursor jadi panjang & mudah rusak di URL) |
| **K-8 — `defaultTargetLang` & `defaultMode` disimpan di tabel `profiles`; `name` & `preferredUiLang` di `users`** | Preferensi default jadi bagian profil yang sudah diekstrak dari CV, bukan preferensi widget. `PATCH /api/me/settings` melakukan **upsert** baris profil (aman karena ada unique index `profiles_user_unique`) sehingga tidak butuh migrasi | Tabel preferensi baru (migrasi + join tambahan), simpan di `users` (mencampur profil dengan preferensi tampilan) |
| **K-9 — Pencabutan persetujuan MEMPERBARUI baris consent terakhir** (`status` → `revoked`, `revokedAt` diisi, `version` dipertahankan), bukan menyisipkan baris baru | `hasConsent()` membaca baris terbaru. Menyisipkan baris baru berisiko menyisakan dua baris dengan `created_at` identik sehingga status jadi ambigu. Mempertahankan `version` membuat pengguna tetap bisa melihat versi kebijakan yang ia setujui | Menyisipkan baris baru (riwayat Versions membingungkan), menghapus baris (menghapus bukti persetujuan yang pernah diberikan) |
| **K-10 — Hapus sesi cascade 6 tabel turunan, tapi `documents` & `job_postings` TETAP ada dengan `session_id` di-set `NULL`** | Turn/answer/evaluation/correction/pronunciation/report adalah turunan sesi - tidak berguna tanpa sesi. Dokumen & lowongan adalah **aset pengguna** yang berdiri sendiri; menghapus berarti pengguna kehilangan CV-nya karena menghapus satu sesi | Hapus semuanya (data pengguna hilang tanpa sengaja), soft delete (menambah status & jalur kode untuk tabel yang tidak perlu) |
| **K-11 — `HomeSummaryDTO.quota` & `UsageSummaryDTO` tambah `speechSecondsUsed` & `speechSecondsLimit`** | Menutup temuan `EXEC-010` butir 4. Perubahan **aditif** - field lama tidak berubah, jadi FE lama tetap jalan | Tidak melaporkan kuota suara (pengguna tidak tahu sisa jatah suara), mengganti field lama (merusak FE) |
| **R-7 — Hapus akun memakai konfirmasi persis `"HAPUS"` (case-sensitive)** | Kata kunci yang harus diketik adalah penalti ringan yang tetap harus diketik pengguna untuk mencegah penghapusan tidak sengaja, tanpa perlu modal berlapis | Konfirmasi biasa (`?confirm=true`) (kurang aman), tanpa konfirmasi (berbahaya) |
| **R-8 — Hard delete menghapus baris `users`; cascade menangani seluruh tabel anak** | Satu baris yang dihapus = tidak ada data pribadi yang tersisa. Tabel `ai_runs` & `audit_events` sudah punya `ON DELETE SET NULL`, jadi jejak operasional tetap ada tanpa terhubung ke orangnya | Hapus tabel per tabel (lambat, rawan tabel terlewat), soft delete (bertentangan dengan hard delete yang diminta) |
| **R-9 — Audit `account.deleted` ditulis dengan `actorId: null`, `resourceId: null`, metadata redacted** | Jejak audit tidak boleh menjadi jalan samping untuk menyimpan identitas orang yang menghapus akunnya | Menyimpan `actorId` (audit jadi PII - justru merusak tujuan hard delete) |
| **R-10 — Tidak ada migrasi database di Batch 4** | Semua cascade & `SET NULL` sudah ada. Menambah migrasi hanya menambah risiko pada skema yang sudah terpakai Batch 1-3 | Menambah kolom/kolom baru (migrasi live + snapshot drizzle, tanpa kebutuhan nyata) |
| **R-11 — `GET /api/sessions` hanya memilih kolom yang dipakai** | `plan_json` & `decision_trace_json` itu besar; membawanya ke daftar riwayat boros dan lambat | `select *` (cepat ditulis, lambat & boros) |
| **R-12 — `matchedFacts` difilter DI KODE terhadap fakta profil yang ada** | Model sering menulis fakta yang sebenarnya tidak ada di CV ("pengalaman tim"). Kalau lewat begitu saja, produk berbohong tentang CV pengguna - padahal "koreksi tidak pernah dikirim tanpa verifikasi" adalah aturan repo. Pencocokan per token (containment, minimal 4/3 karakter) + teks yang dipakai adalah **fakta asli profil** | Percaya output model (risiko mengarang fakta), prompting ketat saja (tidak menjamin - model tetap bisa mengarang) |
| **R-13 — `id` & `rationaleId` saran dibuat di kode, bukan dari model** | Menjamin unik & bisa dipakai FE sebagai key React tanpa validator tambahan | Minta id dari model (bisa duplikat / format tidak stabil) |
| **R-14 — Saran karier lewat `runStructuredJson()` (satu pintu LLM)** | Semua panggilan LLM harus lewat `lib/providers/llm/gateway.ts`. Prompt membungkus CV dengan `wrapUntrusted` supaya isi CV diperlakukan sebagai data, bukan instruksi | Panggil penyedia LLM langsung di route (melanggar aturan "satu pintu LLM" & Observable) |
| **R-15 — Rate limit 10 permintaan / 10 menit per pengguna untuk saran karier** | Endpoint ini memanggil LLM berbayar; tanpa batas, satu akun bisa menghabiskan kuota 40 panggilan/hari hanya dengan mengulang tombol | Tanpa rate limit (1 tombol = 1 panggilan AI) |

### Routing
| Jenis | Route / Endpoint | File | Akses |
|---|---|---|---|
| BARU | `GET /api/home/summary` | `app/api/home/summary/route.ts` | auth + consent |
| DIUBAH | `GET /api/sessions` | `app/api/sessions/route.ts` | auth + consent |
| BARU | `DELETE /api/sessions/[sessionId]` | `app/api/sessions/[sessionId]/route.ts` | auth + consent |
| BARU | `GET /api/me/settings` | `app/api/me/settings/route.ts` | auth |
| BARU | `PATCH /api/me/settings` | `app/api/me/settings/route.ts` | auth |
| BARU | `POST /api/me/consent/revoke` | `app/api/me/consent/revoke/route.ts` | auth |
| BARU | `DELETE /api/me` | `app/api/me/route.ts` | auth (role `LEARNER`) |
| BARU | `GET /api/me/export` | `app/api/me/export/route.ts` | auth |
| BARU | `POST /api/career/suggestions` | `app/api/career/suggestions/route.ts` | auth + consent + rate limit |

Detail kontrak:

- `GET /api/home/summary` -> **200** `{ activeSession, scoreTrend,
  topLanguageNotesCount, quota }`. `quota` berisi `dateWib` (WIB), kuota
  sesi/AI/suara. `activeSession` = sesi `in_progress` terbaru (lazy check
  `markAbandonedSessions` dijalankan lebih dulu, jadi sesi idle > 2 jam
  tidak muncul sebagai "Lanjutkan"). `scoreTrend` = 10 laporan terakhir,
  dibalik menjadi kronologis. Galat: `401 UNAUTHENTICATED`,
  `500 INTERNAL_ERROR`.
- `GET /api/sessions?cursor&limit&targetLang&status` -> **200**
  `{ items: SessionListItemDTO[], nextCursor: string | null }`.
  `limit` 1..30 (default 10). Cursor = base64url `createdAt|id`.
  `limit` di luar rentang / cursor rusak -> `400 VALIDATION_ERROR`.
- `DELETE /api/sessions/[sessionId]` -> **200** `{ deleted: true, id }`.
  Sesi milik user lain -> `404 NOT_FOUND` (bukan 403). Galat:
  `401`, `404`, `500`.
- `GET /api/me/settings` -> **200** `UserSettingsDTO` (termasuk
  `consent.status` & `consent.version`). `PATCH /api/me/settings` -> **200**
  `UserSettingsDTO`; body kosong -> `400 VALIDATION_ERROR`;
  `name` < 2 karakter -> `400 VALIDATION_ERROR`.
- `POST /api/me/consent/revoke` -> **200** `{ status: "revoked" }`.
  Setelahnya endpoint AI -> `403 CONSENT_REQUIRED`.
- `DELETE /api/me` -> **200** `{ deleted: true }`.
  `confirmationText` selain persis `"HAPUS"` -> `400 VALIDATION_ERROR` +
  `fieldErrors.confirmationText`. `DEMO_JUDGE` -> `403 FORBIDDEN`.
- `GET /api/me/export` -> **200** JSON seluruh data pengguna
  (`account`, `consents`, `documents`, `profiles`, `jobPostings`,
  `languageNotes`, `sessions`, `turns`, `answers`, `evaluations`,
  `corrections`, `pronunciationResults`, `reports`, `aiRuns`).
  **Tidak pernah** memuat `password_hash`, token sesi, atau kunci API.
- `POST /api/career/suggestions` -> **200**
  `{ isEstimation: true, disclaimerId, suggestions[2..3] }`.
  `matchedFacts` tiap saran tidak pernah kosong dan selalu berisi fakta yang
  benar-benar ada di profil. `sampleJobSummary` minimal 30 karakter.
  Profil milik user lain -> `404 NOT_FOUND`. Galat lain:
  `400`, `401`, `403 CONSENT_REQUIRED`, `429 QUOTA_EXCEEDED` /
  `429 RATE_LIMITED`, `502 EVALUATION_INVALID_OUTPUT` /
  `502 PROVIDER_UNAVAILABLE`.

### Files Changed
- `types/home.ts` (**BARU**) - `HomeSummaryDTO`, `HomeQuotaDTO`,
  `HomeScoreTrendItemDTO`, `HomeActiveSessionDTO`, `SessionListItemDTO`
  (superset `SessionSummaryDTO`).
- `types/settings.ts` (**BARU**) - `UserSettingsDTO`, `UpdateAccountRequest`,
  `DeleteAccountRequest`, `ConsentRevokeResponse`, `AccountDeleteResponse`.
- `types/career.ts` (**BARU**) - `CareerSuggestionsDTO`,
  `CareerSuggestionItem`, `CareerSuggestionsRequest`.
- `lib/domain/pagination.ts` (**BARU**) - `encodeCursor`/`decodeCursor`
  (base64url `createdAt|id`), `normalizeLimit`, `LIST_LIMIT_DEFAULT = 10`,
  `LIST_LIMIT_MAX = 30`.
- `lib/domain/settings.ts` (**BARU**) - skema Zod `updateAccountSchema` &
  `deleteAccountSchema`, `DELETE_CONFIRMATION_TEXT = "HAPUS"`.
- `lib/domain/career.ts` (**BARU**) - `collectProfileFacts`,
  `matchProfileFact`, `sanitizeCareerSuggestions`, skema keluaran 2..3 item,
  `CAREER_DISCLAIMER_ID`.
- `lib/prompts/career-suggestions.ts` (**BARU**) - system prompt + prompt
  pengguna; CV dibungkus `wrapUntrusted` supaya diperlakukan sebagai data.
- `lib/career/suggestions.ts` (**BARU**) - orkestrasi CAR: fakt profil ->
  prompt -> `runStructuredJson` -> sanitasi DTO.
- `lib/home/summary.ts` (**BARU**) - perakitan ringkasan beranda (sesi
  aktif, tren skor kronologis, jumlah catatan bahasa, kuota).
- `lib/sessions/list.ts` (**BARU**) - query daftar sesi cursor pagination
  (hanya memilih kolom yang dipakai, tanpa `plan_json`).
- `lib/privacy/export.ts` (**BARU**) - `exportUserData` +
  `buildAccountExport`; `passwordHash` tidak pernah ikut.
- `lib/privacy/purge.ts` (**BARU**) - `purgeUserAccount`, `PURGED_TABLES`
  (14 tabel), `ANONYMIZED_TABLES` (`ai_runs`, `audit_events`).
- `app/api/home/summary/route.ts`, `app/api/me/settings/route.ts`,
  `app/api/me/consent/revoke/route.ts`, `app/api/me/route.ts`,
  `app/api/me/export/route.ts`, `app/api/career/suggestions/route.ts`,
  `app/api/sessions/[sessionId]/route.ts` (**BARU**) - 7 route handler.
- `app/api/sessions/route.ts` (DIUBAH) - GET di-upgrade ke cursor
  pagination + filter `targetLang`/`status`; POST (buat sesi) tidak berubah.
- `lib/auth/session.ts` (DIUBAH) - `revokeConsent` kini memperbarui baris
  consent terakhir (K-9), bukan menyisipkan baris baru.
- `lib/quota/usage.ts` (DIUBAH) - `UsageSummary` tambah
  `speechSecondsUsed` & `speechSecondsLimit` (K-11).
- `types/health.ts` (DIUBAH) - `UsageSummaryDTO` ikut tambah 2 field yang
  sama supaya tipe server & FE sinkron.
- `scripts/gate-batch4.ts` (**BARU**) - gate keluar 23 pemeriksaan API +
  `test`/`lint`/`build`.
- `tests/domain-batch4.test.ts` (**BARU**) - 19 unit test logika murni
  (cursor, validasi pengaturan, pencocokan fakta karier, sanitasi ekspor).
- `docs/05_BATCH4_PLAN.md` (**BARU**) - rencana Batch 4 + keputusan terkunci
  (K-5…K-11, R-7…R-13).
- `package.json` (DIUBAH) - skrip `gate:batch4`.
- `docs/00_SRS_INDEX.md` (DIUBAH) - registri wiring 44 API ID, status
  `Verified` untuk HOME/SET/CAR, `API-SET-005` baru, ADR `CC-08`/`CC-09`/
  `CC-10`, dan ringkasan status wiring.
- `docs/srs/be/SRS_HOME_BE.md`, `SRS_SET_BE.md`, `SRS_CAR_BE.md` (DIUBAH) -
  status `Implemented`, catatan keputusan terkunci, checklist implementasi.
- `docs/srs/fe/SRS_HOME_FE.md`, `SRS_SET_FE.md`, `SRS_CAR_FE.md` (DIUBAH) -
  **catatan kontrak dari BE** (CC-08/09/10). Status FE tetap `Pending` -
  halaman FE belum dikerjakan pasangan FE.
- `docs/srs/be/SRS_AUTH_BE.md`, `SRS_DOC_BE.md`, `SRS_PROF_BE.md`,
  `SRS_JOB_BE.md`, `SRS_OPS_BE.md` (DIUBAH) - **koreksi status usang**:
  header masih menulis "verifikasi runtime tertunda karena `DATABASE_URL`
  belum diisi", padahal gate Batch 1 sudah hijau (`EXEC-007`, 26/26).
  Sekarang: "gate **26/26** hijau `EXEC-007`".
- `docs/00_SRS_INDEX.md` §4 (DIUBAH) - kolom "Status BE" pada tabel modul
  disinkronkan untuk semua modul (sebelumnya hanya `SPCH` yang terisi).
- `docs/02_BATCH_ROADMAP.md`, `docs/03_RUNBOOK.md`, `AGENTS.md` (DIUBAH) -
  status batch, perintah baru, gotcha, diagnosis.

### Acceptance Evidence
- `GET /api/home/summary` -> `200`, `quota.dateWib = "2026-12-15"`,
  `scoreTrend` terisi, `topLanguageNotesCount` numerik, kuota sesi/AI/suara
  semua terbaca.
- `GET /api/home/summary` tanpa login -> `401 UNAUTHENTICATED`.
- `GET /api/sessions` -> `200`, `items` berisi sesi milik user saja,
  `nextCursor` ada di payload.
- `GET /api/sessions?limit=0` -> `400 VALIDATION_ERROR` "Parameter limit
  harus antara 1 sampai 30."
- `GET /api/sessions?cursor=rusak` -> `400 VALIDATION_ERROR` "Cursor tidak
  valid. Muat ulang daftar dari halaman pertama."
- `GET /api/sessions?status=completed` -> hanya sesi `completed`;
  `?status=draft` -> kosong; `?targetLang=de-DE` -> hanya sesi Jerman.
- `GET /api/sessions?limit=1` -> `200` dengan 1 item + `nextCursor`;
  halaman kedua -> 1 item **berbeda** (tidak ada id duplikat).
- `DELETE /api/sessions/[id]` milik user lain -> `404 NOT_FOUND` (bukan 403).
- `DELETE /api/sessions/[id]` milik sendiri -> `200 { deleted: true, id }`.
- Setelah sesi dihapus, `turns`, `answers`, `evaluations`, `corrections`,
  `pronunciation_results`, `reports` = **0 baris** untuk id turunan sesi itu.
- `GET /api/me/settings` -> `200` + `consent.status` terisi.
- `PATCH /api/me/settings` -> `200`, nilai tersimpan (dicek lewat GET
  berikutnya). `PATCH` dengan `name: "R"` -> `400 VALIDATION_ERROR`.
- `GET /api/me/export` -> `200`, memuat `account` + `sessions` + `documents`;
  pencarian teks mentah untuk `passwordHash`/`password_hash`/`tokenHash`
  -> **nihil**.
- `POST /api/career/suggestions` -> `200`, `isEstimation = true`,
  `disclaimerId` terisi, **3 saran**, setiap saran punya `matchedFacts`
  tidak kosong dan `sampleJobSummary` >= 30 karakter.
- `POST /api/career/suggestions` dengan `profileId` milik user lain ->
  `404 NOT_FOUND` (bukan 403).
- `POST /api/me/consent/revoke` -> `200 { status: "revoked" }`.
- Setelah pencabutan, `POST /api/sessions` -> `403 CONSENT_REQUIRED`
  "Kamu harus menyetujui kebijakan privasi dan penggunaan AI terlebih dahulu."
- `DELETE /api/me` dengan `confirmationText: "hapus"` -> `400
  VALIDATION_ERROR` + `fieldErrors.confirmationText`.
- `DELETE /api/me` dengan `confirmationText: "HAPUS"` -> `200
  { deleted: true }`.
- Setelah hard delete, 13 tabel milik user (users, auth_sessions, consents,
  documents, profiles, job_postings, language_notes, sessions, answers,
  reports, pronunciation_results, usage_counters, ai_runs) = **0 baris**.
- `ai_runs` & `audit_events` tetap ada dengan `user_id`/`actor_id` **NULL**
  (jejak metadata bertahan tanpa terhubung ke orangnya).
- Cookie sesi ikut terhapus: permintaan berikutnya -> `401 UNAUTHENTICATED`.

### Verification
- `npm run typecheck` -> passed.
- `npm run lint` -> passed (0 error, 0 warning).
- `npm run test` -> **197/197 hijau** (23 berkas).
- `npm run build` -> passed, exit 0 (`NEXT_DIST_DIR=.next-gate`).
- `GATE_BASE=http://localhost:3100 npm run gate:batch4` -> **26/26 hijau**
  (23 pemeriksaan API + `test` + `lint` + `build`).
- Gate memakai **1 panggilan LLM** (saran karier) terhadap model live -
  keluarannya lolos sanitasi fakta (3 saran, semua `matchedFacts` terisi).
- Bukti tambahan dari unit test: 19 test Batch 4 menutup cursor
  round-trip + charset base64url, `limit` di luar rentang, cursor rusak,
  `confirmationText` case-sensitive + `fieldErrors`, body `PATCH` kosong,
  pencocokan token fakta, fakta karangan yang dibuang, batas 3 saran, dan
  keystroke `passwordHash` pada ekspor.

### Temuan Selama Gate (jujur)
- Run gate **pertama** gagal di langkah PERSIAPAN dengan
  `400 VALIDATION_ERROR` "Nama minimal 2 karakter." - bukan bug Batch 4,
  melainkan efek samping: `POST /api/auth/register` dibatasi 10 permintaan
  / 15 menit per IP, dan gate sudah mendaftarkan akun beberapa kali.
  Perbaikan: gate membersihkan bucket `auth:register:*` di
  `rate_limit_buckets` sebelum mendaftarkan akun uji. Dicatat sebagai
  gotcha di `docs/03_RUNBOOK.md` §5.6.
- Run gate **kedua** gagal karena `corrections`, `pronunciation_results`,
  dan `reports` tidak mengembalikan `id` (SQL `insert` tanpa `returning
  id`), sehingga cascade tidak bisa diverifikasi per-id. Perbaikan: ketiga
  `insert` memakai `returning id` dan gate memeriksa **id** turunan, bukan
  cuma jumlah baris per sesi.

### Skills dan Docs yang Dibaca
- Skill: tidak ada skill domain yang dipakai. Tools: `patch`, `read`,
  `grep`, `shell`, `execute`.
- Docs yang dirujuk: `AI_RULES.md` §1, §2, §4, §5.1, §5.2,
  `docs/00_SRS_INDEX.md` §4-§5 & §10, `docs/02_BATCH_ROADMAP.md` §7,
  `docs/03_RUNBOOK.md`, `docs/05_BATCH4_PLAN.md`,
  `docs/srs/be/SRS_HOME_BE.md`, `docs/srs/be/SRS_SET_BE.md`,
  `docs/srs/be/SRS_CAR_BE.md`, `docs/srs/fe/SRS_HOME_FE.md`,
  `docs/srs/fe/SRS_SET_FE.md`, `docs/srs/fe/SRS_CAR_FE.md`,
  `docs/EXECUTION_LOG.md` (`EXEC-001`…`EXEC-010`), `docs/00_CODEBASE.md` §3.5
  & §11, `docs/00_TECH_STACK.md` §3, `lib/db/schema.ts`, `lib/http.ts`,
  `lib/auth/session.ts`, `lib/quota/usage.ts`, `scripts/gate-batch3.ts`.

### Known Issues / Next Step
1. **`GET /api/sessions` berubah dari offset ke cursor** (CC-08). FE yang
   masih menyimpan `offset`/`page` harus pindah ke `nextCursor`. Sudah
   dicatat di `docs/srs/fe/SRS_HOME_FE.md`.
2. **Halaman FE belum ada.** `use-home`, `use-settings`, `use-career`,
   halaman `/home`, `/history`, `/settings`, `/privacy`, `/career`, dan
   `app/error.tsx` + `app/not-found.tsx` (K-5) adalah pekerjaan pasangan FE.
   `SRS_HOME_FE`, `SRS_SET_FE`, `SRS_CAR_FE` tetap `Pending`.
3. **Ekspor data belum streaming.** JSON dirakit di memori; untuk akun
   berhistori besar ukurannya bisa besar. Batas praktik InterviU (300 sesi
   per peserta) masih aman.
4. **`sampleJobSummary` minimal 30 karakter** agar langsung bisa dikirim
   ke `POST /api/job-postings` (VR-JOB-001). Ringkasan lebih pendek
   ditolak sebagai keluaran tidak valid.
5. **Saran karier bisa gagal dengan `502 EVALUATION_INVALID_OUTPUT`** bila
   model menulis fakta yang tidak ada di CV sehingga tersisa < 2 saran
   setelah disaring. Itu perilaku yang jujur, bukan bug.
6. **Kuota AI 40 panggilan/hari per user** tetap menjadi pembatas; gate
   memakai 1 panggilan saja, jadi aman dijalankan berulang.
7. **Commit lokal, belum di-push.** `main` sudah 5 commit di depan
   `origin/main`; push adalah keputusan pemilik repo.
8. **Langkah berikutnya: Batch 5 (stretch)** atau penyempurnaan FE -
   hanya bila waktu tersisa. `API-AUTH-003` (sandbox `DEMO_JUDGE`) dan
   `API-AUTH-007` (OAuth Google) masih belum `Verified`.

---

## EXEC-012 (17 Des 2026) — Aktivasi Juri Demo, Flag --play Smoke Suara, Sanitasi Aksara Asing LLM, dan Verifikasi API-AUTH-003

### Status / Kondisi
- **Pekerjaan**:
  1. Aktivasi akun juri demo (`DEMO_JUDGE_ENABLED=true`, password `juri12345`, seeding via `scripts/seed-demo-judge.ts`).
  2. Implementasi verifikasi otomatis sandbox juri di `scripts/gate-demo-judge.ts` (6/6 lulus) dan pembaruan registri `API-AUTH-003` -> `Verified`.
  3. Penambahan flag `--play` pada `scripts/speech-smoke.ts` agar berkas sintesis suara MP3 dapat didengar langsung pada OS lokal tanpa melanggar guardrail non-retensi audio.
  4. Implementasi modul sanitasi aksara non-Latin `lib/llm/sanitize.ts` dan pencegahan kontaminasi Hanzi/CJK/Sirilik/Hangul pada field Bahasa Indonesia (`explanationId`, `feedback`, `decisionNote`, `summaryId`, `topPriorities`, `rationaleId`, `sampleJobSummary`).
  5. Penguatan prompt guardrail di `lib/prompts/guard.ts` (`INDONESIAN_TEXT_RULES`) ke seluruh system prompt (`eval-language`, `eval-content`, `interviewer`, `generate-plan`, `generate-report`, `career-suggestions`).
  6. Penyempurnaan log gateway LLM pada kegagalan skema JSON (`SCHEMA_MISMATCH`).
- **Prasyarat**: Batch 1-4 lulus gate; database Supabase aktif; dev server Next.js aktif di port 3100.
- **Hasil gate**:
  - `gate:demo` -> **6/6 lolos**.
  - `npm run speech:smoke -- --play` -> **6/6 lolos**, file audio diputar.
  - `npm test` -> **204/204 lolos** (24 berkas).
  - Status registri `docs/00_SRS_INDEX.md` naik menjadi **43/44 Verified** (tersisa hanya `API-AUTH-007` Google OAuth yang memarkir kredensial).

### Files Changed
- `.env.local` + `.env.example` (DIUBAH) - `DEMO_JUDGE_ENABLED=true`, `DEMO_JUDGE_PASSWORD=juri12345`.
- `scripts/speech-smoke.ts` (DIUBAH) - opsi `--play` untuk menyimpan sementara ke temporary OS dan memutar audio menggunakan default media player (`cmd /c start`, `open`, `xdg-open`).
- `lib/llm/sanitize.ts` (**BARU**) - `sanitizeIndonesianText`, `sanitizeIndonesianArray`, `hasUnexpectedForeignScript` untuk memfilter aksara Hanzi/CJK, Sirilik, Hangul, dsb., dengan opsi `allowJapanese` saat target bahasa sesi adalah `ja-JP`.
- `tests/sanitize.test.ts` (**BARU**) - 7 unit test untuk pembersihan token asing pada teks Bahasa Indonesia.
- `lib/prompts/guard.ts` (DIUBAH) - `INDONESIAN_TEXT_RULES` aturan aksara Latin baku pada teks Indonesia.
- `lib/prompts/eval-language.ts`, `lib/prompts/eval-content.ts`, `lib/prompts/interviewer.ts`, `lib/prompts/generate-plan.ts`, `lib/prompts/generate-report.ts`, `lib/prompts/career-suggestions.ts` (DIUBAH) - mengadopsi `INDONESIAN_TEXT_RULES`.
- `lib/evaluation/runner.ts`, `lib/domain/plan.ts`, `lib/sessions/advance.ts`, `lib/report/builder.ts`, `lib/domain/career.ts` (DIUBAH) - sanitasi diterapkan pada seluruh field teks penjelasan Bahasa Indonesia.
- `lib/providers/llm/gateway.ts` (DIUBAH) - penambahan diagnosa log warning saat terjadi ketidaksesuaian skema JSON.
- `scripts/gate-demo-judge.ts` (**BARU**) - skrip verifikasi otomatis akun sandbox juri demo.
- `package.json` (DIUBAH) - script `gate:demo`.
- `docs/00_SRS_INDEX.md` (DIUBAH) - `API-AUTH-003` menjadi `Verified`, total `Verified` 43/44.

### Acceptance Evidence
- `POST /api/auth/demo` -> `200` role `DEMO_JUDGE`, email `demo@interviu.local`, sesi login aktif.
- `GET /api/auth/me` -> `200` identitas juri terkonfirmasi.
- `POST /api/demo/reset` -> `200` sandbox juri berhasil direset ke data sesi contoh.
- `DELETE /api/me` dengan sesi juri -> `403 FORBIDDEN` (akun juri dilindungi dari hard delete).
- `POST /api/auth/login` dengan `demo@interviu.local` + `juri12345` -> `200` berhasil login via form password.
- `POST /api/auth/login` dengan password salah -> `401 UNAUTHENTICATED`.
- `npm run speech:smoke -- --play` -> memproduksi file MP3 valid di temp OS dan membukanya otomatis.
- Teks evaluasi, jejak keputusan, catatan pewawancara, saran karier, dan ringkasan laporan tersaring bersih dari karakter Hanzi, Hangul, atau Sirilik tanpa merusak format kalimat atau tanda baca.
- `tests/speech-guardrails.test.ts` tetap hijau (5/5 lolos, tidak ada audio yang bocor ke penyimpanan permanen/basis data).

### Verification
- `npm run typecheck` -> passed.
- `npm run lint` -> passed (0 error, 0 warning).
- `npm run test` -> **204/204 hijau** (24 berkas test).
- `npm run gate:demo` -> **6/6 lolos**.
- `npm run speech:smoke` -> **6/6 lolos**.

### Known Issues / Next Step
1. **API-AUTH-007 (Google OAuth)**: Satu-satunya endpoint yang belum `Verified` dari 44 API ID karena menunggu kredensial Google Cloud client ID & secret dari pemilik proyek.
2. **Push ke origin**: Seluruh pekerjaan tersimpan rapi di lokal branch `main` menunggu arahan pemilik repo.

---

## EXEC-013 (17 Des 2026) — Ketahanan LLM Multi-Attempt, Timeout Budget Serverless, Ekstraksi Core Evaluasi, dan Gate Golden Set 3 Bahasa (FR-OPS-BE-005 / RK-02)

### Status / Kondisi
- **Pekerjaan**:
  1. **Ketahanan LLM Gateway (`lib/providers/llm/gateway.ts`)**:
     - Penambahan percobaan ke-3: primary polos -> fallback + repair -> fallback polos tanpa repair.
     - Penerapan total timeout budget (`LLM_TOTAL_TIMEOUT_MS = 50.000 ms`) agar rangkaian retry tidak melewati batas `maxDuration = 60` pada route Next.js serverless.
     - Diagnosa kunci `zodIssuePath` pada metadata `ai_runs` saat `SCHEMA_MISMATCH`.
  2. **Transparansi Sumber Rencana (`planSource`)**:
     - Penambahan field opsional `planSource?: "llm" | "fallback"` pada `SessionPlanDTO` (`types/plan.ts`), `SessionPlanPayload` (`lib/db/schema.ts`), dan `toSessionPlanDto` (`lib/sessions/plan-service.ts`) tanpa merusak kontrak FE yang ada.
  3. **Ekstraksi Inti Evaluasi Murni (`lib/evaluation/core.ts`)**:
     - Memisahkan pipeline inferensi + penskalaan skor + verifikasi kutipan (`verifyQuoteInAnswer`) + sanitasi Bahasa Indonesia dari akses basis data.
     - Dipakai bersama oleh runner background (`lib/evaluation/runner.ts`) dan harness pengujian kualitas.
  4. **Resiliensi Skema Domain Evaluator (`lib/domain/evaluation.ts`)**:
     - Preprocessor toleran pada `contentEvaluationSchema` dan `languageEvaluationSchema` yang secara otomatis membungkus aspek saat model mengembalikan format flattened (`{ grammar, vocabulary, ... }` langsung di root) dan batas feedback hingga 1000 karakter.
  5. **Golden Set 3 Bahasa (`scripts/golden-set/`)**:
     - Penyusunan berkas uji autentik untuk siswa SMK / fresh graduate Indonesia: `en-US.json`, `de-DE.json`, `ja-JP.json` (masing-masing 7 kasus: teknis kuat, tenses/wortstellung/keigo, false friends/kasus/partikel, jawaban lemah kontras konten, etiket Siezen vs Duzen / Ore, dan rencana karier).
     - Seluruh kutipan error yang ditanam terbukti secara statis verbatim ada di teks jawaban via `tests/golden-set-fixtures.test.ts` (12/12 uji passing).
  6. **Harness Gate Golden Set (`scripts/gate-golden-set.ts`)**:
     - Menjalankan evaluasi tanpa memotong kuota harian pengguna (`userId = null`).
     - Mengukur Recall, Drop Rate (proxy halusinasi), Score Contrast, Hard-fail bias guardrail, dan kebocoran aksara asing.
  7. **Penetapan Ambang Kelulusan de-DE & ja-JP (`docs/srs/be/SRS_OPS_BE.md` §191)**:
     - Menutup status open issue `[ISI]` dengan nilai batas terukur berdasarkan hasil baseline.
- **Hasil gate**:
  - `gate:golden-set` -> **LULUS SEMUA BAHASA (en-US, de-DE, ja-JP)**.
    - `en-US`: Recall 75-100%, DropRate 0.0%, Kontras 40 pt, Guardrail AMAN.
    - `de-DE`: Recall 92-100%, DropRate 0-5.3%, Kontras 35-45 pt, Guardrail AMAN.
    - `ja-JP`: Recall 87.5-100%, DropRate 0-5.3%, Kontras 25-35 pt, Guardrail AMAN.
  - `npm test` -> **217/217 lolos** (25 berkas test).
  - `npm run typecheck` & `npm run lint` -> **100% hijau**.

### Files Changed
- `lib/env.ts` (DIUBAH) - `LLM_TOTAL_TIMEOUT_MS` default 50.000 ms.
- `.env.example` (DIUBAH) - dokumentasi `LLM_TOTAL_TIMEOUT_MS`.
- `docs/00_TECH_STACK.md` (DIUBAH) - pencatatan variabel `LLM_TOTAL_TIMEOUT_MS`.
- `lib/providers/llm/types.ts` (DIUBAH) - opsi `timeoutMs` pada `LLMCallOptions`.
- `lib/providers/llm/openai-compatible.ts` (DIUBAH) - membaca `timeoutMs` dinamis per panggilan.
- `lib/providers/llm/gateway.ts` (DIUBAH) - 3 attempts + total timeout budget guard + detail `SCHEMA_MISMATCH`.
- `types/plan.ts` (DIUBAH) - `planSource?: "llm" | "fallback"` pada `SessionPlanDTO`.
- `lib/db/schema.ts` (DIUBAH) - `planSource` pada `SessionPlanPayload`.
- `lib/sessions/plan-service.ts` (DIUBAH) - penandaan sumber `llm` vs `fallback`.
- `lib/domain/evaluation.ts` (DIUBAH) - normalisasi preprocessor untuk flattened aspects dan panjang feedback.
- `lib/evaluation/core.ts` (**BARU**) - modul evaluasi inti independen dari database.
- `lib/evaluation/runner.ts` (DIUBAH) - mengadopsi `runCoreEvaluation` dari core.
- `scripts/golden-set/en-US.json` (**BARU**) - 7 fixture kasus wawancara Bahasa Inggris.
- `scripts/golden-set/de-DE.json` (**BARU**) - 7 fixture kasus wawancara Bahasa Jerman.
- `scripts/golden-set/ja-JP.json` (**BARU**) - 7 fixture kasus wawancara Bahasa Jepang.
- `tests/golden-set-fixtures.test.ts` (**BARU**) - 12 unit test integritas statis kutipan error fixture.
- `tests/llm-gateway.test.ts` (DIUBAH) - pengujian 3 attempts gateway dan isolasi perbaikan prompt.
- `scripts/gate-golden-set.ts` (**BARU**) - skrip CLI gate evaluasi golden set.
- `package.json` (DIUBAH) - script `gate:golden-set`.
- `docs/srs/be/SRS_OPS_BE.md` (DIUBAH) - FR-OPS-BE-005 status `Implemented` dan penutupan `[ISI]` §191.
- `docs/03_RUNBOOK.md` (DIUBAH) - dokumentasi perintah `gate:golden-set`.

## EXEC-014 (24 Des 2026) - STT Opsional Session/Turn, Simpan Hasil Pengucapan, dan Perbaikan Speech Tester (VR-SPCH-001)

### Status / Kondisi
- **Pekerjaan**:
  1. **`sessionId` dan `turnNo` menjadi opsional pada `POST /api/speech/transcribe`**:
     - Sebelumnya `sessionId` dan `turnNo` keduanya wajib, sehingga pengujian suara mandiri (cek mikrofon, transkrip di luar giliran) tidak bisa dilakukan.
     - Sekarang `sessionId` opsional; `turnNo` opsional **hanya** bila `sessionId` disertakan. Bila `sessionId` ada, giliran tetap divalidasi dan kepemilikan sesi tetap diperiksa.
     - Isolasi tenant dipertahankan: sesi milik pengguna lain dijawab `404 NOT_FOUND`, bukan `403`.
  2. **Penyimpanan hasil pengucapan jadi bersyarat**:
     - Baris `pronunciationResults` hanya ditulis bila ada konteks sesi (`sessionId` + `turnNo` valid). Audio tetap tidak pernah disimpan (BR-SPCH-004).
  3. **`public/speech-tester.html`**:
     - Galat kini dibaca dari bentuk envelope BE (`err?.error?.message`), sebelumnya hanya pesan polos.
     - `MediaRecorder.start(250)` agar potongan WebM/Opus langsung dapat didekode.
     - Penjaga ukuran payload: rekaman di bawah 200 byte ditolak dengan pesan jelas, bukan mengirim audio kosong.
  4. **`docs/srs/be/SRS_SPCH_BE.md` VR-SPCH-001** diselaraskan dengan perilaku baru.
- **Dampak**:
  - Tidak ada perubahan breaking untuk klien yang sudah mengirim `sessionId` + `turnNo`.
  - Klien yang hanya ingin transkrip bebas kini bisa memanggil endpoint tanpa konteks sesi.

### Files Changed
- `app/api/speech/transcribe/route.ts` (DIUBAH) - `sessionId`/`turnNo` opsional + simpan `pronunciationResults` bila konteks sesi ada.
- `docs/srs/be/SRS_SPCH_BE.md` (DIUBAH) - VR-SPCH-001 selaras dengan kontrak opsional.
- `public/speech-tester.html` (BARU) - tester STT mandiri: parsing envelope galat, `MediaRecorder.start(250)`, penjaga payload minimum.

---

## EXEC-015 (24 Des 2026) — Monorepo FE+BE: Satu Repo, Satu Aplikasi, Satu Project Vercel (K-MONO-01)

### Status / Kondisi
- **Pekerjaan:**
  1. **Penggabungan FE dan BE ke satu repo** (`git merge --no-ff fe-local/main`):
     - Repo FE (`frontend/interviu`, HEAD `e2e922c`) digabung ke repo BE di branch `feat/monorepo-merge` dengan merge base `0c5a745`.
     - 37 file konflik diselesaikan manual. **Aturan resolusi**: `types/*.ts`, `lib/utils.ts`, `drizzle.config.ts`, `docs/srs/be/*` → **BE menang** (BE pemilik kontrak DTO); `app/layout.tsx`, `app/globals.css`, `docs/srs/fe/*` → **FE menang**; file config → union manual; `docs/EXECUTION_LOG.md` → versi BE jadi kanonik + `docs/EXECUTION_LOG_FE.md` terpisah untuk log FE; `DESIGN.md` → versi FE, versi BE diarsipkan ke `docs/archive/DESIGN_BASELINE_v1_BE.md`; `AGENTS.md` → versi BE.
     - Normalisasi line-ending: 162 file working tree diubah ke LF (`core.autocrlf=true` membuat patch tool gagal match).
  2. **Batch 5 — adaptasi FE ke kontrak DTO BE** (`types/` jadi satu sumber kebenaran):
     - Typecheck turun dari **60 error → 0 error** tanpa mengubah satu pun bentuk DTO.
     - Alias kompatibilitas ditambahkan di `types/` (bukan tipe duplikat): `ApiErrorDetail`, `ApiErrorResponse`, `PaginatedList`, `ApiClientError` (`types/api.ts`); `CreateDocumentPasteRequest` (`types/document.ts`); `InterviewTurnDTO`, `AnswerHintDTO` (`types/interview.ts`); `PracticeLevel` (`types/plan.ts`); `TargetLang`, `InterviewMode` (`types/profile.ts`).
     - `lib/demo/sample-sessions.ts` (duplikat FE) **dihapus**; `hooks/use-demo.ts` memakai `getSampleSession` dari `lib/demo/sample.ts` (BE) — satu sumber fixture.
     - `app/page.tsx` (placeholder BE) **dihapus** karena bentrok rute `/` dengan `app/(public)/page.tsx` (FE).
     - `lib/env.ts` jadi **Proxy lazy** (validasi env baru jalan saat property pertama diakses, bukan saat import) dan `lib/db/index.ts` jadi **Proxy lazy** untuk `db`/`sql` — supaya `next build` di Vercel tidak gagal tanpa env var terisi.
     - `USE_STUB_BE` jadi **opt-in** (`process.env.NEXT_PUBLIC_USE_STUB_BE === "true"`), default backend sungguhan.
     - Polling giliran berikutnya: BE menjawab `201` duluan dengan `nextTurnPending: true`, jadi FE polling `GET /api/sessions/[id]/state` tiap 1–2 detik (maks 60 percobaan ± 72 detik) lewat helper `waitForNextTurn` di `hooks/use-interview.ts`.
  3. **Arah repo:** repo kerja dipindah ke `https://github.com/blop666/interviu-full.git`. Repo lama `gloomsgluyy/interviu` menjadi `upstream` (read-only) — tidak pernah menjadi target push.
- **Dampak:**
  - Tidak ada CORS (FE dan BE same-origin di satu aplikasi), cookie `interviu_session` aman tanpa `SameSite=None`.
  - Mismatch DTO FE↔BE hilang secara struktural, bukan karena disiplin manual.
  - Satu project Vercel, satu domain `*.vercel.app`, satu set environment variable.

### Files Changed
- `types/api.ts`, `types/document.ts`, `types/interview.ts`, `types/plan.ts`, `types/profile.ts` (DIUBAH) - alias kompatibilitas agar FE bisa memakai kontrak BE tanpa menduplikasi tipe.
- `hooks/use-interview.ts` (DIUBAH) - stub state DTO (`level`, `charCount`, `evaluationStatus`, `nextTurnPending`, `sessionStatus`) + helper `waitForNextTurn`.
- `app/(app)/room/[sessionId]/page.tsx` (DIUBAH) - `tips` jadi `EtiquetteTipDTO[]`, polling giliran berikutnya, `handleStop` memetakan `completed`/`partial` ke `/report`.
- `app/(app)/practice/page.tsx`, `app/(app)/briefing/[sessionId]/page.tsx`, `app/(public)/contoh/page.tsx`, `components/prof/ProfileReviewCard.tsx`, `components/report/ReportDashboardView.tsx`, `hooks/use-demo.ts`, `hooks/use-documents.ts`, `hooks/use-home.ts`, `hooks/use-language-notes.ts`, `hooks/use-plan.ts`, `hooks/use-profile.ts`, `lib/demo/stub-report.ts` (DIUBAH) - penyesuaian FE ke bentuk DTO BE.
- `lib/api-client.ts` (DIUBAH) - `USE_STUB_BE` opt-in berbasis string persis `"true"`.
- `lib/env.ts`, `lib/db/index.ts` (DIUBAH) - validasi env & koneksi DB jadi lazy agar build tanpa env var tidak gagal.
- `lib/demo/sample-sessions.ts` (DIHAPUS), `app/page.tsx` (DIHAPUS) - duplikat fixture & placeholder rute yang bentrok.
- `.gitignore` (DIUBAH) - `/tes-api/` (probe lokal, tidak boleh masuk git) dan `/frontend/` (duplikat FE lama).
- `docs/00_CODEBASE.md`, `docs/00_PROJECT_CONTEXT.md` (DIUBAH) - keputusan K-MONO-01 dan aturan kontrak bersama yang diperbarui.
- `docs/03_RUNBOOK.md`, `docs/02_BATCH_ROADMAP.md`, `AGENTS.md` (DIUBAH) - remote aktif `origin` = `blop666/interviu-full`, `upstream` = `gloomsgluyy/interviu` (read-only).
- `package.json` (DIUBAH) - field `repository` menunjuk `blop666/interviu-full`.

### Acceptance Evidence
- `npm run typecheck` -> **0 error** (sebelumnya 60 error pada merge mentah).
- `npm run lint` -> passed (0 error, 0 warning).
- `npm test` -> **227/227 hijau** (27 berkas test: 25 BE + 2 FE).
- `npm run build` -> passed, exit 0; 16 halaman statis + 39 route BE ter-register.
- Audit wiring FE↔BE: **34 path FE, 0 MISS** — setiap `apiRequest` FE punya route BE yang cocok.
- Struktur akhir: 353 file terlacak, 39 `app/api/**/route.ts`, 16 halaman FE, 16 hook, 44 komponen `.tsx`, 15 berkas `types/`, 32 berkas test.

### Verification
- `npm run typecheck` -> 0 error.
- `npm run lint` -> 0 error, 0 warning.
- `npm test` -> 227/227 (27 berkas).
- `npm run build` -> passed, exit 0.
- Audit path API (skrip `map3.cjs`): 34 path FE -> 0 MISS terhadap 39 route BE.
- Scan marker konflik (`<<<<<<<`, `=======`, `>>>>>>>`) -> bersih di seluruh repo.
- Backup pra-merge BE: `Lomba IDN/_backup/interviu-BE-premerge-20261224-1341.zip` (9,41 MB, 1104 entri) — terverifikasi.

### Known Issues / Next Step
1. **5 route BE belum dipakai FE**: `/api/health`, `/api/usage`, `/api/me/export`, `/api/corrections/{correctionId}/report`, dan `GET /api/language-notes` (FE memakai path dengan query string, jadi pemetaan skrip menandainya tidak terpakai). `POST /api/corrections/{id}/report` sudah dipakai `hooks/use-evaluation.ts`. Sisanya adalah endpoint operasional/export yang belum punya tombol UI.
2. **`API-AUTH-007` (Google OAuth)** tetap terblokir: butuh `GOOGLE_CLIENT_ID` + `GOOGLE_CLIENT_SECRET` dari pemilik repo; BE belum punya route `POST/GET /api/auth/google` dan FE belum punya tombol Google.
3. **Skema DB belum dimigrasi ke PostgreSQL produksi** — deploy Vercel ditunda sampai smoke test backend tuntas.
4. **Deploy Vercel belum dijalankan**: butuh project Vercel + seluruh env var wajib (`DATABASE_URL`, `AUTH_SECRET`, `LLM_*`, `GROQ_API_KEY`, `AZURE_SPEECH_*`, `QUOTA_*`, `DEMO_JUDGE_*`, `NEXT_PUBLIC_USE_STUB_BE=false`).
5. **Fitur lowongan live diparkir** dari MVP (butuh sumber data lowongan yang andal; alur "tempel lowongan manual" masih dipakai).
6. Smoke test end-to-end (register → upload CV → profil → lowongan → sesi → plan → briefing → 6 giliran → report) belum dijalankan pada merge ini.
7. Entri berikutnya: **EXEC-016**.

---

## EXEC-016 (24 Des 2026) - Optimasi Round-Trip DB, Perbaikan Regresi HTTP 500 `timestamptz`, dan Gate Batch 2 25/25

### Status / Kondisi
- **Pekerjaan:**
  1. **Diagnosis bottleneck `POST /api/sessions/[id]/turns/[n]/answer`**: jalur kirim jawaban memakai **8 round-trip berurutan** ke Supabase Pooler (PgBouncer). Probe live pada sesi merged: `201` dalam **6.209 ms** dengan batas gate 5.000 ms -> gate merah. Latensi terukur: koneksi dingin ke Supavisor ~1.600-1.900 ms (handshake), query hangat ~430-470 ms, 2 query paralel ~ sama dengan 1 query.
  2. **Optimasi SQL (8 -> 3 round-trip)**:
     - `lib/auth/session.ts` - `getSessionUser()` gabung auth + consent jadi **1 query** (subselect consent terbaru).
     - `lib/sessions/service.ts` - `loadOwnedSessionWithTurn` (sesi + giliran via LEFT JOIN) **parallel** dengan `loadExistingAnswers` (jawaban by-key / by-turn via subselect) -> 2 query dalam 1 round-trip.
     - `lib/sessions/service.ts` - `insertAnswerAndTouchSession` menyisipkan jawaban **dan** menyentuh sesi dalam **1 statement** (CTE `ins` + `touched`, `on conflict do nothing`, `exists (select 1 from ins)`).
     - `lib/sessions/service.ts` - `loadTurnsWithAnswers` menggabungkan graf giliran + jawaban + evaluasi jadi **1 query** (LEFT JOIN `turns` -> `answers` -> `evaluations`).
     - `lib/sessions/service.ts` - `maintainOwnedSession` (lazy check `abandoned` + touch + baca sesi) jadi **1 statement** `UPDATE ... RETURNING`.
     - `app/api/sessions/[sessionId]/state/route.ts` - `GET /state` turun dari 4+ query jadi **2 round-trip** (`maintainOwnedSession` + `loadTurnsWithAnswers`).
     - `lib/db/index.ts` - `idle_timeout` dinaikkan **20 s -> 300 s**. Terbukti: query setelah gap idle 25 s = **1.602 ms** (timeout 20 s) vs **329 ms** (timeout 300 s). `max: 5` **tidak** dinaikkan demi kuota Supabase Free.
     - `updated_at` **sengaja tidak** disentuh saat touch di `/state` - nilainya dipakai `ensureSessionProgress` sebagai grace 90 detik untuk menandai pekerjaan latar masih berjalan.
  3. **PERBAIKAN REGRESI HTTP 500 DI SELURUH ROUTE TEROTORISASI** (`row.expires_at.getTime is not a function`):
     - **Akar masalah (dibuktikan dari source driver, bukan dari dugaan):** `drizzle-orm/postgres-js/driver.js` (fungsi `construct`, L15-22) menulis parser transparan `(val) => val` ke `client.options.parsers` untuk OID `1184, 1082, 1083, 1114, 1182, 1185, 1115, 1231`. `client.options.parsers` adalah Proxy **tanpa trap `set`** (`postgres/src/index.js` L59 `options.parsers = view(types.parsers, types.parser)`; L781-785 `view()` hanya punya trap `get`), jadi penulisan itu **menerobos** ke map parser milik client itu sendiri - bukan ke salinan lokal. Parser asli ada di `postgres/src/types.js` L48 (`dates = { 1082: parseDate, 1114: parseTimestamp, 1184: parseTimestamptz }`, dipasang lewat `Object.assign(parsers, dates)` L207).
     - **Dampak:** `lib/db/index.ts` memakai **satu** client postgres untuk Drizzle **dan** `sql.unsafe(...)`. Query Drizzle tetap aman (mapper kolom Drizzle menerima `Date` maupun string - `PgTimestamp.mapFromDriverValue`), tetapi query **raw** mengembalikan kolom `timestamptz` sebagai **string** PostgreSQL (`2027-01-23 11:14:50.557123+00`). Kode hilir memakai `.getTime()` / `.toISOString()` -> `TypeError` -> **500 di setiap route terotorisasi** (auth, profil, lowongan, sesi, laporan, ...).
     - **Bukti empiris (probe langsung ke DB produksi, `.tmp-parser-probe.ts`):**

       | Tahap | `now()` | `'2027-01-23 11:14:50.557123+00'::timestamptz` |
       |---|---|---|
       | sebelum `drizzle()` | `Date` | `Date` = `2027-01-23T11:14:50.557Z` |
       | sesudah `drizzle()` | `string` | `string` |
       | sesudah restore parser | `Date` | `Date` = `2027-01-23T11:14:50.557Z` (persis) |

     - **Fix yang dipakai** (`lib/db/index.ts`): `createDrizzleClient(client)` menyimpan salinan parser asli **sebelum** `drizzle()` dipanggil, lalu memasangkannya kembali **sesudah** itu. Mapper kolom Drizzle menerima `Date` maupun string, jadi jalur Drizzle tetap aman **tanpa** perlu koneksi kedua (hemat kuota koneksi Supabase Free). Alternatif yang ditolak: memisahkan client Drizzle (menggandakan koneksi ke `max: 10`) atau memcasting expiry lewat SQL per-pemanggilan (menyebar ke banyak berkas).
     - **Lapisan kedua (pertahanan):** `lib/db/timestamp.ts` (baru) menyediakan `toTimestamp()` untuk menormalkan timestamp yang datang dari SQL mentah apa pun bentuk balasannya. Dipakai di `lib/auth/session.ts` (`row.expires_at`) dan di seluruh mapper di `lib/sessions/service.ts` (`toSessionRow`, `toTurnRow`, `toAnswerRow`, `loadTurnsWithAnswers`). `lib/sessions/advance.ts` L332 (`session.updatedAt.getTime()`) otomatis aman karena `updatedAt` kini selalu `Date`.
     - **Self-heal:** `isParserPoisoned()` mendeteksi client warisan yang parser-nya sudah ditimpa tanpa pernah dipulihkan (dev server yang masih berjalan saat upgrade) dan membuat client baru, sehingga tidak ada keadaan setengah rusak yang menggantung.
     - **Regresi dijaga test:** `tests/db-parser.test.ts` (baru, 5 test) memverifikasi parser dipulihkan setelah `drizzle()` menimpanya, dan `toTimestamp()` mengurai string PostgreSQL dengan benar.
  4. **Pembersihan instrumentation:** seluruh blok `console.log("[dbg] ...")` di `lib/auth/session.ts` (L101-168) dihapus; berkas sementara `.dbg.ts`, `.probe.mjs`, `.tmp-parser-probe.ts` dihapus.
- **Dampak:**
  - `POST /api/job-postings` (sebelumnya 500) kini **201**; register **201**.
  - GATE 13 (`GET .../report`) sebelumnya **409** dan GATE 14 (laporan idempotent) sebelumnya **404** - keduanya efek samping GATE 9 - kini **200**.
  - GATE 20 (mode latihan: hint memakai fakta profil) sebelumnya **404** - kini **200** dengan 4 bullet, 0 fakta di luar profil.
  - Bentuk DTO, kontrak API, dan skor **tidak berubah** sama sekali. Tidak ada perubahan breaking untuk klien.

### Files Changed
- `lib/db/index.ts` (DIUBAH) - `createDrizzleClient()` snapshot + restore parser tanggal/waktu, `isParserPoisoned()` self-heal, `idle_timeout` 20 -> 300 s, `buildConnectionOptions()` tetap `max: 5` / `prepare: false`.
- `lib/db/timestamp.ts` (BARU) - `toTimestamp()` menormalkan timestamp dari SQL mentah (`Date` | string PostgreSQL | epoch).
- `lib/auth/session.ts` (DIUBAH) - `getSessionUser()` jadi 1 query (auth + consent via subselect), `expires_at` lewat `toTimestamp()`, instrumentation `[dbg]` dihapus.
- `lib/sessions/service.ts` (DIUBAH) - SQL gabungan (`SQL_SESSION_TURN`, `SQL_EXISTING_ANSWERS`, `SQL_INSERT_ANSWER`, `SQL_INTERVIEW_GRAPH`, `SQL_MAINTAIN_SESSION`), loader baru (`loadOwnedSessionWithTurn`, `loadExistingAnswers`, `insertAnswerAndTouchSession`, `maintainOwnedSession`), mapper timestamp dinormalkan.
- `lib/sessions/advance.ts` (TIDAK BERUBAH) - `ensureSessionProgress` L332 memakai `session.updatedAt.getTime()`; otomatis aman karena `updatedAt` kini selalu `Date` setelah mapper `toSessionRow` dinormalkan.
- `app/api/sessions/[sessionId]/turns/[turnNo]/answer/route.ts` (DIUBAH) - 3 round-trip (auth+consent -> 2 query paralel -> CTE insert+touch).
- `app/api/sessions/[sessionId]/state/route.ts` (DIUBAH) - 2 round-trip (`maintainOwnedSession` + `loadTurnsWithAnswers`), tanpa `markAbandonedSession` terpisah.
- `tests/db-parser.test.ts` (BARU) - 5 test: pemulihan parser Drizzle + normalisasi timestamp.
- `docs/00_CODEBASE.md` (DIUBAH) - §11 jebakan driver `postgres` v4 ditambah jebakan ke-3 (Drizzle menimpa parser timestamp).

### Acceptance Evidence
- `npm run gate:batch2 -- --api-only` -> **25/25 gate hijau** (sebelumnya GATE 9, 13, 14, dan 20 merah karena regresi 500).
- **GATE 9** (jalur kirim jawaban): `6 giliran, 1:3346ms 2:1756ms 3:1330ms 4:1383ms 5:1310ms 6:1361ms` - semua di bawah batas 5.000 ms (sebelumnya 6.209 ms untuk satu giliran).
- **GATE 13** `GET /api/sessions/[id]/report` -> `HTTP 200 isi=41 bahasa=81 turns=6 prioritas=3`.
- **GATE 14** laporan idempotent -> `HTTP 200 3579ms summaryId ada=true pemanggilan-LLM=8->8` (LLM tidak dipanggil ulang).
- **GATE 15** idempotensi jawaban -> `first=201 second=200 answerId sama=true baris-db=1`.
- **GATE 20** hint mode latihan -> `HTTP 200 bullets=4 facts=8 di luar profil=0`.
- **GATE 23** isolasi tenant -> `HTTP 404 code=NOT_FOUND` (bukan 403).
- **GATE 25** `ai_runs` metadata-only -> `kolom-teks=tidak ada`.
- `npm run typecheck` -> **0 error**.
- `npm run lint` -> **0 error, 0 warning**.
- `npm run test` -> **232/232 hijau** (28 berkas; naik dari 227/27 karena test regresi baru).
- `npm run build` -> **passed, exit 0**; 16 halaman statis + 39 route BE ter-register.
- Probe manual ke dev server: `POST /api/auth/register` -> **201**, `POST /api/job-postings` -> **201** (sebelumnya **500**).
- Halaman FE di dev server: `/`, `/login`, `/register`, `/contoh`, `/practice` -> **200**.

### Known Issues / Next Step
1. **Deploy Vercel belum dijalankan**: butuh project Vercel + seluruh env var wajib (`DATABASE_URL`, `AUTH_SECRET`, `LLM_*`, `GROQ_API_KEY`, `AZURE_SPEECH_*`, `QUOTA_*`, `DEMO_JUDGE_*`, `NEXT_PUBLIC_USE_STUB_BE=false`). `vercel` CLI tidak terpasang dan `VERCEL_TOKEN` tidak tersedia di environment.
2. **Smoke test end-to-end di domain Vercel** masih harus dijalankan setelah deploy (register -> CV -> profil -> lowongan -> sesi -> plan -> briefing -> 6 giliran -> report), memakai domain yang sama karena cookie `interviu_session` bersifat host-only.
3. **`API-AUTH-007` (Google OAuth)** tetap terblokir: butuh `GOOGLE_CLIENT_ID` + `GOOGLE_CLIENT_SECRET` dari pemilik repo; BE belum punya route `POST/GET /api/auth/google` dan FE belum punya tombol Google.
4. **Fitur lowongan live diparkir** dari MVP (butuh sumber data lowongan yang andal).
5. `lib/db/index.ts` masih memakai **satu** client postgres untuk Drizzle dan SQL mentah. Ini aman selama `createDrizzleClient()` selalu dipakai (parser dipulihkan). Bila suatu saat Drizzle dan raw SQL dipisah ke client berbeda, kuota koneksi Supabase Free (`max: 5`) harus ditinjau ulang.
6. **Kualitas rencana LLM sesekali turun ke rencana cadangan**: log dev server menunjukkan `skema JSON tidak cocok - decisionTrace.rationaleId: Too big: expected string to have <=800 characters`, lalu `panggilan LLM gagal - Tidak dapat menghubungi penyedia LLM` sampai `budget waktu LLM habis (elapsed ~50.500, budget 50.000)`, dan akhirnya `rencana LLM gagal, pakai rencana cadangan`. Gate tetap hijau karena jalur cadangan memang dirancang (`planSource` = `fallback`), tetapi batas 800 karakter untuk `rationaleId` perlu ditinjau (prompt atau skema) supaya rencana LLM lebih sering dipakai.
7. Entri berikutnya: **EXEC-017**.

---

## EXEC-017 (24 Des 2026) - Hardening Batas Durasi Fungsi untuk Deploy Vercel

### Status / Kondisi
- **Pekerjaan:** penyesuaian pra-deploy agar aplikasi aman dijalankan di Vercel (Hobby) tanpa `504 FUNCTION_INVOCATION_TIMEOUT` pada route yang memanggil LLM.
- **Akar risiko (terukur, bukan dugaan):** `LLM_TOTAL_TIMEOUT_MS` default **50.000 ms**. Di dev server, `POST /api/sessions/[id]/plan` terukur **25,5 detik** pada jalur normal dan **54 detik** pada jalur LLM gagal (budget habis -> rencana cadangan). Route `/plan` dan `/report` declare `maxDuration = 60`, sehingga margin hanya **6 detik** - dan itu **sebelum** cold start Vercel plus latency jaringan ke Supabase. Batas lama berisiko `504 FUNCTION_INVOCATION_TIMEOUT` tepat saat demo.
- **Perbaikan:**
  1. `maxDuration` **60 -> 120** pada 4 route yang memanggil LLM: `app/api/sessions/[sessionId]/plan/route.ts`, `.../report/route.ts`, `.../start/route.ts`, `.../turns/[turnNo]/answer/route.ts`. Batas maksimum Hobby Vercel adalah **300 detik** (Fluid compute), jadi 120 masih jauh di bawah plafon.
  2. `docs/03_RUNBOOK.md` §9.2 disamakan dengan `.env.local`: `DEMO_JUDGE_ENABLED` **false -> true** (tombol "Coba Akun Demo Juri" di halaman login memang dibutuhkan juri), plus catatan bahwa `POST /api/auth/demo` **tidak** memeriksa `DEMO_JUDGE_PASSWORD` (password hanya dipakai saat seeding) dan apa yang sebenarnya melindunginya (sandbox terisolasi per `user_id` + rate limit 5/15 menit per IP).
  3. `docs/03_RUNBOOK.md` §9.2 didokumentasikan eksplisit untuk `LLM_TOTAL_TIMEOUT_MS=50000` dan `QUOTA_USER_SPEECH_SECONDS_PER_DAY=900` (nilai default kodenya identik; ditulis eksplisit agar mudah diverifikasi di dashboard Vercel).
  4. Tabel "Batas serverless" (§9.6) diperbarui: durasi fungsi 60 -> 120 detik, plus penjelasan kenapa polling state tetap 30 detik.
- **Dampak:** tidak ada perubahan kontrak API, DTO, skor, atau bentuk respons. Tidak ada perubahan breaking untuk klien. Yang berubah hanya batas waktu eksekusi fungsi server.
- **Pemeriksaan kompatibilitas FE:** `lib/api-client.ts` (`apiRequest`) tidak memasang `AbortSignal` atau timeout sendiri, jadi `maxDuration = 120` tidak menimbulkan timeout di sisi browser. `lib/async.ts` (`withTimeout`) hanya dipakai di `GET /api/health` (ping DB) dan `POST /api/profile/extract` - keduanya di luar jalur yang diubah.

### Files Changed
- `app/api/sessions/[sessionId]/plan/route.ts` (DIUBAH) - `maxDuration` 60 -> 120 + komentar alasannya.
- `app/api/sessions/[sessionId]/report/route.ts` (DIUBAH) - `maxDuration` 60 -> 120 + komentar alasannya.
- `app/api/sessions/[sessionId]/start/route.ts` (DIUBAH) - `maxDuration` 60 -> 120 + komentar alasannya.
- `app/api/sessions/[sessionId]/turns/[turnNo]/answer/route.ts` (DIUBAH) - `maxDuration` 60 -> 120 + komentar alasannya.
- `docs/03_RUNBOOK.md` (DIUBAH) - §9.2 env var sinkron dengan `.env.local` + catatan demo juri; §9.6 tabel batas serverless diperbarui.

### Acceptance Evidence
- `npm run typecheck` -> **0 error**.
- `npm run lint` -> **0 error, 0 warning**.
- `npm run test` -> **232/232 hijau** (28 berkas).
- `npm run build` -> **exit 0**; 16 halaman statis + 39 route BE ter-register; keempat route yang diubah terdaftar sebagai `ƒ` (dynamic).
- Grep seluruh `app/api/sessions`: `plan` / `report` / `start` / `answer` = **120**, `state` = 30, `hint` = 30 (tidak berubah).
- Verifikasi pra-deploy (semua terukur, bukan asumsi):
  - `npm run build` **tanpa `.env.local`** -> **LOLOS**. `lib/env.ts` validasi lazy, jadi build di Vercel tidak gagal walaupun env var belum diset.
  - `package-lock.json` **ter-track** -> Vercel memakai `npm ci` -> `postgres@4.3.0` + `drizzle-orm@0.45.4` **identik dengan lokal**, sehingga regresi parser `timestamptz` (`EXEC-016`) tidak dapat muncul kembali akibat pergeseran versi driver.
  - `.env.local` / `.env` -> **0 file ter-track**, keduanya di-ignore (`git check-ignore`).
  - `DATABASE_URL` terverifikasi live: `aws-0-ap-southeast-2.pooler.supabase.com:6543` = **shared pooler transaction mode**, cocok dengan `prepare: false` + `ssl: require` + `max: 5`.
  - Migrasi DB produksi: **4/4 terpasang**, 18 tabel, `max_connections` 60 - `npm run db:migrate` tidak perlu dijalankan ulang.
  - TTS tetap berfungsi tanpa `AZURE_SPEECH_KEY`: rantai `Azure -> Edge TTS` pada `lib/providers/tts/index.ts`, dan `edgeTtsProvider.isConfigured()` selalu `true` (tanpa API key).
  - `NEXT_PUBLIC_USE_STUB_BE` default-nya **mati** (`process.env.NEXT_PUBLIC_USE_STUB_BE === "true"`; kosong -> `undefined` -> `false`).
  - Cookie sesi: `secure` aktif otomatis saat `NODE_ENV === "production"`, `sameSite: "lax"`.
  - Rate limit disimpan di tabel PostgreSQL (`rate_limit_buckets`), bukan in-memory - konsisten antar instance Vercel.
  - Reset kuota harian memakai `Intl.DateTimeFormat` dengan `timeZone: "Asia/Jakarta"` eksplisit, jadi tidak terpengaruh timezone UTC server Vercel.

### Known Issues / Next Step
1. **Deploy Vercel belum dijalankan** - menunggu autentikasi Vercel dari pemilik repo. Semua prasyarat sudah terpenuhi (build tanpa env LOLOS, lockfile ter-track, migrasi DB terpasang, env var siap di `.env.local`).
2. **Kualitas rencana LLM sesekali turun ke rencana cadangan** (lihat Known Issues `EXEC-016` butir 6) - bukan bug, gate tetap hijau.
3. **Batas koneksi DB saat trafik tinggi:** `max: 5` per instance + `idle_timeout: 300`. Batas shared pooler Free adalah 200 client connections, jadi 40 instance concurrent sudah menyentuh plafon. Aman untuk trafik demo, tapi **jangan** menaikkan `max` di atas 5.
4. **`API-AUTH-007` (Google OAuth)** tetap terblokir kredensial.
5. Entri berikutnya: **EXEC-018**.


---

## EXEC-018 (25 Des 2026) - Perbaikan HTTP 500 Id Sesi Non-UUID, Pemotongan Retry LLM, dan Skema Keluaran Toleran

### Status / Kondisi
- **Pekerjaan:**
  1. **Akar masalah HTTP 500 "Mulai Wawancara"** (dibuktikan langsung ke DB produksi, bukan dari dugaan): kolom `sessions.id` bertipe `uuid`. Id sesi berbentuk bebas - `stub-session-001` - yang dipakai FE sebagai fallback saat tidak ada sesi aktif, diteruskan apa adanya ke PostgreSQL. Query melempar `22P02 invalid input syntax for type uuid`, dan `handleError` menerjemahkannya jadi **HTTP 500**, bukan 404. Diuji langsung ke DB (dengan dan tanpa cast `::uuid`) - keduanya ditolak dengan error yang sama.
     - **Perbaikan (2 lapis):**
       - `lib/sessions/service.ts` (BARU) - `isValidSessionId(sessionId)` memakai `UUID_PATTERN` yang sudah ada di `lib/domain/document.ts`. Dijalankan **sebelum** query apa pun di `getOwnedSession`, `loadOwnedSessionWithTurn`, dan `maintainOwnedSession`. Id non-UUID -> `null` (artinya "tidak ditemukan"), tanpa menyentuh database.
       - 9 route `app/api/sessions/[sessionId]/**` (BARU) - `route.ts` (DELETE), `briefing`, `plan`, `report`, `start`, `state`, `stop`, `turns/[turnNo]/answer`, `turns/[turnNo]/hint` - kini menjawab `fail("NOT_FOUND", "Sesi tidak ditemukan.")` untuk id non-UUID. Ini sesuai aturan proyek: sumber daya yang tidak ada (atau milik orang lain) = **404**, bukan 500.
     - Skor, DTO, bentuk respons, dan kode status untuk kasus valid **tidak berubah** sama sekali.
  2. **Akar masalah latensi "rancang profil" + "susun rencana"** - `lib/providers/llm/gateway.ts` `runStructuredJson` melakukan **3 percobaan**, tetapi budget waktunya tidak dibagi:
     - `LLM_TOTAL_TIMEOUT_MS` = 50.000 ms, `LLM_TIMEOUT_MS` = 45.000 ms.
     - Percobaan 1 (model primary) boleh memakai hampir seluruh budget -> percobaan 2 dan 3 hanya mendapat sisa **5 detik**. Bukti di produksi: pasangan baris `ai_runs` berstatus `PROVIDER_ERROR` selalu berjarak **tepat 5 detik** (12:50:52 -> 12:50:57, 12:52:06 -> 12:52:11, 16:12:50 -> 16:12:55). Artinya fallback **tidak pernah sempat berhasil**; retry hanya memperpanjang penantian pengguna.
     - Percobaan 3 juga **tidak pernah berguna**: ia memakai model fallback **tanpa** instruksi perbaikan, padahal percobaan 2 sudah memakai model fallback **dengan** instruksi perbaikan.
     - **Perbaikan:** 3 percobaan -> **2 percobaan** (primary tanpa perbaikan -> fallback dengan instruksi perbaikan), dan budget **dibagi rata**: percobaan pertama menyisakan `RESERVED_FINAL_ATTEMPT_MS` (20.000 ms) untuk percobaan kedua, dengan batas bawah `MIN_ATTEMPT_BUDGET_MS` (3.000 ms). Efeknya: rencana turun dari ~30 s (rata-rata model lama) + retry jadi **~13 s**, dan rencana LLM yang sebelumnya sering jatuh ke rencana cadangan kini berhasil dipakai.
  3. **Akar masalah "SCHEMA_MISMATCH" yang memicu retry** - skema keluaran LLM memakai `.max()` keras. Satu kalimat yang sedikit terlalu panjang membuat **seluruh** keluaran ditolak, lalu gateway mencoba model lagi (latensi ~2x). Terukur di produksi: `decisionTrace.rationaleId` ( batas 800), `topics`, `suggestions`, `aspects`/`feedback`, `corrections[].suggestedFix`, `topPriorities[]`.
     - **Perbaikan:** `lib/domain/llm-output.ts` (BARU) - `llmText(max)` dan `llmTextList(maxItems, maxLength)` memotong kelebihan **panjang** dan **jumlah**, bukan menolaknya. Digunakan di `lib/domain/plan.ts`, `lib/domain/evaluation.ts`, `lib/domain/interview.ts`, `lib/domain/career.ts`, dan `lib/report/builder.ts`.
     - Skor aspek juga dinormalisasi di kode (`clampRawScore`): angka di luar 1..5 dijepit ke batas terdekat, string angka diubah jadi angka. **SKOR AKHIR tetap dihitung di kode** (`lib/scoring/`) - tidak ada skor yang berasal dari LLM. Nilai yang bukan angka sama sekali tetap ditolak (lebih baik satu percobaan ulang daripada menyimpan angka karangan).
     - Koreksi tetap wajib **verifikasi kutipan** terhadap teks jawaban asli (`lib/verification/quote.ts`) - batas kutipan dilonggarkan ke 1.000 karakter (kolom DB bertipe `text`), bukan dihapus.
  4. **Pilihan model utama** - agregat `ai_runs` 14 hari (terukur, bukan asumsi):

     | Komponen | `gpt-6-luna` (rata-rata) | `gpt-6.1-terra` (rata-rata) |
     |---|---|---|
     | `generate-plan` | 30.486 ms (n=10 sukses) | **13.406 ms** (n=14 sukses) |
     | `eval-language` | 15.235 ms (n=94) | **7.556 ms** (n=16) |
     | `eval-content` | 6.663 ms (n=100) | **4.104 ms** (n=14) |
     | `extract-profile` | 6.599 ms (n=29) | **3.542 ms** (n=4) |
     | `generate-report` | 9.871 ms (n=6) | **6.220 ms** (n=2) |

     `LLM_MODEL_PRIMARY` sekarang `gpt-6.1-terra`, `LLM_MODEL_FALLBACK` `gpt-6-luna` (default di `lib/env.ts` **dan** harus disamakan di dashboard Vercel). Nama env var tidak berubah.
     - `LLM_MAX_OUTPUT_TOKENS` **wajib tetap kosong**. Diuji langsung ke penyedia: `max_completion_tokens = 2000` -> JSON terpotong (`Unterminated string`); `1200` -> JSON habis di dalam blok ``. Token penalaran ikut dihitung dalam batas tersebut.
     - `LLM_REASONING_EFFORT` tetap `low`. Diuji `minimal` 24,4 s / `none` 22,5 s / `low` 17,3 s - token penalaran tetap 900-1.900, jadi latensi ekstra memang berasal dari model, bukan dari parameter ini.
  5. **`maxDuration` route "rancang profil"** - `app/api/profile/extract/route.ts` sebelumnya **tidak punya** `maxDuration` (default Hobby Vercel 60 detik) padahal route ini memanggil LLM. Kini `maxDuration = 120`, sama dengan route LLM lain.
  6. **Koneksi PostgreSQL yang terputus sepihak** - saat gate dijalankan, dua request gagal dengan `write CONNECTION_CLOSED aws-0-ap-southeast-2.pooler.supabase.com:6543` (`cause: read ECONNRESET`). Gejalanya persis seperti bug yang dilaporkan user: **HTTP 500** di tab Inspect, padahal data tidak bermasalah.
     - **Penelusuran (bukan dugaan):**
       - `pg_stat_activity` saat kejadian: 11 koneksi total, 9 di antaranya koneksi Supavisor yang menganggur - bukan masalah kuota koneksi.
       - Probe idle 8 menit (query tiap 30 detik, `max: 5`): **0 reset** (t+30 s s.d. t+480 s). Probe idle 3 menit dengan `max: 1`: 0 reset. Jadi **bukan** idle timeout pooler yang bisa dikonfigurasi.
       - Kesimpulan: koneksi diputus **sporadis** (reset TCP dari sisi pooler/jaringan), dan koneksi idle di pool bisa saja sudah mati ketika query berikutnya dikirim.
     - **Perbaikan:** `lib/db/index.ts` - `createRetryableClient()` membungkus client postgres.js. Query yang gagal karena koneksi terputus (`CONNECTION_CLOSED`, `CONNECTION_DESTROYED`, `ECONNRESET`, `EPIPE`, `ETIMEDOUT`, `57P01`-`57P03`, termasuk di dalam rantai `cause`) dicoba ulang **satu kali** di koneksi baru. Semua query yang lewat `db` (Drizzle) dan `sql` (SQL mentah) memakai client ini.
     - **Batas yang disengaja:** (a) hanya satu kali percobaan ulang; (b) galat data/validasi (mis. `23505`) **tidak** dicoba ulang; (c) query di dalam transaksi (`client.begin`) **tidak** dicoba ulang, karena di dalam transaksi perintah bisa saja sudah dieksekusi server - percobaan ulang berisiko menggandakan efek.
- **Dampak:**
  - Tombol "Mulai Wawancara" tidak lagi menghasilkan HTTP 500, dan sesi yang dibuat dari halaman `/practice` benar-benar punya rencana + pertanyaan pertama.
  - Galat 500 akibat koneksi DB terputus tidak lagi merenggut request: query diulang sekali di koneksi baru.
  - Latensi "rancang profil" (ekstraksi profil) terukur **5,9 detik** (sebelumnya 6,6 s rata-rata model lama, dan bisa jauh lebih lama bila retry terjadi); "susun rencana" terukur **12,0 detik** dengan `planSource = "llm"` (bukan rencana cadangan).
  - Bentuk DTO, kontrak API, perhitungan skor, verifikasi kutipan, dan scoping `user_id` **tidak berubah** sama sekali.

### Files Changed
- `lib/domain/llm-output.ts` (BARU) - `llmText()` / `llmTextList()`: skema keluaran LLM yang memotong kelebihan panjang/jumlah alih-alih menolaknya.
- `lib/domain/plan.ts` (DIUBAH) - `matchSummarySchema`, `decisionTraceSchema`, `planGenerationSchema`, `topicTitleSchema`, `topicFocusSchema` memakai helper toleran; jumlah topik dipotong ke 12.
- `lib/domain/evaluation.ts` (DIUBAH) - `rawScore` dinormalisasi di kode (`clampRawScore`); `feedback`, `corrections[]` (jumlah dipotong ke 8) memakai helper toleran; konstanta baru `QUOTE_MAX` (1.000) dan `MAX_CORRECTIONS` (8).
- `lib/domain/interview.ts` (DIUBAH) - `questionGenerationSchema`, `hintGenerationSchema` memakai helper toleran.
- `lib/domain/career.ts` (DIUBAH) - `careerSuggestionOutputSchema` memakai helper toleran; jumlah saran dipotong.
- `lib/report/builder.ts` (DIUBAH) - `reportGenerationSchema` memakai helper toleran (`summaryId`, `topPriorities`).
- `lib/providers/llm/gateway.ts` (DIUBAH) - 3 percobaan -> 2 percobaan; budget dibagi rata (`RESERVED_FINAL_ATTEMPT_MS` = 20.000 ms, `MIN_ATTEMPT_BUDGET_MS` = 3.000 ms).
- `lib/sessions/service.ts` (DIUBAH) - `isValidSessionId()` + guard di `getOwnedSession`, `loadOwnedSessionWithTurn`, `maintainOwnedSession`.
- `lib/db/index.ts` (DIUBAH) - `isRetryableConnectionError()` + `createRetryableClient()`: query yang gagal karena koneksi terputus dicoba ulang satu kali. `db` (Drizzle) dan `sql` (SQL mentah) memakai client ini. Parser tanggal/waktu (EXEC-016) tetap utuh - snapshot/restore tetap jalan pada `options` client yang sama.
- `lib/env.ts` (DIUBAH) - default `LLM_MODEL_PRIMARY` = `gpt-6.1-terra`, `LLM_MODEL_FALLBACK` = `gpt-6-luna`. Nama env var tidak berubah.
- `app/api/sessions/[sessionId]/route.ts`, `.../briefing/route.ts`, `.../plan/route.ts`, `.../report/route.ts`, `.../start/route.ts`, `.../state/route.ts`, `.../stop/route.ts`, `.../turns/[turnNo]/answer/route.ts`, `.../turns/[turnNo]/hint/route.ts` (DIUBAH) - guard UUID -> 404 `NOT_FOUND`.
- `app/api/profile/extract/route.ts` (DIUBAH) - `maxDuration = 120`.
- `tests/llm-gateway.test.ts` (DIUBAH) - 2 percobaan (bukan 3) + test baru "menyisakan budget waktu untuk percobaan kedua".
- `tests/session-guard.test.ts` (BARU) - 5 test: penjaga id sesi tidak menyentuh database untuk id non-UUID.
- `tests/llm-output-tolerance.test.ts` (BARU) - 7 test: skema keluaran LLM toleran terhadap kelebihan panjang/jumlah, skor aspek dijepit, nilai non-angka tetap ditolak.
- `tests/db-connection-retry.test.ts` (BARU) - 7 test: deteksi galat koneksi (termasuk rantai `cause`), percobaan ulang pada jalur `then` dan `.values()`, galat data tidak diulang, berhenti setelah satu percobaan, properti client lain diteruskan apa adanya.
- `docs/00_TECH_STACK.md` (DIUBAH) - tabel env var LLM: urutan model baru + catatan `LLM_MAX_OUTPUT_TOKENS`.
- `docs/03_RUNBOOK.md` (DIUBAH) - A 9.2 env var wajib (urutan model + `LLM_MAX_OUTPUT_TOKENS` kosong + catatan bukti); A 9.6 tabel batas serverless.

### Acceptance Evidence
- `npm run typecheck` -> **0 error**.
- `npm run lint` -> **0 error, 0 warning**.
- `npm run test` -> **253/253 hijau** (31 berkas; naik dari 232/28 karena 3 berkas test baru: penjaga id sesi, skema keluaran toleran, retry koneksi).
- `npm run build` -> **exit 0**; 16 halaman statis + 39 route BE ter-register.
- `npm run gate:batch2 -- --api-only` -> **25/25 gate hijau** (server produksi lokal `next start` di port 3100).
- **Verifikasi 404 (bukan 500)** - probe langsung ke server dengan sesi autentik:

  | Permintaan | Sebelum | Sesudah |
  |---|---|---|
  | `GET /api/sessions/stub-session-001/state` | 500 (`22P02`) | **404 `NOT_FOUND`** |
  | `GET /api/sessions/stub-session-001/briefing` | 500 | **404 `NOT_FOUND`** |
  | `GET /api/sessions/stub-session-001/report` | 500 | **404 `NOT_FOUND`** |
  | `POST /api/sessions/stub-session-001/plan` | 500 | **404 `NOT_FOUND`** |
  | `POST /api/sessions/stub-session-001/start` | 500 | **404 `NOT_FOUND`** |
  | `POST /api/sessions/stub-session-001/stop` | 500 | **404 `NOT_FOUND`** |
  | `POST /api/sessions/stub-session-001/turns/1/answer` | 500 | **404 `NOT_FOUND`** |

- **Verifikasi tidak ada retry storm** - `ai_runs` 40 menit terakhir: **0 baris** berstatus `error` / `invalid_output`; semua request menghasilkan tepat 1 baris sukses. Bandingkan 3 jam terakhir sebelum perbaikan: `generate-plan` `gpt-6-luna` `PROVIDER_ERROR` (16:12:50) -> `gpt-6.1-terra` `PROVIDER_ERROR` (16:12:55) - **jarak tepat 5 detik**, signature kelaparan budget yang diperbaiki.
- **Verifikasi latensi** (probe ke server produksi lokal, `gpt-6.1-terra`): ekstraksi profil **5,9 s** (`ai_runs` 3,5 s), susun rencana **12,0 s** dengan `planSource = "llm"` (`ai_runs` 9,3 s), mulai sesi **6,7 s**, rencana kedua pada sesi yang sama **409 `SESSION_STATE_INVALID` dalam 0,9 s** (rencana tidak dibangun ulang).
- **Verifikasi `LLM_MAX_OUTPUT_TOKENS` kosong** - uji langsung ke penyedia: `2000` -> `Unterminated string`; `1200` -> JSON terpotong di dalam blok ``.
- **Verifikasi pelindung koneksi terputus** - 7 test unit `tests/db-connection-retry.test.ts`: galat `CONNECTION_CLOSED` + `cause: ECONNRESET` dicoba ulang sekali di koneksi baru (jalur `then` dan `.values()`), galat data `23505` tidak diulang, retry berhenti setelah satu percobaan, properti client lain (`options`) diteruskan apa adanya.
- **Verifikasi gate setelah pelindung koneksi** - `npm run gate:batch2 -- --api-only` -> **25/25 hijau** pada build final (sebelum pelindung ini, gate gagal di GATE 17 karena `write CONNECTION_CLOSED` membuat `POST /api/sessions` balas 500 sehingga id sesi jadi `undefined`).
- **Investigasi koneksi terputus** - `pg_stat_activity`: 11 koneksi total (9 idle Supavisor), jadi bukan masalah kuota. Probe idle 8 menit (`max: 5`) dan probe idle 3 menit (`max: 1`): **0 reset** -> reset bersifat sporadis, bukan idle timeout yang bisa dikonfigurasi.
- Grep seluruh repo: **0** sisa `[TIMING]`, `__mark`, `[dbg]`. Berkas sementara `.tmp-*.mjs` sudah dihapus.

### Known Issues / Next Step
1. **Env var di dashboard Vercel wajib disamakan**: `LLM_MODEL_PRIMARY=gpt-6.1-terra`, `LLM_MODEL_FALLBACK=gpt-6-luna`. Kalau tidak, produksi tetap memakai model lama yang lambat. `LLM_MAX_OUTPUT_TOKENS` **wajib dikosongkan**.
2. **Deploy Vercel + smoke test di domain** masih harus dijalankan setelah merge: daftar -> unggah CV -> rancang profil -> susun rencana -> 6 giliran -> laporan, memakai domain yang sama karena cookie `interviu_session` host-only.
3. **Halaman `/practice` kini memakai satu klik** (buat sesi -> masuk ruang -> FE menyusun rencana bila perlu). Alur lama (`/setup` -> `/understand` -> `/briefing`) tetap utuh dan tidak diubah.
4. **`reasoning_effort` tidak volunteered** sebagai lever latensi - token penalaran tetap 900-1.900 pada semua nilai yang diuji. Lever yang tersisa: prompt lebih pendek atau model lain.
5. **`API-AUTH-007` (Google OAuth)** tetap terblokir kredensial (`GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET`).
6. **Reset koneksi dari pooler masih bisa terjadi** (sporadis,akibat jaringan/pooler - bukan kode aplikasi). Sekarang hanya costing satu percobaan ulang. Bila masih ada 500 di produksi, cek log server untuk `CONNECTION_CLOSED` dan consider `max_lifetime` yang lebih pendek di `lib/db/index.ts`.
7. Entri berikutnya: **EXEC-019**.

---

## EXEC-019 (25 Des 2026) - Optimasi Latensi "Susun Rencana": Cache Rencana, Keluaran LLM yang Lebih Ringkas, dan Pemilihan Model yang Diukur

### Status / Kondisi
- **Pekerjaan:** lanjutan `EXEC-018`. Semua perbaikan `EXEC-018` sudah aktif, tapi Complaint user ("rancang profil" dan "susun rencana" lambat) **belum tuntas**, karena dua hal yang terpisah:
  1. **Cache rencana tidak pernah aktif.** `findReusablePlan()` (DIUBAH di `EXEC-018`) mengambil sesi **paling baru** dengan `orderBy(desc(sessions.createdAt)).limit(1)`. Baris terbaru itu adalah sesi yang **sedang dibuat** (rencana masih `null`), jadi cache **selalu miss** - setiap sesi baru memanggil LLM lagi.
  2. **Keluaran LLM terlalu besar.** Satu panggilan "susun rencana" menghasilkan **1.100-1.300 token keluaran** (6 topik + ringkasan kecocokan + jejak keputusan). Dengan `gpt-6.1-terra` itu **~9-15 detik**.
- **Bukti akar masalah cache:** diuji langsung ke server produksi lokal. Sesi 1 = **15,1 detik** (LLM), sesi 2 dengan profil/lowongan/bahasa/level/mode yang sama = **15,1 detik** juga (LLM dipanggil lagi) - tidak ada penurunan sama sekali.
- **Perbaikan (4 lapis):**
  1. **Cache rencana diperbaiki** (`lib/sessions/plan-service.ts`):
     - Query kini menyaring `sessions.plan IS NOT NULL` - baris tanpa rencana (sesi yang sedang dibuat) tidak lagi bisa menjadi kandidat.
     - Diurutkan `desc(sessions.updatedAt)`, bukan `desc(sessions.createdAt)`.
     - **Waktu penyusunan rencana** diambil dari payload rencana (`generatedAt`, ISO timestamp yang baru ditambahkan ke `SessionPlanPayload`), **bukan** `sessions.createdAt`/`updated_at` - keduanya berubah setiap kali baris sesi disentuh, jadi tidak bisa jadi penanda waktu penyusunan rencana.
     - Syarat "profil tak diubah sejak rencana dibuat" dihitung terhadap `generatedAt`: `profiles.updated_at > generatedAt` -> rencana basi, tidak dipakai ulang.
     - Syarat yang sama berlaku untuk **lowongan**: `job_postings.updated_at > generatedAt` -> rencana basi (lowongan diedit setelah rencana dibuat).
     - Syarat tambahan: umur rencana <= **24 jam** (`PLAN_REUSE_MAX_AGE_MS`), dan `generatedAt` tidak boleh di masa depan (jam sistem tidak sinkron).
     - Rencana yang dipakai ulang **tetap menyimpan** `decisionTrace` lengkap (BR-PLAN-003), **tetap memakai bobot per slot** (BR-PLAN-001), dan `planSource` tetap jujur (`llm` atau `fallback` sesuai asal rencana aslinya).
  2. **Keluaran LLM diringkas** (`lib/prompts/generate-plan.ts` + `lib/domain/plan.ts`): batas yang diminta model ikut diperkecil supaya model benar-benar menulis lebih pendek - `focus` 240 -> **180** karakter, `matchSummary.note` 600 -> **280**, `decisionTrace.rationaleId` 800 -> **320**, daftar `matchedSkills`/`gaps`/`cvFactsUsed`/`jobRequirementsUsed` 20 -> **8** butir, `languageNotesApplied` 10 -> **5** butir. Prompt diberi aturan tambahan: *"Tulis ringkas: satu kalimat per butir, tanpa mengulang isi profil, dan tanpa basa-basi."* Token keluaran turun dari ~1.200 ke ~700-800.
  3. **Escape JSON rusak diperbaiki** (`lib/providers/llm/json.ts`): model kadang menulis escape yang tidak dikenal (`\l`, `\k`) sehingga `JSON.parse` menolak dengan `Bad escaped character in JSON`. `normalizeJsonText()` kini memperbaiki escape itu secara mekanis (backslash dibuang, hurufnya dipertahankan) **tanpa mengubah isi teks**.
  4. **Rencana kurang dari 6 topik kini dianggap tidak valid** (`lib/sessions/plan-service.ts`): model kadang menulis hanya 1 topik lalu berhenti. Sebelumnya itu diterima, lalu `buildPlanTopics()` mengisi 5 slot sisanya dengan placeholder "Topik 2".."Topik 6" - pengguna melihat rencana rusak. Sekarang keluaran seperti itu diperlakukan sebagai tidak valid sehingga gateway mencoba model cadangan.
- **Dampak (terukur, server produksi lokal, alur nyata register -> rancang profil -> susun rencana):**

  | Skenario | Sebelum | Sesudah |
  |---|---|---|
  | Sesi 1: susun rencana (panggil LLM) | 15,1 s | **~8 s** (keluaran lebih ringkas) |
  | Sesi 2: profil/lowongan/bahasa/level/mode **sama** | 15,1 s (LLM dipanggil lagi) | **1,9 s (tanpa LLM)** - **8,1x lebih cepat** |
  | Sesi 3: `mode` berbeda (`simulation`) | 15,1 s | ~8 s (LLM dipanggil, sesuai aturan) |

- **Pemilihan model diukur ulang** (bukan asumsi). Empat model diuji dengan **prompt aplikasi yang sama** dan **ronde interleaved** (setiap model dipanggil bergantian, jadi beban penyedia adil) - 8 ronde per model, 32 panggilan:

  | Model | Valid (6 topik) | Rata-rata | Total (1 retry) |
  |---|---|---|---|
  | **`gpt-6.1-terra`** | **8/8 = 100%** | **8.362 ms** | **8.362 ms** |
  | `gpt-5.6-terra` | 7/8 = 88% | 7.061 ms | ~7.944 ms |
  | `gpt-5.6-luna` | 7/8 = 88% | 10.637 ms | ~11.967 ms |
  | `gpt-6.2-astra` | 8/8 = 100% | 15.684 ms | 15.684 ms |

  `gpt-6.1-terra` **tetap jadi model utama** - 100% keluaran valid dan paling cepat di antara yang 100%. Fungsinya `gpt-5.6-terra` yang paling cepat, tapi 1 dari 8 panggilan gagal (timeout) sehingga totalnya lebih besar, dan kegagalan memaksa percobaan kedua yang memakan kuota AI.
  - Kegagalan `gpt-6.1-terra` yang tercatat sebelumnya (5/8) **sudah hilang** setelah dua perbaikan di entri ini: (a) karakter kontrol mentah di dalam string JSON kini diperbaiki (`normalizeJsonText`), dan (b) keluaran dengan kurang dari 6 topik kini dianggap tidak valid (sebelumnya lolos lalu diisi placeholder "Topik N"). Kegagalan yang tersisa tinggal dua kelas yang berasal dari penyedia (keluaran terpotong / byte rusak), yang tidak bisa diperbaiki di sisi aplikasi.

- **Bukti produksi yang membongkar akar masalah sebenarnya** (data `ai_runs` 3 hari terakhir, dibaca langsung dari database produksi). Dua temuan mengubah keputusan di entri ini:

  | Temuan | Bukti | Arti |
  |---|---|---|
  | **Urutan model di produksi terbalik dari yang tertulis di docs** | s.d. 24 Des 16:50: `gpt-6-luna` selalu jadi percobaan **pertama**, `gpt-6.1-terra` kedua. Sesudah 16:50 (deploy `EXEC-018`): `gpt-6.1-terra` pertama, `gpt-6-luna` kedua | Model **lambat** adalah yang dipakai duluan - itu sebabnya "susun rencana" di produksi lama makan 27-44 detik |
  | **`gpt-6-luna` sebagai cadangan hampir selalu gagal** | `generate-plan` + `gpt-6-luna`: 3 dari 20 berhasil (15%), 14 di antaranya `PROVIDER_ERROR` (timeout), 2 `SCHEMA_MISMATCH`. Yang berhasil: 27.156-43.922 ms | Cadangan lama **tidak berguna** - percobaan kedua+miliar hanya menambah 27-44 detik sebelum gagal |
  | **Kegagalan `gpt-6.1-terra` di produksi = `SCHEMA_MISMATCH:topics`** | 3 hari: `generate-plan` + `gpt-6.1-terra` 34 baris, hanya **20 sukses (59%)**; sisanya **10 `PROVIDER_ERROR`** + **4 `SCHEMA_MISMATCH:topics`** | `SCHEMA_MISMATCH:topics` = parser mengambil **objek topik di dalam** JSON, bukan objek luarnya - persis gejala "Bad control character in string literal" yang sudah diperbaiki di entri ini |

  Contoh yang jelas terlihat di baris terakhir `ai_runs`: `gpt-6.1-terra` `SCHEMA_MISMATCH:topics` (14.380 ms) -> `gpt-6-luna` sukses (27.156 ms) = **42 detik** untuk satu permintaan "susun rencana". Setelah `normalizeJsonText()` + syarat 6 topik, percobaan pertama langsung berhasil dan **percobaan kedua tidak pernah jalan**.

- **Benchmark konfirmasi (ronde kedua, dengan jeda 2 detik antar-panggilan).** Benchmark pertama membuat penyedia sempat membalas kosong (rate limit) sejak ronde ke-4 - dataya tercemar. Diulang dengan jeda, 6 ronde per model:

  | Model | Valid (6 topik) | Rata-rata | Catatan |
  |---|---|---|---|
  | **`gpt-6.1-terra`** | **6/6 = 100%** | **8.734 ms** | Model utama |
  | `gpt-6.2-astra` | 6/6 = 100% | 16.457 ms | Valid tapi **paling boros** - lihat tabel token di bawah |
  | `gpt-5.6-terra` | 4/6 = 67% | 9.136 ms | 2x keluaran < 6 topik - tidak dipakai |

- **Ukuran token keluaran - bahan bakar latensi dan kuota.** Angka taken langsung dari `usage` API pada prompt aplikasi yang asli (2 ronde per model, model dipanggil bergantian):

  | Model | Token masuk | Token keluar | **Total** | Rata-rata |
  |---|---|---|---|---|
  | **`gpt-6.1-terra`** | 1.411 | **227-665** | **1.638-1.670** | **8,4 dtk** |
  | `gpt-5.6-terra` | 1.424 | 497-737 | 1.921-2.161 | 11,8 dtk |
  | `gpt-5.6-luna` | 1.411 | 770-829 | 2.181-2.240 | 11,2 dtk |
  | `gpt-6.2-astra` | 1.750 | 836 | **2.586** | **15,7 dtk** |

  Data `ai_runs` produksi 7 hari mengonfirmasi yang sama: `gpt-6.1-terra` **665 token keluar**, `gpt-6.2-astra` **836 token keluar dengan 1.750 token masuk** (paling boros), `gpt-6-luna` 912 token keluar.

- **Keputusan akhir model:**
  - **Primary `gpt-6.1-terra`** (tidak berubah dari `EXEC-018`) - **14/14 valid**, rata-rata **8,7 detik**, dan **paling irit token keluar** (665). Tiga menang sekaligus: valid, cepat, murah.
  - **Fallback `gpt-5.6-luna`** (**berubah** dari `gpt-6-luna`) - keluarga 5.6, token keluar 770-829, rata-rata 10,6 detik, muat di budget 30 detik percobaan kedua. Model ini **dipilih atas permintaan pengguna** (model yang tokennya irit, bukan boros), dengan catatan jujur: di benchmark ronde pertama `gpt-5.6-luna` 7/8 = 88% valid (1x timeout). Perannya sebagai cadangan tetap aman karena keluarannya hanya dipakai bila percobaan pertama gagal, dan satu kegagalan tidak lagi berarti "rencana generik" - gateway masih punya `buildFallbackPlan()` sebagai jaring pengaman terakhir.
  - **`gpt-6-luna` dibuang** - sukses 3/20 di produksi, 27-44 detik per panggilan.
  - **`gpt-6.2-astra` DIBUANG** - paling boros (total 2.586 token, 15,7 detik) dan tidak diminta.
  - `LLM_TOTAL_TIMEOUT_MS` = **55.000** (default kode) -> percobaan pertama **25 detik**, percobaan kedua **30 detik**. `LLM_TIMEOUT_MS` tetap 45.000.

- **Yang TIDAK berubah:** bentuk DTO (`SessionPlanDTO` tetap sama), perhitungan skor (`lib/scoring/`), verifikasi kutipan koreksi, scoping `user_id`, dan nama env var.

### Files Changed
- `lib/sessions/plan-service.ts` (DIUBAH) - `findReusablePlan()` menyaring `plan IS NOT NULL`, memakai `generatedAt` dari payload sebagai penanda waktu, menolak rencana basi (> 24 jam / profil berubah / lowongan berubah / jam tidak sinkron), dan memakai `leftJoin` ke tabel profil + penjaga null (sesi tanpa profil tidak boleh membuat kode meledek); `generateSessionPlan()` menulis `generatedAt` pada rencana LLM maupun cadangan dan `reusedAt` pada rencana yang dipakai ulang; `isMeaningful` untuk `generate-plan` menuntut 6 topik.
- `lib/db/schema.ts` (DIUBAH) - `SessionPlanPayload` tambah dua field opsional: `generatedAt` (ISO) dan `reusedAt` (ISO). Tidak ada migrasi database - keduanya di dalam kolom `jsonb` yang sudah ada.
- `lib/domain/plan.ts` (DIUBAH) - batas keluaran LLM diperkecil (`TOPIC_FOCUS_MAX` 240 -> 180, `note` 600 -> 280, `rationaleId` 800 -> 320, daftar 20 -> 8 butir, `languageNotesApplied` 10 -> 5); `sanitizeMatchSummary()`/`sanitizeDecisionTrace()` sekarang tahan terhadap array `undefined` / non-string (sebelumnya `items.map(...)` melempar `TypeError`).
- `lib/prompts/generate-plan.ts` (DIUBAH) - batas panjang yang diminta model disamakan dengan skema + aturan "tulis ringkas".
- `lib/providers/llm/json.ts` (DIUBAH) - `escapeControlCharacters()` menjadi `normalizeJsonText()`: memperbaiki escape JSON yang tidak dikenal (`\l`, `\k`) selain character control yang sudah ditangani sebelumnya.
- `lib/env.ts` (DIUBAH) - default `LLM_MODEL_FALLBACK` `gpt-6-luna` -> **`gpt-5.6-luna`** (berdasarkan data produksi + benchmark + ukuran token, bukan asumsi); default `LLM_TOTAL_TIMEOUT_MS` 50.000 -> **55.000**; komentar env diperbarui ke angka benchmark terbaru.
- `lib/providers/llm/gateway.ts` (DIUBAH) - `RESERVED_FINAL_ATTEMPT_MS` 20.000 -> **30.000** (percobaan kedua wajib punya waktu nyata untuk model cadangan yang lebih lambat); komentar diperbarui ke `gpt-5.6-luna`.
- `tests/plan-cache.test.ts` (BARU) - 7 test: rencana segar dipakai ulang tanpa LLM; baris tanpa rencana tidak dipakai ulang; rencana > 24 jam tidak dipakai ulang; profil berubah setelah rencana dibuat -> tidak dipakai ulang; lowongan berubah setelah rencana dibuat -> tidak dipakai ulang; rencana dengan < 6 topik dianggap tidak valid; sesi tanpa profil (join ke profil null) tidak meledek dan tetap boleh dipakai ulang.
- `tests/llm-json.test.ts` (DIUBAH) - 3 test baru: escape JSON tak dikenal diperbaiki, escape yang sah dipertahankan, JSON yang tetap tidak utuh tetap ditolak.
- `tests/llm-gateway.test.ts` (DIUBAH) - `LLM_TOTAL_TIMEOUT_MS` di mock ikut 55.000 (bukan 50.000) supaya test menguji pemecahan budget yang sama dengan kode.
- `tests/llm-output-tolerance.test.ts` (DIUBAH) - ekspektasi panjang `rationaleId` (800 -> 320) dan `focus` (240 -> 180).
- `tests/domain-batch2.test.ts` (DIUBAH) - ekspektasi panjang `rationaleId` (800 -> 320).
- `docs/00_TECH_STACK.md` (DIUBAH) - tabel env LLM: `LLM_MODEL_FALLBACK` -> `gpt-5.6-luna` (dengan alasan data produksi + ukuran token), `LLM_MODEL_PRIMARY` -> `gpt-6.1-terra` (dengan angka benchmark), `LLM_TOTAL_TIMEOUT_MS` 50.000 -> 55.000.
- `docs/03_RUNBOOK.md` (DIUBAH) - A 9.2: `LLM_MODEL_FALLBACK=gpt-5.6-luna`, `LLM_TOTAL_TIMEOUT_MS=55000`, dan catatan "urutan model" ditulis ulang dua lapis (EXEC-018 + EXEC-019).
- `docs/EXECUTION_LOG_FE.md` (DIUBAH) - `FE-EXEC-052` diberi catatan susulan: bagian FE tidak berubah, tapi dua perbaikan sisi BE (cache rencana + keluaran ringkas) langsung memperbaiki gejalaman yang dilaporkan lewat FE.

### Known Issues / Next Step
1. **Env var di dashboard Vercel wajib disamakan** - `LLM_MODEL_PRIMARY=gpt-6.1-terra`, `LLM_MODEL_FALLBACK=gpt-5.6-luna`, `LLM_TOTAL_TIMEOUT_MS=55000`, `LLM_MAX_OUTPUT_TOKENS` **kosong**. Tanpa ini, produksi tetap memakai `gpt-6-luna` yang hanya sukses 3/20 dan butuh 27-44 detik.
2. **Cache memakai rencana yang identik untuk sesi berikutnya.** Topik, urutan, dan bobot sesi kedua sama persis dengan sesi pertama (yang memang disengaja - LLM sudah menentukan urutannya, dan bobot tetap per slot). Kalau varian topik per sesi dibutuhkan, itu perubahan produk tersendiri dan harus lewat LLM, bukan pengocokan di kode.
3. **Belum ada migrasi database** - `generatedAt`/`reusedAt` tinggal di dalam kolom `jsonb` yang sudah ada, jadi deploy cukup `npm run build` tanpa `npm run db:migrate`.
4. Entri berikutnya: **EXEC-020**.

---

## EXEC-020 (25 Des 2026) - Ketahanan Latar Wawancara (Promise.allSettled) & Dukungan Audio M4A pada STT

### Ringkasan
Menjawab 4 keluhan ruang wawancara di sisi backend terkait pembuatan giliran berikutnya dan kestabilan transmisi audio STT:
1. **Ketahanan pekerjaan latar `POST /api/sessions/[sessionId]/turns/[turnNo]/answer` (BR-EVAL-007)**:
   - Sebelumnya, fungsi `after()` membungkus tiga pekerjaan latar (`evaluateAnswer`, `advanceSession`, `linkPronunciationToAnswer`) dalam satu `Promise.all`. Jika salah satu tugas (mis. evaluasi jawaban) gagal atau mengalami timeout dari penyedia LLM, `Promise.all` langsung reject sehingga eksekusi pembuatan giliran berikutnya (`advanceSession`) berisiko terinterupsi atau tidak tercatat rapi.
   - Diubah menjadi `Promise.allSettled`: ketiga pekerjaan berjalan sepenuhnya independen. Kegagalan atau penolakan evaluasi tidak lagi menggagalkan pembuatan pertanyaan giliran berikutnya. Status penolakan dicatat per tugas di log server.
2. **Dukungan MIME audio `.m4a` pada STT Groq (`lib/providers/stt/groq.ts`)**:
   - `extensionForMime()` sebelumnya memetakan `webm`, `ogg`, `wav`, `mp4`, dan `mpeg`. Audio dengan MIME `audio/m4a` atau `audio/x-m4a` (sering dihasilkan oleh Safari/WebKit atau container rekaman tertentu) jatuh ke ekstensi `.bin`.
   - Groq API menolak berkas audio dengan ekstensi yang tidak dikenali (`HTTP 400`). Ditambahkan pemetaan eksplisit `if (mimeType.includes("m4a")) return "m4a";`.
3. **Uji Unit Pemilihan Topik Giliran (`tests/interview-turn-advance.test.ts`)**:
   - Menambahkan pengujian komprehensif untuk fungsi `pickNextPlanTopic` guna memastikan urutan topik dari rencana (slot 1 hingga slot 6) dipilih secara deterministik sesuai topik yang sudah terpakai dan memiliki fallback yang aman.

### Files Changed
- `app/api/sessions/[sessionId]/turns/[turnNo]/answer/route.ts` (DIUBAH) - Mengganti `Promise.all` di dalam blok `after()` menjadi `Promise.allSettled` dan mencatat galat per pekerjaan latar.
- `lib/providers/stt/groq.ts` (DIUBAH) - Menambahkan pemetaan ekstensi `"m4a"` pada `extensionForMime()`.
- `tests/interview-turn-advance.test.ts` (BARU) - 5 skenario test unit untuk pemilihan topik berikutnya (`pickNextPlanTopic`).

### Verification
- `npm run test` -> 33 berkas lulus (271 tests passed), termasuk `tests/interview-turn-advance.test.ts`.
- `npm run typecheck` -> lulus (0 error).
- `npm run lint` -> lulus (0 warning, 0 error).
- `npm run build` -> lulus (exit code 0).

### Known Issues / Next Step
1. Sisi FE diperbaiki dan dicatat di `docs/EXECUTION_LOG_FE.md` (`FE-EXEC-053`).
2. Entri berikutnya: **EXEC-021**.

---

## EXEC-021 (25 Des 2026) - Kepekaan VAD, Panduan Domain STT Whisper, Integritas Biner TTS, dan Ketahanan Laporan Terhadap Error 502

### Ringkasan
Menyelesaikan masalah ruang wawancara di sisi backend terkait penangkapan suara, kejelasan STT bahasa Inggris, transmisi biner TTS, dan eliminasi error 502 Bad Gateway pada laporan:
1. **Kepekaan VAD untuk Penangkapan Suara Bahasa Inggris (`lib/live-audio.ts`)**:
   - Menurunkan nilai ambang batas aktivitas suara manusia `SPEECH_RMS` dari `0.05` menjadi `0.025`.
   - Sebelumnya, ambang 0.05 terlalu tinggi untuk mikrofon bawaan laptop atau pengguna yang berbicara bahasa Inggris dengan nada lembut/ragu-ragu, sehingga VAD menganggap pengguna diam dan butuh waktu lama sebelum ucapan tertangkap atau segmen dibuang. Nilai 0.025 sangat responsif namun tetap kebal terhadap desis noise latar statis.
2. **Pemandu Domain Wawancara pada STT Groq Whisper (`lib/providers/stt/groq.ts`)**:
   - Menambahkan parameter `prompt` pada panggilan `whisper-large-v3-turbo` Groq API berdasarkan `targetLang`.
   - Khusus `en-US`: `"Job interview response in English, discussion of work experience, projects, skills, education, and technical background."`.
   - Panduan prompt domain ini membimbing decoding Whisper agar secara tepat mengenali istilah teknis, frasa wawancara kerja, dan aksen non-native bahasa Inggris peserta Indonesia tanpa mengarang teks.
3. **Integritas Respon Biner TTS (`app/api/speech/tts/route.ts`)**:
   - Membungkus respon biner audio (`result.audio` dan `cached.audio`) secara eksplisit ke dalam `Buffer.from(audio)` sebelum dimasukkan ke `NextResponse`.
   - Mencegah inkonsistensi byte streaming pada beberapa versi runtime Node.js/Next.js ketika mentransmisikan `Uint8Array` mentah.
4. **Ketahanan Laporan Penilaian Terhadap Error 502 Bad Gateway (`lib/report/builder.ts`)**:
   - Di InterviU, seluruh skor dihitung secara deterministik di kode (`lib/scoring/`), dan ulasan giliran serta kartu pelafalan dirangkum dari data tersimpan. Bagian LLM pada laporan hanya menyusun teks narasi ringkasan (`summaryId`) dan daftar saran (`topPriorities`).
   - Sebelumnya, jika penyedia LLM gateway mengalami kendala (kuota mingguan habis / rate limit 429 / provider timeout), gateway melempar `PROVIDER_UNAVAILABLE` (HTTP 502), yang menggagalkan pembuatan laporan secara menyeluruh.
   - Ditambahkan fallback deterministik berbasis skor capaian di `lib/report/builder.ts` saat LLM gateway gagal (dan bukan mode `DEMO_ONLY`). Laporan tetap tersimpan di database dan mengembalikan HTTP 200 OK dengan skor yang valid, memastikan dashboard laporan tidak pernah crash dengan 502 Bad Gateway.

### Files Changed
- `lib/live-audio.ts` (DIUBAH) - `SPEECH_RMS` diubah dari 0.05 menjadi 0.025.
- `lib/providers/stt/groq.ts` (DIUBAH) - Menambahkan `WHISPER_PROMPTS` per bahasa target pada form request ke Groq Whisper API.
- `app/api/speech/tts/route.ts` (DIUBAH) - Membungkus audio biner dengan `Buffer.from` pada respon `NextResponse`.
- `lib/report/builder.ts` (DIUBAH) - Fallback deterministik berbasis skor untuk `summaryId` dan `topPriorities` saat LLM gateway gagal, mencegah HTTP 502.

### Verification
- `npm run test` -> 33 test files passed (271 tests passed).
- `npm run speech:smoke` -> 6/6 langkah lulus (Edge TTS en/de/ja & Groq Whisper confidence 0.891, 1051ms).
- `npm run typecheck` -> lulus (0 error).
- `npm run lint` -> lulus (0 error, 0 warning).

### Known Issues / Next Step
1. Sisi FE diperbaiki dan dicatat di `docs/EXECUTION_LOG_FE.md` (`FE-EXEC-054`).
2. Entri berikutnya: **EXEC-022**.

---

## EXEC-022 (25 Des 2026) - Agregasi Aktivitas Heatmap 26 Minggu Real-time dari Riwayat Database Sesi

### Ringkasan
Menghubungkan visualisasi heatmap konsistensi latihan dan streak di Beranda dengan data aktivitas riil pengguna di database Supabase:
1. **Model DTO & Ekstensi API Home Summary (`types/home.ts`, `lib/home/summary.ts`)**:
   - `HomeSummaryDTO` diperkaya dengan field aditif `studyDays?: HomeStudyDayDTO[]` (panjang 182 hari / 26 minggu).
   - Menambahkan query ringan di `buildHomeSummary` (`lib/home/summary.ts`) untuk mengambil sesi-sesi pengguna dalam rentang 190 hari terakhir (`userId = user.id`, `createdAt >= sinceDate`).
2. **Kalkulasi & Estimasi Menit Latihan Berbasis Sesi Riil (`lib/study-streak.ts`)**:
   - Menambahkan fungsi `calculateStudyDays()` dan `estimateSessionMinutes()`:
     - Sesi selesai (`completed`): diestimasi sesuai durasi aktivitas asli atau 20 menit per sesi (6 giliran).
     - Sesi parsial (`partial`) / `in_progress`: diestimasi 3 menit per pertanyaan yang telah dijawab.
     - Sesi draf (`draft`): 0 menit.
   - Sesi diakumulasikan ke dalam bucket tanggal kalender WIB (`getWibDateKey`) 182 hari secara presisi (seperti pola kontribusi GitHub).
3. **Uji Unit Lengkap (`tests/study-streak.test.ts`)**:
   - 3 test cases: pembuatan 182 hari unik berakhir hari ini WIB, estimasi durasi sesi berdasarkan status/turn, dan agregasi multi-sesi deterministik.

### Files Changed
- `types/home.ts` (DIUBAH) - Penambahan tipe `HomeStudyDayDTO` dan field opsional `studyDays` pada `HomeSummaryDTO`.
- `lib/study-streak.ts` (DIUBAH) - Penambahan fungsi `buildEmptyStudyDays`, `estimateSessionMinutes`, dan `calculateStudyDays`.
- `lib/home/summary.ts` (DIUBAH) - Query sesi 190 hari terakhir dan pengembalian `studyDays` riil pada `buildHomeSummary`.
- `tests/study-streak.test.ts` (BARU) - Test suite unit untuk estimasi dan agregasi hari latihan.

### Verification
- `npm run test` -> 34 test files passed (274 tests passed).
- `npm run typecheck` -> lulus (0 error).
- `npm run lint` -> lulus (0 error, 0 warning).

### Known Issues / Next Step
1. Sisi FE diperbarui untuk merender `studyDays` riil dari summary query di `docs/EXECUTION_LOG_FE.md` (`FE-EXEC-055`).
2. Entri berikutnya: **EXEC-023**.

---

## EXEC-023 (25 Des 2026) - Resiliensi STT Groq Whisper, Eliminasi 502 Bad Gateway, dan Penyelesaian Otomatis Sesi Turn 6

### Ringkasan
Menyelesaikan kendala kualitas dan alur panggilan wawancara pada backend berdasarkan evaluasi menyeluruh Quality Control (QC):
1. **Resiliensi & Auto-Retry STT Groq Whisper (`lib/providers/stt/groq.ts` & `lib/providers/stt/index.ts`)**:
   - Menambahkan mekanisme auto-retry 1x dengan jeda backoff (750 ms) untuk galat jaringan sementara (HTTP 429 rate limit atau 5xx provider error).
   - Membedakan audio yang tidak dapat diproses / desah napas tanpa vokal (`invalid_media_file` atau status 400) sebagai `VALIDATION_ERROR` (HTTP 400), bukan `PROVIDER_UNAVAILABLE` (HTTP 502). Dengan begitu, kegagalan menangkap kata tidak merusak status layanan suara di mata pengguna.
   - Menginspeksi dan mencatat isi badan pesan galat dari Groq API secara eksplisit ke konsol untuk audit transparansi.
2. **Penyelesaian Otomatis Giliran Terakhir Turn 6 (`app/api/sessions/[sessionId]/turns/[turnNo]/answer/route.ts`)**:
   - Sebelumnya, respon `POST /answer` selalu mengembalikan `nextTurnPending: true` dan `sessionStatus: "in_progress"`, sekalipun pada giliran ke-6 (`turn.turnNumber >= TOTAL_TURNS`).
   - Akibatnya, pada Turn 6 frontend menunggu giliran 7 yang tidak pernah ada, polling selesai, dan pengguna terjebak di 6/6 sehingga terpaksa menghentikan sesi secara manual (menjadikan statusnya `partial`).
   - Kini, pada Turn 6 (`isLastTurn = true`), status sesi di database langsung diperbarui menjadi `status: "completed"`, `nextTurnPending: false`, dan mengembalikan `sessionStatus: "completed"`.
3. **Penyelarasan Prosodi TTS Pewawancara (`lib/providers/tts/voices.ts`)**:
   - Mengubah kecepatan bicara `INTERVIEWER_PROSODY.rate` dari `"-10%"` menjadi `"+2%"` dan `pitch: "0%"`.
   - Suara pewawancara terdengar lebih segar, dinamis, tegas, dan tidak lambat/lelet.
4. **Pelonggaran Jeda Hening VAD (`lib/live-audio.ts`)**:
   - Menaikkan `SILENCE_MS` dari 1.500 ms menjadi 2.200 ms dan `MIN_SEGMENT_MS` menjadi 1.000 ms agar pengguna memiliki jeda berpikir alami saat menyusun kalimat tanpa terpotong prematur.

### Files Changed
- `lib/providers/stt/groq.ts` (DIUBAH) - Penambahan retry 1x, klasifikasi HTTP 400 vs 502, dan logging pesan error detail.
- `lib/providers/stt/index.ts` (DIUBAH) - Melewatkan `HttpError` validasi langsung ke klien tanpa membungkus ulang ke 502.
- `app/api/sessions/[sessionId]/turns/[turnNo]/answer/route.ts` (DIUBAH) - Penyelesaian langsung `sessionStatus: "completed"` dan `nextTurnPending: false` pada Turn 6.
- `lib/providers/tts/voices.ts` (DIUBAH) - Penyesuaian prosodi ke `rate: "+2%"` dan `pitch: "0%"`.
- `lib/live-audio.ts` (DIUBAH) - Pelonggaran ambang hening VAD ke 2.200 ms.

### Verification
- `npm run test` -> 34 test files passed (274 tests passed).
- `npm run speech:smoke` -> 6/6 langkah lulus (Edge TTS & Groq Whisper).
- `npm run typecheck` -> lulus (0 error).
- `npm run lint` -> lulus (0 error, 0 warning).
- `npm run build` -> lulus (Next.js production build berhasil).

### Known Issues / Next Step
1. Perbaikan sisi FE dicatat di `docs/EXECUTION_LOG_FE.md` (`FE-EXEC-057`).
2. Entri berikutnya: **EXEC-024**.

---

## EXEC-024 (30 Des 2026) - TTS Edge Dual-Host, Timeout Client Realistis, dan Suara Natural untuk Interviewer

### Ringkasan
Suara pewawancara di produksi terdengar robot (`window.speechSynthesis` browser).
Dua sebab ditemukan dan **keduanya** diperbaiki:

1. **Sisi client** - `hooks/use-speech.ts` memakai `TTS_SERVER_RESPONSE_TIMEOUT_MS = 1_200`.
   Latensi TTS Edge di produksi 4-10 detik, jadi client **selalu** menyerah dan
   jatuh ke `window.speechSynthesis` (robot). Nilai lama bahkan lebih pendek
   daripada connection timeout browser (30 detik).
2. **Sisi server** - `lib/providers/tts/edge.ts` hanya memakai satu host
   (`speech.platform.bing.com`). Probe produksi (12 request berurutan) menunjukkan
   **7 sukses / 5 gagal (502 `PROVIDER_UNAVAILABLE`)** - tingkat gagal ~42%.

#### Perubahan

| Area | Sebelum | Sesudah |
|---|---|---|
| Host Edge (server) | 1 host (`speech.platform.bing.com`) | 2 host berurutan: `api.msedgeservices.com` (GEC `2-155.0.4283.45`) lalu `speech.platform.bing.com` (GEC `2-143.0.3650.75`) |
| Batas waktu percobaan | 25 detik, 1 percobaan | 12 detik per percobaan, maksimal 2 percobaan (24 detik, di bawah `maxDuration = 45`) |
| Timeout client | 1.200 ms | 30.000 ms (lebih besar dari budget server 2 x 12 detik = 24 detik) |
| Fallback browser saat interview | aktif (default `true`) | nonaktif (`allowBrowserFallback = false`) di `hooks/use-live-call.ts` |
| Diagnosa kegagalan | hanya pesan teks | `{ provider, endpointId, stage, code, reason }` - tanpa token/cookie/query URL/teks pertanyaan |

#### Kenapa fallback dua host menutup celah

Matriks uji lokal (20 putaran x 2 host, interleaved) pada `EXEC-024`:

- `msedge` + Chromium 155: 17/20 sukses
- `bing` + Chromium 143: 20/20 sukses
- Gagal **kedua host sekaligus**: 0/20 putaran

Artinya kegagalan bersifat acak per koneksi, bukan terkorelasi pada level
egress/region - sehingga fallback host kedua menutup 100% celah yang terlihat.
Token `Sec-MS-GEC` v2 tidak bergantung pada versi Chromium, jadi kedua host
memakai token yang sama (`EDGE_TRUSTED_CLIENT_TOKEN`).

#### Diagnosa server yang ditambahkan

`lib/providers/tts/edge.ts` kini mencatat tiap percobaan yang gagal:

```text
[interviu] TTS Edge gagal, mencoba host lain { provider: "edge", endpointId: "msedge", stage: "handshake", code: 1006, reason: null }
```

`stage` = `koneksi` | `handshake` | `aliran` | `waktu`, `code` = kode penutup
WebSocket (1006 = abnormal close). Event `error` di WebSocket bawaan Node tidak
membawa detail apa pun, jadi adapter menunggu event `close` (1.5 detik) untuk
mendapat kode penutup yang berguna.

Log ini **aman**: tidak ada token DRM, cookie `muid`, query URL, SSML, maupun
teks pertanyaan. Ada unit test (`tests/speech-edge-fallback.test.ts`) yang
memastikan payload log tidak memuat `wss://`, `Sec-MS-GEC`, `muid`, atau teks soal.

### Files Changed
- `lib/providers/tts/edge.ts` (DIUBAH) - Daftar `EDGE_ENDPOINTS` (dua host), URL/header builder per host, percobaan berurutan dengan timeout 12 detik per host, dan diagnosa `{ endpointId, stage, code, reason }`.
- `lib/providers/tts/types.ts` (DIUBAH) - Tipe `TtsProviderDiagnostics` + field `diagnostics` pada `TtsProviderError`.
- `lib/providers/tts/index.ts` (DIUBAH) - Log kegagalan penyedia kini ikut membawa diagnosa adapter + ringkasan saat seluruh penyedia gagal.
- `hooks/use-speech.ts` (DIUBAH) - `TTS_SERVER_RESPONSE_TIMEOUT_MS` 1.200 ms menjadi 30.000 ms; batas waktu kini berlaku untuk semua pemanggil (termasuk yang tidak memakai fallback browser).
- `hooks/use-live-call.ts` (DIUBAH) - Pemutaran pertanyaan interview memakai `allowBrowserFallback = false` supaya suara selalu dari provider server.
- `tests/speech-edge-endpoints.test.ts` (BARU) - 8 unit test: host, parameter token, keselarasan versi GEC dengan User-Agent, penyusunan URL, dan jaminan token tidak bocor ke header.
- `tests/speech-edge-fallback.test.ts` (BARU) - 2 unit test: perpindahan ke host kedua saat host pertama gagal + isi log diagnosa.

### Verification
- `npm run typecheck` -> lulus (0 error).
- `npm run lint` -> lulus (0 error, 0 warning).
- `npm run test` -> 37 test files passed (304 tests passed).
- `npm run speech:smoke` -> 6/6 langkah lulus (Edge TTS en/de/ja, `provider=edge`, MP3 valid; Groq Whisper confidence 0.891).
- Probe adapter lokal (20 request, 3 bahasa, host dual) -> `ok=20 fail=0`, latensi 0,77-1,55 detik.
- Matriks host x versi GEC (lokal) -> 79/80 sukses; tidak pernah gagal dua host sekaligus (0/20).
- Probe produksi (`https://interviu-full.vercel.app`, deploy `dpl_4vFQx7Ep43AsfTqqtebUzhDGJ6Mu`) -> **12/12 sukses, 0 gagal**, `X-Speech-Provider: edge` di semua request, latensi 3,97-7,14 detik, header `X-Speech-Cache: MISS` (teks unik per probe). Sebelumnya probe yang sama: **7/12 sukses, 5/12 `502`**.
- Log Vercel pada deploy baru -> **nol** entry `error` (tidak ada Edge yang gagal memakai dua host).
- Gate Batch 3 produksi (`GATE_BASE=https://interviu-full.vercel.app npm run gate:batch3 -- --api-only`) -> **20/20 gate hijau**. Sebelumnya 19/20: GATE 7 (cache HIT) ikut gagal karena request pertama balas `502`; sekarang `pertama=MISS kedua=HIT byte=13680/13680`.

### Known Issues / Next Step
1. Azure TTS dan pronunciation assessment **belum** diimplementasikan (sesuai rencana: fokus Edge dulu).
2. Entri berikutnya: **EXEC-026**.

## EXEC-025 (30 Des 2026) - STT Whisper Auto-Detect: Jangan Terjemahkan Jawaban ke Bahasa Latihan

### Masalah
- Audit user menemukan saat target wawancara `de-DE`, jawaban yang diucapkan dalam bahasa Inggris muncul sebagai teks Jerman.
- Akar sebab: adapter Groq mengirim `language=de` dan prompt yang menyebut "Vorstellungsgespräch auf Deutsch". Whisper lalu diarahkan keras ke bahasa target dan dapat mentranskripsikan/menterjemahkan ujaran bahasa lain ke bahasa tersebut.
- Verifikasi dengan Whisper produksi: audio jawaban Inggris 17,7 detik + `language=de` terdeteksi sebagai German; request identik tanpa parameter `language` terdeteksi English dan mempertahankan teks Inggris. Audio Jerman tanpa pemaksaan tetap terdeteksi German. Prompt domain netral aman untuk sampel Inggris/Jerman/Jepang.

### Perubahan
- `lib/providers/stt/groq.ts` (DIUBAH) - hapus parameter multipart `language` dan prompt per target; pakai prompt domain netral tanpa menyebut bahasa. Whisper auto-detect sesuai audio.
- `lib/speech/language.ts` (BARU) - normalisasi kode/nama bahasa provider, deteksi mismatch, dan label Indonesia untuk FE.
- `lib/providers/stt/types.ts` (DIUBAH) - re-export helper bahasa bersama.
- `app/api/speech/transcribe/route.ts` (DIUBAH) + `types/speech.ts` (DIUBAH) - kembalikan `detectedLanguage` dan `languageMismatch` secara aditif; kontrak request lama tidak berubah.
- `hooks/use-live-call.ts` + `app/(app)/room/[sessionId]/page.tsx` (DIUBAH) - teruskan metadata dan beri notifikasi bahwa jawaban dalam bahasa lain tetap ditranskrip apa adanya dan tidak ditolak.
- Azure fallback tetap menggunakan bahasa target yang dipilih karena REST recognizer yang dipakai memerlukan locale eksplisit; masalah yang terverifikasi ada di Groq/Whisper primer.
- `tests/speech-stt.test.ts` (DIUBAH) - tambah test normalisasi bahasa, mismatch, dan label.

### Verification
- `npm run typecheck` -> lulus (0 error).
- `npm run lint` -> lulus (0 error, 0 warning).
- `npm run test` -> 37 test files passed (307 tests passed).
- `npm run build` -> lulus.
- Probe Whisper produksi pada audio Inggris, Jerman, dan Jepang -> auto-detect sesuai bahasa yang diucapkan; teks tidak diterjemahkan ke bahasa latihan.

### Known Issues / Next Step
1. Bila jawaban beralih bahasa di tengah satu rekaman, Whisper hanya mengembalikan satu bahasa dominan; transkrip tetap tidak dipaksa ke bahasa target.
2. Entri berikutnya: **EXEC-026**.

## EXEC-026 (30 Des 2026) - Repair Aksara Jepang Tanpa Memaksa Bahasa Jawaban

### Masalah
- Setelah pemaksaan bahasa target dihapus, Whisper pada sebagian rekaman Jepang
  masih dapat mengeluarkan romaji dan melabelinya sebagai `English`.
- Perbaikan tidak boleh mengembalikan bug lama: jawaban Inggris, Jerman, atau
  bahasa lain tetap harus dipertahankan apa adanya.

### Perubahan
- `lib/speech/language.ts` (DIUBAH) - tambah deteksi kana/kanji dan helper untuk
  mengenali keluaran Jepang yang mencurigakan.
- `lib/providers/stt/groq.ts` (DIUBAH) - request pertama tetap auto-detect tanpa
  `language`. Hanya pada sesi `ja-JP` dengan keluaran Latin berlabel English,
  Japanese, atau tidak dikenal, kirim satu request repair dengan instruksi
  menulis hiragana/katakana/kanji. Hasil repair hanya diterima bila benar-benar
  mengandung aksara Jepang; bila tidak, teks awal dipertahankan.
- `lib/providers/stt/types.ts` (DIUBAH) - re-export helper baru.
- `tests/speech-stt.test.ts` (DIUBAH) - tambah unit test aksara Jepang serta test
  adapter yang memverifikasi auto-detect, repair, dan preservasi teks Inggris.

### Verification
- Probe Groq: audio Jepang menghasilkan kana/kanji setelah repair; audio Inggris
  dengan konteks repair Jepang tetap menghasilkan teks Inggris dan hasil repair
  Jepang palsu tidak dipakai.
- `npm run typecheck` -> lulus (0 error).
- `npm run lint` -> lulus (0 error, 0 warning).
- `npm run test` -> 37 test files passed (311 tests passed).
- `npm run build` -> lulus.

### Known Issues / Next Step
1. Repair menambah satu panggilan Groq hanya pada keluaran Jepang yang
   mencurigakan; timeout repair dibatasi 8 detik.
2. Entri berikutnya: **EXEC-027**.

## EXEC-027 (30 Des 2026) - Hapus Pemaksaan `language=ja` pada Retry Repair Jepang

### Masalah
- Retry repair pada `lib/providers/stt/groq.ts` masih mengirim parameter
  multipart `language=ja`, walaupun request primer sudah auto-detect.
- Pemaksaan tersebut dapat membuat Whisper menerjemahkan atau merusak ucapan
  non-Jepang yang direkam dalam sesi `ja-JP`; hasil produksi yang aneh muncul
  setelah perubahan sebelumnya.

### Perubahan
- Request primer Groq tetap auto-detect dan tidak berubah.
- Request repair Jepang sekarang juga auto-detect: hanya prompt aksara Jepang
  yang dikirim, tanpa field `language`.
- Hasil repair tetap hanya diterima bila mengandung kana/kanji; bila tidak,
  transkrip primer dipertahankan.
- Tes adapter mengunci bahwa request primer dan retry sama-sama tidak memiliki
  parameter `language`, serta tetap memverifikasi preservasi English dan
  Indonesian (`gua Advino dari SMK`).

### Files Changed
- `lib/providers/stt/groq.ts` (DIUBAH) - hapus `language: "ja"` dari request
  repair dan pertahankan validasi aksara Jepang.
- `tests/speech-stt.test.ts` (DIUBAH) - ekspektasi retry kembali auto-detect.

### Verification
- `npm run typecheck` -> lulus.
- `npm run lint` -> lulus.
- `npm run test` -> 37 test files passed (312 tests passed).
- `NEXT_DIST_DIR=.next-gate npm run build` -> lulus.
- `git diff --check` -> lulus.

### Known Issues / Next Step
1. Repair tetap hanya berjalan pada sesi `ja-JP` dengan output yang dicurigai;
   sesi bahasa lain tidak menjalankan konversi Jepang.
2. Verifikasi rekaman Jepang, English, dan Indonesian perlu diulang pada
   deployment setelah commit ini dipublikasikan.

## EXEC-028 (30 Des 2026) - Mismatch Bahasa Jepang, Bocor Prompt STT, Audio Pertanyaan Berulang, dan Revisi Jawaban

### Masalah
1. **Notifikasi "bahasa Indonesia" pada jawaban Jepang.** Transkrip sudah
   berisi kana/kanji, tetapi Groq/Whisper mengembalikan label metadata
   `Indonesian`. Banner Room membandingkan label metadata itu dengan target
   `ja-JP`, sehingga muncul peringatan yang salah.
2. **Jawaban berisi "Job interview answer about work experience..."** - ini
   prompt panduan Whisper yang bocor sebagai hasil transkripsi (audio kosong
   atau suara interviewer yang tertangkap mikrofon), bukan jawaban pengguna.
3. **Audio pertanyaan terulang** ketika giliran berganti: pertanyaan untuk
   nomor giliran yang sama bisa dibacakan dua kali oleh alur live-call.
4. **Tidak ada cara memperbaiki jawaban yang sudah terkirim** - jawaban salah
   atau salah capture tidak bisa diganti tanpa mengulang seluruh sesi.

### Perubahan
1. **Aksara mengalahkan metadata bahasa** (`lib/speech/language.ts`):
   `isLanguageMismatch` menerima transkrip; untuk sesi `ja-JP`, keberadaan
   kana/katakana/kanji pada transkrip berarti jawaban dianggap sesuai, meski
   label Whisper keliru. Isi transkrip tidak diubah, dan jawaban non-Jepang
   tetap dianggap mismatch bila memang tidak mengandung aksara Jepang.
2. **Deteksi bocor prompt** (`looksLikeSttPromptLeak`): transkrip yang
   mengulang frasa panduan STT ditolak di
   `POST /api/speech/transcribe` dengan pesan "suara belum terbaca jelas",
   sehingga tidak pernah tersimpan sebagai jawaban. Syaratnya sengaja
   spesifik (frasa pembuka "job interview answer" atau kepadatan frasa panduan
   >= 4) supaya jawaban Inggris yang sah tidak ikut ditolak.
3. **Penjaga giliran TTS** (`hooks/use-live-call.ts`): nomor giliran yang
   sudah dibacakan dicatat, sehingga pertanyaan yang sama tidak diputar dua
   kali. `restartForTurn` menyalakan perekam untuk giliran tertentu -
   dipakai oleh mode revisi.
4. **Endpoint revisi jawaban** (BARU)
   `POST /api/sessions/[sessionId]/turns/[turnNo]/revise`:
   - hanya untuk sesi `in_progress`/`partial` yang **sudah punya jawaban**;
   - mengganti teks jawaban pada giliran yang sama - progres sesi tidak
     mundur dan pertanyaan berikutnya tidak dibuat ulang;
   - menghapus evaluasi lama, hasil pengucapan lama, dan laporan sesi lama
     (laporan dibangun idempoten per sesi, jadi harus dihapus agar memakai
     jawaban revisi);
   - menjalankan ulang evaluasi + penautan hasil pengucapan di luar jalur
     request (`after()`), sama seperti jalur kirim jawaban.
5. **UI revisi** (`app/(app)/room/[sessionId]/page.tsx`,
   `components/interview/RoomChatPanel.tsx`): panel obrolan menampilkan daftar
   pertanyaan yang sudah terjawab; memilih salah satu masuk mode revisi -
   jawaban bisa diperbaiki lewat **suara** atau **ketik**. Panggung tetap di
   giliran berjalan; panel yang menampilkan target revisi.
6. **Normalisasi tampilan romaji Jepang** (`romajiToHiragana`): hanya untuk
   tampilan Room; transkrip tersimpan tetap apa adanya.

### Files Changed
- `app/api/sessions/[sessionId]/turns/[turnNo]/revise/route.ts` (BARU) -
  endpoint revisi jawaban.
- `app/api/speech/transcribe/route.ts` (DIUBAH) - tolak bocor prompt STT dan
  kirim transkrip ke pemeriksaan mismatch.
- `app/(app)/room/[sessionId]/page.tsx` (DIUBAH) - mode revisi (suara + teks),
  banner mismatch mengikuti isi transkrip, tampilan romaji -> hiragana.
- `components/interview/RoomChatPanel.tsx` (DIUBAH) - daftar pertanyaan yang
  bisa direvisi + banner mode revisi.
- `hooks/use-interview.ts` (DIUBAH) - `useReviseAnswer`.
- `hooks/use-live-call.ts` (DIUBAH) - penjaga giliran TTS + `restartForTurn`.
- `lib/domain/interview.ts` (DIUBAH) - `reviseAnswerSchema`.
- `lib/providers/stt/groq.ts`, `lib/providers/stt/types.ts`,
  `lib/speech/language.ts` (DIUBAH) - deteksi mismatch berbasis aksara,
  deteksi bocor prompt, helper romaji -> hiragana.
- `types/interview.ts` (DIUBAH) - `ReviseAnswerResponse`.
- `tests/answer-revision.test.ts` (BARU) - regresi endpoint revisi.
- `tests/speech-stt.test.ts` (DIUBAH) - regresi mismatch, bocor prompt, romaji.

### Verification
- `npm run typecheck` -> lulus (0 error).
- `npm run lint` -> lulus (0 error, 0 warning).
- `npm run test` -> **38 test files passed (317 tests passed)**.
- `NEXT_DIST_DIR=.next-gate npm run build` -> lulus; route
  `/api/sessions/[sessionId]/turns/[turnNo]/revise` terdaftar sebagai `ƒ`.

### Known Issues / Next Step
1. Revisi hanya tersedia selama sesi berjalan (`in_progress`/`partial`);
   sesi `completed` ditolak karena laporannya sudah final.
2. Verifikasi manual pada sesi live (suara + teks) perlu dijalankan pada
   deployment setelah commit ini dipublikasikan.

## EXEC-029 (30 Des 2026) - Pertanyaan Cadangan Bervarian dan Modul Alur Giliran Room

### Masalah
1. **Pertanyaan cadangan identik di setiap giliran.** Bila LLM gagal saat
   membuat pertanyaan, `generateQuestion` memakai satu teks cadangan per
   bahasa (`FALLBACK_QUESTIONS[targetLang]`). Semua giliran yang gagal
   dibuat jadi memakai pertanyaan yang **persis sama**, sehingga user
   merasa pertanyaannya berulang terus-menerus.
2. **Acuan giliran berjalan tidak pernah satu.** Mikrofon, nomor giliran,
   dan "¿giliran mana yang menunggu jawaban?" dihitung dari tempat
   berbeda-bedanya (`turns[turns.length-1]`, `session.currentTurn`, atau
   `state.currentTurn`). Saat server sudah naik ke giliran berikutnya
   sementara giliran barunya belum dibuat, FE bisa terikat ke giliran
   yang **sudah terjawab** - jawaban berikutnya terkirim ke giliran yang
   salah dan pertanyaannya terulang.

### Perubahan
1. **Pertanyaan cadangan bervarian** (`lib/sessions/advance.ts`):
   `FALLBACK_QUESTIONS` kini menyimpan **empat varian per bahasa**, dan
   `fallbackQuestion(targetLang, turnNumber)` memilih varian berdasarkan
   nomor giliran (`(turnNumber - 1) % variants.length`). Dua giliran
   berurutan tidak pernah memakai teks cadangan yang sama. Fungsi ini
   diekspor supaya bisa diuji.
2. **Modul alur giliran** (`lib/interview/turn-flow.ts`, BARU) - satu sumber
   kebenaran untuk aturan giliran Room:
   - `findRunningTurn(turns)`: giliran berjalan = giliran **terbaru yang
     belum punya jawaban** (bukan giliran terakhir, yang bisa saja sudah
     terjawab).
   - `createSpokenTurnRegistry()`: penanda giliran yang pertanyaannya
     sudah dibacakan; satu giliran hanya boleh dibacakan satu kali.
   - `classifySegment(...)`: klasifikasi satu segmen rekaman -
     `submit` / `revise` / `discard` / `wait`. Segmen dari giliran yang
     tidak lagi aktif dibuang, tidak pernah dikirim ulang sebagai
     jawaban.
3. Tanpa perubahan kontrak API. Endpoint dan bentuk DTO tetap sama;
   perubahan ini murni aturan internal di server + helper yang dipakai FE.

### Files Changed
- `lib/sessions/advance.ts` (DIUBAH) - pertanyaan cadangan bervariant +
  `fallbackQuestion` diekspor.
- `lib/interview/turn-flow.ts` (BARU) - `findRunningTurn`,
  `createSpokenTurnRegistry`, `classifySegment`.
- `tests/interview-turn-flow.test.ts` (BARU) - regresi alur giliran.

### Verification
- `npm run typecheck` -> lulus (0 error).
- `npm run lint` -> lulus (0 error, 0 warning).
- `npm run test` -> **39 test files passed (331 tests passed)**.
- `NEXT_DIST_DIR=.next-gate npm run build` -> lulus.

### Known Issues / Next Step
1. Verifikasi manual di browser (suara + teks) untuk alur revisi dan
   pergantian giliran perlu dijalankan setelah deploy.
2. Ditemukan saat investigasi: satu jawaban kadang memicu **3 pasang**
   panggilan LLM evaluasi (`eval-content`/`eval-language`) walaupun hanya
   satu baris `answers` tersimpan. Kemungkinan besar berasal dari reaper
   evaluasi (`GET /api/answers/[answerId]/evaluation`) yang menjalankan
   ulang evaluasi ketika status `evaluating` menggantung > 2 menit.
   Belum diperbaiki pada entri ini - perlu ditangani terpisah supaya
   perimeter backend tidak melebar.


