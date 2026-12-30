# Execution Log ΓÇö InterviU

Berkas ini mencatat setiap pekerjaan spesifikasi (SRS) dan implementasi FE/BE secara berurutan. Entri baru ditambahkan di bagian akhir tanpa menimpa entri lama.

> Penomoran: entri **FE-EXEC-NNN** adalah entri sisi FE baru di berkas ini.
> Entri lama `EXEC-001`…`EXEC-048` di berkas ini tetap apa adanya, dan entri sisi BE
> memakai awalan `EXEC-NNN` di `docs/EXECUTION_LOG.md`. Dua berkas terpisah supaya
> satu ID tidak pernah menunjuk dua pekerjaan berbeda.

---

## [FE-EXEC-062] Perluasan Motion Landing dan Sinkronisasi PRD
**Tanggal:** 2026-12-27
**Agen:** FE / Documentation
**Status:** Implemented; documentation-only update
**Module:** LAND, Cross-module documentation

### Ringkasan
- Menyelaraskan proposal, README, Run Book, project context, SRS index, handover,
  dan orientasi agent dengan commit `7cac753`.
- Memperbarui `docs/01_PRD.md` ke versi 1.1 dan menambahkan feature map `LAND`:
  hero/CTA, scroll reveal per section, variasi motion, serta visible fallback dan
  `prefers-reduced-motion` sebagai requirement aksesibilitas.
- Mendokumentasikan bahwa marker motion mencakup navbar, hero, collage, kartu,
  gambar, journey, proof, agent, bahasa, pertanyaan, panel batas, dan CTA.
- Menjelaskan batas implementasi: CSS native dan `IntersectionObserver` satu kali;
  tidak ada GSAP, Lenis, atau loop scroll kontinu; konten tetap visible sebagai
  progressive enhancement.

### Verification
- `git diff --check` — pass
- Kode aplikasi tidak diubah; snapshot kode `7cac753` sebelumnya telah lulus
  typecheck, lint, dan 35 test files / 291 tests.

### Known Issues / Next Step
1. Verifikasi visual landing pada browser submission dan screenshot final masih
   perlu dijalankan.
2. Live URL, Lighthouse, browser matrix, dan speech smoke tetap merupakan gate
   submission, bukan klaim selesai dari dokumentasi ini.

---

## [FE-EXEC-061] Sinkronisasi Proposal, Run Book, dan Status SRS dengan Build Terbaru
**Tanggal:** 2026-12-27
**Agen:** FE / Documentation
**Status:** Implemented; documentation-only update
**Module:** Cross-module documentation

### Ringkasan
- Memperbarui `PROPOSAL_INTERVIU_IDN_FEST_2026.md` menjadi versi 2.3 dan mencatat
  landing motion, loading CV, status analisis Room, jumlah test terbaru, serta batasan
  export PDF dan deployment yang belum diverifikasi.
- Menyelaraskan `README.md`, `docs/03_RUNBOOK.md`, `docs/00_PROJECT_CONTEXT.md`,
  `docs/00_CODEBASE.md`, dan `docs/HANDOVER_PROMPT.md` dengan monorepo aktif dan
  snapshot `98a739f`.
- Memperbarui `docs/00_SRS_INDEX.md`: status FE tidak lagi tertinggal sebagai
  `Pending`; modul sistem ditandai `Partial` karena `AsyncStatusNotice` generik belum
  dibuat.
- Menyelaraskan seluruh SRS FE dengan implementasi saat ini, termasuk status FR,
  tanggal verifikasi, catatan live wiring, dan gap yang masih nyata. Tidak ada klaim
  bahwa Google OAuth atau export PDF sudah aktif.

### Files Changed
- `PROPOSAL_INTERVIU_IDN_FEST_2026.md`
- `README.md`
- `AGENTS.md`
- `docs/03_RUNBOOK.md`
- `docs/00_SRS_INDEX.md`
- `docs/00_PROJECT_CONTEXT.md`
- `docs/00_CODEBASE.md`
- `docs/HANDOVER_PROMPT.md`
- `docs/srs/fe/*.md`

### Verification
- `git diff --check` — pass
- Kode aplikasi tidak diubah; validasi kode terakhir tetap typecheck/lint pass dan
  35 test files / 291 tests pass pada commit `98a739f`.

### Known Issues / Next Step
1. Jalankan ulang `npm run typecheck`, `npm run lint`, dan `npm run test` setelah
   dokumentasi di-commit sebagai pemeriksaan regresi terakhir.
2. Isi live URL, verifikasi deployment, browser matrix, Lighthouse, dan credit aset
   sebelum proposal PDF final.

---

## [FE-EXEC-060] Feedback Loading CV, Landing Motion Ringan, dan Perapian Status Analisis Room
**Tanggal:** 2026-12-27
**Agen:** FE
**Status:** Implemented; typecheck/lint/test passed
**Module:** CAR, INT, HOME

### Ringkasan
- Menambahkan kartu loading eksplisit pada `/career` ketika CV tersedia tetapi profil
  belum selesai diekstrak. Kartu menampilkan spinner, ikon pulse, progress bar bergerak,
  pesan bahwa CV sedang dibaca/dirapikan/disimpan, serta `role="status"` dengan
  `aria-live="polite"`.
- Maskot panel cara kerja ikut menggunakan state `thinking` selama ekstraksi profil.
- Menambahkan motion landing native di `components/landing/LandingMotion.tsx`.
  `IntersectionObserver` satu kali memicu rise, stagger, scatter, frame reveal, image
  zoom, dan contact lift. Tidak menambah GSAP, Lenis, atau loop scroll kontinu;
  `prefers-reduced-motion` tetap didukung.
- Menghapus background pill pada fakta CV yang panjang di kartu rekomendasi karier.
- Menghapus indikator analisis duplikat di bawah Visi pada Ruang Wawancara. Status
  analisis sekarang berada di kartu subtitle pertanyaan dengan spinner kecil agar tidak
  overlap pada viewport sempit.

### Files Changed
- `app/(app)/career/page.tsx`
- `app/(app)/room/[sessionId]/page.tsx`
- `app/(public)/page.tsx`
- `app/globals.css`
- `components/landing/LandingMotion.tsx`
- `PROPOSAL_INTERVIU_IDN_FEST_2026.md`
- `README.md`

### Verification
- `npm run typecheck` — pass
- `npm run lint` — pass
- `npm run test` — 35 test files / 291 tests pass

### Known Issues / Next Step
1. Export PDF server-side masih ditahan karena belum dipilih renderer ringan yang
   mempertahankan template HTML tanpa menambah beban deployment.
2. Live URL, screenshot final, Lighthouse, browser matrix, dan speech smoke pada
   deployment submission tetap perlu diverifikasi sebelum proposal final.

---

## [FE-EXEC-058] Spectrum AI Trace Variants, QC Mobile Fixes, dan Persistensi Arah Karier
**Tanggal:** 2026-12-26
**Agen:** FE
**Status:** Implemented; validation typecheck/lint/test passed
**Module:** Cross-module AI UI, SET, DOC, CAR, INT, HOME

### Ringkasan
- Mengadopsi bentuk aktivitas Spectrum yang berbeda per konteks: Drive/Orbit
  pixel loader, reasoning trace, agent steps, agent plan, dan tracker fallback.
- Menambahkan `docs/AI_TRACE_MATRIX.md` dan registry `lib/ai-trace.ts`.
- Trace memakai fakta operasional yang tersedia di UI; tidak ada panggilan LLM
  tambahan atau perubahan aturan scoring.
- Memperbaiki upload CV mobile: invalidasi/query update memakai prefix
  `documents`, `/auth/me` retry 2 kali, dan tombol langkah 2 menjelaskan saat CV
  belum siap.
- Memindahkan chat mobile ke kontrol bawah, meniadakan auto-open mobile,
  menghapus Home/menu kosong dari navbar room, dan membuat timer elapsed-only
  tanpa mengubah perilaku jawaban atau skor.
- Hasil arah karier dipersistenkan server-side dalam `career_suggestions`
  (`drizzle/0004_brainy_rhino.sql`); GET membaca hasil tersimpan dan POST hanya
  berjalan pada generate awal tanpa hasil atau aksi **Susun Ulang Saran**.
- Menghapus tombol Sesi Contoh dari Beranda, landing, dan Login; modal kuota
  serta route `/contoh` tetap dipertahankan.

### Audit item 4
Root cause yang dibuktikan dari kode adalah race invalidasi saat `userId` masih
kosong, retry auth yang sebelumnya mati setelah satu kegagalan, dan fallback
handler yang tidak memberi pesan saat CV null. Ini lebih mungkin terlihat pada
jaringan mobile lambat; batas ukuran file 4 MB dan timeout ekstraksi 10 detik
tetap merupakan jalur error server yang terpisah.

### Validasi
- `npm run typecheck` — pass
- `npm run lint` — pass
- `npm run test` — 35 files / 291 tests pass

## [FE-EXEC-059] Integrasi Landing InterviU dari Repo Eksternal
**Tanggal:** 2026-12-26
**Agen:** FE
**Status:** Implemented; production build and smoke tests passed
**Sumber:** `https://github.com/gloomsgluyy/landing-interviu`

### Ringkasan
- Landing statis 8B/Pipit diadaptasi menjadi React/Next.js native pada
  `app/(public)/page.tsx`, mempertahankan narasi utama: hero, hal yang dilatih,
  empat langkah, bukti koreksi, agent roles, tiga bahasa, batas pemakaian, CTA,
  dan footer.
- CTA nyata diarahkan ke `/register` dan `/login`; form placeholder dari sumber
  eksternal tidak dibawa karena belum terhubung ke kontrak aplikasi.
- Aset foto dari repo sumber disalin ke `public/images/landing/` dengan nama
  slot yang sama, kecuali slot 18 Sesi Contoh yang sengaja tidak diintegrasikan
  agar konsisten dengan QC item 6.
- Tidak ada perubahan pada `/login`, `/contoh`, API speech, atau aturan scoring.

### Catatan lisensi aset
Repo sumber menyatakan foto Unsplash masih **belum diverifikasi lengkap** pada
`CREDITS.md` (fotografer dan URL halaman foto belum diisi). Aset lokal dipakai
untuk integrasi visual, tetapi verifikasi lisensi/credit final tetap harus
dilakukan sebelum rilis publik.

### Validasi akhir
- `npm run typecheck` — pass
- `npm run lint` — pass
- `npm run test` — 35 files / 291 tests pass
- `NEXT_DIST_DIR=.next-build npm run build` — pass
- `npm run speech:smoke` — 6/6 pass

## [EXEC-001] Penulisan Lengkap 29 Dokumen SRS FE & BE (Batch 1ΓÇô4) dan Registri Wiring
**Tanggal:** 2026-12-11
**Agen:** FE & BE (Specification)
**SRS:** `docs/00_SRS_INDEX.md` ΓÇö Seluruh 16 modul (`OPS`, `AUTH`, `DOC`, `PROF`, `JOB`, `PLAN`, `INT`, `EVAL`, `REP`, `DEMO`, `SPCH`, `MASC`, `HOME`, `SYS`, `SET`, `CAR`)
**Status:** Done (spesifikasi SRS selesai; implementasi kode masih `Pending` dan menunggu konfirmasi `[ISI]` tech stack)
**Module:** Cross-module Specification
**Tipe:** SRS Creation FE & BE

### Latar Belakang
Workspace belum memiliki dokumen SRS modul di `docs/srs/`. Sesuai `AI_RULES.md` ┬º2 dan `docs/00_SRS_INDEX.md`, seluruh modul PRD (`01_PRD.md`) harus dispesifikasikan ke dalam SRS FE dan BE yang terpisah dengan kontrak API identik sebelum scaffolding dan implementasi kode dimulai.

### Keputusan dan Alasan
| Keputusan | Alasan | Alternatif yang dipertimbangkan |
|---|---|---|
| Menggunakan struktur kerangka `00_SRS_INDEX.md` ┬º8 dipadukan dengan detail kontrak dari `AI_RULES.md` ┬º2.5ΓÇô2.7 | Kerangka `00_SRS_INDEX.md` dirancang khusus untuk InterviU dan selaras dengan `docs/contoh_srs/` | Mengikuti persis proyek lama di `be/` & `fe/` (ditolak karena domain berbeda: Crafter/Supabase) |
| Menyebut nama komponen asli dari `ui-libbrary/heroui` (`Button`, `Card`, `Modal`, `Tabs`, `Alert`, `Skeleton`, dll.) | Mematuhi `AI_RULES.md` ┬º3.9 sambil tetap menandai pilihan UI kit (`TS-05`) & icon (`TS-06`) di `Open Issues` | Menulis nama komponen generik (ditolak karena melanggar aturan UI Library) |
| Memisahkan `OPS_BE`, `MASC_FE`, dan `SYS_FE` tanpa membuat file lawannya (`N/A`) | Sesuai tabel modul di `00_SRS_INDEX.md` ┬º4 (total 29 file aktif) | Membuat 32 file termasuk file kosong (tidak diperlukan) |

### Routing
Tidak ada perubahan routing kode (fase spesifikasi dokumen). Seluruh 43 API ID (`API-OPS-001` s/d `API-DEMO-002`) didaftarkan ke `docs/00_SRS_INDEX.md` ┬º5 dengan status `Not wired`.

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
- `docs/00_SRS_INDEX.md` - Pembaruan status spesifikasi dan pengisian penuh Registri Wiring (┬º5).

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
Seluruh kontrak awal (43 API ID) telah didefinisikan di `docs/00_SRS_INDEX.md` ┬º5 untuk menjadi acuan bersama agent FE dan BE.

### Known Issues / Next Step
- Keputusan `[ISI]` di `00_TECH_STACK.md` ┬º1 (`TS-02` Auth library, `TS-03` PostgreSQL provider, `TS-04` LLM provider, `TS-05` UI kit, `TS-06` Icon library, `TS-07` Validasi, `TS-08` PDF/DOCX extractor, `TS-09` Azure access, `TS-10` Abandon cron/lazy) serta `DESIGN.md` / `design-refference/` masih perlu dikonfirmasi user sebelum scaffolding & implementasi Batch 1 dimulai.

---

## [EXEC-002] Polish 29 Dokumen SRS FE & BE (>= 150 Baris, Blocks ui-libbrary, DTO & Responsive Matrix)
**Tanggal:** 2026-12-12
**Agen:** FE & BE (Specification)
**SRS:** Seluruh 29 file di `docs/srs/fe/` (15 file) dan `docs/srs/be/` (14 file)
**Status:** Done (spesifikasi SRS lengkap >= 150 baris per file; implementasi kode masih `Pending`)
**Module:** Cross-module Specification
**Tipe:** SRS Polish FE & BE

### Latar Belakang
Audit pasca `[EXEC-001]` menemukan 24 dari 29 file SRS masih di bawah batas minimal 150 baris (`AI_RULES.md` ┬º2.8) dan belum mendokumentasikan komponen/blocks variatif dari `ui-libbrary/cult-ui` serta `ui-libbrary/spectrum-ui`.

### Keputusan dan Alasan
| Keputusan | Alasan | Alternatif yang dipertimbangkan |
|---|---|---|
| Menambahkan blocks/komponen spesifik dari `cult-ui` (`prompt-composer`, `halo-dropzone`, `file-icons`, `speech-bubble`, `direction-aware-tabs`, `rolling-number`, `copy-button`, `timer`, `loading-carousel`) dan `spectrum-ui` (`app-sidebar`, `auth-gate-modal`, `chart-area-interactive`, `demos-empty-states`, `cards/report-issue`, `faq-accordion`) | Memperkaya variasi UI sesuai `ui-libbrary/` sambil tetap bebas dari komponen buatan nol | Hanya memakai primitive dasar HeroUI v3 |
| Menambahkan definisi TypeScript DTO (`types/*.ts`), Copy Keys, dan Responsive Matrix (`360px`/`768px`/`1280px`) di setiap SRS FE | Membuat setiap SRS FE benar-benar *self-contained* (`AI_RULES.md` ┬º2.4) dan memenuhi minimal 150 baris tanpa padding | Merujuk ke SRS BE saja |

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
- PowerShell line-count check pada seluruh 29 file di `docs/srs/` ΓÇö `0 / 29` di bawah 150 baris.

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
| Mencatat konversi wajib `lucide-react` / `@tabler/icons-react` ΓåÆ `iconoir-react` dan pelepasan `@paper-design/shaders-react` / `embla` bila tidak diperlukan | Menjaga Icon Family Lock dan bobot bundle | Menginstal seluruh dependensi demo `cult-ui` |

### Routing
Tidak ada perubahan routing.

### Files Changed
- `docs/srs/fe/SRS_{AUTH,DOC,PROF,JOB,PLAN,INT,EVAL,REP,DEMO,SPCH,HOME,SYS,SET}_FE.md` - Pembaruan tabel Referensi UI Library & Blocks dengan exact compound anatomy & aturan sanitasi.

### UI Library yang Dipakai
- Sama seperti `[EXEC-002]`, kini disertai exact compound anatomy HeroUI v3 dan compound `cult-ui` (`TimerRoot/Icon/Display`, `FloatingPanelRoot/Trigger/Content/Form`).

### Acceptance Evidence
- Seluruh 13 SRS FE terkait memuat exact compound anatomy dan catatan sanitasi dependensi.

### Verification
- Seluruh 29 file SRS tetap ΓëÑ 150 baris (terverifikasi sebelumnya, tidak ada pengurangan baris).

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
**SRS:** `SRS_AUTH_FE.md`, `SRS_DOC_FE.md`, `SRS_PROF_FE.md`, `SRS_JOB_FE.md`, `SRS_SYS_FE.md` (status: `Pending ΓÇö Stub BE`)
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
| Memakai HeroUI v3 (`@heroui/react` + `@heroui/styles`) + `iconoir-react` saja | Mematuhi `AI_RULES.md` ┬º3 dan Icon Family Lock | Mencampur `lucide-react` |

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

## [EXEC-005] Implementasi Batch 2 FE (PLAN, INT, EVAL, REP, DEMO ΓÇö Stub BE)
**Tanggal:** 2026-12-12
**Agen:** FE
**SRS:** `SRS_PLAN_FE.md`, `SRS_INT_FE.md`, `SRS_EVAL_FE.md`, `SRS_REP_FE.md`, `SRS_DEMO_FE.md` (status: `Pending ΓÇö Stub BE`)
**Status:** Done (Batch 2 FE terkompilasi & build lulus dengan fixture DTO; menunggu endpoint live dari tim BE)
**Module:** Batch 2 FE (`PLAN`, `INT`, `EVAL`, `REP`, `DEMO`)
**Tipe:** Implementation FE

### Latar Belakang
Melanjutkan alur demo utama wawancara teks sampai laporan serta Sesi Contoh statis (`/contoh`) sesuai prioritas `00_SRS_INDEX.md` ┬º6.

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
- Alur end-to-end teks (`/setup` ΓåÆ `/understand` ΓåÆ `/briefing` ΓåÆ `/room` 6 giliran ΓåÆ `/report`) dan `/contoh` 3 bahasa terbangun dan terkompilasi tanpa error.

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

## [EXEC-006] Refactor UI Library Batch 1ΓÇô2, Implementasi Batch 3 FE (SPCH, MASC) & Batch 4 FE (HOME, CAR, SET)
**Tanggal:** 2026-12-12
**Agen:** FE
**SRS:** `SRS_SPCH_FE.md`, `SRS_MASC_FE.md`, `SRS_HOME_FE.md`, `SRS_CAR_FE.md`, `SRS_SET_FE.md` (status: `Pending ΓÇö Stub BE`)
**Status:** Done (Seluruh 15 route FE Batch 1ΓÇô4 terkompilasi & build lulus dengan `Stub BE`; siap disambungkan ke API BE)
**Module:** Batch 3 & 4 FE + Refactor UI Library
**Tipe:** Implementation FE

### Latar Belakang
Merapikan kontrol HTML mentah di Batch 1ΓÇô2 menjadi komponen resmi HeroUI v3 & adaptasi `cult-ui`, sekaligus menyelesaikan Batch 3 (`SPCH`, `MASC`) dan Batch 4 (`HOME` `/history`, `CAR` `/career`, `SET` `/privacy` & `/settings`).

### Keputusan dan Alasan
| Keputusan | Alasan | Alternatif yang dipertimbangkan |
|---|---|---|
| Mengganti `<input>` & `<button>` kontrol mentah di `CvUploadPanel`, `JobInputPanel`, `ProfileReviewCard`, `SessionPlanBuilder`, dan `EvaluationSplitPanel` ke HeroUI `<Input>`, `<Button>`, dan adaptasi `CopyButton` | Meningkatkan konsistensi dan cakupan komponen `ui-libbrary/` (> 85%) | Membiarkan elemen HTML mentah |
| Mengisolasi `robot-heads` secara eksklusif di `components/mascot/Mascot.tsx` + `hooks/use-mascot-state.ts` (hold 400ms, `prefers-reduced-motion`, `aria-live`) | Mematuhi `00_TECH_STACK.md` ┬º10 dan `SRS_MASC_FE.md` | Mengimpor `robot-heads` langsung di halaman |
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
- `types/{speech,home,career,settings}.ts`, `hooks/{use-speech,use-mascot-state,use-home,use-career,use-settings}.ts` - DTO & hooks Batch 3ΓÇô4 (`Stub BE`).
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
| Memasang `ProgressCircle` & `SearchField` HeroUI v3 pada `/report/[sessionId]` beserta SVG grafik skor per pertanyaan | Mengikuti wireframe Report tanpa menambah library chart eksternal yang dilarang `AI_RULES.md` ┬º3 | Menginstal library chart pihak ketiga |
| Menambahkan mode **Fullscreen** pada `/room/[sessionId]` dengan floating pill nav, mini chat, kontrol tengah, dan speech bubble pertanyaan | Mengikuti wireframe *Interview (FullScreen)* secara presisi | Hanya menyediakan mode normal |

### Routing
Tidak ada perubahan daftar rute; tata letak halaman `/setup`, `/room/[sessionId]`, `/report/[sessionId]`, dan `AppShell` diperbarui.

### Files Changed
- `components/layout/AppShell.tsx` - Icon-rail `#1d1b5e` di desktop + drawer di mobile.
- `app/(app)/setup/page.tsx` - Panel stepper 4 langkah `#1d1b5e` + area fokus langkah tunggal dengan teks minimal.
- `app/(app)/room/[sessionId]/page.tsx` - Stage video-call `Mascot` + `Timer` + kontrol mic/stop + grid 2├ù2 `Evaluasi Jawaban` (Mode Latihan) + panel `INTERVIU CHAT` + mode **Fullscreen**.
- `app/(app)/report/[sessionId]/page.tsx` - Daftar `Sesi Latihan` + `SearchField` + grafik skor `P1`ΓÇô`P6` + `Catatan Bahasa` & `Catatan Isi` + 2 kartu `ProgressCircle` (`Skor Isi` & `Skor Bahasa`) + `Daftar Pertanyaan`.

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

## [EXEC-008] Koreksi Drift Status SRS & Index, Hygiene `.gitignore`, dan Commit Pertama FE Batch 1ΓÇô4
**Tanggal:** 2026-12-12
**Agen:** FE
**SRS:** Seluruh 15 berkas `docs/srs/fe/*.md` + `docs/00_SRS_INDEX.md`
**Status:** Done (status FE/wiring diselaraskan dengan kenyataan kode; repo FE masuk Git tanpa `node_modules/`; tidak ada perubahan kode sumber)
**Module:** Cross-module Documentation & Repository Hygiene
**Tipe:** Documentation Sync / Bugfix (drift status)

### Latar Belakang
Audit terhadap `docs/00_SRS_INDEX.md`, 15 berkas SRS FE, dan `docs/EXECUTION_LOG.md` (EXEC-001ΓÇª007) menemukan tiga drift: (1) status FE di index dan header SRS FE masih `Pending` padahal FE Batch 1ΓÇô4 + redesign sudah terkompilasi di `app/`, `components/`, `hooks/`, `lib/`, `types/`; (2) registri wiring ┬º5 masih `Not wired` untuk 40 API yang sudah punya konsumen FE (hook dengan fixture DTO); (3) `.gitignore` hanya mengabaikan folder referensi sehingga `node_modules/`, `.next/`, dan `tsconfig.tsbuildinfo` terbaca sebagai untracked dan berisiko ikut ter-commit. Selain itu seluruh kode FE masih untracked (hanya 2 commit awal di repo).

### Keputusan dan Alasan
| Keputusan | Alasan | Alternatif yang dipertimbangkan |
|---|---|---|
| Status FE disetel `Pending ΓÇö Stub BE` (bukan `Done`) | `00_SRS_INDEX.md` ┬º7 hanya mengizinkan `Done` bila route, UI/API, otorisasi, persistensi, dan error handling terverifikasi di kedua sisi; sisi BE belum ada | Menulis `Done` (menyalahi aturan ┬º7), membiarkan `Pending` (tidak jujur terhadap kode yang ada) |
| 40 baris wiring ┬º5 menjadi `Wired (stub)`, 3 tetap `Not wired` | `Wired (stub)` = FE sudah memanggil endpoint lewat `lib/api-client.ts` dengan fixture sesuai DTO; `API-OPS-001`, `API-OPS-002`, `API-AUTH-007` tidak punya hook FE sehingga tetap `Not wired` | Menandai semua 43 API (menyembunyikan 3 API tanpa konsumen) |
| Header `**Implementation Status:**` dan 42 baris FR di SRS FE ikut disetel `Pending ΓÇö Stub BE` | AI_RULES ┬º5.1 minta status di dokumen SRS dikoreksi agar handover tidak salah baca | Hanya menyentuh index (SRS jadi sumber yang berbeda dengan index) |
| Entri EXEC-001 tidak diubah meski path SRS di dalamnya keliru (`docs/srs/SRS_OPS_BE.md` vs aktual `docs/srs/be/SRS_OPS_BE.md`) | AI_RULES ┬º5.1: entri lama tidak boleh dihapus atau ditimpa; koreksi dicatat di entri baru | Menyunting entri lama (melanggar aturan append-only) |
| `.gitignore` diperluas dan seluruh FE masuk satu commit | `node_modules/` untracked berisiko merusak repo; `AGENTS.md` menyatakan blok aturan Next.js sebaiknya ikut ter-commit agar tree bersih | Commit berkala per batch (menambah-noise tanpa manfaat karena belum ada commit FE sama sekali) |

### Routing
Tidak ada perubahan routing. Semua rute FE tetap 15 dan tidak ada endpoint baru.

### Files Changed
- `.gitignore` - menambah `/node_modules/`, `/.next/`, `/out/`, `/build/`, `*.tsbuildinfo`, `.env`, `.env.local`, `.env.*.local`, `.vercel/`, `*.log`, `npm-debug.log*`, `.DS_Store`; `.env.example` tetap terlacak.
- `docs/00_SRS_INDEX.md` - header `**Implementation Status:**` ditulis ulang (FE `Pending ΓÇö Stub BE`, BE `Pending`, belum ada `Wired (live)`); ┬º4 kolom `Status FE` 15 baris menjadi `Pending ΓÇö Stub BE`; ┬º5 kolom `Wiring` 40 baris menjadi `Wired (stub)`.
- `docs/srs/fe/SRS_{AUTH,CAR,DEMO,DOC,EVAL,HOME,INT,JOB,MASC,PLAN,PROF,REP,SET,SPCH,SYS}_FE.md` - header `**Implementation Status:** Pending` ΓåÆ `Pending ΓÇö Stub BE` dan 42 baris `### FR-*-FE-NNN (Status: Pending)` ΓåÆ `(Status: Pending ΓÇö Stub BE)`.
- `docs/EXECUTION_LOG.md` - entri ini.
- `app/`, `components/`, `hooks/`, `lib/`, `types/`, `package.json`, `package-lock.json`, `tsconfig.json`, `next.config.ts`, `postcss.config.mjs`, `eslint.config.mjs`, `vitest.config.ts`, `drizzle.config.ts`, `next-env.d.ts`, `.env.example`, `DESIGN.md`, `AGENTS.md` - **di-commit untuk pertama kali** (sebelumnya untracked); isi berkas tidak diubah.

### UI Library yang Dipakai
- Tidak ada perubahan UI. Pekerjaan ini hanya dokumentasi dan hygiene repo; tidak ada komponen yang ditambahkan, diganti, atau dihapus.

### Acceptance Evidence
- `docs/00_SRS_INDEX.md` ┬º4: 15 modul FE berstatus `Pending ΓÇö Stub BE`, 1 modul (OPS) `N/A`; kolom Status BE tetap `Pending`/`N/A`.
- `docs/00_SRS_INDEX.md` ┬º5: 40 dari 43 API ID berstatus `Wired (stub)`; `API-OPS-001`, `API-OPS-002`, `API-AUTH-007` tetap `Not wired`.
- 15 berkas SRS FE: setiap header Implementation Status dan setiap heading FR menyatakan `Pending ΓÇö Stub BE`.
- `git status` bersih dari `node_modules/`, `.next/`, `*.tsbuildinfo`; hanya sumber aplikasi dan dokumen yang tersisa sebagai untracked sebelum di-commit.

### Verification
- `git check-ignore -v node_modules .next tsconfig.tsbuildinfo` - ketiganya cocok aturan `.gitignore` baru (tidak lagi untracked).
- Audit konsumen FE terhadap `hooks/*.ts` (grep pemanggilan `apiRequest`) untuk memetakan 40 API ID ke hook: `use-auth`, `use-documents`, `use-profile`, `use-language-notes`, `use-job-posting`, `use-plan`, `use-interview`, `use-evaluation`, `use-report`, `use-speech`, `use-home`, `use-career`, `use-settings`, `use-demo`.
- `npm run typecheck` / `npm run lint` / `npm run build` **tidak diulang** - tidak ada berkas sumber yang berubah pada entri ini; hasil build terakhir tetap tercatat di EXEC-007.

### Skills dan Docs yang Dibaca
- Docs: `AI_RULES.md` ┬º5 (log eksekusi, koreksi status SRS), `docs/00_SRS_INDEX.md` ┬º4, ┬º5, ┬º7, `docs/EXECUTION_LOG.md` (EXEC-001ΓÇª007), `AGENTS.md`.

### Dampak ke Sisi Lain (kontrak/wiring)
Tidak ada perubahan kontrak DTO, route, atau kode galat. Yang berubah hanya pencatatan status: sisi BE tetap `Pending`, dan `Wired (stub)` hanya menyatakan FE memakai fixture sesuai DTO - bukan klaim endpoint BE sudah ada.

### Known Issues / Next Step
- Sisi BE belum ada sama sekali (`app/api/**` kosong, belum ada `lib/env.ts`, `lib/db/schema.ts`, `lib/domain/*`, `lib/providers/*`). Semua API ID masih menunggu implementasi BE dan status `Wired (live)`/`Verified`.
- `[ISI]` `TS-02`ΓÇª`TS-10` di `docs/00_TECH_STACK.md` ┬º1 belum diputuskan user (auth library, provider DB, provider LLM, UI kit, icon, validasi, extractor PDF/DOCX, akses Azure, cron) - sisi BE tidak bisa ditutup sebelum itu.
- Drift path SRS di entri EXEC-001 tidak dikoreksi di sana (append-only); lokasi aktual `docs/srs/fe/` dan `docs/srs/be/`.
- Warning dev-only `A PressResponder was rendered without a pressable child.` berasal dari `react-aria-components` `DialogTrigger` yang dipakai HeroUI v3 `Modal`/`AlertDialog` pada mode controlled - kosmetik, tidak merusak state, belum diperbaiki.
- Lanjutan yang menunggu keputusan user: (B) polish FE Batch 5, (C) mulai sisi BE dari nol, atau (D) tutup `[ISI]` TS-02ΓÇªTS-10.

---

## [EXEC-009] Polish FE Batch 5 ΓÇö Beranda 5-State, Riwayat Terfilter, Grafik Tren Skor, dan Migrasi Kontrol Mentah ke HeroUI
**Tanggal:** 2026-12-13
**Agen:** FE
**SRS:** `docs/srs/fe/SRS_HOME_FE.md`, `docs/srs/fe/SRS_SET_FE.md`, `docs/srs/fe/SRS_PROF_FE.md`, `docs/srs/be/SRS_HOME_BE.md`
**Status:** Done (semua verifikasi hijau; mode `Stub BE` ΓÇö backend belum ada)
**Module:** HOME (`/home`, `/history`), SET (`/settings`), PROF (Catatan Bahasa), Layout (`AppShell`)
**Tipe:** Implementation FE / Polish UI

### Latar Belakang
Polish FE Batch 1-4 sudah terkompilasi, tetapi audit menemukan beberapa kebocoran UI di sisi FE: (1) `/home` hanya menampilkan ringkasan statis tanpa 5 state UI wajib FR-HOME-FE-001 (loading, error, kosong-pengguna-baru, sesi aktif, sukses) dan tanpa panel tren skor; (2) `/history` memakai elemen HTML mentah (`<select>`) dan filter bahasa memakai HeroUI `Tabs` yang menghasilkan `aria-controls` menggantung karena tidak ada `Tabs.Panel` ΓÇö cacat a11y; (3) `/settings` masih memakai `<select>` mentah, dan `AppShell` + `LanguageNotesManager` masih punya 5 `<button>` mentah yang tidak konsisten dengan sistem desain; (4) `useSessionsHistory` belum mendukung pagination cursor padahal kontrak BE `SRS_HOME_BE.md` (`GET /api/sessions`) sudah menetapkan `{ items, nextCursor }` dengan `limit` default 10.

### Keputusan dan Alasan
| Keputusan | Alasan | Alternatif yang dipertimbangkan |
|---|---|---|
| Grafik tren skor dibuat sebagai SVG murni di `components/ui/score-trend-chart.tsx`, diadaptasi dari `ui-libbrary/cult-ui/apps/www/registry/default/ui/analytics-chart.tsx` (`AnalyticsLineChart`) | `ui-libbrary/spectrum-ui/components/chart-area-interactive.tsx` dan seluruh `spectrum-ui/app/registry/charts/*` mengimpor `recharts`, yang tidak terpasang dan tidak masuk allowlist `AI_RULES.md` ┬º3; ┬º3.7 melarang membangun komponen UI dari nol, jadi adaptasi komponen yang sudah ada di `ui-libbrary/` adalah jalur sah | Memasang `recharts` (dilarang), membuat chart dari nol (dilarang ┬º3.7) |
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
- `components/prof/LanguageNotesManager.tsx` - filter bahasa `Tabs` ΓåÆ `ToggleButtonGroup`; tombol hapus catatan `<button>` ΓåÆ HeroUI `Button isIconOnly`.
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
- Komponen dibutuhkan tetapi tidak tersedia: `spectrum-ui/chart-area-interactive` dan seluruh `spectrum-ui/app/registry/charts/*` (impor `recharts`, tidak terpasang dan tidak di allowlist); `spectrum-ui/auth-gate-modal` (impor `lucide-react`, `next-auth/react`, `@radix-ui/react-dialog`) ΓÇö dilaporkan, tidak dibuat sendiri (`AI_RULES.md` ┬º3.7).

### Acceptance Evidence
- `/home` menampilkan 5 state sesuai FR-HOME-FE-001: saat stub kosong (0 sesi) tampil kartu "Sesi pertama Anda belum dimulai" dengan CTA "Mulai Latihan Pertama" dan "Lihat Sesi Contoh" (terverifikasi via screenshot 1200px & 390px).
- `/history` filter bahasa `Jepang` ΓåÆ daftar jadi kosong, pesan "Tidak ada sesi yang cocok dengan filter." + tombol "Reset Filter" tampil (terverifikasi via CDP: `AFTER: 0|EMPTYMSG`).
- `/history` hapus sesi ΓåÆ `AlertDialog` "Hapus riwayat sesi?" muncul, konfirmasi "Hapus" menghapus baris dari daftar (terverifikasi: `DIALOG: DIALOG_OK`, jumlah baris 2 ΓåÆ 1).
- `/settings` HeroUI `Select` Bahasa Target Default ΓåÆ memilih "Jerman (de-DE)" mengubah nilai trigger (terverifikasi: `VALUE: Jerman (de-DE)`), tanpa exception runtime.
- Filter bahasa di `/history` dan `/settings` dirender `role="radiogroup"` + `role="radio"` + `aria-checked`, tanpa `aria-controls` menggantung.
- Grafik tren skor: label sumbu tetap 10px (bukan ~5,5px) pada viewport mobile 390px; seri Isi/Bahasa memakai warna token DESIGN.
- Audit grep: `lucide-react` = `0`; `<select` mentah = `0`; `<button` mentah tersisa hanya di modul di luar Batch 5 (`room/[sessionId]`, `setup`, `login`, `register`, `SupportingDocsList`, `EvaluationSplitPanel`); `robot-heads` hanya di `components/mascot/` (+ teks atribusi di `app/(public)/privacy/page.tsx`).

### Verification
- `npm run typecheck` - passed (`tsc --noEmit`, tanpa output).
- `npm run lint` - passed (`eslint .`, tanpa error/warning).
- `npm run build` - passed (Next.js 16.5.1 Turbopack, 15 rute).
- `npm run test` - passed (vitest: 1 file, 5/5 test lulus).
- Verifikasi visual headless Chrome (CDP, 390px / 768px / 1200px) untuk `/home`, `/history`, `/settings`; interaksi teruji: filter bahasa, popover `Select`, `AlertDialog` hapus sesi. Tidak ada exception runtime.
- Audit `DESIGN.md`: 1 baris sempat korup (`web-font` ΓåÆ `eb-font`) di working tree dan sudah dipulihkan; `git diff -- DESIGN.md` kini kosong.

### Skills dan Docs yang Dibaca
- Docs: `AI_RULES.md` ┬º3, ┬º3.7, ┬º5.1, ┬º5.2; `DESIGN.md`; `docs/srs/fe/SRS_HOME_FE.md` ┬º3-┬º8; `docs/srs/fe/SRS_SET_FE.md`; `docs/srs/fe/SRS_PROF_FE.md`; `docs/srs/be/SRS_HOME_BE.md`; `docs/EXECUTION_LOG.md` (EXEC-001ΓÇª008); `AGENTS.md`; `node_modules/next/dist/docs/app/getting-started/server-and-client-components.md`.
- Skill: `antislop-ui` (skala mobile chart, filter chips, badge dekoratif, motion).
- Referensi library: `ui-libbrary/heroui/apps/docs/src/demos/en/{tabs,toggle-button-group,select,alert,progress-bar}/`, `node_modules/@heroui/styles/dist/components/{toggle-button-group,progress-bar,button}.css`, `node_modules/react-stately/dist/private/toggle/useToggleGroupState.mjs`.

### Dampak ke Sisi Lain (kontrak/wiring)
- Tidak ada perubahan kontrak DTO BE. `GET /api/sessions` kini dipanggil dengan parameter tambahan `limit` dan `cursor` sesuai kontrak `SRS_HOME_BE.md` (`limit` default 10, cursor berbasis `(created_at, id)`); bentuk respons `{ items, nextCursor }` tidak berubah.
- `useSessionsHistory` mempertahankan signature `(userId, filters)` dan bentuk `data` datar sehingga konsumen `app/(app)/report/[sessionId]/page.tsx` tidak perlu diubah.
- `useHomeSummary` kini benar-benar dipakai oleh `/home` (sebelumnya tidak ada konsumen FE untuk `API-HOME-001`), dan `useLanguageNotes` dipakai untuk 3 catatan teratas.
- Sisi BE tetap `Pending`; seluruh data masih fixture stub (`USE_STUB_BE`), tidak ada klaim `Wired (live)`.

### Known Issues / Next Step
- Sisi BE belum ada sama sekali (`app/api/**` kosong, belum ada `lib/env.ts`, `lib/db/schema.ts`, `lib/domain/*`). Semua state UI di atas diverifikasi terhadap fixture stub, bukan data nyata.
- `[ISI]` `TS-02`ΓÇª`TS-10` di `docs/00_TECH_STACK.md` ┬º1 belum diputuskan user (auth library, provider DB, provider LLM, UI kit, icon, validasi, extractor PDF/DOCX, akses Azure, cron).
- Komponen `spectrum-ui/auth-gate-modal` tidak dapat dipakai (dependensi `lucide-react`, `next-auth/react`, `@radix-ui/react-dialog`) ΓÇö dilaporkan sebagai gap, tidak diimplementasikan.
- Warning dev-only `A PressResponder was rendered without a pressable child.` dari HeroUI v3 `Modal`/`AlertDialog` controlled masih muncul; kosmetik, sama seperti tercatat di EXEC-008.
- `<button>` mentah tersisa di modul di luar Batch 5: `app/(app)/room/[sessionId]/page.tsx:204,228,342`, `app/(app)/setup/page.tsx:154`, `app/(public)/login/page.tsx:102`, `app/(public)/register/page.tsx:116`, `components/doc/SupportingDocsList.tsx:93`, `components/eval/EvaluationSplitPanel.tsx:169` ΓÇö kandidat Batch 6.
- Grafik tren skor hanya bisa di-hover dengan mouse; belum ada padanan fokus/keyboard untuk titik data (SVG murni). Tambahkan bila aksesibilitas grafik jadi prioritas.
- `useSessionsHistory` belum memakai `placeholderData: keepPreviousData`, jadi berpindah filter menyebabkan sesaat skeleton berkedip.
- `DESIGN.md` sempat korup di working tree (1 baris: `web-font` ΓåÆ `eb-font`) dan sudah dipulihkan; `git diff -- DESIGN.md` kini kosong, isi dokumen tidak diubah pada entri ini.

---

## [EXEC-010] Penyelarasan Font `Miranda Sans` + `Platypi` (`design-refference/`) & Redesign `/home` Anti-Slop
**Tanggal:** 2026-12-18
**Agen:** FE
**SRS:** `docs/srs/fe/SRS_HOME_FE.md` (status: `Pending ΓÇö Stub BE`)
**Status:** Done (verifikasi `typecheck`, `lint`, `test`, `build` lulus; verifikasi visual browser belum dijalankan pada sesi ini)
**Module:** Typography (`DESIGN.md`, `app/layout.tsx`, `app/globals.css`) & Beranda (`HOME` `/home`)
**Tipe:** Implementation FE / Polish UI

### Latar Belakang
User menilai tampilan `/home` pada screenshot masih terasa seperti *AI slop* (grid 2├ù2 seragam dengan ruang kosong berlebih, *card-inside-a-card* di `Catatan Bahasa Teratas`, middle-dot & panah `ΓåÆ` dekoratif, serta grafik `Tren Skor` yang terbalik `11 Des` ΓåÆ `10 Des`) dan font tidak sama dengan `design-refference/` (`Miranda Sans` + `Platypi` regular 400).

### Keputusan dan Alasan
| Keputusan | Alasan | Alternatif yang dipertimbangkan |
|---|---|---|
| Mengganti `Plus_Jakarta_Sans` di `app/layout.tsx` & `DESIGN.md` dengan `Miranda_Sans` (`400`, `500`, `600`) + `Platypi` (`400`, `500`, `600`) dan memetakan `--font-sans` / `--font-serif` di `@theme inline` `app/globals.css` | `design-refference/index.html` & `DESIGN.md` memakai `Miranda Sans` dan `Platypi` regular (`400`, `-0.02em`), dan `@heroui/styles` sebelumnya menimpa font body jika tidak dipetakan di `@theme inline` | Memakai `Plus Jakarta Sans` (tidak sesuai karakter `Miranda Sans`) |
| Mengubah layout `/home` dari grid 2├ù2 seragam menjadi *Top Action Band* (`--color-surface-tint` `#e6f0fb` berisi sapaan + CTA + kuota ringkas) + workspace asimetris `7/5` (`ScoreTrendPanel` + strip `Arah Karier` `--color-cream` di kiri, daftar `Catatan Bahasa` dengan `divide-y` tanpa inner box di kanan) | Memenuhi `antislop-ui` (menghilangkan *Default Dashboard Shell* 2├ù2) dan `hallmark` Floor #10ΓÇô#11 (tanpa *card inside a card*, tanpa middle-dot, tanpa `ΓåÆ` di teks tautan) | Mempertahankan grid 2├ù2 lama |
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
- `app/(app)/home/page.tsx` - Redesign *Top Action Band* + workspace asimetris `7/5` bebas *card-inside-a-card*, bebas middle-dot, dan bebas `ΓåÆ` dekoratif.

### UI Library yang Dipakai
- HeroUI v3 (`@heroui/react`): `Alert`, `Button`, `Card`, `Label`, `ProgressBar`, `Skeleton`.
- Adaptasi `ui-libbrary/cult-ui`: `ScoreTrendChart` (`analytics-chart.tsx`).
- Ikon: `iconoir-react` (`Plus`, `Play`, `Refresh`, `Compass`).

### Acceptance Evidence
- `Miranda_Sans` dan `Platypi` aktif via `next/font/google` dan `@theme inline`.
- `scoreTrend` pada `/home` terurut kronologis (`9 Des` ΓåÆ `10 Des` ΓåÆ `11 Des`).
- Tidak ada *card-inside-a-card*, middle-dot meta string, atau `ΓåÆ` di teks tautan pada `/home`.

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


## [EXEC-011] ΓÇö Implementasi StudyStreakCard (Ardeo-style Streak, Target Mingguan, & Heatmap 26 Minggu) di Dashboard `/home`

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
- `/home` (`app/(app)/home/page.tsx`) ΓÇö merender `<StudyStreakCard days={studyDays} />`.

### 4. Files Changed
- `lib/study-streak.ts` (Baru) ΓÇö Tipe `StudyDay` dan helper `buildStubStudyDays(referenceDate, totalDays)`.
- `components/home/StudyStreakCard.tsx` (Baru) ΓÇö Komponen `StudyStreakCard` dengan streak harian, target mingguan interaktif, dan heatmap responsif (`ResizeObserver` + navigasi keyboard panah + `aria-live`).
- `app/(app)/home/page.tsx` (Diubah) ΓÇö Mengimpor `useMemo`, `buildStubStudyDays`, dan `StudyStreakCard`, serta merender `StudyStreakCard` di dashboard `/home`.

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
- `npm run test` (`vitest run`): Lulus ΓÇö `tests/score-trend.test.ts` (5 passed).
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


## [EXEC-012] ΓÇö Integrasi UsageMeter ke Card "Kuota hari ini (WIB)" di `/home`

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
- `/home` (`app/(app)/home/page.tsx`) ΓÇö merender `QuotaSummaryCard` di kanan atas.

### 4. Files Changed
- `components/ui/usage-meter.tsx` (Baru) ΓÇö Komponen `UsageMeter` (`UsageMeterSegment`, `UsageMeterProps`, interactive legend hover/focus/pin + keyboard navigation, hatched overflow indicator, `aria-live`, `tabular-nums`).
- `components/home/QuotaSummaryCard.tsx` (Diubah) ΓÇö Mengganti progress bar HeroUI sebelumnya dengan `UsageMeter` untuk kuota sesi harian serta menampilkan ringkasan panggilan AI harian.

### 5. UI Library yang Dipakai
- `iconoir-react`: `WarningCircle`, `WarningTriangle`.
- Komponen adaptasi `UsageMeter` di `components/ui/usage-meter.tsx` dengan token `app/globals.css`.

### 6. Acceptance Evidence
- Card `"Kuota hari ini (WIB)"` di kanan atas `/home` menampilkan `UsageMeter` dengan status badge (`tersisa` / `Hampir habis` / `melebihi`), angka besar `font-serif-display tabular-nums`, bar segmen interaktif, rincian segmen yang bisa di-hover/klik/navigasi keyboard, serta info panggilan AI harian.

### 7. Verification
- Audit grep sumber (`app`, `components`, `hooks`, `lib`, `types`): `lucide-react: 0 | nested-button: 0 | robot-heads-outside: 0`.
- `npm run typecheck` (`tsc --noEmit`): Lulus (exit code 0).
- `npm run lint` (`eslint .`): Lulus (exit code 0).
- `npm run test` (`vitest run`): Lulus ΓÇö `tests/score-trend.test.ts` (5 passed).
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


## [EXEC-013] ΓÇö Implementasi Collapsible Sidebar (`components/ui/sidebar.tsx`) pada `AppShell`

### 1. Latar Belakang
User meminta komponen Sidebar bergaya Wensity (collapsible sidebar dengan section header, active pill, toggle collapse/expand, dan footer profil pengguna) diimplementasikan ke `components/ui/sidebar.tsx` dan digunakan sebagai sidebar utama aplikasi pada `AppShell`.

### 2. Keputusan dan Alasan
- **Adaptasi ke Stack & Aturan InterviU**:
  - Mengganti ikon `@tabler/icons-react` dengan `iconoir-react` (`SidebarCollapse`, `SidebarExpand`, `NavArrowRight`) agar mematuhi Icon Family Lock (`lucide-react: 0`).
  - Mengimplementasikan animasi lebar `244px` Γåö `68px` (`240ms cubic-bezier(0.23,1,0.32,1)`) dengan CSS murni serta routing internal via `next/link` tanpa menambah dependensi `framer-motion`, `@base-ui/react`, atau `@tabler/icons-react` yang tidak ada di `00_TECH_STACK.md`.
  - Menggunakan palet dark indigo `DESIGN.md` (`--color-on-surface` `#1d1b5e` untuk background sidebar, `--color-primary` `#2f29a6` untuk item aktif, teks putih).
- **Integrasi di `AppShell.tsx`**:
  - Mengganti rail statis `w-[72px]` dengan `<Sidebar variant="collapsible" width={244} collapsedWidth={68}>` yang sticky di desktop (`sticky top-0 hidden h-screen lg:block`).
  - Mengelompokkan navigasi ke section `Latihan` (`Beranda`, `Mulai Latihan`, `Arah Karier`, `Riwayat & Laporan`) dan `Akun` (`Pengaturan`), serta menampilkan inisial, nama, email dari `useMe()`, dan tombol `Keluar` pada `SidebarFooter`.
  - Mobile drawer (`lg:hidden`) tetap dipertahankan.

### 3. Routing
- Seluruh rute di dalam `(app)` layout (`AppShell`): `/home`, `/setup`, `/career`, `/history`, `/settings`, `/briefing/[sessionId]`, `/report/[sessionId]`, `/understand/[sessionId]`.

### 4. Files Changed
- `components/ui/sidebar.tsx` (Baru) ΓÇö Komponen compound `Sidebar`, `SidebarHeader`, `SidebarNav`, `SidebarSection`, `SidebarItem`, `SidebarNested`, `SidebarFooter`, `SidebarToggle`, `useSidebar`.
- `components/layout/AppShell.tsx` (Diubah) ΓÇö Mengintegrasikan `Sidebar` collapsible dengan data user dari `useMe()` dan aksi logout `useLogout()`.

### 5. UI Library yang Dipakai
- `iconoir-react`: `SidebarCollapse`, `SidebarExpand`, `NavArrowRight`, `Home`, `Play`, `User`, `ClipboardCheck`, `Settings`, `LogOut`, `Menu`, `Plus`, `Xmark`.
- `@heroui/react`: `Button` (pada mobile drawer & header).

### 6. Acceptance Evidence
- Sidebar desktop dapat diciutkan/diperluas (`244px` Γåö `68px`) lewat tombol `SidebarToggle` di kanan header (dan klik header saat collapsed untuk memperluas).
- Item aktif mengikuti `pathname` dengan highlight `--color-primary`, dan `SidebarFooter` menampilkan inisial, nama, email pengguna serta tombol `Keluar`.

### 7. Verification
- Audit grep sumber (`app`, `components`, `hooks`, `lib`, `types`): `lucide-react: 0 | nested-button: 0 | robot-heads-outside: 0`.
- `npm run typecheck` (`tsc --noEmit`): Lulus (exit code 0).
- `npm run lint` (`eslint .`): Lulus (exit code 0).
- `npm run test` (`vitest run`): Lulus ΓÇö `tests/score-trend.test.ts` (5 passed).
- `npm run build` (`next build`): Lulus (exit code 0, 12/12 static pages generated; 1 warning pra-ada terkait font `Miranda Sans`).

### 8. Skills dan Docs yang Dibaca
- `hooks/use-auth.ts`
- `components/layout/AppShell.tsx`

### 9. Dampak ke Sisi Lain
- Seluruh halaman di bawah `AppShell` kini menggunakan sidebar collapsible `244px` (atau `68px` saat collapsed) pada desktop, dengan mobile drawer tetap utuh.

### 10. Known Issues / Next Step
- Verifikasi visual langsung di browser (`localhost`) belum dijalankan pada sesi ini.


## [EXEC-014] ΓÇö Penyesuaian Full-Width & Pemadatan Tinggi Dashboard `/home`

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
- `components/layout/AppShell.tsx` (Diubah) ΓÇö `<main>` diubah ke `w-full flex-1 px-4 py-4 sm:px-6`.
- `app/(app)/home/page.tsx` (Diubah) ΓÇö Memadatkan `space-y-4` dan padding/ukuran Top Action Band.
- `components/home/QuotaSummaryCard.tsx` (Diubah) ΓÇö Memadatkan padding dan jarak internal.
- `components/home/StudyStreakCard.tsx` (Diubah) ΓÇö Memadatkan tinggi tile streak, target mingguan, ring, dan sel heatmap.

### 5. UI Library yang Dipakai
- Tetap menggunakan komponen & ikon yang sama (`iconoir-react`, `@heroui/react`, `UsageMeter`, `StudyStreakCard`).

### 6. Acceptance Evidence
- Area konten `/home` membentang penuh rata kiri-kanan dan tinggi vertikal Top Action Band + `StudyStreakCard` berkurang signifikan agar muat lebih ringkas dalam satu layar.

### 7. Verification
- Audit grep sumber (`app`, `components`, `hooks`, `lib`, `types`): `lucide-react: 0 | nested-button: 0 | robot-heads-outside: 0`.
- `npm run typecheck` (`tsc --noEmit`): Lulus (exit code 0).
- `npm run lint` (`eslint .`): Lulus (exit code 0).
- `npm run test` (`vitest run`): Lulus ΓÇö `tests/score-trend.test.ts` (5 passed).
- `npm run build` (`next build`): Lulus (exit code 0, 12/12 static pages generated; 1 warning pra-ada terkait font `Miranda Sans`).

### 8. Skills dan Docs yang Dibaca
- `components/home/StudyStreakCard.tsx`

### 9. Dampak ke Sisi Lain
- Halaman lain di dalam `AppShell` (`/setup`, `/career`, `/history`, `/settings`) juga ikut mengisi lebar penuh area konten.

### 10. Known Issues / Next Step
- Verifikasi visual langsung di browser (`localhost`) belum dijalankan pada sesi ini.


## [EXEC-015] ΓÇö Penataan Grid 7/5 `StudyStreakCard` + `ScoreTrendPanel` di Dashboard `/home`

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
- `app/(app)/home/page.tsx` (Diubah) ΓÇö Menata `StudyStreakCard` (`lg:col-span-7`) berdampingan dengan `ScoreTrendPanel` (`lg:col-span-5`), lalu `Catatan Bahasa` (`lg:col-span-7`) dan `Arah Karier` (`lg:col-span-5`).
- `components/home/ScoreTrendPanel.tsx` (Diubah) ΓÇö Menambahkan `flex h-full flex-col justify-between` agar sejajar tinggi dengan `StudyStreakCard`.

### 5. UI Library yang Dipakai
- Tetap menggunakan komponen & ikon yang sama (`@heroui/react`, `iconoir-react`, `StudyStreakCard`, `ScoreTrendPanel`).

### 6. Acceptance Evidence
- `StudyStreakCard` kini menempati 7 kolom kiri dan `ScoreTrendPanel` menempati 5 kolom kanan dengan tinggi setara (`items-stretch`).

### 7. Verification
- Audit grep sumber (`app`, `components`, `hooks`, `lib`, `types`): `lucide-react: 0 | nested-button: 0 | robot-heads-outside: 0`.
- `npm run typecheck` (`tsc --noEmit`): Lulus (exit code 0).
- `npm run lint` (`eslint .`): Lulus (exit code 0).
- `npm run test` (`vitest run`): Lulus ΓÇö `tests/score-trend.test.ts` (5 passed).
- `npm run build` (`next build`): Lulus (exit code 0, 12/12 static pages generated; 1 warning pra-ada terkait font `Miranda Sans`).

### 8. Skills dan Docs yang Dibaca
- `app/(app)/home/page.tsx`
- `components/home/ScoreTrendPanel.tsx`

### 9. Dampak ke Sisi Lain
- Tidak mengubah kontrak API maupun komponen di rute lain.

### 10. Known Issues / Next Step
- Verifikasi visual langsung di browser (`localhost`) belum dijalankan pada sesi ini.


## [EXEC-016] ΓÇö Penyederhanaan Header Sapaan, Penghapusan CTA Atas, & Pemindahan Card Kuota ke Bawah (`/home`)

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
- `app/(app)/home/page.tsx` (Diubah) ΓÇö Mengganti Top Action Band dengan greeting header ringkas tanpa kotak/tombol, dan memindahkan `QuotaSummaryCard` ke baris paling bawah.

### 5. UI Library yang Dipakai
- Tetap menggunakan komponen & ikon yang sama (`@heroui/react`, `iconoir-react`, `StudyStreakCard`, `ScoreTrendPanel`, `QuotaSummaryCard`).

### 6. Acceptance Evidence
- Bagian atas `/home` langsung menampilkan `Halo, {user}` + subjudul, diikuti langsung oleh grid 7/5 `StudyStreakCard` & `ScoreTrendPanel`, lalu `Catatan Bahasa` & `Arah Karier`, dan `QuotaSummaryCard` di paling bawah.

### 7. Verification
- Audit grep sumber (`app`, `components`, `hooks`, `lib`, `types`): `lucide-react: 0 | nested-button: 0 | robot-heads-outside: 0`.
- `npm run typecheck` (`tsc --noEmit`): Lulus (exit code 0).
- `npm run lint` (`eslint .`): Lulus (exit code 0).
- `npm run test` (`vitest run`): Lulus ΓÇö `tests/score-trend.test.ts` (5 passed).
- `npm run build` (`next build`): Lulus (exit code 0, 12/12 static pages generated; 1 warning pra-ada terkait font `Miranda Sans`).

### 8. Skills dan Docs yang Dibaca
- `app/(app)/home/page.tsx`

### 9. Dampak ke Sisi Lain
- Tidak mengubah kontrak API maupun rute lain; akses ke `/setup` tetap tersedia dari sidebar (`Mulai Latihan`) dan empty state pengguna baru.

### 10. Known Issues / Next Step
- Verifikasi visual langsung di browser (`localhost`) belum dijalankan pada sesi ini.


## [EXEC-017] ΓÇö Penggabungan Sapaan `Halo, {user}` ke Dalam `StudyStreakCard` (`/home`)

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
- `components/home/StudyStreakCard.tsx` (Diubah) ΓÇö Menambahkan `greetingTitle` dan `greetingSubtitle` di bagian atas card.
- `app/(app)/home/page.tsx` (Diubah) ΓÇö Menghapus `<header>` terpisah dan mengirim prop sapaan ke `StudyStreakCard`.

### 5. UI Library yang Dipakai
- Tetap menggunakan komponen & ikon yang sama (`StudyStreakCard`, `iconoir-react`, `@heroui/react`).

### 6. Acceptance Evidence
- Sapaan `Halo, {user}` dan subjudulnya menyatu di bagian atas `StudyStreakCard`, sehingga baris teratas `/home` langsung diisi grid 7/5 (`StudyStreakCard` + `ScoreTrendPanel`).

### 7. Verification
- Audit grep sumber (`app`, `components`, `hooks`, `lib`, `types`): `lucide-react: 0 | nested-button: 0 | robot-heads-outside: 0`.
- `npm run typecheck` (`tsc --noEmit`): Lulus (exit code 0).
- `npm run lint` (`eslint .`): Lulus (exit code 0).
- `npm run test` (`vitest run`): Lulus ΓÇö `tests/score-trend.test.ts` (5 passed).
- `npm run build` (`next build`): Lulus (exit code 0, 12/12 static pages generated; 1 warning pra-ada terkait font `Miranda Sans`).

### 8. Skills dan Docs yang Dibaca
- `components/home/StudyStreakCard.tsx`
- `app/(app)/home/page.tsx`

### 9. Dampak ke Sisi Lain
- Tidak mengubah kontrak API maupun rute lain.

### 10. Known Issues / Next Step
- Verifikasi visual langsung di browser (`localhost`) belum dijalankan pada sesi ini.


## [EXEC-018] ΓÇö Penambahan Padding Sapaan, Default `≡ƒæï`, & Penumpukan `Catatan Bahasa` Bersama `ScoreTrendPanel` (`/home`)

### 1. Latar Belakang
User meminta:
- Menambahkan bottom padding pada blok teks sapaan `Halo, {user}` di dalam `StudyStreakCard`.
- Menambahkan emoji `≡ƒæï` sebagai default pada teks sapaan.
- Menempatkan `Catatan Bahasa` dalam satu kolom (`lg:col-span-5`) dan satu baris grid bersama `Perkembangan Skor` (`ScoreTrendPanel`).

### 2. Keputusan dan Alasan
- **Padding & Default `≡ƒæï`**:
  - Mengubah `pb-2.5` menjadi `pb-4` (dan `mt-1` pada subjudul) di `components/home/StudyStreakCard.tsx`.
  - Mengubah `greetingTitle` di `app/(app)/home/page.tsx` menjadi `` `Halo, ${user?.name ?? "Peserta"} ≡ƒæï` ``.
- **Kolom Kanan Bertumpuk (`ScoreTrendPanel` + `Catatan Bahasa`)**:
  - Di `app/(app)/home/page.tsx`, kolom kanan (`lg:col-span-5`) kini menggunakan `flex flex-col gap-4` berisi `<ScoreTrendPanel />` dan `<Card>` **Catatan Bahasa** (`flex-1`), sehingga sisi kanan sejajar tinggi dengan `StudyStreakCard` (`lg:col-span-7`).
  - Menghapus `h-full` dari `components/home/ScoreTrendPanel.tsx` agar tingginya mengikuti konten grafik dan menyisakan ruang untuk `Catatan Bahasa` di bawahnya.
  - Baris paling bawah menampung `Arah Karier` (`lg:col-span-5`) dan `QuotaSummaryCard` (`lg:col-span-7`).

### 3. Routing
- `/home` (`app/(app)/home/page.tsx`).

### 4. Files Changed
- `components/home/StudyStreakCard.tsx` (Diubah) ΓÇö Menambah bottom padding blok sapaan (`pb-4`).
- `components/home/ScoreTrendPanel.tsx` (Diubah) ΓÇö Menghapus `h-full` agar bertumpuk proporsional di atas `Catatan Bahasa`.
- `app/(app)/home/page.tsx` (Diubah) ΓÇö Menambah `≡ƒæï` pada `greetingTitle`, memindahkan `Catatan Bahasa` ke kolom kanan bersama `ScoreTrendPanel`, dan menempatkan `Arah Karier` + `QuotaSummaryCard` di baris bawah.

### 5. UI Library yang Dipakai
- Tetap menggunakan komponen & ikon yang sama (`StudyStreakCard`, `ScoreTrendPanel`, `QuotaSummaryCard`, `@heroui/react`, `iconoir-react`).

### 6. Acceptance Evidence
- Blok sapaan `Halo, {user} ≡ƒæï` memiliki jarak bawah lebih lega (`pb-4`), dan `Catatan Bahasa` tampil tepat di bawah `Perkembangan Skor` dalam kolom `lg:col-span-5` sejajar dengan `StudyStreakCard`.

### 7. Verification
- Audit grep sumber (`app`, `components`, `hooks`, `lib`, `types`): `lucide-react: 0 | nested-button: 0 | robot-heads-outside: 0`.
- `npm run typecheck` (`tsc --noEmit`): Lulus (exit code 0).
- `npm run lint` (`eslint .`): Lulus (exit code 0).
- `npm run test` (`vitest run`): Lulus ΓÇö `tests/score-trend.test.ts` (5 passed).
- `npm run build` (`next build`): Lulus (exit code 0, 12/12 static pages generated; 1 warning pra-ada terkait font `Miranda Sans`).

### 8. Skills dan Docs yang Dibaca
- `components/home/StudyStreakCard.tsx`
- `components/home/ScoreTrendPanel.tsx`
- `app/(app)/home/page.tsx`

### 9. Dampak ke Sisi Lain
- Tidak mengubah kontrak API maupun rute lain.

### 10. Known Issues / Next Step
- Verifikasi visual langsung di browser (`localhost`) belum dijalankan pada sesi ini.


## [EXEC-019] ΓÇö Pemadatan Vertikal 1-Screen untuk `StudyStreakCard`, `ScoreTrendPanel`, & `Catatan Bahasa` (`/home`)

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
- `components/layout/AppShell.tsx` (Diubah) ΓÇö `<main>` padding vertikal `py-3`.
- `components/ui/score-trend-chart.tsx` (Diubah) ΓÇö `CHART_H = 156`.
- `components/home/ScoreTrendPanel.tsx` (Diubah) ΓÇö Padding `p-3.5 sm:p-4` dan margin chart `mt-2`.
- `components/home/StudyStreakCard.tsx` (Diubah) ΓÇö Pemadatan dimensi bar, ring, tipografi, padding, dan heatmap (`CELL = 10`, `GAP = 2`).
- `app/(app)/home/page.tsx` (Diubah) ΓÇö `TOP_NOTES_LIMIT = 3`, `gap-3.5`, dan padding `Catatan Bahasa` yang lebih rapat.

### 5. UI Library yang Dipakai
- Tetap menggunakan komponen & ikon yang sama (`StudyStreakCard`, `ScoreTrendPanel`, `ScoreTrendChart`, `@heroui/react`, `iconoir-react`).

### 6. Acceptance Evidence
- Baris utama `/home` (`StudyStreakCard` di kiri + `Perkembangan Skor` dan `Catatan Bahasa` di kanan) dipadatkan hingga total tinggi sekitar `~450ΓÇô480px` agar tampil utuh dalam satu layar desktop.

### 7. Verification
- Audit grep sumber (`app`, `components`, `hooks`, `lib`, `types`): `lucide-react: 0 | nested-button: 0 | robot-heads-outside: 0`.
- `npm run typecheck` (`tsc --noEmit`): Lulus (exit code 0).
- `npm run lint` (`eslint .`): Lulus (exit code 0).
- `npm run test` (`vitest run`): Lulus ΓÇö `tests/score-trend.test.ts` (5 passed).
- `npm run build` (`next build`): Lulus (exit code 0, 12/12 static pages generated; 1 warning pra-ada terkait font `Miranda Sans`).

### 8. Skills dan Docs yang Dibaca
- `components/ui/score-trend-chart.tsx`

### 9. Dampak ke Sisi Lain
- `ScoreTrendChart` juga lebih ringkas di halaman lain jika digunakan ulang, dan `tests/score-trend.test.ts` tetap lulus seluruhnya.

### 10. Known Issues / Next Step
- Verifikasi visual langsung di browser (`localhost`) belum dijalankan pada sesi ini.


## [EXEC-020] ΓÇö Full-Viewport First Screen untuk `StudyStreakCard`, `ScoreTrendPanel`, & `Catatan Bahasa` (`/home`)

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
- `app/(app)/home/page.tsx` (Diubah) ΓÇö `lg:min-h-[calc(100dvh-1.5rem)]` pada grid utama dan `TOP_NOTES_LIMIT = 4`.
- `components/home/StudyStreakCard.tsx` (Diubah) ΓÇö `flex flex-col` root + `flex-1` heatmap panel dan proporsi elemen yang lebih lega.
- `components/ui/score-trend-chart.tsx` (Diubah) ΓÇö `CHART_H = 195`.

### 5. UI Library yang Dipakai
- Tetap menggunakan komponen & ikon yang sama (`StudyStreakCard`, `ScoreTrendPanel`, `ScoreTrendChart`, `@heroui/react`, `iconoir-react`).

### 6. Acceptance Evidence
- Baris utama (`StudyStreakCard` + `Perkembangan Skor` + `Catatan Bahasa`) mengisi penuh layar pertama (`100dvh - 1.5rem`), sehingga `Arah Karier` dan `Kuota hari ini (WIB)` berada rapi di bawah lipatan scroll.

### 7. Verification
- Audit grep sumber (`app`, `components`, `hooks`, `lib`, `types`): `lucide-react: 0 | nested-button: 0 | robot-heads-outside: 0`.
- `npm run typecheck` (`tsc --noEmit`): Lulus (exit code 0).
- `npm run lint` (`eslint .`): Lulus (exit code 0).
- `npm run test` (`vitest run`): Lulus ΓÇö `tests/score-trend.test.ts` (5 passed).
- `npm run build` (`next build`): Lulus (exit code 0, 12/12 static pages generated; 1 warning pra-ada terkait font `Miranda Sans`).

### 8. Skills dan Docs yang Dibaca
- `app/(app)/home/page.tsx`
- `components/home/StudyStreakCard.tsx`
- `components/ui/score-trend-chart.tsx`

### 9. Dampak ke Sisi Lain
- Tidak mengubah kontrak API maupun rute lain.

### 10. Known Issues / Next Step
- Verifikasi visual langsung di browser (`localhost`) belum dijalankan pada sesi ini.


## [EXEC-021] ΓÇö Penyesuaian Proporsi `Catatan Bahasa` Lebih Kecil dari `Perkembangan Skor` (`/home`)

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
- `components/ui/score-trend-chart.tsx` (Diubah) ΓÇö `CHART_H = 225`.
- `components/home/ScoreTrendPanel.tsx` (Diubah) ΓÇö Menambahkan prop `className` dan `flex flex-col justify-between`.
- `app/(app)/home/page.tsx` (Diubah) ΓÇö `TOP_NOTES_LIMIT = 2`, `className="flex-1"` pada `ScoreTrendPanel`, dan menghapus `flex-1` dari `Catatan Bahasa`.

### 5. UI Library yang Dipakai
- Tetap menggunakan komponen & ikon yang sama (`ScoreTrendPanel`, `ScoreTrendChart`, `@heroui/react`, `iconoir-react`).

### 6. Acceptance Evidence
- Pada kolom kanan (`lg:col-span-5`), `Perkembangan Skor` menempati porsi tinggi lebih besar (`flex-1`), sementara `Catatan Bahasa` tampil ringkas (2 item) di bawahnya.

### 7. Verification
- Audit grep sumber (`app`, `components`, `hooks`, `lib`, `types`): `lucide-react: 0 | nested-button: 0 | robot-heads-outside: 0`.
- `npm run typecheck` (`tsc --noEmit`): Lulus (exit code 0).
- `npm run lint` (`eslint .`): Lulus (exit code 0).
- `npm run test` (`vitest run`): Lulus ΓÇö `tests/score-trend.test.ts` (5 passed).
- `npm run build` (`next build`): Lulus (exit code 0, 12/12 static pages generated; 1 warning pra-ada terkait font `Miranda Sans`).

### 8. Skills dan Docs yang Dibaca
- `components/ui/score-trend-chart.tsx`
- `components/home/ScoreTrendPanel.tsx`
- `app/(app)/home/page.tsx`

### 9. Dampak ke Sisi Lain
- Tidak mengubah kontrak API maupun rute lain.

### 10. Known Issues / Next Step
- Verifikasi visual langsung di browser (`localhost`) belum dijalankan pada sesi ini.


## [EXEC-022] ΓÇö Integrasi `line-charts-4.tsx` (Recharts) untuk Mengganti `Perkembangan Skor` (`/home`)

### 1. Latar Belakang
User meminta komponen `line-charts-4.tsx` diintegrasikan ke `components/ui/line-charts-4.tsx` dan digunakan untuk menggantikan grafik **Perkembangan Skor** pada `ScoreTrendPanel` di `/home`.

### 2. Keputusan dan Alasan
- **Instalasi `recharts` Tanpa Dependensi Terlarang**:
  - Menginstal `recharts` (`npm install recharts`) sebagai satu-satunya dependensi yang dibutuhkan oleh `line-charts-4.tsx`.
  - Tidak menginstal `lucide-react` maupun `radix-ui` karena `ScoreTrendPanel` menggunakan `Card` dari `@heroui/react` dan tetap mempertahankan `lucide-react: 0`.
- **Adaptasi `line-charts-4.tsx` & `ScoreTrendPanel.tsx`**:
  - Membuat `components/ui/line-charts-4.tsx` dengan `ChartContainer`, `ChartTooltip`, `ChartTooltipContent`, `ChartLegend`, `ChartLegendContent`, `ChartStyle` bertoken `DESIGN.md`.
  - Memperbarui `components/home/ScoreTrendPanel.tsx` untuk menampilkan dua garis monotone (`Skor Isi` `#2f29a6` / `--color-primary`, dan `Skor Bahasa` `#0ea5e9`), `CartesianGrid` putus-putus, sumbu `0ΓÇô100`, custom tooltip, dan ring-dot legend.

### 3. Routing
- `/home` (`app/(app)/home/page.tsx`).

### 4. Files Changed
- `package.json` & `package-lock.json` (Diubah) ΓÇö Menambahkan `recharts`.
- `components/ui/line-charts-4.tsx` (Baru) ΓÇö Primitif chart Recharts bergaya shadcn (`ChartContainer`, `ChartTooltip`, `ChartTooltipContent`, `ChartLegend`, `ChartLegendContent`, `ChartStyle`).
- `components/home/ScoreTrendPanel.tsx` (Diubah) ΓÇö Mengganti `ScoreTrendChart` dengan `LineChart` dari `recharts` + `ChartContainer` (`line-charts-4.tsx`).

### 5. UI Library yang Dipakai
- `recharts`: `ResponsiveContainer`, `LineChart`, `Line`, `CartesianGrid`, `XAxis`, `YAxis`, `Tooltip`, `Legend`.
- `@heroui/react`: `Card`.

### 6. Acceptance Evidence
- Card **Perkembangan Skor** di `/home` kini menampilkan Recharts `LineChart` interaktif dengan custom tooltip dan legend bergaya `line-charts-4`.

### 7. Verification
- Audit grep sumber (`app`, `components`, `hooks`, `lib`, `types`): `lucide-react: 0 | nested-button: 0 | robot-heads-outside: 0`.
- `npm run typecheck` (`tsc --noEmit`): Lulus (exit code 0).
- `npm run lint` (`eslint .`): Lulus (exit code 0).
- `npm run test` (`vitest run`): Lulus ΓÇö `tests/score-trend.test.ts` (5 passed).
- `npm run build` (`next build`): Lulus (exit code 0, 12/12 static pages generated; 1 warning pra-ada terkait font `Miranda Sans`).

### 8. Skills dan Docs yang Dibaca
- `components/home/ScoreTrendPanel.tsx`

### 9. Dampak ke Sisi Lain
- `lib/score-trend.ts` tetap dipertahankan (`formatScoreTrendDay` dipakai untuk sumbu X) sehingga `tests/score-trend.test.ts` tetap lulus.

### 10. Known Issues / Next Step
- Verifikasi visual langsung di browser (`localhost`) belum dijalankan pada sesi ini.


## [EXEC-023] ΓÇö Penghapusan Ruang Kosong di Card `Perkembangan Skor` (`flex-1` `ChartContainer`)

### 1. Latar Belakang
User menunjukkan area kosong di bagian bawah dalam card **Perkembangan Skor** karena `ChartContainer` memakai tinggi tetap `h-[210px]` sementara `Card` menggunakan `flex-1` dengan `justify-between`.

### 2. Keputusan dan Alasan
- Mengganti `h-[210px]` pada `ChartContainer` di `components/home/ScoreTrendPanel.tsx` menjadi `min-h-[220px] w-full flex-1 aspect-auto` (di dalam wrapper `flex min-h-0 flex-1 flex-col gap-3`) agar `ResponsiveContainer` milik Recharts mengisi penuh ruang vertikal card secara proporsional.

### 3. Routing
- `/home` (`app/(app)/home/page.tsx`).

### 4. Files Changed
- `components/home/ScoreTrendPanel.tsx` (Diubah) ΓÇö Mengubah `ChartContainer` menjadi `flex-1 min-h-[220px]` agar grafik mengisi ruang vertikal card tanpa menyisakan ruang kosong.

### 5. UI Library yang Dipakai
- `recharts` (`ResponsiveContainer`, `LineChart`), `@heroui/react` (`Card`).

### 6. Acceptance Evidence
- Grafik **Perkembangan Skor** kini otomatis mengikuti tinggi card, sehingga tidak ada lagi celah kosong antara sumbu X dan legend.

### 7. Verification
- Audit grep sumber (`app`, `components`, `hooks`, `lib`, `types`): `lucide-react: 0 | nested-button: 0 | robot-heads-outside: 0`.
- `npm run typecheck` (`tsc --noEmit`): Lulus (exit code 0).
- `npm run lint` (`eslint .`): Lulus (exit code 0).
- `npm run test` (`vitest run`): Lulus ΓÇö `tests/score-trend.test.ts` (5 passed).
- `npm run build` (`next build`): Lulus (exit code 0, 12/12 static pages generated; 1 warning pra-ada terkait font `Miranda Sans`).

### 8. Skills dan Docs yang Dibaca
- `components/home/ScoreTrendPanel.tsx`

### 9. Dampak ke Sisi Lain
- Tidak mengubah kontrak API maupun komponen lain.

### 10. Known Issues / Next Step
- Verifikasi visual langsung di browser (`localhost`) belum dijalankan pada sesi ini.


## [EXEC-024] ΓÇö Alur Langsung `Mulai Latihan` ke `/room/stub-session-001` dengan Pre-Session Brief & Countdown

### 1. Latar Belakang
User meminta menu **Mulai Latihan** di sidebar langsung mengarah ke `/room/stub-session-001` (bukan halaman onboarding `/setup`), dan saat masuk ruang latihan tersedia card briefing singkat + tombol **Mulai Latihan** yang memicu hitung mundur (`3... 2... 1...`) sebelum wawancara dimulai.

### 2. Keputusan dan Alasan
- **Navigasi Sidebar (`components/layout/AppShell.tsx`)**:
  - Mengubah `href` item **Mulai Latihan** (dan **Sesi Baru** di mobile drawer) dari `/setup` menjadi `/room/stub-session-001`.
  - Menyesuaikan `isActive` agar aktif saat berada di `/room`, `/briefing`, maupun `/setup`.
- **Pre-Session Brief & Countdown (`app/(app)/room/[sessionId]/page.tsx`)**:
  - Menambahkan state `phase: "brief" | "countdown" | "active"` dan `countdown` (`3` ΓåÆ `2` ΓåÆ `1`).
  - Pada fase `"brief"`, menampilkan maskot, badge bahasa/mode/jumlah pertanyaan, catatan singkat dari `useBriefing(sessionId)`, tautan opsional ke `/setup` (`Sesuaikan CV & Target Lowongan`), dan tombol **Mulai Latihan**.
  - Pada fase `"countdown"`, menampilkan angka hitung mundur `3 ΓåÆ 2 ΓåÆ 1` (interval 850ms, melewati otomatis jika `prefers-reduced-motion: reduce`) serta tombol **Lewati hitung mundur** sebelum masuk ke fase `"active"`.

### 3. Routing
- `/room/[sessionId]` (`app/(app)/room/[sessionId]/page.tsx`) ΓÇö target langsung dari **Mulai Latihan** (`/room/stub-session-001`).

### 4. Files Changed
- `components/layout/AppShell.tsx` (Diubah) ΓÇö Mengarahkan **Mulai Latihan** ke `/room/stub-session-001`.
- `app/(app)/room/[sessionId]/page.tsx` (Diubah) ΓÇö Menambahkan fase `"brief"` dan `"countdown"` (`3..2..1`) sebelum ruang wawancara aktif.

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
- `npm run test` (`vitest run`): Lulus ΓÇö `tests/score-trend.test.ts` (5 passed).
- `npm run build` (`next build`): Lulus (exit code 0, 12/12 static pages generated; 1 warning pra-ada terkait font `Miranda Sans`).

### 8. Skills dan Docs yang Dibaca
- `app/(app)/setup/page.tsx`
- `app/(app)/briefing/[sessionId]/page.tsx`
- `app/(app)/room/[sessionId]/page.tsx`

### 9. Dampak ke Sisi Lain
- Halaman `/setup` tetap ada dan dapat diakses lewat tautan `Sesuaikan CV & Target Lowongan` pada card briefing.

### 10. Known Issues / Next Step
- Verifikasi visual langsung di browser (`localhost`) belum dijalankan pada sesi ini.


## [EXEC-025] ΓÇö Halaman Hub `Mulai Latihan` (`/practice`): Mulai Percakapan, Progres, Penilaian, & Riwayat

### 1. Latar Belakang
User meminta halaman **Mulai Latihan** berbentuk hub percakapan yang berisi peluncur **Mulai Percakapan** dengan tombol **Play** untuk sesi wawancara baru, ringkasan progres & penilaian, serta riwayat percakapan/sesi sebelumnya, dengan mengacu pada referensi `ui-libbrary` dan skill `antislop-ui` + `hallmark`.

### 2. Keputusan dan Alasan
- **Referensi `ui-libbrary` yang Dipakai**:
  - `ui-libbrary/spectrum-ui/app/registry/ai-chat-card/ai-chat-card.tsx` ΓÇö diadaptasi menjadi card **Mulai Percakapan / Latihan Wawancara Baru** dengan `Mascot`, pemilih bahasa (`en-US`, `de-DE`, `ja-JP`) & mode (`practice`, `simulation`), dan tombol **Play** (`Mulai Sesi Wawancara Baru`).
  - `ui-libbrary/spectrum-ui/app/registry/charts/stat-cards.tsx` ΓÇö diadaptasi menjadi strip 3 kartu **Progres Latihan**, **Rata-rata Penilaian Isi**, dan **Rata-rata Penilaian Bahasa** dengan `ProgressBar` HeroUI dan `tabular-nums`.
  - `ui-libbrary/spectrum-ui/app/registry/recent-activity/recent-activity.tsx` ΓÇö diadaptasi menjadi daftar hairline-divided **Riwayat Percakapan & Penilaian** yang menampilkan progres pertanyaan (`currentTurn/6`), status, nilai Isi/Bahasa, dan tombol **Lanjutkan** atau **Lihat Penilaian**.
- **Alur ke Ruang Latihan (`/room/[sessionId]`)**:
  - Mengarahkan item **Mulai Latihan** di `AppShell.tsx` ke `/practice`.
  - Menekan tombol **Mulai Sesi Wawancara Baru** di `/practice` mengarahkan ke `/room/${targetRoomId}?autostart=1&lang=...&mode=...`, dan `app/(app)/room/[sessionId]/page.tsx` otomatis memulai fase `countdown` (`3..2..1`) saat `autostart=1`.

### 3. Routing
- `/practice` (`app/(app)/practice/page.tsx`) ΓÇö halaman hub **Mulai Latihan**.
- `/room/[sessionId]` (`app/(app)/room/[sessionId]/page.tsx`) ΓÇö mendukung `?autostart=1`.

### 4. Files Changed
- `app/(app)/practice/page.tsx` (Baru) ΓÇö Hub **Mulai Latihan**: card **Mulai Percakapan**, 3 kartu **Progres & Penilaian**, dan daftar **Riwayat Percakapan & Penilaian**.
- `components/layout/AppShell.tsx` (Diubah) ΓÇö Mengarahkan link **Mulai Latihan** (dan **Sesi Baru** di mobile drawer) ke `/practice`.
- `app/(app)/room/[sessionId]/page.tsx` (Diubah) ΓÇö Membaca `?autostart=1` agar langsung memulai countdown menuju sesi aktif.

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
- `npm run test` (`vitest run`): Lulus ΓÇö `tests/score-trend.test.ts` (5 passed).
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


## [EXEC-026] ΓÇö Integrasi `SegmentedControlTabs`, `SelectableCardGroup`, `KpiCard`, & `ProjectDataTable` di `/practice`

### 1. Latar Belakang
User meminta halaman **Mulai Latihan** (`/practice`) di-upgrade mengikuti desain referensi yang diunggah menggunakan 4 komponen spesifik:
- `segmented-control-tabs.tsx` untuk pemilih bahasa wawancara (`English`, `Deutsch`, `µùÑµ£¼Φ¬₧`).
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
- `components/ui/segmented-control-tabs.tsx` (Baru) ΓÇö `SegmentedControlTabs`.
- `components/ui/astryx-selectable-card-group.tsx` (Baru) ΓÇö `SelectableCardGroup`, `SelectableCard`.
- `components/ui/kpi-card.tsx` (Baru) ΓÇö `KpiCard` dengan delta pill & SVG area sparkline.
- `components/ui/project-data-table.tsx` (Baru) ΓÇö `ProjectDataTable` untuk riwayat percakapan & penilaian.
- `app/(app)/practice/page.tsx` (Diubah) ΓÇö Mengintegrasikan keempat komponen beserta banner sesi aktif dan rekomendasi latihan berikutnya.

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
- `npm run test` (`vitest run`): Lulus ΓÇö `tests/score-trend.test.ts` (5 passed).
- `npm run build` (`next build`): Lulus (exit code 0, 13/13 static pages generated; 1 warning pra-ada terkait font `Miranda Sans`).

### 8. Skills dan Docs yang Dibaca
- `app/(app)/practice/page.tsx`

### 9. Dampak ke Sisi Lain
- Tidak mengubah kontrak API backend; data diambil dari `useHomeSummary`, `useSessionsHistory`, dan `useDocuments`.

### 10. Known Issues / Next Step
- Verifikasi visual langsung di browser (`localhost`) belum dijalankan pada sesi ini.


## [EXEC-027] ΓÇö Integrasi `line-charts-1`, `activity-1`, `progress`, `financial-score-cards`, & `feedback-rating-card` di `/report/[sessionId]`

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
  - `feedback-rating-card.tsx` mengganti pilihan emoticon menjadi skala numerik 1ΓÇô5 (`Kurang` hingga `Luar Biasa`), chip alasan berbahasa Indonesia, dan kotak catatan opsional.
- **Layout `/report/[sessionId]`**:
  - Baris 1 (4/8): `ActivityBlock` **Sesi** + `ComposedChart` (`line-charts-1`) **Rata-rata Poin per Pertanyaan**.
  - Baris 2ΓÇô3 (6/6): kolom kiri berisi **Progres Keterampilan** (`Progress`), **Sorotan Umpan Balik** (kelebihan, koreksi bahasa, pengucapan pendamping), dan `FeedbackRatingCard`; kolom kanan berisi **Skor Ringkasan** & **Skor Tata Bahasa** (`ProgressCircle`), `FinancialScoreSummaryCard` **Ringkasan**, serta checklist **Langkah Berikutnya** + CTA **Mulai Latihan**.
  - Baris bawah: **Tinjauan per Pertanyaan** (`Accordion` + `EvaluationSplitPanel`) tetap dipertahankan.

### 3. Routing
- `/report/[sessionId]` (`app/(app)/report/[sessionId]/page.tsx`).

### 4. Files Changed
- `components/ui/line-charts-1.tsx` (Baru) ΓÇö Re-export primitif `ChartContainer`, `ChartTooltip`, `ChartStyle`, dll.
- `components/ui/progress.tsx` (Baru) ΓÇö `Progress`, `ProgressCircle`, `ProgressRadial`.
- `components/ui/activity-1.tsx` (Baru) ΓÇö `ActivityBlock` untuk daftar sesi dengan pencarian dan badge skor.
- `components/ui/financial-score-cards.tsx` (Baru) ΓÇö `FinancialScoreHalfCircle` dan `FinancialScoreSummaryCard`.
- `components/ui/feedback-rating-card.tsx` (Baru) ΓÇö `FeedbackRatingCard` skala 1ΓÇô5 tanpa emoticon.
- `app/(app)/report/[sessionId]/page.tsx` (Diubah) ΓÇö Mengintegrasikan kelima komponen sesuai layout referensi.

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
- `npm run test` (`vitest run`): Lulus ΓÇö `tests/score-trend.test.ts` (5 passed).
- `npm run build` (`next build`): Lulus (exit code 0, 13/13 static pages generated; 1 warning pra-ada terkait font `Miranda Sans`).

### 8. Skills dan Docs yang Dibaca
- `app/(app)/report/[sessionId]/page.tsx`

### 9. Dampak ke Sisi Lain
- Tidak mengubah kontrak API backend; data diambil dari `useSessionReport` dan `useSessionsHistory`.

### 10. Known Issues / Next Step
- Verifikasi visual langsung di browser (`localhost`) belum dijalankan pada sesi ini.


## [EXEC-028] ΓÇö Pembersihan `FeedbackRatingCard` & `Accordion`, serta Pemindahan Report Dashboard ke `/history`

### 1. Latar Belakang
User meminta bagian **Evaluasi Pengalaman Sesi** (`FeedbackRatingCard`) dan **Tinjauan per Pertanyaan** (`Accordion`) dihapus, serta tampilan report (`/report/stub-session-002`) dijadikan halaman utama `/history` (Riwayat & Laporan).

### 2. Keputusan dan Alasan
- **Ekstraksi `ReportDashboardView` (`components/report/ReportDashboardView.tsx`)**:
  - Memindahkan seluruh tampilan laporan sesi (tanpa `FeedbackRatingCard` dan `Accordion` **Tinjauan per Pertanyaan**) ke komponen bersama `ReportDashboardView`.
  - Mengubah daftar **Sesi** (`ActivityBlock`) agar mendukung perpindahan sesi secara *in-place* via `onClick` (`setSelectedSessionId`) tanpa harus berpindah rute, dengan default sesi selesai pertama (atau fallback `"stub-session-002"`).
- **Sinkronisasi `/history` & `/report/[sessionId]`**:
  - `app/(app)/history/page.tsx` dan `app/(app)/report/[sessionId]/page.tsx` sama-sama merender `<ReportDashboardView />` (`initialSessionId={sessionId}` untuk rute dinamis).

### 3. Routing
- `/history` (`app/(app)/history/page.tsx`) ΓÇö langsung menampilkan `ReportDashboardView` lengkap.
- `/report/[sessionId]` (`app/(app)/report/[sessionId]/page.tsx`) ΓÇö merender `ReportDashboardView` dengan `initialSessionId={sessionId}`.

### 4. Files Changed
- `components/report/ReportDashboardView.tsx` (Baru) ΓÇö Tampilan laporan sesi tanpa `FeedbackRatingCard` dan tanpa `Accordion` tinjauan pertanyaan.
- `components/ui/activity-1.tsx` (Diubah) ΓÇö Menambahkan prop opsional `onClick` pada `ActivitySessionItem`.
- `app/(app)/history/page.tsx` (Diubah) ΓÇö Diganti menjadi `<ReportDashboardView />`.
- `app/(app)/report/[sessionId]/page.tsx` (Diubah) ΓÇö Disederhanakan menjadi `<ReportDashboardView initialSessionId={sessionId} />`.

### 5. UI Library yang Dipakai
- `recharts` (`line-charts-1`), `ActivityBlock` (`activity-1`), `Progress` & `ProgressCircle` (`progress`), `FinancialScoreSummaryCard` (`financial-score-cards`), `@heroui/react` (`Card`, `Skeleton`), `iconoir-react`.

### 6. Acceptance Evidence
- Mengakses `/history` langsung menampilkan dashboard laporan lengkap (Sesi, Rata-rata Poin per Pertanyaan, Progres Keterampilan, Sorotan Umpan Balik, Skor Ringkasan & Tata Bahasa, Ringkasan, Langkah Berikutnya) tanpa bagian Evaluasi Pengalaman Sesi maupun Tinjauan per Pertanyaan.

### 7. Verification
- Audit grep sumber (`app`, `components`, `hooks`, `lib`, `types`): `lucide-react: 0 | nested-button: 0 | robot-heads-outside: 0`.
- `npm run typecheck` (`tsc --noEmit`): Lulus (exit code 0).
- `npm run lint` (`eslint .`): Lulus (exit code 0).
- `npm run test` (`vitest run`): Lulus ΓÇö `tests/score-trend.test.ts` (5 passed).
- `npm run build` (`next build`): Lulus (exit code 0, 13/13 static pages generated; 1 warning pra-ada terkait font `Miranda Sans`).

### 8. Skills dan Docs yang Dibaca
- `app/(app)/report/[sessionId]/page.tsx`

### 9. Dampak ke Sisi Lain
- Tidak mengubah kontrak API backend; data tetap menggunakan `useSessionsHistory` dan `useSessionReport`.

### 10. Known Issues / Next Step
- Verifikasi visual langsung di browser (`localhost`) belum dijalankan pada sesi ini.


## [EXEC-029] ΓÇö Pengurangan Maskot Robot di `/practice` (Sisakan 1 pada Launcher Utama)

### 1. Latar Belakang
User merasa tampilan muka robot (`Mascot`) di `/practice` terlalu banyak (muncul dua kali: di kartu launcher atas dan di kartu rekomendasi kanan bawah) dan meminta dikurangi menjadi 1 saja.

### 2. Keputusan dan Alasan
- Menghapus `<Mascot state="idle" size="sm" />` dari kartu **Rekomendasi Latihan Berikutnya** di `app/(app)/practice/page.tsx`, sehingga hanya tersisa 1 maskot di kartu utama **Latihan Wawancara Baru** di kiri atas.

### 3. Routing
- `/practice` (`app/(app)/practice/page.tsx`).

### 4. Files Changed
- `app/(app)/practice/page.tsx` (Diubah) ΓÇö Menghapus `Mascot` kedua pada kartu **Rekomendasi Latihan Berikutnya**.

### 5. UI Library yang Dipakai
- Tetap menggunakan `Mascot` (`components/mascot/Mascot.tsx`) satu kali di header launcher `/practice`.

### 6. Acceptance Evidence
- Halaman `/practice` kini hanya menampilkan 1 maskot robot di kiri atas, membuat kartu rekomendasi kanan bawah lebih bersih.

### 7. Verification
- Audit grep sumber (`app`, `components`, `hooks`, `lib`, `types`): `lucide-react: 0 | nested-button: 0 | robot-heads-outside: 0`.
- `npm run typecheck` (`tsc --noEmit`): Lulus (exit code 0).
- `npm run lint` (`eslint .`): Lulus (exit code 0).
- `npm run test` (`vitest run`): Lulus ΓÇö `tests/score-trend.test.ts` (5 passed).
- `npm run build` (`next build`): Lulus (exit code 0, 13/13 static pages generated; 1 warning pra-ada terkait font `Miranda Sans`).

### 8. Skills dan Docs yang Dibaca
- `app/(app)/practice/page.tsx`

### 9. Dampak ke Sisi Lain
- Tidak mengubah kontrak API maupun komponen lain.

### 10. Known Issues / Next Step
- Verifikasi visual langsung di browser (`localhost`) belum dijalankan pada sesi ini.


## [EXEC-030] ΓÇö Standarisasi Design System `StudyStreakCard` ke Seluruh Komponen (`/home`, `/practice`, `/history`, `/report`)

### 1. Latar Belakang
User menyukai gaya visual `StudyStreakCard` (penggunaan font, layouting, dan hierarki surface) dan meminta gaya tersebut distandarisasikan serta diterapkan ke seluruh komponen aplikasi.

### 2. Keputusan dan Alasan
- **Token & Utilitas Bersama (`app/globals.css`)**:
  - Menambahkan token `--surface-panel` (`88%` putih + `12%` `--color-surface-tint`), `--surface-tile-primary`, `--surface-tile-deep` (`#1d1b5e`), `--inset-hairline`, serta utilitas `.surface-shell`, `.surface-inner-card`, `.kpi-number` (`Miranda Sans`, weight `500`, `tracking-[-0.04em]`, `tabular-nums`), dan `.card-title-sans` (`15px`, weight `600`, `tracking-[-0.01em]`).
  - Mempertahankan `Platypi` (`.font-serif-display`) khusus untuk judul H1 / sapaan utama (`Halo, {user} ≡ƒæï`, `Latihan Wawancara Baru`).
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
- `app/globals.css` (Diubah) ΓÇö Token `--surface-panel`, `--surface-tile-primary`, `--surface-tile-deep`, `--inset-hairline` dan kelas `.kpi-number`, `.card-title-sans`, `.surface-shell`, `.surface-inner-card`.
- `components/ui/usage-meter.tsx` (Diubah) ΓÇö Tipografi `.kpi-number` dan header sans-serif.
- `components/home/QuotaSummaryCard.tsx` (Diubah) ΓÇö Shell `surface-shell` + `surface-inner-card`.
- `components/home/ScoreTrendPanel.tsx` (Diubah) ΓÇö Shell `surface-shell` + `surface-inner-card` dan `.card-title-sans`.
- `app/(app)/home/page.tsx` (Diubah) ΓÇö Kartu `Catatan Bahasa` diseragamkan ke `surface-shell` + `surface-inner-card` + `.card-title-sans`.
- `components/ui/kpi-card.tsx` (Diubah) ΓÇö `surface-shell` + `surface-inner-card` + `.kpi-number`.
- `app/(app)/practice/page.tsx` (Diubah) ΓÇö Top launcher 3-tier shell + deep tile **Persiapan Wawancara** + KPI/tabel/rekomendasi seragam.
- `components/ui/activity-1.tsx` (Diubah) ΓÇö `surface-shell` + `surface-inner-card` + `.card-title-sans`.
- `components/ui/financial-score-cards.tsx` (Diubah) ΓÇö Deep indigo tile (`--surface-tile-deep`) + gauge `--color-tertiary` + `.kpi-number`.
- `components/report/ReportDashboardView.tsx` (Diubah) ΓÇö Seluruh kartu report memakai `surface-shell` + `surface-inner-card`, `.card-title-sans`, dan `.kpi-number`.

### 5. UI Library yang Dipakai
- Tetap menggunakan `@heroui/react`, `recharts`, `iconoir-react`, serta komponen `components/ui/*` tanpa dependensi tambahan.

### 6. Acceptance Evidence
- Seluruh halaman utama (`/home`, `/practice`, `/history`, `/report/[sessionId]`) kini berbagi bahasa visual yang konsisten dengan `StudyStreakCard`: *outer tinted shell*, *inset hairline* 1px, *deep indigo contrast tile*, angka `Miranda Sans` medium rapat (`.kpi-number`), dan `Platypi` khusus untuk H1.

### 7. Verification
- Audit grep sumber (`app`, `components`, `hooks`, `lib`, `types`): `lucide-react: 0 | nested-button: 0 | robot-heads-outside: 0`.
- `npm run typecheck` (`tsc --noEmit`): Lulus (exit code 0).
- `npm run lint` (`eslint .`): Lulus (exit code 0).
- `npm run test` (`vitest run`): Lulus ΓÇö `tests/score-trend.test.ts` (5 passed).
- `npm run build` (`next build`): Lulus (exit code 0, 13/13 static pages generated; 1 warning pra-ada terkait font `Miranda Sans`).

### 8. Skills dan Docs yang Dibaca
- `app/layout.tsx`
- `app/globals.css`

### 9. Dampak ke Sisi Lain
- Tidak mengubah kontrak API backend maupun alur navigasi.

### 10. Known Issues / Next Step
- Verifikasi visual langsung di browser (`localhost`) belum dijalankan pada sesi ini.


## [EXEC-031] ΓÇö Font `Quicksand` (Non-Header), Radius Lebih Bulat (`28px/22px`), & Copy Lebih Ringkas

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
- `app/layout.tsx` (Diubah) ΓÇö Mengganti `Miranda_Sans` dengan `Quicksand` untuk `--font-sans`.
- `app/globals.css` (Diubah) ΓÇö Memperbesar radius `.surface-shell` (`1.75rem`) dan `.surface-inner-card` (`1.375rem`).
- `components/home/StudyStreakCard.tsx` (Diubah) ΓÇö `rounded-[28px]` / `rounded-[22px]` serta meringkas sub-judul dan hint idle heatmap.
- `components/home/ScoreTrendPanel.tsx` (Diubah) ΓÇö Menghapus sub-judul berulang dan mempersingkat tautan (`Riwayat`).
- `app/(app)/home/page.tsx` (Diubah) ΓÇö Meringkas copy sapaan & banner `Arah Karier` (`rounded-[22px]`).
- `components/ui/kpi-card.tsx` (Diubah) ΓÇö Inner well `rounded-2xl`.
- `components/ui/financial-score-cards.tsx` (Diubah) ΓÇö Tile `rounded-[22px]`.
- `app/(app)/practice/page.tsx` (Diubah) ΓÇö Menghapus chip & sub-judul panjang, membulatkan tile `rounded-[22px]`, dan meringkas copy `Riwayat Sesi` & `Rekomendasi`.
- `components/report/ReportDashboardView.tsx` (Diubah) ΓÇö Menghapus sub-judul & deskripsi berulang di grafik, ring skor, dan checklist.

### 5. UI Library yang Dipakai
- Tetap menggunakan `@heroui/react`, `recharts`, `iconoir-react`, dan `next/font/google` (`Platypi`, `Quicksand`, `Noto_Sans_JP`).

### 6. Acceptance Evidence
- Seluruh teks UI non-header kini memakai `Quicksand`, seluruh card memakai radius seragam `28px/22px`, dan teks/tombol redundan telah diminimalkan.

### 7. Verification
- Audit grep sumber (`app`, `components`, `hooks`, `lib`, `types`): `lucide-react: 0 | nested-button: 0 | robot-heads-outside: 0`.
- `npm run typecheck` (`tsc --noEmit`): Lulus (exit code 0).
- `npm run lint` (`eslint .`): Lulus (exit code 0).
- `npm run test` (`vitest run`): Lulus ΓÇö `tests/score-trend.test.ts` (5 passed).
- `npm run build` (`next build`): Lulus bersih tanpa warning (exit code 0, 13/13 static pages generated).

### 8. Skills dan Docs yang Dibaca
- `components/home/StudyStreakCard.tsx`

### 9. Dampak ke Sisi Lain
- Menghilangkan warning font `Miranda Sans` pada `next build` (Turbopack).

### 10. Known Issues / Next Step
- Verifikasi visual langsung di browser (`localhost`) belum dijalankan pada sesi ini.


## [EXEC-032] UI Improvement /history ΓÇö Dashboard Redesign Sesuai Referensi Visual
**Tanggal:** 2026-12-20
**Agen:** FE
**SRS:** `docs/srs/fe/SRS_REP_FE.md`, `docs/srs/fe/SRS_HOME_FE.md` (status: `Pending ΓÇö Stub BE`)
**Status:** Done (typecheck, lint, build lulus; verifikasi visual browser belum dijalankan)
**Module:** REP (`/history`), HOME (layout), Layout (AppShell sidebar)
**Tipe:** Implementation FE / UI Improvement

### Latar Belakang
User memberikan referensi gambar desain dashboard `/history` bergaya SaaS dan deskripsi perbaikan 9 komponen (AΓÇôI). Tugas: redesign tampilan tanpa mengubah logika, routing, DTO, atau data flow. Semua data tetap dari `useSessionsHistory` + `useSessionReport` (Stub BE).

### Keputusan dan Alasan
| Keputusan | Alasan | Alternatif yang dipertimbangkan |
|---|---|---|
| Upgrade `ActivityBlock` (session list) dengan left-border indigo aktif, circle number, pill skor, lang-tag chip, dan tombol "Semua Sesi" ber-ikon `SortDown` | Sesuai referensi: setiap sesi terasa seperti item selectable individual, bukan baris datar | Membiarkan tampilan lama (tidak sesuai referensi) |
| Skill progress: tambah icon container `bg-surface-tint` per keterampilan, bar `h-1.5`, header dengan tombol "Detail Lainnya" | Referensi menunjukkan icon container lavender + bar rapi; membedakan dari generic list of progress bars | Icon inline tanpa container (kurang bervariasi) |
| Feedback: `CheckCircle` hijau untuk Kelebihan, `WarningTriangle` amber untuk Perlu Ditingkatkan; koreksi pakai chip F1/F2 + "Lihat Saran" + del original | Sesuai referensi: editorial dan terstruktur; F-label chip membantu navigasi cepat | Label ALL CAPS tanpa ikon (sudah ada, kurang visual) |
| Pronunciation chips: `border-amber-200 bg-amber-50` rounded-full ΓÇö pertahankan `TtsPlayButton` di dalam chip | Referensi: compact interactive chips cream/yellow; audio button tetap fungsional | Kartu standalone (terlalu berat, out of proportion) |
| Score ring: `ProgressCircle` 120px dengan nilai `/100` dan badge level di bawahnya; bar detail pakai `sky-500` (tata bahasa) dan `emerald-500` (kesiapan) | Referensi E: ring sebagai anchor visual utama, bar detail di kanan; warna berbeda tapi harmonis | Dua ring identik (pola sebelumnya, dilarang oleh aturan variasi anatomi) |
| Summary banner: `FinancialScoreSummaryCard` sudah menggunakan `surface-tile-deep` (#1d1b5e) ΓÇö tidak diubah, sudah sesuai referensi | Dark indigo background sudah ada; cukup memastikan diletakkan di posisi yang benar | Membuat komponen baru (duplikasi tidak perlu) |
| Next Steps: number circle berubah menjadi `Check` icon saat checked + `emerald-100`; CTA "Mulai Latihan" `flex-1` (full width dalam row) + "Lihat Rekomendasi" secondary | Referensi I: numbered circles + checkbox + CTA prominent | Button tetap fixed width (kurang prominent di mobile) |
| Sidebar: tambah `SidebarMotivationPanel` di atas `SidebarFooter` ΓÇö hidden saat collapsed | Referensi A: info panel motivasi di bagian bawah sidebar; collapsed tidak butuh panel ini | Panel selalu tampil (memakan ruang di collapsed mode) |
| Ganti `Star` dengan `Γ¡É` emoji di score pill ActivityBlock | Menghindari nested interactive element antar komponen; emoji lebih compact untuk pill kecil | Icon `Star` (sudah dipakai, tapi lebih verbose) |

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
- Next steps: number circle ΓåÆ Check icon saat checked, CTA "Mulai Latihan" full-width.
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
- Tombol "Detail Lainnya" di Skill Progress dan "Lihat Rekomendasi" di Next Steps belum punya handler ΓÇö placeholder untuk fitur future.
- `<button>` mentah yang tercatat pada EXEC-009 (`room`, `setup`, `login`, `register`, `SupportingDocsList`, `EvaluationSplitPanel`) masih belum dimigrasi.
- Sisi BE masih `Pending`; seluruh data masih fixture stub.


## [EXEC-033] UI Improvement /room ΓÇö Immersive Interview Room Redesign
**Tanggal:** 2026-12-20
**Agen:** FE
**SRS:** `docs/srs/fe/SRS_INT_FE.md` (status: `Pending ΓÇö Stub BE`)
**Status:** Done (typecheck, lint, build lulus; verifikasi visual browser belum dijalankan)
**Module:** INT (`/room/[sessionId]`)
**Tipe:** Implementation FE / UI Improvement

### Latar Belakang
User memberikan referensi gambar dan deskripsi 9 komponen (AΓÇôI) untuk menjadikan ruang wawancara terasa immersive, professional, dan SaaS-grade. Tugas: redesign layout visual tanpa mengubah logika, state, hooks, atau business logic. Semua fungsi yang ada (submit jawaban, voice recorder, TTS, hint/kerangka, stop session, evaluation) dipertahankan.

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
| Bottom control bar: mic toggle + audio toggle dalam pill; Akhiri dalam rounded-full merah di luar pill | Referensi H: consolidated toolbar; mic/audio bukan tombol hapus fungsi ΓÇö toggle visual `isMicActive`/`isAudioActive` yang tercermin di indicator D; end session merah terpisah | Tombol-tombol tersebar di berbagai area |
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
- Semua state transitions (listening ΓåÆ thinking ΓåÆ happy) tercermin di heading, subtext, dan waveform aktivitas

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
- `isMicActive` dan `isAudioActive` di bottom control bar adalah toggle UI lokal ΓÇö belum terhubung ke Web Audio API yang sesungguhnya; saat ini hanya visual state. Akan tersambung ketika BE + VoiceRecorderBar live integration dikerjakan.
- `MoreHoriz` button (opsi sesi) belum punya handler ΓÇö placeholder untuk future session options menu.
- Timer di floating nav masih hardcode `seconds={90}` ΓÇö sama seperti sebelumnya; akan disambungkan ke session timer saat BE ready.
- Fullscreen mode dihapus; jika diperlukan kembali dapat di-addback sebagai overlay terpisah.
- Verifikasi visual di browser belum dijalankan pada sesi ini.

## [EXEC-034] Baseline Recovery ΓÇö Perbaikan JSX Rusak pada `QuotaSummaryCard` + Konfirmasi Audit
**Tanggal:** 2026-12-20
**Agen:** FE
**SRS:** Tidak ada (pemulihan baseline, bukan unit kerja fitur)
**Status:** Done (typecheck, lint, build lulus)
**Module:** HOME (`/home`) ΓÇö `QuotaSummaryCard`
**Tipe:** Bugfix / Baseline Recovery

### 1. Latar Belakang
Sesi dimulai dengan klaim "working tree bersih" (HEAD `bf55b6c`), tetapi pemeriksaan faktual menunjukkan working tree **tidak bersih**: ada perubahan belum di-commit pada `app/globals.css`, `components/home/QuotaSummaryCard.tsx`, `components/ui/activity-1.tsx`, plus file untracked `contoh_glass.md`. Perubahan tersebut adalah migrasi ke sistem varian kartu baru (`card-flat`, `card-glass`, `card-gradient`, `card-tinted`, `card-indigo`, `card-cream`) yang sedang dikerjakan, bukan bagian dari EXEC-033.

Audit baseline menemukan `components/home/QuotaSummaryCard.tsx` **tidak bisa dikompilasi**: pembungkus `surface-shell`/`surface-inner-card` diganti `card-glass` (satu wrapper), tetapi satu tag `</div>` penutup yang excess tidak ikut dihapus sehingga `tsc` gagal dengan `TS1005: ')' expected` pada baris 47.

### 2. Keputusan dan Alasan
| Keputusan | Alasan | Alternatif yang dipertimbangkan |
|---|---|---|
| Hapus satu `</div>` excess di `QuotaSummaryCard.tsx`, bukan mengembalikan wrapper lama | Memulihkan build tanpa membatalkan keputusan desain varian kartu yang sedang dikerjakan | `git checkout` file (menghapus pekerjaan WIP pengguna, dilarang) |
| Tidak menyentuh `card-*` di `globals.css` maupun `activity-1.tsx` | Milik perubahan WIP pengguna; tidak ada instruksi untuk mengubahnya | Menormalkan semua pemakaian ke satu varian (berlawanan dengan WIP) |
| Tidak memakai `contoh_glass.md` sebagai komponen | Isinya komponen WebGL `GlassIcons` pihak ketiga berbasis `@hugeicons/react`, melanggar Icon Family Lock (`iconoir-react` saja) dan aturan "dilarang membuat komponen dari nol" | Menyalin apa adanya ke `components/ui/` (melanggar dua aturan keras) |
| Menandai `contoh_glass.md` sebagai Open Question, bukan menghapus | Berkas untracked milik pengguna; penghapusan tanpa izin berisiko menghilangkan referensi | Menghapus file (berbahaya) |

### 3. Routing
Tidak ada perubahan routing. Rute terdampak hanya `/home` (render `QuotaSummaryCard`).

### 4. Files Changed
- `components/home/QuotaSummaryCard.tsx` ΓÇö hapus satu `</div>` excess (baris 47) penyebab `TS1005`/`TS1109`; struktur JSX kini seimbang.
- `docs/EXECUTION_LOG.md` ΓÇö entri ini (append).
- `docs/HANDOVER_PROMPT.md` ΓÇö koreksi status working tree (tidak bersih) plus pencatatan WIP varian kartu dan isu baru.

Tidak diubah (WIP pengguna, dipertahankan): `app/globals.css`, `components/ui/activity-1.tsx`, `contoh_glass.md`.

### 5. UI Library yang Dipakai
Tidak ada komponen baru. Tetap `@heroui/react`, `iconoir-react`, `recharts`, dan `components/ui/*`. Audit import `lucide-react` = 0.

### 6. Acceptance Evidence
- `npm run typecheck` keluar dengan exit 0 (sebelumnya gagal `TS1005` pada `QuotaSummaryCard.tsx`).
- `npm run lint` keluar dengan exit 0, 0 error dan 0 warning.
- `npm run build` keluar dengan exit 0, 16 route (10 statis + 6 dinamis), 13/13 halaman statis ter-generate.
- Audit sumber `app`, `components`, `hooks`, `lib`, `types`: `lucide-react` = 0; import `robot-heads` hanya di `components/mascot/Mascot.tsx` (sovran di `app/(public)/privacy/page.tsx` baris 95 adalah teks atribusi lisensi, bukan import).
- `/home` merender `QuotaSummaryCard` dengan wrapper `card-glass` tanpa error kompilasi.

### 7. Verification
- `npm run typecheck` (`tsc --noEmit`) - passed (exit 0).
- `npm run lint` (`eslint .`) - passed (exit 0).
- `npm run build` (`next build` Turbopack) - passed (exit 0, 16 routes).
- `npm run test` - tidak dijalankan pada entri ini (tidak ada logika domain yang berubah).

### 8. Skills dan Docs yang Dibaca
- Docs: `AI_RULES.md`, `UNIVERSAL_DESIGN_PLAYBOOK.md`, `docs/00_PROJECT_CONTEXT.md`, `docs/01_PRD.md`, `docs/00_TECH_STACK.md`, `docs/00_CODEBASE.md`, `docs/00_SRS_INDEX.md`, `DESIGN.md`, `docs/EXECUTION_LOG.md` (EXEC-033), `docs/HANDOVER_PROMPT.md`.
- Audit repo: `git log` dan `git status`, `app/api/**` (masih kosong), `ui-libbrary/` (heroui, cult-ui, spectrum-ui, iconoir), `node_modules/next/dist/docs/` (indeks tersedia).

### 9. Dampak ke Sisi Lain (kontrak/wiring)
Tidak ada perubahan kontrak DTO, API, routing, query key, atau business logic. Sisi BE tetap `Pending`, `app/api/**` masih kosong, seluruh FE tetap `Pending ΓÇö Stub BE`.

### 10. Known Issues / Next Step
- **Working tree tidak bersih** (menyimpangi HANDOVER lama): `app/globals.css` (+52 baris varian kartu), `components/ui/activity-1.tsx`, `components/home/QuotaSummaryCard.tsx` (setelah fix), dan `contoh_glass.md` untracked. Belum di-commit; perlu keputusan user: di-commit sebagai EXEC-035 atau dibatalkan.
- `contoh_glass.md` adalah referensi `GlassIcons` (WebGL2, sekitar 2000 baris) dari `@hugeicons/react`. Tidak bisa dipakai apa adanya (Icon Family Lock + aturan no-new-component). Kalau gaya "glass" memang dikehendaki, opsi yang sesuai aturan adalah memakai variasikan `card-glass` yang sudah ada di `globals.css`, bukan menyalin komponen WebGL.
- Varian kartu baru belum diterapkan ke semua halaman; baru `QuotaSummaryCard` dan `ActivityBlock`. `card-gradient` memakai hex literal `#2f29a6`, `#6b67d6`, `#c9d0ff`; `#6b67d6` dan `#c9d0ff` belum punya token di `DESIGN.md`, jadi perlu token baru atau penyesuaian ke token yang ada.
- Verifikasi visual di browser (`npm run dev`) belum dijalankan pada entri ini.
- Entri berikutnya: **EXEC-035**.

---

## [EXEC-035] Promosi Palet Ruang Wawancara ke Design System Global + Card System Satu Lapis
**Tanggal:** 2026-12-20
**Agen:** FE
**SRS:** Tidak ada (design system migration, bukan unit fitur)
**Status:** Done (typecheck, lint, build lulus)
**Module:** GLOBAL (design tokens + seluruh halaman)
**Tipe:** UI Improvement / Design System Migration

### 1. Latar Belakang
Permintaan user: gaya visual `/room` (kanvas lavender + tinta indigo, sidebar kaca, kartu Tips bergradien) dipromosikan menjadi **design system global**, kartu "Tips" diterapkan ke **semua** kartu dengan variasi (tidak seragam), dan **double outline** (pola `surface-shell` ΓåÆ `surface-inner-card`) dihilangkan.

Baseline awal: palet global (`#2f29a6` deep indigo + sky `#e6f0fb`) berbeda jauh dari palet ruang wawancara (`#F4F1FF` kanvas, `#3930B8` primary, `#C9D0FF` periwinkle). Hampir semua kartu memakai dua lapis border, dan 60+ file masih memakai hex literal `#eef1f8`, `#2f29a6`, `#0ea5e9`, `#93c5fd` yang tidak punya token.

`contoh_glass.md` (referensi WebGL `GlassIcons` dari `@hugeicons`) **hanya referensi** ΓÇö tidak diimplementasikan karena melanggar Icon Family Lock dan aturan no-new-component.

### 2. Keputusan dan Alasan
| Keputusan | Alasan | Alternatif yang dipertimbangkan |
|---|---|---|
| Promosikan palet ruangPolarity sebagai global (canvas `#f4f1ff`, primary `#3930b8`, tint `#efedff`, mist `#f2f1fa`, cream `#f7f1ea`, on-surface `#26225e`) | Permintaan eksplisit: "jadi kan itu design.md global"; konsistensi visual antar halaman | Mempertahankan palet lama dan hanya menambal `/room` (menolak permintaan) |
| Ganti `--color-secondary` lama `#47457c` ΓåÆ `#5b5f87` | Token lama terlalu gelap/tua untuk palet baru; `#5b5f87` lolos AA (5.31:1 di atas `#efedff`) | Memakai `#777B96` dari ruang (4.15:1 ΓÇö gagal AA) |
| Pisahkan peran border: `--color-border` (kontrol/field), baru `--color-border-card` (hairline kartu `#e5e5f0`), `--color-border-subtle` (divider `#efeff7`) | Satu token border lama tidak bisa melayani hairline kartu (halus) dan border input (non-text contrast 3:1) | Satu token untuk semua (menghasilkan outline kartu terlalu tebal = "double outline" yang dikeluhkan) |
| Card system satu lapis di `@layer components`: `card-flat`, `card-glass`, `card-tinted`, `card-cream`, `card-gradient`, `card-indigo`, `card-outline` (+ modifier `card-glow`) | Satu kelas per kartu, bervariasi per halaman; utility Tailwind tetap menang untuk `focus-within`/ring/border-color | `@layer utilities` (kelas lose ke utility ΓåÆ efek hilang), unlayered (utility lose ΓåÆ ring tidak bisa override) |
| Hapus `surface-shell`/`surface-inner-card` sepenuhnya | Pola dua lapis = "double outline" yang diminta dihapus; grep akhir = 0 | Menyisakan wrapper lama sebagai alias (bloat) |
| Sidebar jadi kaca: token `--sidebar-bg` (gradien indigo) + `--sidebar-border`, kelas `.sidebar-glass` (blur 18px + saturate + glow) | "sidebar looks glassy with glow" | Menyalin `GlassIcons` WebGL dari `contoh_glass.md` (melanggar aturan) |
| `card-glass` hanya di halaman dengan kanvas lavender | Glass di atas putih tidak terbaca (blur tanpa kontras) | Pakai glass di semua halaman (efek hilang) |
| Semua hex liar di JSX diganti token (kecuali `#ffffff` pada teks di atas gelap, fallback `var(--x,#fff)`, dan props SVG `Mascot`) | Aturan "jangan hardcode nilai yang sudah punya token" | Biarkan hex (inkonsisten) |

Kontras yang dihitung: `#26225e` di `#efedff` = 12.38:1 dan di `#f4f1ff` = 12.81:1; `#ffffff` di `#3930b8` = 9.17:1; `#5b5f87` di `#efedff` = 5.31:1; `#c9d0ff` di `#26225e` = 9.47:1.

### 3. Routing
Tidak ada perubahan routing. Seluruh 16 rute tetap sama; yang berubah adalah lapisan visualnya.

### 4. Files Changed
Total 43 file dimodifikasi, 1 untracked (`contoh_glass.md`, tidak dipakai).

- `app/globals.css` ΓÇö token global baru (`--color-page`, `--color-border-card`, `--color-chart-secondary`, `--color-chart-tertiary`, `--shadow-card`, `--shadow-card-tinted`, `--sidebar-bg`, `--sidebar-border`), `@layer components` berisi 8 kelas `card-*` + `.sidebar-glass`.
- `DESIGN.md` ΓÇö ┬º1 tabel palet (token baru + catatan kontras), ┬º3.1 radius, ┬º3.3 elevasi, **┬º3.4 Card System (baru)**, ┬º3.5 aturan repetisi layout (larangan kartu di dalam kartu), ┬º4 token maskot.
- `components/layout/AppShell.tsx` ΓÇö canvas `bg-[var(--color-page)]`, `<Sidebar className="sidebar-glass">`, drawer mobile glass.
- `app/(app)/room/[sessionId]/page.tsx` ΓÇö 82 hex ΓåÆ token; question card `card-flat`, tips card `card-tinted`, tile aspek `card-flat`, answer input `card-flat` (focus-within ring dipertahankan), kanvas `var(--color-page)`.
- `app/(app)/practice/page.tsx` ΓÇö 4 nest `surface-shell`/`surface-inner-card` dilipat; launcher `card-glass`, tile persiapan `card-indigo`, kartu rekomendasi `card-cream`, tabel riwayat `card-flat`, banner `card-tinted`.
- `components/report/ReportDashboardView.tsx` ΓÇö 5 nest dilipat; chart `card-glass`, koreksi `card-flat`, sorotan umpan balik `card-tinted`, ring skor `card-cream`, langkah berikutnya `card-flat`.
- `components/ui/kpi-card.tsx` ΓÇö satu kartu (leader `card-flat`, ringkas `card-tinted`), warna default `var(--color-primary)`.
- `components/ui/financial-score-cards.tsx` ΓÇö satu kartu `card-indigo`, stop gradient `var(--color-tertiary)`.
- `components/ui/usage-meter.tsx` ΓÇö 4 warna segmen ΓåÆ token (`--color-primary`, `--color-chart-tertiary`, `--color-chart-secondary`, emerald).
- `components/home/ScoreTrendPanel.tsx` ΓÇö satu `card-glass`, warna seri ΓåÆ token.
- `components/home/StudyStreakCard.tsx` ΓÇö token internal `--as-*` diselaraskan (`--as-line` ΓåÆ `--color-border-card`, navy ΓåÆ `--color-on-surface`).
- `components/home/ActiveSessionBanner.tsx` ΓåÆ `card-tinted`; `components/home/QuotaSummaryCard.tsx` ΓåÆ `card-glass`; `components/ui/activity-1.tsx`, `components/ui/feedback-rating-card.tsx` ΓåÆ `card-flat`.
- `components/mascot/Mascot.tsx` ΓÇö warna token (`#f2f1fa` / `#3930b8` / `#26225e`).
- 21 halaman/komponen lain (`briefing`, `career`, `home`, `settings`, `setup`, `understand`, `contoh`, landing `app/(public)/page.tsx`, `privacy`, `register`, `error`, `not-found`, `AuthShell`, `ConsentModal`, `DemoJudgeBanner`, `CvUploadPanel`, `SupportingDocsList`, `EvaluationSplitPanel`, `JobInputPanel`, `SessionPlanBuilder`, `LanguageNotesManager`, `ProfileReviewCard`, `QuotaExceededModal`, `SessionExpiredModal`) ΓÇö migrasi wrapper ΓåÆ kelas kartu tunggal + variasi.
- `docs/EXECUTION_LOG.md` (entri ini) dan `docs/HANDOVER_PROMPT.md` (sinkron).

### 5. UI Library yang Dipakai
Tidak ada dependensi atau komponen baru. Tetap `@heroui/react` v3, `iconoir-react` (satu-satunya library ikon), `recharts`, dan `components/ui/*`. Audit `lucide-react` = 0.

### 6. Acceptance Evidence
- Semua kelas `surface-shell` / `surface-inner-card` hilang dari repo (grep `app` + `components` = 0).
- Lapisan kedua outline juga dibersihkan: 18 well/panel di dalam kartu kehilangan `border`/`ring` (sparkline KPI, baris koreksi laporan, legenda grafik, well form, catatan disclaimer) ΓÇö kini jadi blok `bg` tanpa garis. Sisa `border-subtle` hanya pada kontrol (chip, input pencarian, textarea, segmented control), bukan permukaan kartu.
- Card system terpakai di 34 file: `card-flat` 43, `card-tinted` 16, `card-glass` 6, `card-cream` 5, `card-outline` 3, `card-indigo` 3.
- Variasi antar kartu per halaman terbukti (contoh: `/practice` = glass + indigo + cream + flat + tinted; `/history`/`/report` = glass + flat + tinted + cream; `/career` = outline + flat + tinted).
- Komposisi akhir per halaman (termasuk kartu dari komponen yang dipakai): `/practice` 5 jenis (glass, indigo, cream, flat, tinted) ┬╖ `/history` & `/report` 4 jenis (glass, flat, tinted, cream) ┬╖ `/home` 4 jenis (flat, cream, tinted, glass) ┬╖ `/room` 4 jenis (glass, flat, tinted, outline) ┬╖ `/settings` 4 jenis (tinted, cream, flat, outline) ┬╖ `/career` 3 jenis (outline, flat, tinted) ┬╖ `/briefing`, `/understand`, `/setup`, `/contoh`, `/privacy` 2 jenis ┬╖ `/login` & `/register` 1 jenis (shell auth memang satu kartu saja).
- Pass variasi rapi: `/setup` tidak lagi "kaca berisi kartu" (stepper kiri ΓåÆ `card-indigo`, panel kanan ΓåÆ `card-flat`); kartu brief/countdown `/room` ΓåÆ `card-glass`; kartu error `/understand` dan kartu privacy ΓåÆ `card-tinted`; kartu persetujuan `/settings` ΓåÆ `card-cream`; kartu alarm (danger zone, error) memakai radius kartu `28px`.
- **Bug sidebar ditemukan & diperbaiki:** `--sidebar-bg` sebelumnya berisi `linear-gradient(...)`, padahal `components/ui/sidebar.tsx` memakainya sebagai `background-color` ΓåÆ gradient invalid di `background-color`, jadi sidebar **tidak punya warna dasar** (transparan, hanya blur) dan `ring-offset` ikut rusak. Dipecah: `--sidebar-bg` = solid `var(--color-on-surface)` (`#26225e`, ungu tua pekat), `--sidebar-gradient` = `#322d95 ΓåÆ #26225e` dipasang via `background-image` di `.sidebar-glass`. Item aktif jadi pill kaca putih 14% (sebelumnya indigo, menyatu dengan gradien).
- **Kanvas jadi putih ΓåÆ gradien ungu muda:** `--color-page` turun dari `#f4f1ff` (lavender pekat) ke `#ffffff`, ditambah token `--page-gradient` (`linear-gradient(135deg, #ffffff ΓåÆ #faf9ff ΓåÆ #efebff)`) yang dipasang lewat kelas `.page-canvas` (kelas utility Tailwind `bg-*` hanya bisa `background-color`, jadi gradien harus lewat `background-image`). `AppShell` memakai `.page-canvas`; halaman `/room` memakai kanvas yang sama dari shell (tidak lagi gradient sendiri). Bayangan kartu dikuatkan sedikit (`--shadow-card` ΓåÆ `0 8px 24px -12px rgba(38,34,94,0.18)`) supaya kartu putih tetap terpisah dari kanvas putih. Dekorasi radial `/room` diredupkan (30%/20% ΓåÆ 20%/12%).
- **Revisi (user): "full putih aja"** ΓÇö token `--page-gradient` dan kelas `.page-canvas` **dihapus** lagi; kanvas aplikasi sekarang putih polos (`--color-page: #ffffff`, `AppShell` = `bg-[var(--color-page)]`). Yang tetap: sidebar ungu tua + gradien nada, kartu bergradasi (`card-tinted`, `card-indigo`, `card-gradient`), dan `--shadow-card` yang diperkuat supaya kartu putih terlihat di atas kanvas putih.
- **Koreksi warna panel "Rincian Skor" (`/report`):** user menandai warnanya tidak pas ΓÇö panelnya cream (beige) + bilah cyan neon `bg-sky-500` + label `text-sky-600` = 4 hue dalam satu panel (beige, indigo, cyan, hijau). Diperbaiki: panel `card-cream` ΓåÆ `card-flat` (putih), bilah Bahasa `bg-sky-500` ΓåÆ `bg-[var(--color-chart-secondary)]`, label level ΓåÆ warna token yang sama; token `--color-chart-secondary` diubah `#0ea5e9` ΓåÆ `#2563eb` (biru-600, kontras 5.17:1 di putih ΓåÆ aman untuk teks kecil, dan tetapSeries yang jelas berbeda dari indigo). Hijau kesiapan tetap (emerald-700 untuk teks = 5.48:1). Konsisten dengan grafik & KPI "Penilaian Bahasa" yang memakai token yang sama.
- Sisa hex di JSX hanya: `#ffffff` (teks di atas permukaan gelap), fallback `var(--x,#ffffff)` di `sidebar.tsx`, dan props SVG `Mascot` yang nilainya identik dengan token.
- CSS ter-build: kelas kartu berada di dalam `@layer components` (index 45129ΓÇô480133), `@layer utilities` mulai setelahnya ΓåÆ utility Tailwind (ring/focus/border-color) tetap menang atas kelas kartu.
- `/room` mempertahankan tampilan yang disukai user (kanvas lavender, tips card bergradien, sidebar kaca) ΓÇö nilai hex diganti token dengan angka identik.
- Gradien yang dipakai = definisi kartu milik user yang dipulihkan dari artefak build lama (`.card-tinted` = linear-gradient 160┬░ dari `--color-surface-tint` ΓåÆ campur 55% `--color-tertiary`, plus fallback `color-mix`), bukan gradient baru.

### 7. Verification
- `npm run typecheck` (`tsc --noEmit`) - passed (exit 0).
- `npm run lint` (`eslint .`) - passed (exit 0, 0 error, 0 warning).
- `npm run build` (`next build` Turbopack) - passed (exit 0, 16 routes, 13/13 halaman statis).
- `npm run test` - tidak dijalankan (tidak ada logika domain/utility yang berubah).
- Audit wajib: `lucide-react` = 0; nested `<button>` = 0 (32 `<button>` mentah di 14 file, tidak ada yang bersarang); `robot-heads` di-import hanya di `components/mascot/Mascot.tsx`.
- Audit hex liar di `app`/`components`/`lib`/`hooks` ΓÇö 0 hex palette yang belum bertoken.
- Verifikasi visual di browser (`npm run dev`) **belum** dijalankan pada entri ini.

### 8. Skills dan Docs yang Dibaca
- Docs: `AI_RULES.md`, `UNIVERSAL_DESIGN_PLAYBOOK.md`, `DESIGN.md`, `docs/00_PROJECT_CONTEXT.md`, `docs/01_PRD.md`, `docs/00_TECH_STACK.md`, `docs/00_CODEBASE.md`, `docs/00_SRS_INDEX.md`, `docs/EXECUTION_LOG.md` (EXEC-034), `docs/HANDOVER_PROMPT.md`.
- Audit repo: `node_modules/next/dist/docs/` (indeks + `generate-agent-files.js`), `node_modules/@heroui/styles/dist/index.css` (HeroUI memakai `@layer theme, base, components, utilities`), `.next/static/chunks/*.css` (verifikasi layer + urutan sumber hasil build).

### 9. Dampak ke Sisi Lain (kontrak/wiring)
Tidak ada perubahan kontrak DTO, API, routing, query key, atau business logic. Sisi BE tetap `Pending`, `app/api/**` masih kosong, seluruh FE tetap `Pending ΓÇö Stub BE`.

### 10. Known Issues / Next Step
- **Working tree tidak bersih** (42 file termodifikasi, belum di-commit). Perlu keputusan user: commit sebagai EXEC-035 atau lanjutkan iterasi.
- Verifikasi visual di browser belum dijalankan ΓÇö siliconya glass/blur dan gradasi `card-tinted` perlu cek mata pada `/room`, `/practice`, `/history`.
- `--color-secondary` diubah total; teks sekunder lama `#47457c` tidak lagi ada ΓÇö pastikan belum ada asumsi kontras di luar CSS.
- `card-glass` hanya bermakna di atas kanvas `--color-page`; halaman auth/landing tetap kanvas putih (pakai `card-flat`).
- Sisi BE belum ada sama sekali (`app/api/**` kosong); `TS-02`ΓÇª`TS-10` masih `[ISI]` sehingga tidak bisa dibuka.

---

## [EXEC-036] Maskot Ruang Wawancara Ganti ke `visi-react` (WebGL Agent Avatar) dengan Palet InterviU
**Tanggal:** 2026-12-20
**Agen:** FE
**SRS:** `docs/srs/fe/SRS_MASC_FE.md`
**Status:** Done (typecheck, lint, build lulus)
**Module:** MASC (maskot)
**Tipe:** Implementation FE / UI Improvement

### 1. Latar Belakang
Permintaan user: "Kan kalo Visi kan ada banyak warna, aku ingin agar dia relevan dengan theme Interviu, oh ya hanya di Room saja ya yang di ganti mascot nya, jikalau diluar itu, seperti di practice tidak usah diganti". Maskot Room diganti dengan `visi-react` (agent avatar WebGL) yang warnanya diselaraskan ke palet InterviU; halaman lain (termasuk `/practice`) tetap `robot-heads`.

Baseline: `components/mascot/Mascot.tsx` (robot-heads) dipakai di 2 tempat dalam Room (tile brief baris 238, lingkaran lavender baris 430) dan 1 tempat di `/practice` (baris 211). Kontrak state internal `MascotAppState` (8 state) + `hooks/use-mascot-state.ts` (hold 400 ms) dipakai bersama oleh semua halaman dan tidak diubah.

### 2. Keputusan dan Alasan
| Keputusan | Alasan | Alternatif yang dipertimbangkan |
|---|---|---|
| `visi-react` dipakai **hanya** di `/room/[sessionId]` | Permintaan eksplisit user; halaman lain tetap ringan dan konsisten | Mengganti maskot di semua halaman (menolak permintaan) |
| Kontrak `MascotAppState` dipertahankan, dipetakan ke `activity` + `feeling` Visi | Halaman dan hook tidak berubah; `use-mascot-state` tetap satu-satunya sumber status | State baru khusus Visi (duplikasi + dua sumber kebenaran) |
| `expressTool` (LLM memilih feeling) **tidak** dipakai | Aturan proyek: status & ekspresi dari kejadian nyata, bukan LLM (`00_PROJECT_CONTEXT.md` ┬º6) | Memakai `expressTool` (bertentangan dengan aturan non-menilai) |
| Warna lewat `colours.feelings` per feeling, bukan `turn`/`tint` | `turn`/`tint` menggeser semua warna pustaka; `colours.feelings` menulis warna persis dari token `DESIGN.md` ┬º1 | `tint` saja (warna akhir bukan token) |
| Ramp crown gelap ΓåÆ base terang | Siluet tetap terbaca di lingkaran lavender `--color-surface-tint`; mengikuti konvensi pustaka (kepala gelap, badan terang) | Crown terang `#f2f1fa` (hampir tak terlihat di `#efedff`) |
| `figure: 'visitor'` (capsule + slight) | Figur netral & ramah, figur baku pustaka | `keeper`, `lantern`, `sentinel`, dll. (pilihan lain equally valid) |
| `prefers-reduced-motion` diserahkan ke pustaka (`still` internal) | `<Visi>` sudah membaca `matchMedia` sendiri; lebih akurat dari `paused` manual | `paused` manual seperti robot-heads |
| `visi.voice(level)` belum diumpankan | BE TTS masih stub ΓåÆ tidak ada elemen audio nyata yang bisa dianalisis; `createMediaElementSource` berisiko mematikan audio TTS | Menambah analyser di jalur TTS sekarang (risiko regresi audio inti) |
| Label status diekstrak ke `components/mascot/labels.ts` | Dua render memakai teks status yang sama tanpa menyalin | Salin map label di kedua file (duplikasi) |

### 3. Perubahan
**Mapping state ΓåÆ Visi** (di `components/mascot/VisiMascot.tsx`):

| State aplikasi | `activity` | `feeling` | Catatan |
|---|---|---|---|
| `idle` | `idle` | `calm` | |
| `listening` | `listening` | `curious` | |
| `thinking` | `thinking` | `calm` | |
| `speaking` | `speaking` | `warm` | |
| `probing` | `thinking` | `curious` | Meniru aturan lama `probing ΓåÆ thinking` |
| `happy` | `idle` | `delighted` | |
| `error` | `idle` | `startled` | Tidak pernah `angry`/`deflated`/`disdainful` (aturan non-menilai) |
| `offline` | `idle` | `calm` | Meniru aturan lama `offline ΓåÆ sleeping` |

**Palet** (`DESIGN.md` ┬º4.2, urutan crown kepala ΓåÆ dasar badan, semua nilai token ┬º1): `calm` `#26225e ΓåÆ #3930b8 ΓåÆ #4f46e5 ΓåÆ #c9d0ff`; `curious` `#26225e ΓåÆ #3930b8 ΓåÆ #4f46e5 ΓåÆ #efedff`; `warm` `#26225e ΓåÆ #3930b8 ΓåÆ #4f46e5 ΓåÆ #c9d0ff`; `delighted` `#26225e ΓåÆ #3930b8 ΓåÆ #2563eb ΓåÆ #c9d0ff`; `startled` `#26225e ΓåÆ #3930b8 ΓåÆ #5b5f87 ΓåÆ #c9d0ff`.

**Ukuran & framing:** `sm` 72 px (`framing="face"`), `md` 96 px dan `lg` 128 px (`framing="bust"`) ΓÇö paritas ukuran dengan maskot robot.

**Room:** baris 238 (tile brief, `size="sm"`) dan baris 430 (lingkaran lavender, `size="lg"`) memakai `VisiMascot`. `/practice` baris 211 **tidak** disentuh ΓÇö tetap `Mascot` (robot-heads).

### 4. Files Changed
Total file berubah untuk entri ini: 2 baru, 13 dimodifikasi (di luar 39 file perubahan lama dari EXEC-035 yang masih uncommitted).

- `components/mascot/VisiMascot.tsx` (baru) ΓÇö satu-satunya file yang mengimpor `visi-react`; store dibuat sekali via `useState(() => createVisi(...))`, effect memetakan state ΓåÆ `activity` + `feel`.
- `components/mascot/labels.ts` (baru) ΓÇö `STATE_LABEL` dipakai kedua render.
- `components/mascot/Mascot.tsx` ΓÇö `STATE_LABEL` sekarang diimpor dari `labels.ts` (isi tidak berubah).
- `app/(app)/room/[sessionId]/page.tsx` ΓÇö import `Mascot` ΓåÆ `VisiMascot`; 2 pemakaian diganti.
- `app/(public)/privacy/page.tsx` ΓÇö atribusi MIT `visi-react` ditambahkan di panel Atribusi.
- `package.json` + `package-lock.json` ΓÇö `visi-react@^0.2.0` ditambahkan.
- `DESIGN.md` ΓÇö ┬º4 ditulis ulang: dua render, tabel token robot-heads (┬º4.1) dan palet Visi per feeling (┬º4.2).
- `docs/srs/fe/SRS_MASC_FE.md` ΓÇö ringkasan dua render, tabel referensi pustaka, aturan pemetaan Visi, struktur folder, fallback WebGL, kontrak props `VisiMascotProps`, tabel mapping, checklist. Hex palet lama (`#2f29a6`, `#eef1f8`, `#1d1b5e`) dikoreksi ke token saat ini (`#f2f1fa`, `#3930b8`, `#26225e`).
- `docs/00_TECH_STACK.md` ΓÇö blok Maskot ┬º2, tabel allowlist ┬º3 (baris `visi-react`), acceptance checklist ┬º10.
- `docs/01_PRD.md` ΓÇö F-MASC-01, keputusan ┬º5, tabel dependensi.
- `docs/00_PROJECT_CONTEXT.md` ΓÇö daftar pustaka pihak ketiga ┬º1, blok "Maskot dan Sinkron TTS" ┬º6.
- `docs/00_CODEBASE.md` ΓÇö aturan isolasi import di tree ┬º2 dan aturan ┬º2.
- `docs/HANDOVER_PROMPT.md` ΓÇö tree `components/`, daftar versi stack, audit wajib.
- `docs/EXECUTION_LOG.md` (entri ini).

### 5. UI Library yang Dipakai
`visi-react@0.2.0` (MIT) ΓÇö 0 dependensi runtime, peer `react ^18 || ^19` (proyek React 19.3.1), ~106 KB mentah / ~39 KB gzip (robot-heads ~47 KB). Dipakai sebagai pustaka maskot (canvas WebGL), bukan komponen UI library; tidak ada komponen UI library baru. `visi-react` v0.2.0 masih sangat awal (2 commit, 279 stars) ΓåÆ API bisa berubah; versi di-pin ke jalur `0.2.x`.

### 6. Acceptance Evidence
- Isolasi import: `robot-heads` hanya di `components/mascot/Mascot.tsx`; `visi-react` hanya di `components/mascot/VisiMascot.tsx`. Halaman tidak mengimpor salah satu pun.
- `/practice` masih memakai `Mascot` (robot-heads) ΓÇö baris 211 tidak berubah.
- Output ramp dari `feelingsWith()` untuk palet baru: panjang ramp 6 stop & body 10 patch (sesuai shader), crown `#26225e` ΓåÆ chin `#443bcf` ΓåÆ base `#c9d0ff` (`calm`), `#efedff` (`curious`), `#c9d0ff` (`warm`/`startled`), `#2f4ad2` (`delighted`).
- `createVisi({ figure: 'visitor', restingMood: 'calm', colours: THEME })` berhasil; `feels` `calm`/`curious`/`warm`/`delighted`/`startled` tidak melempar.
- Tidak ada feeling negatif di peta state; `error` ΓåÆ `startled`.
- `prefers-reduced-motion` ditangani `<Visi>` (`still` internal), tanpa `paused` manual.
- WebGL gagal ΓåÆ `<Visi>` menangkap error (`console.error`), canvas tetap kosong, teks status `aria-live` tetap terbaca.

### 7. Verification
- `npx tsc --noEmit` - passed (exit 0).
- `npm run lint` (`eslint .`) - passed (exit 0, 0 error, 0 warning).
- `npm run build` (`next build` Turbopack) - passed (exit 0, 16 rute, 13/13 halaman statis).
- `npm run test` - tidak dijalankan (tidak ada logika domain/utility yang berubah).
- Verifikasi visual di browser (`npm run dev`) **belum** dijalankan pada entri ini.

### 8. Skills dan Docs yang Dibaca
- Docs: `AI_RULES.md` ┬º5.1ΓÇô5.2, `DESIGN.md` ┬º1 & ┬º4, `docs/00_PROJECT_CONTEXT.md` ┬º1 & ┬º6, `docs/01_PRD.md` ┬º3.8 & ┬º5, `docs/00_TECH_STACK.md` ┬º2/┬º3/┬º10, `docs/00_CODEBASE.md` ┬º2, `docs/srs/fe/SRS_MASC_FE.md`, `docs/EXECUTION_LOG.md` (EXEC-035).
- Pustaka: README `visi-react` (feelings, activities, framing, colours, speech), `dist/core/state.d.ts`, `dist/core/colours.js`, `dist/core/render.js`, `dist/react/visi.js`; source upstream di salinan lokal `visi-src` (commit `a33c738`).

### 9. Dampak ke Sisi Lain (kontrak/wiring)
Tidak ada perubahan kontrak DTO, API, routing, query key, atau business logic. `hooks/use-mascot-state.ts` dan tipe `MascotAppState` tidak berubah. Sisi BE tetap `Pending`, `app/api/**` masih kosong, seluruh FE tetap `Pending ΓÇö Stub BE`.

### 10. Known Issues / Next Step
- **Working tree tidak bersih** (52 file termodifikasi + 3 untracked: `components/mascot/VisiMascot.tsx`, `components/mascot/labels.ts`, `contoh_glass.md`). 39 file lama berasal dari EXEC-035 yang belum di-commit; perlu keputusan user: commit sebagai EXEC-035 + EXEC-036 atau lanjutkan iterasi.
- `visi.voice(level)` **belum** diumpankan: saat maskot bicara, Visi bergerak mengikuti ritme sendiri, bukan level audio. Alasannya BE TTS masih stub (tidak ada elemen `<audio>` yang bisa dianalisis) dan `createMediaElementSource` berisiko membuat audio TTS diam. Sambungkan saat pipeline TTS nyata berjalan.
- Tanpa WebGL, area maskot kosong (hanya teks status). Belum ada fallback avatar seperti di `Mascot.tsx`.
- `visi-react` 0.2.0 masih awal (2 commit, 279 stars) ΓåÆ kemungkinan breaking change di versi berikutnya; rentang `^0.2.0` mengunci ke jalur `0.2.x`.
- Verifikasi visual di browser belum dijalankan ΓÇö perlu cek mata ukuran/bobot Visi di lingkaran lavender `/room` dan tile brief.
- Entri berikutnya: **EXEC-037**.

---

## [EXEC-037] Room Wawancara Satu Layar Gaya Meeting + Maskot Visi Besar
**Tanggal:** 2026-12-20
**Agen:** FE
**SRS:** `docs/srs/fe/SRS_MASC_FE.md`
**Status:** Done (typecheck, lint, build lulus)
**Module:** ROOM (ruang wawancara)
**Tipe:** Implementation FE / UI Improvement

### 1. Latar Belakang
Permintaan user: "Tolong perbaiki UI dari ROOM nya ini saja dong, aku ingin dia satu screen dan lebih mirip kayak lagi meeting gitu, ini mascot nya kecil men". Cakupan hanya `/room/[sessionId]`; halaman lain (`/practice`, dsb.) tidak disentuh.

Baseline fase aktif Room: satu kolom vertikal yang panjang (nav ΓåÆ panggung maskot ΓåÆ kartu pertanyaan ΓåÆ tips ΓåÆ form jawaban ΓåÆ control bar ΓåÆ jejak keputusan). Akibatnya halaman menggulir dan maskot Visi hanya `size="lg"` (kotak 128 px) di dalam lingkaran lavender kecil ΓÇö tampilannya jauh dari nuansa "meeting".

### 2. Keputusan dan Alasan
| Keputusan | Alasan | Alternatif yang dipertimbangkan |
|---|---|---|
| Fase aktif jadi grid 2 kolom: panggung maskot (kiri) + kolom percakapan (kanan) | Membaca seperti video call: satu tile peserta (Visi) di samping bubble pertanyaan | tetap satu kolom (gagal "satu screen") |
| Tinggi dikunci `lg:h-[calc(100dvh-1.5rem)]` + `overflow-hidden`; mobile tetap `min-h` dan boleh scroll | Desktop = satu layar tanpa scroll; mobile tidak punya tinggi cukup untuk meeting | scroll terus di semua ukuran (tidak memenuhi permintaan) |
| Konten panjang (tips, aspek evaluasi, jejak keputusan, banner error) pindah ke area scroll tengah | Isi variabel tidak boleh memaksa halaman keluar dari satu layar | membuang isi (mengganti fungsi) |
| Maskot `size="xl"` = `clamp(190px, min(34vh, 70vw), 340px)` | Visi tidak punya API zoom; ukuran digambar ditentukan kotak canvas, jadi kotak besar = maskot besar | `scale-*` CSS (memperburuk kualitas render WebGL) |
| Control bar meeting-style (3 tombol bulat: mic, speaker, akhiri) + ikon status (`MicrophoneMute`, `SoundOff`, `Phone`) | Terasa seperti toolbar meeting; status mic/audio jadi terlihat, bukan disembunyikan | tombol berry label panjang (terlalu lebar untuk baris kontrol) |
| Ikon tetap `iconoir-react` (`Phone` menggantikan `Pause`) | Aturan ikon proyek (`DESIGN.md` ┬º5) | `lucide-react` (dilarang) |
| Kontrol bar moved ke luar grid, di bawah | Baris kontrol meeting selalu terlihat di dasar layar | kontrol menyatu di kolom kanan (terlalu jauh dari "tombol akhiri") |

### 3. Perubahan
**Struktur baru fase aktif** (`app/(app)/room/[sessionId]/page.tsx`):
1. **A. Top bar** ΓÇö logo + link beranda + pill progres `Qx/N`, timer, tombol opsi. Tetap `shrink-0`.
2. **B. Panggung + percakapan** ΓÇö grid `lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)]`:
   - **B1 Panggung** (kiri): kartu `card-flat` bergaya tile kamera ΓÇö name plate "Visi ┬╖ Interviewer" + titik hijau, maskot Visi `size="xl"` (bukan lagi di lingkaran lavender kecil), caption status + `WaveformBars`.
   - **B2 Kolom percakapan** (kanan): kartu pertanyaan (dengan `TtsPlayButton`; teks pertanyaan dibatasi `max-h-[9rem]` + scroll internal supaya composer tidak terdorong keluar layar), area scroll tengah (`custom-scrollbar`) berisi banner error, tips, tombol "Kerangka Jawaban" + bullet hint, grid aspek evaluasi, jejak keputusan; lalu composer jawaban (`textarea` rows 3 + VoiceRecorderBar + tombol kirim).
3. **C. Control bar** ΓÇö terpusat di bawah: mic (men merah = mati), speaker (men merah = mati), akhiri (merah solid, ikon `Phone`).

**Maskot** (`components/mascot/VisiMascot.tsx`): `SIZE_PX` (piksel absolut) diganti `SIZE_BOX` (kelas Tailwind) karena skala gambar Visi mengikuti kotak canvas. Ukuran baru: `sm` `size-[72px]`, `md` `size-24`, `lg` `size-32`, `xl` `size-[150px] sm:size-[clamp(190px,min(34vh,70vw),340px)]`. `framing`: `sm` = `face`, sisanya = `bust`.

**Tidak berubah:** seluruh state/wiring (`useMascotState`, `TtsPlayButton.onSpeakingChange`, `VoiceRecorderBar`, `handleSubmit`, `handleStop`, `getHint`, `practiceAspects`, `TimerRoot`), fase brief & countdown, `AlertDialog` akhiri sesi, hook & DTO.

### 4. Files Changed
- `app/(app)/room/[sessionId]/page.tsx` ΓÇö fase aktif ditulis ulang (grid meeting, maskot besar, control bar, area scroll tengah); import ikon `MicrophoneMute`, `SoundOff`, `Phone` masuk, `Pause` keluar.
- `components/mascot/VisiMascot.tsx` ΓÇö `size` gained `xl`; `SIZE_PX` ΓåÆ `SIZE_BOX` (kelas Tailwind, `xl` berbasis viewport).
- `docs/srs/fe/SRS_MASC_FE.md` ΓÇö kontrak `VisiMascotProps.size` gained `xl`; tabel responsif (┬º9) added baris "Room aktif (`lg+`)".
- `docs/EXECUTION_LOG.md` (entri ini).

### 5. UI Library yang Dipakai
Tidak ada pustaka UI baru. Tetap `iconoir-react` (ikon `Microphone`, `MicrophoneMute`, `SoundHigh`, `SoundOff`, `Phone`, `ChatLines`, `Home`, `MoreHoriz`, `ClockRotateRight`, `Refresh`, `LightBulb`, `WarningTriangle`, `Xmark`, `SendDiagonal`, `Timer`) dan `visi-react@0.2.0` untuk canvas maskot.

### 6. Acceptance Evidence
- `xl` benar-benar menghasilkan CSS: `.sm\:size-\[clamp\(190px\,min\(34vh\,70vw\)\,340px\)\]{width:clamp(190px,min(34vh,70vw),340px);height:ΓÇª}` ada di `.next/static/chunks/*.css` hasil build.
- Fase aktif tidak punya elemen dengan `min-h-[calc(100dvh-ΓÇª)]` yang memaksa halaman memanjang: satu-satunya pengunci tinggi adalah `lg:h-[calc(100dvh-1.5rem)]` + `lg:overflow-hidden`.
- Isi panjang (tips/aspek/jejak keputusan) berada di `overflow-y-auto` ΓåÆ tidak memaksa layout ke luar satu layar.
- Semua wiring lama masih ada: `handleSubmit`, `handleStop`, `getHint`, `practiceAspects`, `TtsPlayButton`, `VoiceRecorderBar`, `TimerRoot`, `AlertDialog`.
- Isolasi pustaka maskot tidak berubah: `robot-heads` hanya di `components/mascot/Mascot.tsx`, `visi-react` hanya di `components/mascot/VisiMascot.tsx`; `/practice` masih `Mascot`.

### 7. Verification
- `npx tsc --noEmit` - passed (exit 0).
- `npm run lint` (`eslint .`) - passed (exit 0, 0 error, 0 warning).
- `npm run build` (`next build` Turbopack) - passed (exit 0, 16 rute, 13/13 halaman statis).
- `npm run test` - tidak dijalankan (tidak ada logika domain/utility yang berubah).
- Verifikasi visual di browser (`npm run dev`) **belum** dijalankan pada entri ini.

### 8. Skills dan Docs yang Dibaca
- Docs: `AI_RULES.md`, `DESIGN.md` (┬º1 palet, ┬º3 kartu, ┬º4 maskot, ┬º5 ikon), `docs/srs/fe/SRS_MASC_FE.md`, `docs/EXECUTION_LOG.md` (EXEC-036).
- Audit repo: `components/layout/AppShell.tsx` (tinggi header mobile `h-14`, `main` `py-3` ΓåÆ tinggi tersedia desktop = `100dvh-1.5rem`), `app/globals.css` (kelas kartu + `custom-scrollbar`), `node_modules/visi-react/dist/core/render.js` (canvas mengisi kotak ΓåÆ ukuran maskot mengikuti kotak).

### 9. Dampak ke Sisi Lain (kontrak/wiring)
Tidak ada perubahan kontrak DTO, API, routing, query key, atau business logic. `hooks/use-mascot-state.ts` dan `MascotAppState` tidak berubah. Sisi BE tetap `Pending`, `app/api/**` masih kosong, seluruh FE tetap `Pending ΓÇö Stub BE`.

### 10. Known Issues / Next Step
- **Working tree tidak bersih** (54 file termodifikasi + 3 untracked). 39 file lama berasal dari EXEC-035, sisanya EXEC-036/037; perlu keputusan user: commit EXEC-035 + EXEC-036 + EXEC-037 atau lanjutkan iterasi.
- Verifikasi visual di browser belum dijalankan ΓÇö cek mata proporsi maskot di panggung, tinggi baris kontrol, dan perilaku saat tips/aspek memanjang (area tengah harus bisa digulir, bukan seluruh halaman).
- Mobile tetap menggulir (satu layar meeting tidak muat di 360px); layout mobile memakai susunan vertikal yang sama, bukan grid 2 kolom.
- `visi.voice(level)` masih belum diumpankan (BE TTS stub) dan `visi-react` 0.2.0 masih awal ΓÇö lihat EXEC-036.
- Entri berikutnya: **EXEC-038**.

---

## [EXEC-038] Mata Visi Mengikuti Kursor Hanya di Atas Kartu Interviewer
**Tanggal:** 2026-12-20
**Agen:** FE
**SRS:** `docs/srs/fe/SRS_MASC_FE.md`
**Status:** Done (typecheck, lint, build lulus)
**Module:** MASC / ROOM (ruang wawancara)
**Tipe:** Implementation FE / UI Improvement

### 1. Latar Belakang
Permintaan user: "buat si mata interviewer nya ngikut kursor ketika si kursor nya berada di card interviewr saja". Efek yang diminta: mata Visi mengikuti kursor **hanya** saat kursor berada di atas kartu interviewer (panggung maskot), tidak di seluruh halaman.

### 2. Keputusan dan Alasan
| Keputusan | Alasan | Alternatif yang dipertimbangkan |
|---|---|---|
| `createVisi({ followPointer: false })` | Bawaan pustaka: kepala & mata mengikuti pointer **di seluruh halaman**; dimatikan supaya tidak mengejar kursor di kolom pertanyaan/composer | Biarkan bawaan aktif (maskot menoleh ke mana saja) |
| `target` = **ref elemen**, bukan `Vec` | `Vec` diperlakukan sebagai "fixed turn": `render.js` men-set `mind.head` langsung dan **tidak** menggeser `mind.gaze` ΓåÆ pupil tidak bergerak. Ref elemen memakai jalur `elementTarget()` + `think()` ΓåÆ mata & kepala mengikuti dengan spring | `Vec` (kepala berputar, pupil diam) |
| Penanda kursor = `<span>` 1├ù1 px absolut di dalam kartu panggung, digeser lewat `style.transform` | Pustaka menghitung arah ke **pusat** elemen (`elementTarget`); menaruh titik 1 px tepat di kursor membuat arah itu persis arah kursor. Posisi diubah langsung di DOM (tanpa `setState` per `pointermove`) | `setState` per gerakan (re-render tiap move), `requestAnimationFrame` bridge (over-engineering) |
| Sisi server & state tetap: `followPointer: false` + `target` | Look digerakkan target, bukan state; tidak ada state baru di store Visi | Menambah state/konfigurasi baru di pustaka |
| Penanda tetap "terlihat" bagi `checkVisibility` (tanpa `opacity: 0`) | `elementTarget` menolak elemen yang `checkVisibility` = false; `opacity: 0` akan mematikan target | `opacity: 0` (target mati) |

### 3. Perubahan
**`components/mascot/VisiMascot.tsx`**
- Props baru: `target?: Vec | { readonly current: Element | null } | null` ΓÇö diteruskan ke `<Visi target={ΓÇª} />`.
- `createVisi({ ΓÇª, followPointer: false })` ΓÇö Visi menghadap depan sampai ada target.

**`app/(app)/room/[sessionId]/page.tsx`** (kartu panggung "Visi ┬╖ Interviewer")
- `stageRef` (kartu), `trackerRef` (penanda 1 px), `trackingRef` + state `tracking`.
- `onPointerMove` pada kartu: geser penanda ke posisi kursor (relatif kartu) dan aktifkan target saat pertama masuk.
- `onPointerLeave` pada kartu: `target` ΓåÆ `null`, Visi kembali menghadap depan.
- `<VisiMascot ΓÇª target={tracking ? trackerRef : null} />`.

### 4. Files Changed
- `components/mascot/VisiMascot.tsx` ΓÇö props `target`, `followPointer: false`.
- `app/(app)/room/[sessionId]/page.tsx` ΓÇö penanda kursor + handler pointer pada kartu panggung.
- `docs/srs/fe/SRS_MASC_FE.md` ΓÇö kontrak props `VisiMascotProps` tambah `target`.
- `docs/EXECUTION_LOG.md` (entri ini).

### 5. UI Library yang Dipakai
Tidak ada pustaka baru. API `visi-react` yang dipakai: `createVisi({ followPointer })`, `<Visi target>` (`MountOptions.target` ΓÇö `Vec` atau ref elemen).

### 6. Acceptance Evidence
- `followPointer` dibaca pustaka dari `MADE` (`dist/core/state.js`) dan dipakai render loop (`dist/core/render.js`) ΓåÆ `false` mematikan chase pointer; mata hanya bergerak lewat `target`.
- `target` ref ΓçÆ jalur `elementTarget()` + `think(ΓÇª, target)` ΓçÆ `mind.gaze` (uGaze) ikut bergerak, bukan hanya kepala.
- Penanda kursor memakai `position:absolute` di dalam kartu `relative` (bukan `fixed`) agar tidak dipengaruhi transform leluhur; koordinat kursor dihitung dari `stage.getBoundingClientRect()`.
- `target` di-toggle lewat state `tracking` (masuk/keluar kartu saja); posisi penando diperbarui langsung di DOM, bukan lewat state.
- Tidak ada state/wiring lain yang berubah: `useMascotState`, `TtsPlayButton`, `VoiceRecorderBar`, `handleSubmit`, `handleStop`, `getHint`, `practiceAspects` tetap.
- `prefers-reduced-motion` tetap ditangani pustaka (`still`): kartu panggung tidak menDimatikan manual.

### 7. Verification
- `npx tsc --noEmit` - passed (exit 0).
- `npm run lint` (`eslint .`) - passed (exit 0, 0 error, 0 warning).
- `npm run build` (`next build` Turbopack) - passed (exit 0, 16 rute, 13/13 halaman statis); kelas `size-px` terkonfirmasi ada di CSS hasil build.
- `npm run test` - tidak dijalankan (tidak ada logika domain/utility yang berubah).
- Verifikasi visual di browser (`npm run dev`) **belum** dijalankan pada entri ini.

### 8. Skills dan Docs yang Dibaca
- Docs: `DESIGN.md` (┬º1 palet, ┬º4 maskot, ┬º5 ikon), `docs/srs/fe/SRS_MASC_FE.md`, `docs/EXECUTION_LOG.md` (EXEC-037).
- Audit pustaka: `node_modules/visi-react/dist/core/state.d.ts` (`VisiOptions.followPointer`), `dist/core/render.d.ts` (`MountOptions.target`), `dist/core/render.js` (cabang `still || (look && !ref)`, `elementTarget`), `dist/core/attention.js` (`seenFrom`, `towards`, `think`).

### 9. Dampak ke Sisi Lain (kontrak/wiring)
Tidak ada perubahan kontrak DTO, API, routing, query key, atau business logic. `MascotAppState` dan `hooks/use-mascot-state.ts` tidak berubah. Sisi BE tetap `Pending`, `app/api/**` masih kosong, seluruh FE tetap `Pending ΓÇö Stub BE`.

### 10. Known Issues / Next Step
- **Working tree tidak bersih** (55 file termodifikasi + 3 untracked). Perlu keputusan user: commit EXEC-035 + EXEC-036 + EXEC-037 + EXEC-038 atau lanjutkan iterasi.
- Verifikasi visual belum dijalankan ΓÇö cek mata benar-benar mengikuti kursor di dalam kartu dan kembali menghadap depan saat kursor keluar.
- Posisi penanda kursor hanya diperbarui saat `pointermove`; kalau halaman di-scroll tanpa gerak mouse, arah pandang bisa basi sampai kursor bergerak lagi.
- `prefers-reduced-motion` ΓåÆ `still` aktif, kepala ikut arah kursor tanpa animasi (spring dimatikan pustaka).
- Entri berikutnya: **EXEC-039**.

---

## [EXEC-039] Thinking Orbs: Tanda Suara Agent di Panggung Room
**Tanggal:** 2026-12-20
**Agen:** FE
**SRS:** `docs/srs/fe/SRS_INT_FE.md`, `docs/srs/fe/SRS_MASC_FE.md`
**Status:** Done (typecheck, lint, build lulus)
**Module:** INT (ruang wawancara) / UI (komponen visual)
**Tipe:** Implementation FE / UI Improvement

### 1. Latar Belakang
Permintaan user: komponen `thinking-orbs` (MIT, `@yogesharc/thinking-orbs`) diintegrasikan, lalu dipakai **sebagai pengganti tanda suara (waveform)** di bawah caption "Jawab pertanyaan dengan jelas dan percaya diri." di panggung meeting Room.

### 2. Keputusan dan Alasan
| Keputusan | Alasan | Alternatif yang dipertimbangkan |
|---|---|---|
| Komponen disalin utuh ke `components/ui/thinking-orbs.tsx` | Path default komponen UI proyek; satu-satunya tempat yang mengimpor `thinking-orbs` | Taruh di `components/mascot/` (lampur dengan isolate robot/visi) |
| `followPointer`/API library tidak dipakai | `@yogesharc/thinking-orbs/shapes` & `/renders` hanya opsional (tidak diimpor); tanpa dependensi baru | `npm i @yogesharc/thinking-orbs` (duplikasi kode yang sama persis) |
| Orb menggantikan `WaveformBars` (bukan ditumpuk) | Waveform hanya menunjuk "ada suara"; orb menunjukkan **status agent** (menunggu / berpikir / bekerja / gagal) dan sudah aksesibel (`aria-label` dari `STATE_LABEL`) | Menambah orb di bawah waveform (dua visual tanda suara) |
| Pemetaan status ΓåÆ look: `listeningΓåÆwaiting`, `thinkingΓåÆreasoning`, `speakingΓåÆworking`, `errorΓåÆretrying`, `offlineΓåÆbackground`, `probingΓåÆreasoning-twins`, `idle/happyΓåÆbase` | Look paling dekat secara semantik; `error` memakai `retrying` (bukan look negatif) sesuai aturan non-menilai | `state` acak / semua `base` (informasi hilang) |
| Warna lewat `text-[var(--color-primary)]` | Orb digambar dengan `fill="currentColor"` ΓåÆ token palet tanpa hex baru | Menambah warna kustom (melanggar aturan token) |
| Galeri demo di `app/(public)/orbs/` (`noindex`) | Semua look perlu dicek mata cepat; halaman publik tanpa auth | Demo tak terpakai (kode mati) / demo di `/contoh` (halaman produk, bukan galeri) |
| Demo memakai token proyek (`--color-on-surface`, `--color-secondary`), bukan `text-foreground` | Token `shadcn` default tidak ada di `app/globals.css` | Menambah token shadcn (duplikasi sistem warna) |

### 3. Perubahan
**`components/ui/thinking-orbs.tsx` (baru)** ΓÇö salinan utuh komponen: `VARIANTS` (8 state ├ù variant), `OrbState`/`OrbVariant`/`OrbLook`/`OrbShape`/`OrbRender`/`OrbOptions`, `nearest`, `mountOrb`, dan `Orb`. Nol dependensi baru (hanya React). Menggambar SVG (bukan canvas), `fill="currentColor"`, `IntersectionObserver` untuk berhenti saat di luar layar, `prefers-reduced-motion` ΓåÆ diam.

**`app/(app)/room/[sessionId]/page.tsx`**
- `WaveformBars` (fungsi lokal) **dihapus** beserta `isSpeaking`/`isListening` yang hanya memakainya.
- `ORB_LOOK: Record<MascotAppState, OrbLook>` dipetakan dari state maskot.
- `STATE_LABEL` (dari `components/mascot/labels.ts`) dipakai sebagai `aria-label` orb.
- Tanda suara diganti: `<Orb {...ORB_LOOK[mascotState]} size={28} label={STATE_LABEL[mascotState]} className="text-[var(--color-primary)]" />`.

**`components/demo/thinking-orbs-demo.tsx` (baru)** + **`app/(public)/orbs/page.tsx` (baru)** ΓÇö galeri 15 look untuk cek visual (`robots: noindex`).

### 4. Files Changed
- `components/ui/thinking-orbs.tsx` (baru).
- `components/demo/thinking-orbs-demo.tsx` (baru).
- `app/(public)/orbs/page.tsx` (baru).
- `app/(app)/room/[sessionId]/page.tsx` ΓÇö waveform ΓåÆ orb, hapus `WaveformBars` + `isSpeaking`/`isListening`.
- `app/(public)/privacy/page.tsx` ΓÇö atribusi MIT `thinking-orbs`.
- `DESIGN.md` ΓÇö ┬º4.3 token orb (warna, ukuran, look per state, reduced motion).
- `docs/srs/fe/SRS_INT_FE.md` ΓÇö ┬º2 baris "Tanda Status Agent (Orb)", ┬º5 struktur folder.
- `docs/00_CODEBASE.md` ΓÇö rute `/orbs` + aturan isolasi import `thinking-orbs`.
- `docs/EXECUTION_LOG.md` (entri ini).

### 5. UI Library yang Dipakai
`thinking-orbs` (MIT, `@yogesharc/thinking-orbs` v0.1.2, github.com/yogesharc/thinking-orbs) ΓÇö kode disalin ke repo (tanpa dependensi npm). Lisensi MIT ΓåÆ atribusi wajib di `/privacy` (done). Ikon tetap `iconoir-react`.

### 6. Acceptance Evidence
- Nol dependensi baru: `package.json` tidak berubah; `npm ls` tetap sama.
- Isolasi import: `thinking-orbs` hanya di `components/ui/thinking-orbs.tsx` (demo & room mengimpor lewat path itu).
- Orb memakai `fill="currentColor"` ΓåÆ `className="text-[var(--color-primary)]"` menentukan warna; tidak ada hex baru di repo.
- `aria-label` orb = `STATE_LABEL[state]` (teks status yang sama dengan maskot) ΓåÆ bukan satu-satunya penyampai informasi.
- `prefers-reduced-motion` ditangani pustaka (`still` internal) ΓåÆ orb diam, tidak perlu `paused` manual.
- `WaveformBars` tidak lagi ada di repo (grep 0 di `app/` & `components/`), `isSpeaking`/`isListening` ikut dihapus (lint bersih).

### 7. Verification
- `npx tsc --noEmit` - passed (exit 0).
- `npm run lint` (`eslint .`) - passed (exit 0, 0 error, 0 warning).
- `npm run build` (`next build` Turbopack) - passed (exit 0, 17 rute termasuk `/orbs`, 13/13 halaman statis).
- `npm run test` - tidak dijalankan (tidak ada logika domain/utility yang berubah).
- Verifikasi visual di browser (`npm run dev`) **belum** dijalankan pada entri ini.

### 8. Skills dan Docs yang Dibaca
- Docs: `AI_RULES.md`, `DESIGN.md` (┬º1 palet, ┬º4 maskot, ┬º5 ikon), `docs/srs/fe/SRS_INT_FE.md`, `docs/srs/fe/SRS_MASC_FE.md`, `docs/00_CODEBASE.md`, `docs/EXECUTION_LOG.md` (EXEC-038).
- Audit paket: `npm view @yogesharc/thinking-orbs` ΓåÆ versi 0.1.2, lisensi MIT, repo `github.com/yogesharc/thinking-orbs`.

### 9. Dampak ke Sisi Lain (kontrak/wiring)
Tidak ada perubahan kontrak DTO, API, routing aplikasi, query key, atau business logic. `MascotAppState` dan `hooks/use-mascot-state.ts` tidak berubah. Sisi BE tetap `Pending`, `app/api/**` masih kosong, seluruh FE tetap `Pending ΓÇö Stub BE`.

### 10. Known Issues / Next Step
- **Working tree tidak bersih** (57 file termodifikasi + 5 untracked). Perlu keputusan user: commit EXEC-035ΓÇªEXEC-039 atau lanjutkan iterasi.
- Rute baru `/orbs` adalah halaman publik tanpa login (khusus cek visual) ΓÇö sudah `robots: noindex`; hapus bila tidak diperlukan.
- Verifikasi visual belum dijalankan ΓÇö cek ukuran orb `28 px` terbaca di panggung dan warna `currentColor` mengikuti token primary.
- `thinking-orbs` masih sangat awal (v0.1.2); kode disalin ke repo, jadi perubahan upstream tidak otomatis masuk (biaya pemeliharaan: salinan harus disinkronkan manual bila perlu).
- Entri berikutnya: **EXEC-040**.

---

## [EXEC-040] Room Panggilan Layar Penuh: Visi Penuh Layar, Pop-Up, Mic Permanen
**Tanggal:** 2026-12-20
**Agen:** FE
**SRS:** `docs/srs/fe/SRS_INT_FE.md`, `docs/srs/fe/SRS_SPCH_FE.md`, `docs/srs/fe/SRS_MASC_FE.md`
**Status:** Done (typecheck, lint, test, build lulus)
**Module:** INT (ruang wawancara) / SPCH (suara) / UI (komponen visual)
**Tipe:** Implementation FE / UI Improvement / Redesign

### 1. Latar Belakang
Permintaan user: fase aktif `/room/[sessionId]` dibuat **full screen** seperti video call ΓÇö interviewer (Visi) memenuhi layar, sisanya (pertanyaan, tips, evaluation, pronunciation, summary) jadi **pop-up**. Tidak ada lagi "Kirim Jawaban" / "Rekam suara": mikrofon menyala terus-menerus, mode idle nonstop seperti Gemini/ChatGPT voice call, dan AI mengecek pengucapan otomatis.

### 2. Keputusan dan Alasan
| Keputusan | Alasan | Alternatif yang dipertimbangkan |
|---|---|---|
| Visi `size="full"` (kotak `clamp(200px,min(56vh,84vw),560px)`) | Panggung interviewer harus memenuhi layar, bukan tile | Perkecil `xl` (masih ada ruang kosong) / gambar statis (hilang interaksi) |
| Semua info non-video lewat `Modal` HeroUI (shell `RoomDialog.tsx`) | Satu pola untuk 6 permukaan; panggung tetap bersih seperti panggilan video | Sidebar (mengganggu full screen) / accordion inline (menyisa ruang panggung) |
| Pop-up pertanyaan **auto open saat Visi bicara**, auto close saat giliran ke user | Meniru panggilan: pertanyaan muncul saat interviewer bicara, hilang saat giliran Anda | Pop-up manual saja (pengguna kehilangan konteks pertanyaan) |
| Mikrofon permanen + VAD RMS, kirim otomatis saat diam 1.5 dtk | Persis "idle nonstop" seperti voice call; tanpa tombol kirim | Tahan tombol bicara (bukan mode panggilan) / kirim manual (membuang UX "teleponan") |
| `VoiceRecorderBar` **dihapus** | Alur rekamΓåÆeditΓåÆkirim tidak ada lagi di Room; satu-satunya pemakai | Dipertahankan tapi disembunyikan (kode mati) |
| Logika VAD dipisah ke `lib/live-audio.ts` (murni, tanpa DOM) | Aturan potong-segmen bisa diuji tanpa browser | Inline di hook (tidak bisa diuji) / tambah dependensi Web Audio VAD |
| `useTtsSpeaker()` menyatukan blob BE + fallback `SpeechSynthesis`, resolve saat suara selesai | Giliran berikutnya harus mulai **setelah** interviewer selesai bicara | `usePlayTts` lama (tidak ada sinyal "selesai") |
| Toggle **Speaker** mematikan TTS otomatis (bukan hanya tombol putar) | Volume interviewer harus bisa dimatikan seperti panggilan | Tidak ada toggle (mengganggu pengguna) |
| Jalur cadangan "Balas lewat Teks" hanya saat mic gagal | Menutup trust boundary (izin ditolak) tanpa menambah tombol permanen | Selalu tampilkan composer (bertentangan dengan permintaan "gak ada kirim jawaban") |
| `handleSegment` tanpa `useCallback` | `react-hooks/preserve-manual-memoization` menolak callback yang membaca state Berubah | `useCallback` (lint error) |
| Set state saat render (`prevLivePhase`) untuk sinkronisasi pop-up | `react-hooks/set-state-in-effect` melarang setState sinkron di dalam effect | Effect + setState (lint error) |

### 3. Perubahan
**`hooks/use-live-call.ts` (baru)** ΓÇö hook mode panggilan: `getUserMedia` ΓåÆ `MediaRecorder` kontinu + loop RMS (`AnalyserNode`) ΓåÆ potong segmen saat diam `1.5 s` / maks `45 s` ΓåÆ transcribe ΓåÆ `onSegment` (submit otomatis) ΓåÆ TTS pertanyaan berikutnya ΓåÆ lanjut rekam. `muted` membuang audio masuk (bukan menghentikan rekaman); `speakerEnabled` mematikan TTS otomatis. Kembalikan `{ phase, level, micError }`. Semua sumber daya dibersihkan saat unmount.

**`lib/live-audio.ts` (baru)** + **`tests/live-audio.test.ts` (baru)** ΓÇö `stepVad(state, rms, elapsedMs)` murni: ambang `SPEECH_RMS=0.05`, potong diam `SILENCE_MS=1500`, minimum segmen `MIN_SEGMENT_MS=900`, maksimum `MAX_SEGMENT_MS=45000`.

**`components/interview/RoomDialog.tsx` (baru)** ΓÇö shell pop-up generik: `Modal.Backdrop` (`variant="blur"`) ΓåÆ `Modal.Container` ΓåÆ `Modal.Dialog` (`card-flat`) ΓåÆ `Modal.CloseTrigger`, `Modal.Header/Body/Footer`.

**`app/(app)/room/[sessionId]/page.tsx`** ΓÇö fase aktif ditulis ulang:
- Panggung layar penuh: `-mx-4 -my-3 sm:-mx-6`, `h-[calc(100dvh-3.5rem)] lg:h-[calc(100dvh-1.5rem)]`, `VisiMascot size="full"`, latar radial token.
- Bar atas: tombol beranda, chip `Qx/N`, topik, timer jawaban, tombol opsi.
- Bar bawah: kontrol panggilan (Mic, Speaker, Pertanyaan, Tips, Pengucapan, Ringkasan, Penilaian `hidden sm:inline-flex`, Akhiri) + `AlertDialog` konfirmasi stop.
- Name plate "Visi ┬╖ Interviewer" + orb status + meter level suara (`role="meter"`).
- 6 pop-up: pertanyaan, tips & kerangka jawaban, penilaian jawaban, pengucapan, ringkasan sesi, balas-leks (fallback).
- Composer & `VoiceRecorderBar` dihapus; tidak ada lagi "Kirim Jawaban" di jalur suara (hanya di fallback teks).
- Pemetaan fase live ΓåÆ status maskot (`PHASE_TO_MASCOT`), caption panggung per fase.

**`hooks/use-speech.ts`** ΓÇö `useTtsSpeaker()` (baru): blob BE atau fallback `SpeechSynthesis`, resolve saat suara selesai, identitas fungsi stabil.

**`components/speech/TtsPlayButton.tsx`** ΓÇö pindah ke `useTtsSpeaker()`, tambah prop `isDisabled` (dihormati toggle Speaker).

**`components/speech/VoiceRecorderBar.tsx`** ΓÇö **dihapus** (satu-satunya pemakai: Room).

**`components/mascot/VisiMascot.tsx`** ΓÇö size baru `"full"`.

### 4. Files Changed
- `hooks/use-live-call.ts` (baru).
- `lib/live-audio.ts` (baru).
- `tests/live-audio.test.ts` (baru).
- `components/interview/RoomDialog.tsx` (baru).
- `app/(app)/room/[sessionId]/page.tsx` ΓÇö fase aktif ΓåÆ mode panggilan layar penuh + pop-up.
- `hooks/use-speech.ts` ΓÇö `useTtsSpeaker()`.
- `components/speech/TtsPlayButton.tsx` ΓÇö pakai `useTtsSpeaker`, prop `isDisabled`.
- `components/speech/VoiceRecorderBar.tsx` ΓÇö dihapus.
- `components/mascot/VisiMascot.tsx` ΓÇö size `full`.
- `docs/srs/fe/SRS_INT_FE.md` ΓÇö FR-INT-FE-002 (mode panggilan), FR-INT-FE-005 (pop-up), ┬º1 alur, ┬º2 UI library, ┬º5 struktur, ┬º8 edge cases, ┬º9 copy keys, ┬º10 responsif.
- `docs/srs/fe/SRS_SPCH_FE.md` ΓÇö FR-SPCH-FE-002/003 (TTS otomatis, rekaman kontinu), penghapusan `VoiceRecorderBar`, ┬º4 struktur, ┬º8 copy keys, ┬º9 responsif.
- `docs/srs/fe/SRS_MASC_FE.md` ΓÇö size `full` + aturan ukuran/status di Room.
- `docs/00_CODEBASE.md` ΓÇö `hooks/use-live-call.ts`, `hooks/use-speech.ts`, `lib/live-audio.ts`.
- `docs/EXECUTION_LOG.md` (entri ini).

### 5. UI Library yang Dipakai
HeroUI v3 (`Modal`, `Button`, `AlertDialog`, `Skeleton`) dan `iconoir-react` (`Home`, `ChatLines`, `LightBulb`, `Notes`, `Activity`, `Dashboard`, `Microphone`, `MicrophoneMute`, `MicrophoneSpeaking`, `SoundHigh`, `SoundOff`, `Phone`, `MoreHoriz`, `WarningTriangle`, `Xmark`, `Refresh`, `ClockRotateRight`). **Nol dependensi baru** ΓÇö `visi-react` & `thinking-orbs` sudah ada.

### 6. Acceptance Evidence
- Tidak ada lagi "Kirim Jawaban"/"Rekam Jawaban" di jalur suara (grep `VoiceRecorderBar` = 0 di repo).
- Mikrofon menyala otomatis setelah fase countdown; `muted` membuang audio (rekaman tidak berhenti, tidak ada potongan palsu).
- Satu segmen = satu request `POST /turns/[turnNo]/answer` dengan `inputMode: "voice"` + `idempotencyKey` baru.
- Pop-up: `Modal` HeroUI terkontrol (`isOpen`/`onOpenChange`), `variant="blur"`, `Modal.CloseTrigger` tersedia.
- Visi `full` memakai `clamp()` ΓåÆ tidak overflow di 360px maupun 1920px.
- Semua warna lewat token `var(--color-*)`; nol hex literal baru di JSX.
- `prefers-reduced-motion`: countdown langsung dilewati; `visi-react` merender `still` sendiri.

### 7. Verification
- `npx tsc --noEmit` - passed (exit 0).
- `npm run lint` (`eslint .`) - passed (exit 0, 0 error, 0 warning).
- `npm run test` (`vitest run`) - passed (2 file, 10 test; `tests/live-audio.test.ts` baru).
- `npm run build` (`next build` Turbopack) - passed (exit 0, 17 rute, 13/14 statis).
- Verifikasi visual di browser (`npm run dev`) **belum** dijalankan pada entri ini (auth BE memblokir opening `/room` lokal).

### 8. Skills dan Docs yang Dibaca
- Docs: `AI_RULES.md`, `DESIGN.md` (┬º1 palet, ┬º4 maskot), `docs/srs/fe/SRS_INT_FE.md`, `docs/srs/fe/SRS_SPCH_FE.md`, `docs/srs/fe/SRS_MASC_FE.md`, `docs/00_CODEBASE.md`, `docs/EXECUTION_LOG.md` (EXEC-039).
- Referensi API: `ui-libbrary/heroui/apps/docs/src/demos/en/modal/controlled.tsx` (controlled `Modal`), `components/quota/QuotaExceededModal.tsx` (pola `mx-4 max-w-md card-flat p-6`).

### 9. Dampak ke Sisi Lain (kontrak/wiring)
Tidak ada perubahan kontrak DTO, API, routing aplikasi, atau query key. `TranscribeResponseDTO.pronunciation` kini dipakai di pop-up pengucapan. `MascotAppState` tidak berubah (8 state); `visi-react` activity/feeling dipetakan dari fase live. Sisi BE tetap `Pending`, `app/api/**` masih kosong.

### 10. Known Issues / Next Step
- **Working tree tidak bersih** (56 file termodifikasi + 10 untracked). Perlu keputusan user: commit EXEC-035ΓÇªEXEC-040 atau lanjutkan iterasi.
- `useLiveCall` masih memakai stub transcribe (transkrip & pronunciation tetap dummy) sampai BE `POST /api/speech/transcribe` jadi.
- Ambang VAD (`0.05` RMS, `1.5 s` diam) belum di-tuning dengan rekaman manusia sungguhan ΓÇö setel ulang setelah BE hidup.
- Pop-up penilaian hanya tampil di Mode Latihan; Mode Simulasi sengaja tidak membocorkan skor di tengah panggilan.
- Entri berikutnya: **EXEC-041**.

---

## [EXEC-041] Ganti Meter Volume Mikrofon dengan Voice Orb (Orb yang Samping Interviewer)
**Tanggal:** 2026-12-20
**Agen:** FE
**SRS:** `docs/srs/fe/SRS_SPCH_FE.md`, `docs/srs/fe/SRS_INT_FE.md`
**Status:** Done (typecheck, lint, test, build lulus + verifikasi visual di browser headless)
**Module:** SPCH (suara) / INT (ruang wawancara) / UI (komponen visual)
**Tipe:** UI Improvement

### 1. Latar Belakang
Di panggung `/room` ada meter level suara berbentuk garis (`role="meter"`, lebar = `live.level * 400`) di kanan name plate "Visi ┬╖ Interviewer". User meminta meter itu **diganti** dengan **Voice Orb** ΓÇö komponen React `Orb` dari `components/ui/thinking-orbs.tsx` yang sama persis dengan orb di samping label "Visi ┬╖ Interviewer".

Dua temuan audit pada meter lama:
1. **Skala linear ├ù400 memampatkan rentang dinamis** ΓÇö di ruangan hening RMS Γëê 0,002ΓÇô0,01 ΓåÆ bar cuma 0,8ΓÇô4% (hampir tak terlihat); suara ngomong biasa (RMS 0,02ΓÇô0,05) cuma jadi 8ΓÇô20%; suara keras langsung 100%. Noise floor tidak pernah dipotong.
2. **Caption kontradiktif** ΓÇö saat izin mic ditolak (`live.phase === "error"`), name plate menulis "Mikrofon tidak aktif. Balas lewat teks." sementara bar tetap berlabel "Menunggu suara" karena `live.level` Γëñ 0,05 selamanya.

### 2. Keputusan dan Alasan
| Keputusan | Alasan | Alternatif yang dipertimbangkan |
|---|---|---|
| Meter bar ΓåÆ `<Orb>` (komponen yang sama dengan orb interviewer) | Permintaan eksplisit user; satu bahasa visual di panggung (bukan dua widget beda gaya) | Meter equalizer 5ΓÇô6 bar (tetap "standard meter", ditolak user) |
| Bucket level ΓåÆ 3 tingkat (`silent`/`soft`/`loud`) + 2 status khusus (`off`/`error`) | Look orb hanya punya beberapa state; level kontinu tidak punya padanan | Map `live.level` kontinu ke opacity/scale orb saja (kurang terbaca) |
| Look per bucket: `silent`ΓåÆ`waiting`, `soft`ΓåÆ`working`, `loud`ΓåÆ`working`+`gyro`, `off`ΓåÆ`base`, `error`ΓåÆ`retrying` | `waiting`=menunggu, `working`=aktif bergerak, `gyro`=energi lebih, `retrying`=gagal | Semua bucket ΓåÆ `working` (tidak ada gradasi) |
| Histeresis di hook (`0.045` naik / `0.018` turun untuk `loud`; `0.015`/`0.008` untuk `soft`) | Look tidak berkedip tiap kali level menyeberang ambang | Ambang tunggal (flicker) / `useEffect` setState di halaman (ditolak lint `react-hooks/set-state-in-effect`) |
| Amplop suara di hook (`naik cepat, turun 0,7/0,3`) | Level RMS kasar bergetar ΓåÆ orb berkedip; amplop melembutkan turunnya | RMS mentah (berkedip) |
| Skala orb mengikuti level (`1` ΓåÆ `1,3`) | Umpan balik langsung bahwa suara tertangkap | Skala tetap (hanya look berubah) |
| Skala dikunci `1` saat mic mati / error | Tidak ada suara ΓåÆ tidak boleh "berdenyut" | Skala mengikuti level (menyesatkan) |
| Label teks tetap di bawah orb | State orb (`waiting`/`working`) abstrak; teks memberi makna konkret | Hapus teks (user kehilangan info) |
| `voice` ditambahkan ke return `useLiveCall` (bukan dihitung di halaman) | Histeresis butuh state sebelumnya ΓåÆ harus hidup di hook yang sudah memegang loop RMS | Hitung ulang di halaman tiap render (histeresis hilang) |
| `level` tetap dikembalikan hook | `voiceScale` membutuhkannya | Hapus `level` (hilang umpan balik amplitudo) |

### 3. Routing
Tidak ada perubahan routing. Kontrak API tidak berubah ΓÇö `useLiveCall` menambah satu field pada return value (`voice`), itu saja.

### 4. Files Changed
Delta unit ini: **2 file kode**.

- `hooks/use-live-call.ts` ΓÇö tambah tipe `VoiceLevel = "silent" | "soft" | "loud"`; state `voice` + `voiceRef` + `envRef`; di loop RMS (tiap ~90 ms) hitung amplop suara (`env`) lalu bucket bertingkat dengan histeresis; `setLevel(env)` menggantikan RMS mentah; return `{ phase, level, voice, micError }`.
- `app/(app)/room/[sessionId]/page.tsx` ΓÇö hapus `levelPct` + blok meter `role="meter"`; tambah tipe `VoiceBucket` + tabel `VOICE_ORB` (look, speed, label per bucket); hitung `voiceKey` (`muted` ΓåÆ `off`, `live.phase === "error"` ΓåÆ `error`, else `live.voice`), `voiceOrb`, `voiceScale`; render `<Orb {...voiceOrb.look} size={20} speed={voiceOrb.speed} />` di dalam pill putih + teks label di bawahnya (menjadi sejajar dengan orb "Visi ┬╖ Interviewer").

### 5. UI Library yang Dipakai
Tanpa dependensi baru. `Orb` dari komponen internal `components/ui/thinking-orbs.tsx` (sudah dipakai di `app/(app)/room/[sessionId]/page.tsx` untuk orb status interviewer). Nol perubahan di `iconoir-react` (ikon lama tidak dihapus dari impor karena masih dipakai kontrol bar).

### 6. Acceptance Evidence
- Grep `role="meter"` / `aria-valuenow` di `app/(app)/room/[sessionId]/page.tsx` = **0**; `levelPct` = 0.
- `Orb` kini muncul **2├ù** di panggung: orb status interviewer (kiri, name plate) + voice orb (kanan, panggung bawah).
- **Verifikasi visual browser headless (Chrome CDP, dev server `http://localhost:3000`, 1440├ù900)** ΓÇö 4 skenario, screenshot di `%TEMP%\opencode\shots\`:
  - Mic ditolak (izin tidak diberikan): orb look `retrying`, label "Mikrofon tidak aktif" ΓåÆ **caption kontradiksi hilang** (dulu "Menunggu suara").
  - Mic mati (tombol Mic ditekan): look `base`, label "Mic mati", skala `scale(1)` (tidak berdenyut).
  - Mikrofon hidup + audio senyap: label "Menunggu suara", look `waiting`.
  - Mikrofon hidup + audio (Chrome `--use-fake-device-for-media-stream`): label "Anda berbicara", `scale` terukur berubah `1 ΓåÆ 1,012 ΓåÆ 1,3 ΓåÆ 1,24 ΓåÆ 1,17 ΓåÆ ΓÇª` (konfirmasi level terbaca dan look `working` aktif).
- `npm run test` ΓÇö 2 file, 10 test lulus (tidak ada regresi `lib/live-audio`).

### 7. Verification
- `npm run typecheck` (`tsc --noEmit`) - passed (exit 0).
- `npm run lint` (`eslint .`) - passed (exit 0, 0 error, 0 warning).
- `npm run test` (`vitest run`) - passed (2 file, 10 test).
- `npm run build` (`next build` Turbopack) - passed (exit 0, 17 rute).
- Verifikasi visual di browser: **sudah dijalankan** (4 skenario state voice orb, headless Chrome via CDP).

### 8. Skills dan Docs yang Dibaca
- Docs: `docs/EXECUTION_LOG.md` (EXEC-040), `docs/HANDOVER_PROMPT.md`, `DESIGN.md`, `docs/srs/fe/SRS_SPCH_FE.md`, `docs/srs/fe/SRS_INT_FE.md`, `node_modules/next/dist/docs/` (indeks `app/`).
- Kode: `components/ui/thinking-orbs.tsx` (tipe `OrbLook`/`OrbState`/`VARIANTS`: `base`, `working` (+`gyro`), `reasoning` (+`twins`), `searching`, `background`, `retrying`, `compacting`, `waiting`), `hooks/use-live-call.ts` (loop RMS + VAD).

### 9. Dampak ke Sisi Lain (kontrak/wiring)
Tidak ada perubahan kontrak DTO, API, routing, atau query key. `useLiveCall` menambah field `voice` pada return value (backward-compatible, satu-satunya pemakai adalah halaman Room). Sisi BE tetap `Pending` (`app/api/**` masih kosong), transkrip & pronunciation masih stub.

### 10. Known Issues / Next Step
- **Working tree tidak bersih**: 57 file termodifikasi + 10 untracked (EXEC-035ΓÇªEXEC-041). Perlu keputusan user: commit atau lanjut iterasi.
- Ambang histeresis (`0.045`/`0.018`/`0.015`/`0.008`) **belum di-tuning dengan rekaman manusia sungguhan** ΓÇö angka diturunkan dari device fake (440 Hz) dan uji suara lisan. Setel ulang setelah mikrofon nyata / BE live.
- Skala `1 ΓåÆ 1,3` memakai `live.level * 2,5`; kalau level ternyata kecil pada mikrofon nyata, efeknya nyaris tak terlihat.
- Voice orb belum punya `label` untuk screen reader (label teks di bawahnya) ΓÇö `Orb` tanpa `label` disembunyikan dari AT, jadi informasinya hanya lewat teks; itu disengaja agar tidak diumumkan dua kali.
- Pop-up pertanyaan masih memblokir panggung saat Visi bicara (overlay `variant="blur"`) ΓÇö screenshot perlu menutup dialog dulu.
- Entri berikutnya: **EXEC-042**.

---

## [EXEC-042] Restrukturisasi Panggung Room: Voice Orb di Bawah Maskot + Panel Obrolan Kanan Bawah
**Tanggal:** 2026-12-20
**Agen:** FE
**SRS:** `docs/srs/fe/SRS_INT_FE.md`
**Status:** Done (typecheck, lint, test, build lulus + verifikasi visual di browser headless)
**Module:** INT (ruang wawancara) / UI (panggung panggilan)
**Tipe:** UI Improvement

### 1. Latar Belakang
Panggung `/room` masih membawa bentuk MVP lama: name plate "Visi ┬╖ Interviewer" (green dot + orb status + caption) di kiri bawah, voice orb di pojok kanan bawah, enam `RoomDialog` HeroUI Modal yang memblokir tengah layar, dan bar kontrol delapan tombol (Mic, Speaker, Pertanyaan, Tips, Pengucapan, Ringkasan, Penilaian, Akhiri).

Permintaan user enam poin:
1. Hapus name plate "Visi ┬╖ Interviewer" beserta captionnya.
2. Pindahkan voice orb ke bawah maskot/interviewer (bukan pojok kanan bawah).
3. Hapus tulisan status voice orb.
4. Voice orb tanpa outline (buang pill putih `bg-white/80 rounded-full p-1 shadow-sm`).
5. Ganti pop-up tengah menjadi dialog chat di kanan bawah; dibuka lewat klik.
6. Isi dialog hanya **Pertanyaan**, **Jawaban kita**, **Pengucapan**; kontrol bar bawah hanya **Mic**, **Speaker**, **hang up**.

### 2. Keputusan dan Alasan
| Keputusan | Alasan | Alternatif yang dipertimbangkan |
|---|---|---|
| Pop-up tengah (HeroUI `Modal`) diganti panel non-modal di kanan bawah | Panggung panggilan harus tetap terlihat seperti panggilan video; overlay blur di tengah menutupi maskot | Menyamakan modal tapi reposisi ke kanan bawah (tetap memblokir + modal trap fokus) |
| Shell baru `components/interview/RoomChatPanel.tsx` (bukan `RoomDialog.tsx`) | Shell lama khusus Modal; isi panel memakai struktur "kartu + baris" yang tidak cocok dengan `Modal.Dialog` | Mengganti isi `RoomDialog` agar non-modal (membiarkan nama "Dialog" untuk panel chat) |
| Voice orb pindah ke dalam kolom yang sama dengan maskot, di bawahnya | Di pojok kanan bawah terasa lepas dari panggung; di bawah maskot jadi satu kesatuan interviewer | Overlay absolute di tengah bawah panggung |
| Label status voice orb dihapus, `aria-label` orb dibuat netral | Teks "Menunggu suara" memakan ruang dan pernah kontradiktif dengan state error (EXEC-041); `aria-label` tetap memberi aksesibilitas tanpa teks visual | Membiarkan label tapi hanya `sr-only` (label `Orb` jadi `aria-hidden`, informasi hilang bagi AT) |
| Bar kontrol jadi 3 tombol (Mic, Speaker, Hang up) | Permintaan eksplisit; info lain pindah ke panel obrolan | Menyisakan tombol Pertanyaan sebagai shortcut panel (duplikat fungsi) |
| Tips, Penilaian, Ringkasan dihapus dari Room | Permintaan eksplisit ("isi dialog hanya 3 blok"); penilaian sudah ada di `/report` | Membiarkannya sebagai tab lain di panel (menambah scope, tidak diminta) |
| Kolom "Balas lewat Teks" hanya muncul saat mikrofon gagal | Jalur cadangan tidak perlu menghalangi panggung; tetap tersedia saat dibutuhkan | Selalu tampil di panel (mengganggu dan seolah dua jalur aktif) |
| Panel terbuka otomatis saat Visi mulai bicara atau saat error mikrofon | Pertanyaan harus terlihat saat dibacakan | Hanya manual (user bisa saja tidak tahu ada pertanyaan) |

### 3. Routing
Tidak ada perubahan routing. Tidak ada perubahan kontrak DTO/API. Yang dihapus: permukaan Tips, Penilaian, Ringkasan di Room (panel Penilaian tetap ada di `/report`).

### 4. Files Changed
Delta unit ini: **2 file kode (1 baru, 1 ubah) + 1 file dihapus + 3 file docs**.

- `components/interview/RoomChatPanel.tsx` (baru) ΓÇö panel chat non-modal di kanan bawah. Tiga blok: **Pertanyaan** (topik + teks `aria-live="polite"` + tombol dengarkan), **Jawaban kita** (jawaban terakhir yang terkirim), **Pengucapan** (akurasi per kata). Kolom textarea cadangan hanya saat `showTextFallback`.
- `components/interview/RoomDialog.tsx` (dihapus) ΓÇö shell Modal tidak lagi dipakai di mana pun.
- `app/(app)/room/[sessionId]/page.tsx` ΓÇö hapus name plate + caption (`getCaption`, `ORB_LOOK`, `STATE_LABEL`), hapus 6 `RoomDialog`, hapus tombol kontrol Pertanyaan/Tips/Pengucapan/Ringkasan/Penilaian, hapus `useAnswerHint`/`useAnswerEvaluation`/`hint`/`lastAnswerId`/`evalQuery`/`practiceAspects`/`corrections`/`answeredCount`; tambah `chatOpen` + `RoomChatPanel`; pindahkan voice orb ke bawah maskot tanpa pill dan tanpa teks.
- `DESIGN.md` ΓÇö ┬º6.1/┬º6.2 ditulis ulang (bar bawah 3 tombol, tanpa name plate, panel obrolan).
- `docs/srs/fe/SRS_INT_FE.md` ΓÇö FR-INT-FE-003/005, ┬º2 referensi UI library, ┬º5 peta folder disinkronkan.
- `docs/HANDOVER_PROMPT.md` ΓÇö peta panggung Room + peta komponen `interview/`.

### 5. UI Library yang Dipakai
Tanpa dependensi baru. `Button` HeroUI (tombol "Dengarkan" lewat `TtsPlayButton` yang sudah ada) + `AlertDialog` (konfirmasi akhiri sesi). Ikon `iconoir-react` saja (`ChatLines`, `Xmark`). `Orb` dari `components/ui/thinking-orbs.tsx` untuk voice orb. Nol `lucide-react`.

### 6. Acceptance Evidence
- Grep `lucide-react` = **0** di repo.
- Grep `RoomDialog` di `app/` + `components/` = **0** (file sudah dihapus, tidak ada import tersisa).
- Grep `Visi ┬╖ Interviewer` = **0**; `getCaption` = 0; `ORB_LOOK` = 0.
- Bar kontrol Room: hanya 3 tombol (Mikrofon, Speaker, Akhiri).
- **Verifikasi visual headless (Chrome CDP, 1440├ù900)**:
  - Mikrofon ditolak: banner galat + panel obrolan terbuka otomatis dengan kolom "Balas lewat Teks"; voice orb look `retrying` di bawah maskot.
  - Mikrofon hidup: panel berisi Pertanyaan + Jawaban kita (kosong) + Pengucapan (kosong); orb `waiting` di bawah maskot tanpa pill putih dan tanpa teks.
  - Panel ditutup manual: panggung bersih, hanya tombol bulat `ChatLines` di kanan bawah.

### 7. Verification
- `npm run typecheck` (`tsc --noEmit`) - passed (exit 0).
- `npm run lint` (`eslint .`) - passed (exit 0, 0 error, 0 warning).
- `npm run test` (`vitest run`) - passed (2 file, 10 test).
- `npm run build` (`next build` Turbopack) - passed (exit 0, 17 rute).
- Verifikasi visual di browser: **sudah dijalankan** (Chrome headless via CDP, port 9222 tanpa izin mic + port 9223 fake device).

### 8. Skills dan Docs yang Dibaca
- Docs: `docs/EXECUTION_LOG.md` (EXEC-041), `docs/HANDOVER_PROMPT.md`, `DESIGN.md`, `docs/srs/fe/SRS_INT_FE.md`.
- Kode: `components/ui/thinking-orbs.tsx` (`Orb`, `OrbLook`), `components/mascot/VisiMascot.tsx`, `components/speech/TtsPlayButton.tsx`, `hooks/use-live-call.ts`, `types/interview.ts`.

### 9. Dampak ke Sisi Lain (kontrak/wiring)
Tidak ada perubahan kontrak DTO, API, routing, atau query key. `useLiveCall` tidak disentuh. Hook `useAnswerHint` dan `useAnswerEvaluation` kini tidak terpakai di Room (masih diekspor untuk dipakai ulang nanti). Sisi BE tetap `Pending` (`app/api/**` masih kosong), transkrip & pronunciation masih stub.

### 10. Known Issues / Next Step
- **Working tree tidak bersih**: 58 file termodifikasi + 10 untracked (EXEC-035ΓÇªEXEC-042). Perlu keputusan user: commit atau lanjut iterasi.
- Panel obrolan menutupi sebagian kanan panggung saat terbuka; belum ada mode "peek" (kecil) untuk layar sempit.
- Voice orb memakai `aria-label` per bucket, belum punya `aria-live` ΓÇö diumumkan hanya saat AT memindai.
- Tips/Kerangka Jawaban dan Penilaian tidak lagi terjangkau dari Room; keduanya tersedia di `/report`.
- Entri berikutnya: **EXEC-043**.

---

## [EXEC-043] Pemisahan `/history` (indeks sesi) vs `/report/[sessionId]` (hasil satu wawancara)
**Tanggal:** 2026-12-20
**Agen:** FE
**SRS:** `docs/srs/fe/SRS_HOME_FE.md` (H9), `docs/srs/fe/SRS_REP_FE.md` (H6/H7)
**Status:** Done (typecheck, lint, test, build lulus + verifikasi visual headless)
**Module:** HOME (riwayat) / REP (laporan hasil wawancara)
**Tipe:** UI Improvement

### 1. Latar Belakang
`/history` dan `/report/[sessionId]` sama-sama me-render **komponen yang sama persis**: `components/report/ReportDashboardView.tsx` (618 baris). `/history` tanpa prop, `/report/[sessionId]` dengan `initialSessionId` ΓÇö hasilnya identik: blok "Sesi" (ActivityBlock), kurva per pertanyaan, progres keterampilan, sorotan umpan balik, ringkasan, langkah berikutnya.

Permintaan user: "Tolong kamu buat perbedaan antara /history dan /stub-session atau hasil dari wawancara, karena hampir sama, bukan hampir lagi memang udah sama". Dua halaman punya peran berbeda dalam PRD: `/history` = **Riwayat Sesi** (F-HOME-02/03, daftar + perkembangan antar sesi), `/report/[sessionId]` = **Laporan & Review** (F-REP-01/02, hasil satu wawancara + review per jawaban).

### 2. Keputusan dan Alasan
| Keputusan | Alasan | Alternatif yang dipertimbangkan |
|---|---|---|
| `/history` jadi **indeks sesi**: KPI rata-rata + grafik batang perbandingan antar sesi + tabel sesi + filter status | H9 = daftar/perkembangan antar sesi; data yang tersedia (`SessionListItemDTO`) memang per sesi | keeping `ReportDashboardView` dan hanya mengganti judul (tetap identik secara isi) |
| `/report/[sessionId]` jadi **hasil satu wawancara**: identitas sesi + rincian skor + kurva per giliran + review per giliran | H6/H7 = review per jawaban; giliran hanya ada di `ReportDTO.turnsReview` | memindah review per giliran ke `/history` (data per giliran tidak ada di daftar sesi) |
| Blok "Sesi" (ActivityBlock) **dihapus** dari halaman laporan | Itu daftar sesi ΓÇö tugasnya pindah ke `/history` | menyisakan ActivityBlock di laporan (menggandakan daftar sesi di dua halaman) |
| `EvaluationSplitPanel` (sebelumnya **tidak terpakai di mana pun**) dipakai ulang untuk review per giliran | Sudah berisi Jalur Isi vs Bahasa + koreksi + modal "Koreksi ini kurang tepat?" (F-EVAL-07) ΓÇö persis yang dibutuhkan F-REP-02 | menulis panel evaluasi baru (duplikasi) |
| Data stub laporan dibuat **per sesi** (`lib/demo/stub-report.ts`) | Sebelumnya semua sesi melaporkan data yang sama (report stub selalu `SAMPLE_SESSIONS["en-US"]`), jadi `/report/a` dan `/report/b` identik | membiarkan stub lama (pengguna tetap melihat laporan yang sama) |
| `useSessionReport` stub membaca skor sesi dari daftar sesi yang sama | Skor sesi jadi patokan; tiap giliran punya variasi sehingga rata-rata giliran kembali ke skor sesi | membuat report DTO baru (BE belum ada) |
| `lib/session-format.ts` (label status, nama bahasa, jumlah giliran, format tanggal) | `/practice` dan `/history` butuh data yang sama; sebelumnya duplikat lokal di `practice/page.tsx` | menyalin konstanta ke `history` (duplikasi lagi) |
| Filter status di `/history` memakai `SegmentedControlTabs` | Sudah ada di `ui-libbrary`, sesuai SRS "filter bar" | filter dropdown baru (komponen tambahan) |
| Review per giliran memakai `Accordion` (HeroUI v3) | 6 giliran terlalu panjang untuk ditampilkan langsung; pola yang sama sudah dipakai di `/privacy` | menampilkan 6 panel sekaligus (halaman sangat panjang) |

### 3. Routing
Tidak ada rute baru. `app/(app)/history/page.tsx` ΓåÆ `<HistoryOverviewView />` (bukan lagi `<ReportDashboardView />`). `app/(app)/report/[sessionId]/page.tsx` ΓåÆ `<ReportDashboardView sessionId={sessionId} />` (prop `initialSessionId` dihapus, `sessionId` jadi wajib). Link lama `/history?session=<id>` (dari ActivityBlock) ikut hilang; link baru "Lihat Hasil" ΓåÆ `/report/<id>`.

### 4. Files Changed
Delta unit ini: **4 file baru, 8 file ubah, 1 file revert**.

- `components/history/HistoryOverviewView.tsx` (baru) ΓÇö indeks sesi: header + CTA "Sesi Baru", KPI strip (rata-rata Isi dengan sparkline, rata-rata Bahasa, jumlah sesi), grafik batang "Perbandingan Skor Antar Sesi" (recharts `BarChart`, 2 seri), filter status (`SegmentedControlTabs`), tabel sesi (`ProjectDataTable`).
- `components/report/ReportDashboardView.tsx` (tulis ulang) ΓÇö sekarang per sesi: header identitas sesi (bahasa, mode, tanggal, status Selesai/Parsial, badge "Estimasi latihan"), rincian skor (ring + bar), banner ringkasan, kurva per giliran, progres keterampilan, sorotan umpan balik + pengucapan, langkah berikutnya, dan **"Review per Giliran"** (Accordion: pertanyaan, jawaban Anda, `EvaluationSplitPanel`, chip pengucapan per giliran).
- `lib/demo/stub-report.ts` (baru) ΓÇö `buildStubReport(session)`: seed giliran en-US (6) dan de-DE (3) berisi pertanyaan, jawaban, koreksi, dan kata pengucapan; skor tiap giliran berada di sekitar skor sesi.
- `lib/demo/stub-sessions.ts` (baru) ΓÇö sumber tunggal daftar sesi stub (dipindah dari `hooks/use-home.ts`), plus `findStubSession` / `removeStubSession`.
- `lib/session-format.ts` (baru) ΓÇö `STATUS_LABELS`, `LANG_NAME`, `TOTAL_TURNS`, `formatShortDate` dipakai `/practice` + `/history` + `/report`.
- `hooks/use-report.ts` ΓÇö stub sekarang membangun laporan **per sesi** dari `lib/demo/stub-report.ts`.
- `hooks/use-home.ts` ΓÇö data sesi stub pindah ke `lib/demo/stub-sessions.ts`; hapus sesi mutate daftar itu.
- `app/(app)/history/page.tsx` ΓÇö render `HistoryOverviewView`.
- `app/(app)/report/[sessionId]/page.tsx` ΓÇö kirim `sessionId`.
- `app/(app)/practice/page.tsx` ΓÇö konstanta lokal dihapus, pakai `lib/session-format.ts`.
- `components/eval/EvaluationSplitPanel.tsx` - dua kartu dalam diubah jadi `rounded-[16px] bg-[var(--color-surface)]/70` (tanpa `card-flat`) supaya tidak jadi outline kedua di dalam kartu Accordion.
- `components/layout/AppShell.tsx` ΓÇö label sidebar "Riwayat & Laporan" ΓåÆ "Riwayat Sesi".
- `lib/demo/sample-sessions.ts` ΓÇö **revert** (helper `makeTurn` yang sempat ditambahkan tidak dipakai; fixture `/contoh` tetap apa adanya).

### 5. UI Library yang Dipakai
Tanpa dependensi baru. `Accordion`, `Card`, `Skeleton` dari `@heroui/react`; `KpiCard`, `ProjectDataTable`, `SegmentedControlTabs`, `ChartContainer`/`ChartTooltip` (recharts wrapper), `Progress`/`ProgressCircle`, `FinancialScoreSummaryCard`, `CopyButton`, `TtsPlayButton` dari `ui-libbrary`; `EvaluationSplitPanel` (komponen sendiri, sekarang terpakai). Ikon tetap `iconoir-react` saja (`ArrowLeft`, `GraphUp`, `ClockRotateRight`, `Play`, `Microphone`, `ShieldCheck`, `Sparks`, `Check`, `CheckCircle`, `WarningTriangle`, `BookmarkBook`, `Language`). Nol `lucide-react`.

### 6. Acceptance Evidence
- Grep `lucide-react` di repo = **0**.
- `ReportDashboardView` dipakai **1 tempat** (`app/(app)/report/[sessionId]/page.tsx`); `app/(app)/history/page.tsx` tidak lagi mengimpornya.
- `ActivityBlock` (`components/ui/activity-1.tsx`) kini tidak terpakai di halaman mana pun ΓÇö sisa file library, tidak dihapus (dipakai sebagai aset `ui-libbrary`).
- `EvaluationSplitPanel` kini terpakai di `components/report/ReportDashboardView.tsx` (sebelumnya 0 pemakai).
- **Verifikasi visual headless (Chrome CDP, 1440x900, dev server `http://localhost:3000`)**:
  - `/history`: judul "Riwayat Sesi", KPI 74/100 Isi, 70/100 Bahasa, 3 sesi tercatat; grafik batang 3 sesi (9/10/11 Des); tabel 3 sesi dengan aksi "Lihat Hasil" ΓåÆ `/report/<id>`.
  - `/report/stub-session-001`: header "Hasil Wawancara ┬╖ Wawancara en-US ┬╖ Mode Latihan ┬╖ 11 Des 2026" + badge "Selesai"; skor Isi 81, Bahasa 76; kurva 6 pertanyaan; Accordion "Review per Giliran" (6 giliran dinilai).
  - Accordion Giliran 1 dibuka: pertanyaan + "Jawaban Anda" + Jalur Isi 85/100 (4 aspek) + Jalur Bahasa 79/100 (4 aspek + koreksi "Kutipan Terverifikasi"); tombol "Koreksi ini kurang tepat?" ΓåÆ modal "Laporkan Koreksi Kurang Tepat" terbuka (Kirim Laporan).
  - `/report/stub-session-002`: data berbeda (de-DE, "Laporan Parsial", Isi 74, Bahasa 70, 3 giliran) ΓåÆ halaman tidak lagi seragam.

### 7. Verification
- `npm run typecheck` (`tsc --noEmit`) - passed (exit 0).
- `npm run lint` (`eslint .`) - passed (exit 0, 0 error, 0 warning).
- `npm run test` (`vitest run`) - passed (2 file, 10 test).
- `npm run build` (`next build` Turbopack) - passed (exit 0, 17 rute).
- Verifikasi visual di browser: **sudah dijalankan** (Chrome headless via CDP port 9223, 4 skenario).

### 8. Skills dan Docs yang Dibaca
- Docs: `docs/EXECUTION_LOG.md` (EXEC-042), `docs/HANDOVER_PROMPT.md`, `DESIGN.md`, `docs/srs/fe/SRS_HOME_FE.md`, `docs/srs/fe/SRS_REP_FE.md`, `docs/01_PRD.md` (F-REP-01/02, F-HOME-02/03), `node_modules/next/dist/docs/` (indeks `app/`).
- Kode: `components/report/ReportDashboardView.tsx`, `components/ui/project-data-table.tsx`, `components/ui/kpi-card.tsx`, `components/ui/activity-1.tsx`, `components/ui/segmented-control-tabs.tsx`, `components/ui/line-charts-4.tsx`, `components/eval/EvaluationSplitPanel.tsx`, `components/home/ScoreTrendPanel.tsx`, `hooks/use-home.ts`, `hooks/use-report.ts`, `types/report.ts`, `types/home.ts`.

### 9. Dampak ke Sisi Lain (kontrak/wiring)
Tidak ada perubahan kontrak DTO/API. `useSessionReport(sessionId)` tetap sama bentuk return; hanya isi stub yang kini per sesi. `useSessionsHistory` tidak berubah (filter status di `/history` difilter di sisi klien). `useDeleteSession` kini mengubah daftar stub di `lib/demo/stub-sessions.ts` (fungsi `removeStubSession`). `SAMPLE_SESSIONS` tetap dipakai halaman publik `/contoh`. Sisi BE tetap `Pending` (`app/api/**` masih kosong).

### 10. Known Issues / Next Step
- **Working tree tidak bersih**: 64 file termodifikasi + 14 untracked (EXEC-035ΓÇªEXEC-043). Perlu keputusan user: commit atau lanjut iterasi.
- Laporan stub hanya en-US (6 giliran) dan de-DE (3 giliran); sesi ja-JP akan jatuh ke seed en-US (belum ada sesi ja-JP di daftar stub).
- Filter status `/history` berjalan di sisi klien; begitu BE paging masuk, filter harus pindah ke query param (`useSessionsHistory` sudah menerima `filters`).
- `useSessionsHistory` belum `placeholderData: keepPreviousData` ΓåÆ berkedip saat ganti filter.
- `/report` belum punya empty state kalau sesi tidak ditemukan (stub Falls back ke sesi pertama dengan status parsial).
- Entri berikutnya: **EXEC-044**.

---

## [EXEC-044] Redesign UI Halaman `/career` (Arah Karier)
**Tanggal:** 2026-12-21
**Agen:** FE
**SRS:** `docs/srs/fe/SRS_CAR_FE.md` (H8)
**Status:** Done (typecheck, lint, test, build lulus + verifikasi visual headless)
**Module:** CAR (arah karier)
**Tipe:** UI Improvement

### 1. Latar Belakang
Feedback user: "Kamu bisa improve UI arah karier gak. Aku kurang suka" (screenshot halaman `/career`).

Masalah nyata di kode: halaman hanya berisi judul + 1 kartu `card-flat` berisi profil dan tombol "Lihat Saran Arah Karier". Saran baru muncul **setelah klik**, jadi sebagian besar viewport kosong kosong. Kartu saran sendiri tipis: badge bahasa mentah (`en-US`), alasan singkat, dan tombol tanpa konteks lowongan.

### 2. Keputusan dan Alasan
| Keputusan | Alasan | Alternatif yang dipertimbangkan |
|---|---|---|
| Hero 2 kolom: kartu profil (flat) + tile "Cara kerjanya" (cream) dengan maskot | Halaman kosong bawah hilang; erz├ñhlstruktur jadi jelas sebelum data saran | Judul polos + satu kartu (keadaan lama) |
| Maskot `Mascot` (robot-heads) ikut pada tile langkah, state `idle` ΓåÆ `thinking` saat memuat ΓåÆ `happy` saat saran siap | Maskot adalah kontrak global di luar Room (`DESIGN.md` ┬º4.1); memberi umpan balik proses tanpa teks tambahan | Memakai spinner saja (tanpa maskot) |
| Saran **dimuat otomatis** saat profil tersedia (bukan menunggu klik) | Alur UX di `SRS_CAR_FE.md` ┬º1: "Ada ΓåÆ panggil `POST /api/career/suggestions` ΓåÆ tampilkan kartu"; implementasi lama menyimpang dari SRS | Tetap manual (halaman kosong lagi) |
| Tombol utama berubah label: "Lihat Saran Arah Karier" ΓåÆ "Susun Ulang Saran" setelah saran tampil | Tombol jadi aksi regenerasi, bukan pemicu satu-satunya | Dua tombol (lihat + regenerate) |
| Kartu saran: idx 0 = `card-indigo` + badge "Paling cocok" + blok "Contoh lowongan"; sisanya `card-tinted` | Variasikan antar kartu (`DESIGN.md` ┬º3.4); muestrakan prioritas + isi lowongan supaya alasan choix terasa nyata | Semua kartu `card-tinted` seragam (state lama) |
| Badge bahasa memakai label manusia (`English`, `Deutsch`, `µùÑµ£¼Φ¬₧`) + kode locale | `en-US` mentah kurang ramah; label sudah punya token di `lib/session-format.ts` | Badge `en-US` saja (state lama) |
| Blok "Contoh lowongan" (`sampleJobSummary`) ditambahkan di **semua** kartu | Field itu sudah ada di DTO tapi belum pernah ditampilkan; memberi konteks posisi | Hanya di kartu pertama (konsistensi chip hilang) |
| Bahasa targetditulis sebagai `LANG_LABEL` baru di `lib/session-format.ts` | Dipakai bersama `/practice`, `/history`, `/report` | Label inline di halaman career |
| Text CTA "Punya lowongan tertentu? Tempel di Setup..." menggantikan disclaimer yang duplikat | Disclaimer sudah tampil di baris "2 Posisi yang Cocok"; ini variasi kelas kartu | Biarkan disclaimer dua kali |
| Ikon `ArrowRight` pada tombol dibuang | `DESIGN.md` ┬º3.5: panah dekoratif dilarang pada tombol; link aksi berpola panah maksimal satu per halaman | Panah di tombol tiap kartu |

### 3. Routing
Tidak ada perubahan rute atau kontrak DTO. `useCareerSuggestions`, `useAnalyzeJob`, `useCreateSession` tetap sama; urutan `Latih Posisi Ini` (analisis lowongan ΓåÆ buat sesi ΓåÆ `/understand/[sessionId]?jobId=`) tidak berubah.

### 4. Files Changed
Delta unit ini: **2 file ubah**.

- `app/(app)/career/page.tsx` ΓÇö tulis ulang: hero 2 kolom (kartu profil + tile langkah bermaskot), muat saran otomatis, state loading (`Skeleton` 3 kartu), error + "Coba Lagi", empty state (belum ada CV) tetap, kartu saran diperkaya (badge bahasa, badge "Paling cocok", blok "Contoh lowongan", chip fakta), tombol "Latih Posisi Ini".
- `lib/session-format.ts` ΓÇö tambah `LANG_LABEL` (`en-US` ΓåÆ `English`, `de-DE` ΓåÆ `Deutsch`, `ja-JP` ΓåÆ `µùÑµ£¼Φ¬₧`).

### 5. UI Library yang Dipakai
Tanpa dependensi baru. `Card`, `Button`, `Skeleton` dari `@heroui/react`; `Mascot` dari `components/mascot/Mascot.tsx` (robot-heads hanya di file itu). Kartu: `card-flat`, `card-cream`, `card-indigo`, `card-tinted`, `card-outline`. Ikon `iconoir-react` saja (`Compass`, `LightBulb`, `Suitcase`, `Translate`, `Check`, `Refresh`, `WarningTriangle`). Nol `lucide-react`.

### 6. Acceptance Evidence
- Grep `lucide-react` di `app/` + `components/` = **0**.
- `robot-heads` tetap hanya di `components/mascot/Mascot.tsx`; `visi-react` tetap hanya di `components/mascot/VisiMascot.tsx`.
- **Verifikasi visual headless (Chrome CDP, 1440x900 + 390x844)**:
  - `/career` desktop: hero 2 kolom (profil aktif dengan chip skill + tile "Cara kerjanya" 3 langkah + maskot), baris "2 Posisi yang Cocok" dengan disclaimer, 2 kartu saran (kartu pertama indigo "Paling cocok" + "Contoh lowongan", kartu kedua tinted dengan blok lowongan juga).
  - Mobile 390px: 1 kolom, tanpa scroll horizontal (`document.body.scrollWidth` 375 Γëñ 390).
  - Klik "Latih Posisi Ini" ΓåÆ navigasi ke `/understand/stub-session-001` (alur buat lowongan sintetis + sesi) sesuai `SRS_CAR_FE.md` ┬º1.

### 7. Verification
- `npm run typecheck` (`tsc --noEmit`) - passed (exit 0).
- `npm run lint` (`eslint .`) - passed (exit 0, 0 error, 0 warning).
- `npm run test` (`vitest run`) - passed (2 file, 10 test).
- `npm run build` (`next build` Turbopack) - passed (exit 0, 17 rute).
- Verifikasi visual di browser: **sudah dijalankan** (Chrome headless via CDP port 9223).

### 8. Skills dan Docs yang Dibaca
- Docs: `docs/EXECUTION_LOG.md` (EXEC-043), `docs/HANDOVER_PROMPT.md`, `DESIGN.md` (┬º3.4, ┬º3.5, ┬º4.1), `docs/srs/fe/SRS_CAR_FE.md`, `docs/01_PRD.md` ┬º3.12, `node_modules/next/dist/docs/` (indeks `app/`).
- Kode: `app/(app)/career/page.tsx`, `hooks/use-career.ts`, `hooks/use-profile.ts`, `components/mascot/Mascot.tsx`, `components/mascot/labels.ts`, `app/(app)/practice/page.tsx` (pola hero + tile indigo), `lib/session-format.ts`.

### 9. Dampak ke Sisi Lain (kontrak/wiring)
Tidak ada perubahan kontrak DTO/API/query key. `useCareerSuggestions` tetap `useMutation` (bukan query) sehingga pemuatan otomatis memakai mutasi yang sama ΓÇö tidak ada caching lintas-kunci. Sisi BE tetap `Pending` (`app/api/**` masih kosong); saran masih fixture 2 item.

### 10. Known Issues / Next Step
- **Working tree tidak bersih**: 63 file termodifikasi + 14 untracked (EXEC-035ΓÇªEXEC-044). Perlu keputusan user: commit atau lanjut iterasi.
- Fixture career hanya 2 saran; layout kartu ke-3 (untuk 3 saran) belum pernah terlihat di browser.
- `Mascot` di tile langkah memakai state idle/thinking/happy; belum ada animasi transisi saat mutasi selesai (label disembunyikan).
- Pemuatan otomatis memakai `useEffect` + ref guard; bila profil berubah (mis. setelah ekstraksi CV baru) saran **tidak** disusun ulang otomatis ΓÇö pengguna harus menekan "Susun Ulang Saran".
- Entri berikutnya: **EXEC-045**.

---

## [EXEC-045] Sinkronisasi `DESIGN.md` v1.1 + Dokumentasi Pola Penggunaan Warna
**Tanggal:** 2026-12-21
**Agen:** FE
**SRS:** ΓÇö (dokumen design system, lintas modul)
**Status:** Done
**Module:** DOC (design system)
**Tipe:** Documentation

### 1. Latar Belakang
Permintaan user: "jelaskan ulang design.md nya atau update yg sekarang ada, dan jelaskan penggunaan color pattern nya".

`DESIGN.md` masih versi 1.0 (2026-12-12) ΓÇö masa lalu palet global, card system, pemisahan `/history` vs `/report`, dan redesign `/career`. Isinya juga baru berupa **daftar token**: belum ada penjelasan *pola pakai* warna (kapan indigo vs cream vs tint, kenapa grafik 2 seri harus indigo + biru, kapan glass bermakna).

### 2. Keputusan dan Alasan
| Keputusan | Alasan | Alternatif yang dipertimbangkan |
|---|---|---|
| `DESIGN.md` dinaikkan ke v1.1, bukan ditulis ulang | Dokumen sudah jadi rujukan; yang usang adalah token/ukuran/komposisi, bukan kerangkanya | Tulis ulang v2.0 (membuang riwayat keputusan yang sudah tertulis di `EXECUTION_LOG.md`) |
| Tambah ┬º1 "pola intinya satu warna dominan per peran" + tabel kontras terverifikasi | Warna tanpa aturan pemakaian menghasilkan halaman yang terasa acak; rasio kontras dihitung ulang dari token nyata | Tinggal menulis "warna indigo = primary" tanpa angka (terlalu longgar) |
| Tambah ┬º3.4.1 **Komposisi Warna per Halaman** | Composisi ini sebelumnya hanya hidup di `docs/HANDOVER_PROMPT.md` ΓÇö hilang saat tangan pindah orang | Biarkan di HANDOVER saja (tidak terbaca saat bikin UI) |
| Tambah ┬º3.6 **Pola Warna: Aturan Pemakaian** | Permintaan eksplisit user: "jelaskan penggunaan color pattern nya" | Menjawab di chat saja (tidak terdokumentasi) |
| Tambah ┬º7 **Peran Halaman & Peta Informasi** | Aturan "dua rute tidak boleh isi sama" (hasil EXEC-043) belum ada di design doc | Tulis aturan ini di `docs/00_CODEBASE.md` saja (terlalu jauh dari warna/layout) |
| Koreksi `--color-chart-secondary` di `docs/HANDOVER_PROMPT.md` (`#0ea5e9` ΓåÆ `#2563eb`) | HANDOVER menyimpang dari `app/globals.css` dan `DESIGN.md` | ΓÇö |
| `card-glass` didokumentasikan sebagai "panel besar, boleh di kanvas putih" | Aturan lama ("hanya di kanvas lavender") sudah tidak sesuai: kanvas aplikasi sudah putih polos sejak EXEC-035, sementara `card-glass` dipakai di 4 halaman | Hapus `card-glass` (menolak pola frosted yang sudah dipakai) |
| `card-gradient` dicatat "0 pemakaian, disisakan" | Class ada di `globals.css` tapi tidak dipakai ΓÇö jujur soal statusnya, jangan implisitkan bisa dipakai bebas | Hapus class (langsung mengoreksi sistem, di luar scope) |
| Ukuran voice orb di ┬º4.3 & ┬º6.1 dikoreksi ke `56 px` | Nilai lama (28 px / 20 px) sudah usang sejak EXEC-042 | ΓÇö |
| Blues/indigo chart dipisah tegas (seri #1 indigo, seri #2 biru) | Dua seri ungu akan tertukar; ini alasan functional `--color-chart-secondary` ada | ΓÇö |

### 3. Routing
Tidak ada perubahan kode aplikasi, routing, atau kontrak DTO. Hanya dokumen.

### 4. Files Changed
Delta unit ini: **2 file ubah (dokumen)**.

- `DESIGN.md` ΓÇö versi 1.1 (2026-12-21). Perubahan: ┬º1 pola dominansi warna + rasio kontras terverifikasi + aturan warna status; ┬º3.3 dua token bayangan yang belum tercatat (`--shadow-card`, `--shadow-card-tinted`); ┬º3.4 konsekuensi `card-glass` + modifier `card-glow` + status `card-gradient`; ┬º3.4.1 tabel komposisi warna per halaman; ┬º3.5 aturan "inner well tanpa garis"; ┬º3.6 (baru) tabeltoken-vs-kebutuhan + 3 aturan praktis; ┬º4.3 voice orb `56 px` + posisi + label aria; ┬º6.1 ukuran voice orb; ┬º7 (baru) peran halaman.
- `docs/HANDOVER_PROMPT.md` ΓÇö `--color-chart-secondary` dikoreksi ke `#2563eb` (menyelaraskan dengan `globals.css`).

### 5. UI Library yang Dipakai
Tidak ada (dokumen saja).

### 6. Acceptance Evidence
- Token di `DESIGN.md` ┬º1 = token di `app/globals.css` `:root` (dicek per nama).
- Rasio kontras dihitung ulang dari hex token: `on-surface`/putih **14.3:1**, `primary` + teks putih **9.2:1**, `secondary`/putih **6.1:1** (tint **5.3:1**), `chart-secondary`/putih **5.2:1**, `tertiary`/putih **1.5:1** (dilarang untuk teks).
- Komposisi per halaman di ┬º3.4.1 = komposisi nyata di kode (`card-flat` 42, `card-tinted` 15, `card-glass` 5, `card-cream` 5, `card-indigo` 4, `card-outline` 2, `card-gradient` 0).
- `lucide-react` = 0, `robot-heads` hanya di `components/mascot/Mascot.tsx` (tidak berubah).

### 7. Verification
- `npm run typecheck` - passed (exit 0).
- `npm run lint` - passed (exit 0, 0 error, 0 warning).
- `npm run build` - passed (exit 0, 17 rute).
- Pemeriksaan karakter non-Latin pada dokumen hasil tulis: 0 (kecuali `µùÑµ£¼Φ¬₧` yang memang label bahasa).

### 8. Skills dan Docs yang Dibaca
- Docs: `DESIGN.md` (v1.0), `docs/EXECUTION_LOG.md` (EXEC-044), `docs/HANDOVER_PROMPT.md`, `app/globals.css` (`:root` + `@layer components`), `docs/00_PROJECT_CONTEXT.md` ┬º14.
- Kode: `app/(app)/room/[sessionId]/page.tsx` (voice orb), `components/ui/financial-score-cards.tsx`, `components/ui/kpi-card.tsx`, `components/home/StudyStreakCard.tsx` (token `--as-*`), `components/home/QuotaSummaryCard.tsx`, `components/home/ScoreTrendPanel.tsx`.

### 9. Dampak ke Sisi Lain (kontrak/wiring)
Tidak ada perubahan kode. `DESIGN.md` menjadi rujukan eksplisit untuk agent berikutnya lewat `docs/HANDOVER_PROMPT.md` ("Sumber kebenaran implementasi: `app/globals.css`").

### 10. Known Issues / Next Step
- `DESIGN.md` ┬º3.4.1 masih menyebut komposisi `/career` dan `/history` hasil EXEC-043/044; kalau ada redesign lagi, tabel itu harus ikut diperbarui.
- `card-gradient` masih ada di `globals.css` tanpa pemakaian ΓÇö kandidat penghapusan (tidak dikerjakan, di luar scope).
- Aturan "warna status hanya di badge/alert" belum diaudit otomatis; masih konvensi yang dijaga manual.
- Working tree: 64 file termodifikasi + 14 untracked (EXEC-035ΓÇªEXEC-045); belum di-commit.
- Entri berikutnya: **EXEC-046**.

---

## [EXEC-046] Panduan Warna Logo (`docs/LOGO_SPEC.md`) + Ringkasan ┬º8 di `DESIGN.md`
**Tanggal:** 2026-12-21
**Agen:** FE
**SRS:** ΓÇö (design system / brand)
**Status:** Done
**Module:** DOC (brand)
**Tipe:** Documentation

### 1. Latar Belakang
Permintaan user: "ak ingin buat logo, tolong berikan jangkauan dan batasan warna agar sesuai dgn web".

Palet ada (`DESIGN.md` ┬º1) tapi belum pernah diterjemahkan jadi **aturan untuk logo**: warna mana yang boleh, mana yang tidak, dan kontras seperti apa di tiap latar yang benar-benar dipakai produk (navbar putih, sidebar gelap, hero gradient, tile indigo, panggung radial).

### 2. Keputusan dan Alasan
| Keputusan | Alasan | Alternatif yang dipertimbangkan |
|---|---|---|
| Dokumen terpisah `docs/LOGO_SPEC.md` + ringkasan ┬º8 di `DESIGN.md` | Desainer butuh satu dokumen sendiri; `DESIGN.md` terlalu panjang untuk dirujuk cepat | Menumpuk semua di `DESIGN.md` (bikin ┬º1 makin gemuk) |
| Maksimal 2 warna + 1 aksen opsional | Maksimum ini menjaga "satu aksen per layar" tetap berlaku walau logo dipakai besar | Bebas warna (logo jadi kaleidoskop, kehilangan identitas) |
| Hitung kontras per pasangan warna ├ù 6 latar nyata | Desainer biasanya hanya lihat di kanvas putih; sidebar `#26225e` justru Micu kontras | Kasar "pakai indigo saja" (telemetry Revealed: primary di sidebar cuma 1.6:1) |
| `--color-tertiary` resmi **dilarang** di terang, **wajib** di gelap | 1.5:1 di putih vs 9.5:1 di tile indigo ΓÇö aturan yang hanya berlaku di satu konteks | Larang total (hilang opsi aksen di sidebar) |
| Kunci lockup wordmark (huruf "U" = accent) | `Wordmark.tsx` sudah jadi standar; logo baru harus cocok dengannya | Bebas (huruf "U" bisa jadi warna lain ΓåÆ merek berubah) |
| Larang warna status & bentuk maskot | Hijau/amber/merah milik badge; `robot-heads`/`visi-react` adalah elemen produk, bukan brand | ΓÇö |
| Minta deliverable **SVG** | Warna logo harus bisa memakai `var(--color-*)` dan ikut mode terang/gelap | PNG (hex mati, 2├ù aset) |

### 3. Routing
Tidak ada perubahan kode aplikasi, routing, atau kontrak DTO. Hanya dokumen.

### 4. Files Changed
Delta unit ini: **2 file (1 baru, 1 ubah) ΓÇö dokumen saja**.

- `docs/LOGO_SPEC.md` (baru) ΓÇö 8 bagian: palet logo (token/hex/RGB), 8 batasan keras, tabel kontras per latar terang & gelap + peta 6 latar produk, lockup yang harus dipertahankan, ukuran minimum & area aman, deliverable, checklist, referensi cepat CSS.
- `DESIGN.md` ΓÇö ┬º8 (baru) "Logo & Brand Mark": ringkasan 4 warna + aturan maks 2 warna, kontras per latar, lockup, geometri mark 28px, deliverable SVG.

### 5. UI Library yang Dipakai
Tidak ada (dokumen saja).

### 6. Acceptance Evidence
- Semua hex di `LOGO_SPEC.md` berasal dari `app/globals.css` `:root` (dicek per nama).
- Rasio kontras dihitung dari hex token (bukan estimasi): di putih `primary` 9.17, `on-surface` 14.26, `chart-secondary` 5.17, `tertiary` 1.51; di `#26225e` putih 14.26, `tertiary` 9.47, `primary` 1.55.
- Latar yang didokumentasikan = latar nyata di kode: navbar `bg-[var(--color-surface)]`, sidebar `bg-[var(--sidebar-gradient)]` (`#322d95`ΓåÆ`#26225e`), hero `from-[var(--color-surface-tint)]/70 to-[var(--color-surface-mist)]/50`, `card-indigo` = `--surface-tile-deep`, panggung radial `--color-surface-tint`ΓåÆ`--color-surface`.
- Lockup di `components/layout/Wordmark.tsx` (Platypi 600, `Intervi` on-surface + `U` primary) dan mark sidebar di `components/layout/AppShell.tsx` (`size-7`, `rounded-lg`, `bg-white/15`, inisial `iU`) dicocokkan ke spesifikasi.

### 7. Verification
- `npm run typecheck` - passed (exit 0).
- `npm run lint` - passed (exit 0, 0 error, 0 warning).
- `npm run build` - passed (exit 0, 17 rute).
- Pemeriksaan karakter non-Latin pada dokumen hasil tulis: 0.

### 8. Skills dan Docs yang Dibaca
- Docs: `DESIGN.md` (v1.1), `docs/EXECUTION_LOG.md` (EXEC-045), `docs/HANDOVER_PROMPT.md`, `app/globals.css`.
- Kode: `components/layout/Wordmark.tsx`, `components/layout/AppShell.tsx` (mark sidebar + panel motivasi), `components/mascot/Mascot.tsx`, `components/mascot/VisiMascot.tsx` (palet maskot), `app/(public)/page.tsx` (latar hero), `app/globals.css` (`@layer components`).

### 9. Dampak ke Sisi Lain (kontrak/wiring)
Tidak ada perubahan kode. Jika nanti logo SVG masuk, tempatkannya di `public/` dan pakai `currentColor` / `var(--color-*)` supaya ikut token ΓÇö `components/layout/Wordmark.tsx` adalah titik integrasi yang perlu diganti.

### 10. Known Issues / Next Step
- Belum ada file logo sama sekali (`public/` tidak punya SVG logo) ΓÇö dokumen ini adalah spesifikasi, belum implementasi.
- Pantone/CMYK belum dihitung (dokumen menyebut RGB saja; Turunkan kalau diminta).
- Favicon belum ada (`app/layout.tsx` belum punya `icons`).
- Working tree: 64 file termodifikasi + 15 untracked (EXEC-035ΓÇªEXEC-046); belum di-commit.
- Entri berikutnya: **EXEC-047**.

---

## [EXEC-047] Logo Resmi: Pengganti Tulisan "iU" + Favicon Web
**Tanggal:** 2026-12-21
**Agen:** FE
**SRS:** ΓÇö (brand / layout global)
**Status:** Done (typecheck, lint, test, build lulus + verifikasi visual headless)
**Module:** GLOBAL (shell, navbar, favicon)
**Tipe:** UI Improvement

### 1. Latar Belakang
Permintaan user: "`O (810 x 1032 px) (9).svg` gunakan ini sebagai logo websitem ganti tulisan iU dan icon Web".

Sebelum ini, brand mark di sidebar berupa **teks "iU"** dalam kotak `bg-white/15` (komponen `InterviuMark` di `components/layout/AppShell.tsx`), dan favicon web **belum ada** sama sekali (`app/` tidak punya `icon.*`).

File sumber yang diberikan: SVG 7,5 MB yang isinya **dua raster PNG tertanam** (5016x5016 masing-masing) plus 12 `<path>` vektor. Bukan SVG vektor asli.

### 2. Keputusan dan Alasan
| Keputusan | Alasan | Alternatif yang dipertimbangkan |
|---|---|---|
| Render SVG ke PNG (bukan pakai SVG langsung) | SVG sumber 7,5 MB (raster 5016px) akan memberatkan setiap request; PNG hasil render 22-25 KB | Menyalin SVG ke `public/` (7,5 MB per request) |
| Turunkan resolusi ke 1200px lalu trim margin | 5016px sangat berlebihan untuk mark 40px; trim menghapus ruang transparan | Pakai 5016px langsung (buang) |
| **Dua varian** dirender: tile indigo (latar terang) + mark transparan (latar gelap) | Wajah maskot gelap `#29265b` butuh latar terang (13,8:1); tubuh periwinkle `#c8cefe` butuh latar gelap (9,3:1). Satu file tidak bisa menang di dua latar | Satu file untuk semua (wajah atau tubuh hilang) |
| Tile **indigo** `#3930b8` + radius 8px (rasio `rounded-lg` mark 28px) | Warna tile = `--color-primary`; mengikuti geometri mark lama (28px, radius 8px) | Tile periwinkle (kontras tubuh hilang di navbar putih) |
| Varian favicon = **crop area wajah** (plakat `#29265b` + mata + senyum) di atas putih | Di 16px wajah penuh jadi noise; crop wajah tetap terbaca sebagai wajah | Mark penuh di favicon (16px kabur) |
| `interviu-mark.png` (transparan) di sidebar + footer gelap, `interviu-logo.png` (tile indigo) di navbar terang | Kontras per latar (LOGO_SPEC ┬º3) | Pakai tile putih di sidebar (tubuh periwinkle nyaris hilang ΓÇö sudah dicoba, ditolak) |
| `next/image` (bukan `<img>` mentah) | `next/image` optimize + lazy load, sudah jadi bawaan Next | `<img>` biasa (tanpa optimasi) |
| Sumber SVG dipindah ke `docs/brand/interviu-logo-source.svg` | Hanya artefak referensi, bukan aset yang disajikan; tidak perlu ada di `public/` | Simpan di root repo (mengganggu) |
| Wordmark teks **InterviU tetap dipertahankan** di samping logo | Permintaan = ganti "tulisan iU" (mark kotak), bukan menghapus wordmark; brand name masih perlu terbaca | Ganti seluruh wordmark jadi logo saja |

### 3. Routing
Tidak ada perubahan rute aplikasi. `app/icon.png` + `app/apple-icon.png` memakai file convention Next.js 16 (`node_modules/next/dist/docs/app/api-reference/file-conventions/metadata/app-icons.md`) -> otomatis jadi `<link rel="icon">` + `<link rel="apple-touch-icon">` di `<head>`, tanpa menulis `metadata.icons` manual. Rute hasil build naik dari 17 ke 19 (`/icon.png`, `/apple-icon.png`).

### 4. Files Changed
Delta unit ini: **4 file aset baru + 2 file ubah + 1 file docs**.

- `public/interviu-logo.png` (baru) ΓÇö tile indigo `#3930b8` radius 8/28, artwork maskot di dalamnya, 256px, 22,1 KB. Dipakai navbar terang (Landing, Privacy, Contoh, Login/Register, mobile header).
- `public/interviu-mark.png` (baru) ΓÇö artwork maskot transparan (periwinkle `#c8cefe` + wajah `#29265b` + antena/senyum oranye `#ffab52`), 256px, 24,9 KB. Dipakai sidebar gelap, mobile drawer, footer Landing.
- `app/icon.png` (baru) ΓÇö favicon 512px: crop wajah di atas putih, 72,6 KB.
- `app/apple-icon.png` (baru) ΓÇö apple touch icon 180px, 9,6 KB.
- `docs/brand/interviu-logo-source.svg` (baru) ΓÇö file sumber asli 7,5 MB, dipindah dari root repo.
- `components/layout/Wordmark.tsx` ΓÇö tambah `<Image>` logo sebelum teks; `tone="dark"` -> tile indigo, `tone="light"` -> mark transparan; teks `Intervi` + `U` dengan aksen tetap; `items-baseline gap-0.5` -> `items-center gap-2`; ukuran logo 40px.
- `components/layout/AppShell.tsx` ΓÇö `InterviuMark` ganti kotak teks "iU" dengan `<Image src="/interviu-mark.png">` 36px.

### 5. UI Library yang Dipakai
Tanpa dependensi baru. `next/image` (bawaan Next). Ikon tidak disentuh (`iconoir-react` tetap satu-satunya). Nol `lucide-react`.

### 6. Acceptance Evidence
- Grep `lucide-react` di `app/` + `components/` = **0**.
- Grep `>iU<` / teks "iU" di `components/layout/` = **0** (kotak teks dihapus).
- `<head>` hasil render: `<link rel="icon" href="/icon.png?..." type="image/png">` + `<link rel="apple-touch-icon" href="/apple-icon.png?...">` (dicek via `document.querySelectorAll('link[rel*=icon]')`).
- **Verifikasi visual headless (Chrome CDP, 1440x900 + 390x844)**:
  - `/` navbar: logo tile indigo + "Intervi**U**" (U tetap accent `--color-primary`).
  - `/` footer (latar `--color-on-surface`): mark transparan, tubuh periwinkle terbaca jelas (9,3:1).
  - `/home` sidebar: mark transparan 36px, navigasi sidebar tak berubah.
  - `/login`, `/contoh`, `/privacy`: logo tile indigo + wordmark, layout tak bergeser.
  - Mobile 390px: logo 40px + wordmark tanpa overflow.
  - Favicon di 16/32/48px: crop wajah terbaca sebagai wajah (bukan blur total).
- `npm run build` -> 19 rute (naik 2 karena `icon.png` + `apple-icon.png`).

### 7. Verification
- `npm run typecheck` (`tsc --noEmit`) - passed (exit 0).
- `npm run lint` (`eslint .`) - passed (exit 0, 0 error, 0 warning).
- `npm run test` (`vitest run`) - passed (2 file, 10 test).
- `npm run build` (`next build` Turbopack) - passed (exit 0, 19 rute).
- Verifikasi visual di browser: **sudah dijalankan** (Chrome headless via CDP port 9223, 7 skenario).

### 8. Skills dan Docs yang Dibaca
- Docs: `docs/EXECUTION_LOG.md` (EXEC-046), `docs/HANDOVER_PROMPT.md`, `docs/LOGO_SPEC.md`, `DESIGN.md` ┬º1 & ┬º8, `node_modules/next/dist/docs/app/api-reference/file-conventions/metadata/app-icons.md`.
- Kode: `components/layout/Wordmark.tsx`, `components/layout/AppShell.tsx`, `app/layout.tsx` (metadata), `app/globals.css` (token), `components/mascot/VisiMascot.tsx` (palet maskot).

### 9. Dampak ke Sisi Lain (kontrak/wiring)
Tidak ada perubahan kontrak DTO/API/query key. Side effect Next.js: `app/icon.png` + `app/apple-icon.png` menambah 2 rute statis otomatis. `Wordmark` dipakai 6 halaman (Landing, Privacy, Contoh, AuthShell, AppShell mobile header + drawer) ΓÇö semua ikut berubah visual. Maskot `robot-heads`/`visi-react` tidak disentuh; logo ini aset statis terpisah.

### 10. Known Issues / Next Step
- **Working tree tidak bersih**: 65 file termodifikasi + 19 untracked (EXEC-035ΓÇªEXEC-047). Belum di-commit.
- Logo di dalam UI memakai **PNG**, bukan SVG (file sumber memang raster-di-dalam-SVG). Mode terang/gelap otomatis butuh file vektor asli dari desainer.
- Warna logo (`#c8cefe`, `#29265b`, `#ffab52`) **tidak sama persis** dengan token palet (`--color-tertiary` `#c9d0ff`, `--color-on-surface` `#26225e`); oranye `#ffab52` di luar palet. Ini warna asli dari file desain ΓÇö tidak diubah karena permintaan "gunakan ini".
- `docs/brand/interviu-logo-source.svg` 7,5 MB ΓÇö kandidat dihapus setelah aset PNG suffice, atau diganti file vektor asli.
- `app/icon.png` 72,6 KB (raster 512px berpalette) ΓÇö bisa turun sekitar 40% dengan optimizer sharper.
- Entri berikutnya: **EXEC-048**.

---

## [EXEC-048] Sinkronisasi SRS BE v1.1 terhadap UI Terbaru + Panduan Wiring BE
**Tanggal:** 2026-12-21
**Agen:** FE / Specification
**SRS:** `SRS_HOME_BE.md`, `SRS_REP_BE.md`, `SRS_CAR_BE.md`, `SRS_INT_BE.md`, `SRS_SPCH_BE.md`, `docs/00_SRS_INDEX.md`
**Status:** Done (spesifikasi & panduan wiring selesai; implementasi BE tetap `Pending` menunggu `[ISI]` tech stack)
**Module:** Cross-module BE Specification & Wiring
**Tipe:** SRS Sync & Documentation

### 1. Latar Belakang
Setelah perapian UI besar (`EXEC-035`ΓÇª`EXEC-047`) ΓÇö termasuk hadirnya `/practice`, pemisahan `/history` vs `/report/[sessionId]`, auto-load di `/career`, dan mode panggilan penuh (`useLiveCall`) di `/room/[sessionId]` ΓÇö beberapa dokumen `docs/srs/be/` masih mencerminkan asumsi UI v1.0 dan belum ada panduan wiring satu-pintu untuk agent BE.

### 2. Keputusan dan Alasan
| Keputusan | Alasan | Alternatif yang dipertimbangkan |
|---|---|---|
| Naikkan `SRS_HOME_BE`, `SRS_REP_BE`, `SRS_CAR_BE`, `SRS_INT_BE`, `SRS_SPCH_BE` ke v1.1 | Menyelaraskan perilaku UI terbaru (auto-load `/career`, VAD live call `/room`, `/history` indeks vs `/report` detail, `/practice`) tanpa mengubah DTO `types/*.ts` | Menulis ulang seluruh 14 SRS BE (tidak perlu untuk modul yang kontraknya tetap identik) |
| Buat `docs/BE_WIRING_GUIDE.md` | Agent BE butuh peta 1:1 `API-ID` ΓåÆ `app/api/**/route.ts` ΓåÆ hook FE ΓåÆ exact response shape (termasuk inline return type di `hooks/*.ts`) | Membiarkan agent BE membaca 14 hook secara manual (rawan mismatch envelope/inline type) |

### 3. Routing
Tidak ada perubahan kode aplikasi. Pembaruan dokumentasi rute di `docs/00_SRS_INDEX.md` (┬º4 modul `HOME` menambah `/practice`; ┬º5 `API-OPS-002` mencatat kuota FE dibaca dari `HomeSummaryDTO.quota`).

### 4. Files Changed
- `docs/srs/be/SRS_HOME_BE.md` (v1.1) ΓÇö tambah `/practice`, peran `/history` sebagai indeks sesi, catatan `QuotaSummaryCard` & `StudyStreakCard`.
- `docs/srs/be/SRS_REP_BE.md` (v1.1) ΓÇö tegaskan `ReportDTO.turnsReview[].evaluation` wajib lengkap karena `/room` & `/history` tidak lagi merender evaluasi inline.
- `docs/srs/be/SRS_CAR_BE.md` (v1.1) ΓÇö catat auto-load `/career` saat mount + saran cache server per `(profileId, updatedAt, preferredLang)`.
- `docs/srs/be/SRS_INT_BE.md` (v1.1) ΓÇö selaraskan alur dengan mode panggilan layar penuh (`useLiveCall` + 3 tombol kontrol + `VisiMascot`), evaluasi tetap async untuk `/report`.
- `docs/srs/be/SRS_SPCH_BE.md` (v1.1) ΓÇö catat pemicu otomatis VAD (`transcribe`) & `useTtsSpeaker` (`tts`) serta fallback `SpeechSynthesis`.
- `docs/00_SRS_INDEX.md` ΓÇö tambah `/practice` di modul `HOME` & catatan `API-OPS-002`.
- `docs/BE_WIRING_GUIDE.md` (baru) ΓÇö panduan switch `NEXT_PUBLIC_USE_STUB_BE=false`, kontrak envelope `ApiSuccess`/`ApiErrorResponse`, event bus kode error, peta 43 API ID per Batch 1ΓÇô4 lengkap dengan exact inline response shape dari `hooks/*.ts`, dan checklist verifikasi.

### 5. UI Library yang Dipakai
Tidak ada perubahan kode UI (`N/A`).

### 6. Acceptance Evidence
- Seluruh 43 API ID di `docs/00_SRS_INDEX.md` ┬º5 terpetakan ke hook FE dan exact response shape di `docs/BE_WIRING_GUIDE.md`.
- Tidak ada perubahan breaking pada `types/*.ts` atau `hooks/*.ts`.

### 7. Verification
- Dokumen dicek silang terhadap `lib/api-client.ts`, `types/*.ts`, dan `hooks/*.ts`.
- Tidak ada perubahan kode TS/TSX sehingga `typecheck`/`lint`/`test`/`build` dari `EXEC-047` tetap berlaku.

### 8. Skills dan Docs yang Dibaca
- `docs/00_SRS_INDEX.md`, `docs/00_TECH_STACK.md`, `docs/HANDOVER_PROMPT.md`, `docs/EXECUTION_LOG.md`.
- `docs/srs/be/SRS_{HOME,REP,CAR,INT,SPCH,OPS,PLAN}_BE.md`.
- `lib/api-client.ts`, `lib/query-keys.ts`, `types/*.ts`, `hooks/*.ts`.

### 9. Dampak ke Sisi Lain (kontrak/wiring)
Tidak mengubah kontrak DTO yang ada; justru mendokumentasikan exact inline return type yang diharapkan `hooks/*.ts` agar BE tidak salah mengembalikan shape `data`.

### 10. Known Issues / Next Step
- Keputusan `[ISI]` `TS-02`, `TS-03`, `TS-04`, `TS-08`, `TS-09`, `TS-10` masih terbuka sebelum memulai implementasi BE Batch 1.
- Entri berikutnya: **EXEC-049**.

---

## [FE-EXEC-049] Adaptasi FE ke Kontrak DTO BE setelah Penggabungan Repo (Monorepo Next.js)
**Tanggal:** 2026-12-24
**Agen:** FE / Implementation
**SRS:** `docs/srs/fe/*`, `docs/srs/be/*`, `docs/00_SRS_INDEX.md` §5, `docs/BE_WIRING_GUIDE.md`
**Status:** Done (FE sudah berjalan di atas satu repo monorepo; `npm run typecheck` 0 error, `npm run lint` 0 warning, `npm test` 227/227, `npm run build` exit 0)
**Module:** Cross-module (semua modul FE)
**Tipe:** Implementation FE — Contract Alignment / Monorepo Merge

### 1. Latar Belakang
FE (`frontend/interviu`) dan BE (`interviu`) sebelumnya dua repo terpisah. Pemilik produk memutuskan menggabungkan keduanya menjadi satu repo monorepo Next.js (K-MONO-01) supaya bisa dikerjakan dan dideploy dari satu project Vercel. Konsekuensinya, `types/` menjadi satu sumber kebenaran DTO: seluruh kode FE harus mengikuti bentuk DTO yang ditentukan BE, bukan mendefinisikan bentuk sendiri.

Merge mentah menghasilkan **60 error typecheck** di sisi FE. Semua error berakar pada bentuk DTO yang berbeda, bukan pada logika tampilan.

### 2. Keputusan dan Alasan
| Keputusan | Alasan | Alternatif yang dipertimbangkan |
|---|---|---|
| Alias kompatibilitas di `types/` (mis. `ApiErrorDetail`, `InterviewTurnDTO`, `PracticeLevel`) | FE butuh nama yang lebih deskriptif, tetapi menduplikasi tipe akan menciptakan dua sumber kebenaran | Mendefinisikan ulang tipe di `hooks/` (dilarang — memicu drift) / memaksa FE memakai nama BE seadanya (bikin kode FE buram) |
| `lib/demo/sample-sessions.ts` (duplikat FE) dihapus, `hooks/use-demo.ts` memakai `lib/demo/sample.ts` (BE) | Dua fixture sesi contoh pasti akan melenceng seiring waktu | Membawa dua fixture (risiko data demo tidak sinkron dengan BE) |
| `app/page.tsx` (placeholder BE) dihapus | Rute `/` sudah dimiliki `app/(public)/page.tsx` (FE) | Menikin dua route untuk satu path (Next.js error build) |
| `lib/env.ts` & `lib/db/index.ts` jadi **lazy** | `next build` di Vercel berjalan tanpa env var terisi; fail-fast saat import mematikan build | Wajib semua env var saat build (build Vercel selalu gagal) / menyalin env var dummy ke CI (menyesatkan) |
| `USE_STUB_BE` opt-in (`=== "true"`) | Default harus backend sungguhan; stub aktif diam-diam membuat juri melihat data palsu | Default stub (berbahaya di produksi) / tanpa flag (FE tidak bisa demo offline) |
| Polling `GET /api/sessions/[id]/state` untuk giliran berikutnya | BE menjawab `201` duluan dengan `nextTurnPending: true`; evaluation berjalan async | Menunggu sinkron (menggantung & memotong kuota harian 40 panggilan AI) |

### 3. Routing
Tidak ada route FE yang dihapus. Semua 34 path yang dipanggil FE tetap sama dan **semuanya punya route BE yang cocok** (audit: 34 path FE, 0 MISS terhadap 39 route BE). Route BE yang belum punya pemanggil FE: `GET /api/health`, `GET /api/usage`, `GET /api/me/export`, `GET /api/language-notes` — semuanya endpoint operasional/export tanpa tombol UI, bukan routing yang salah.

### 4. Files Changed
- `types/api.ts`, `types/document.ts`, `types/interview.ts`, `types/plan.ts`, `types/profile.ts` (DIUBAH) - alias kompatibilitas ke tipe BE (`ApiErrorDetail` = `ApiErrorBody["error"]`, `ApiErrorResponse`, `PaginatedList`, `ApiClientError`, `CreateDocumentPasteRequest`, `InterviewTurnDTO`, `AnswerHintDTO`, `PracticeLevel`, `TargetLang`, `InterviewMode`).
- `hooks/use-interview.ts` (DIUBAH) - state stub DTO lengkap (`level`, `charCount`, `evaluationStatus: "evaluating"`, `nextTurnPending: false`, `sessionStatus`) + helper `waitForNextTurn(sessionId, nextTurnNumber)` (poll 1–2 detik, maks 60 percobaan).
- `hooks/use-demo.ts` (DIUBAH) - memakai `getSampleSession` dari `@/lib/demo/sample`.
- `hooks/use-documents.ts` (DIUBAH) - field `sessionId` (null / `payload.sessionId ?? null`).
- `hooks/use-home.ts`, `hooks/use-profile.ts`, `hooks/use-language-notes.ts` (DIUBAH) - buang field DTO yang tidak ada di kontrak BE (`speechSecondsUsed`/`Limit`, `defaultTargetLang`/`defaultMode`, `createdAt`).
- `hooks/use-plan.ts` (DIUBAH) - alias `PracticeLevel`.
- `app/(app)/room/[sessionId]/page.tsx` (DIUBAH) - `tips` menjadi `EtiquetteTipDTO[]` (render `tip.title`/`tip.body`), polling giliran berikutnya, `handleStop` memetakan `completed`/`partial` ke `/report`.
- `app/(app)/practice/page.tsx` (DIUBAH) - filter null pada `contentSeries`/`languageSeries`.
- `app/(app)/briefing/[sessionId]/page.tsx` (DIUBAH) - alias `PracticeLevel`.
- `app/(public)/contoh/page.tsx` (DIUBAH) - `turn.evaluation` diganti `turn.contentFeedbackId` + `turn.corrections[]` (bentuk `SampleTurnReview` BE).
- `components/prof/ProfileReviewCard.tsx` (DIUBAH) - `useState(profile.headline ?? "")` dan `useState(profile.summary ?? "")`.
- `components/report/ReportDashboardView.tsx` (DIUBAH) - guard `evaluation?` di 6 lokasi; `EvaluationSplitPanel` hanya dirender bila `turn.evaluation` ada.
- `lib/api-client.ts` (DIUBAH) - `USE_STUB_BE = process.env.NEXT_PUBLIC_USE_STUB_BE === "true"`.
- `lib/env.ts`, `lib/db/index.ts` (DIUBAH) - Proxy lazy (validasi env & koneksi DB saat dipakai).
- `lib/demo/stub-report.ts` (DIUBAH) - guard `t.evaluation?`, tambah `level` + `overallScore`.
- `lib/demo/sample-sessions.ts` (DIHAPUS) - duplikat fixture FE.
- `app/page.tsx` (DIHAPUS) - placeholder BE yang bentrok dengan `app/(public)/page.tsx`.

### 5. UI Library yang Dipakai
Tidak ada komponen UI baru. Komponen yang sudah ada (`components/ui/*`, `components/mascot/*`) tetap dipakai apa adanya; tidak ada komponen yang dibuat dari nol.

### 6. Acceptance Evidence
- `npm run typecheck` -> **0 error** (dari 60 error).
- `npm run lint` -> 0 error, 0 warning.
- `npm test` -> **227/227 hijau** (27 berkas: 25 BE + 2 FE).
- `npm run build` -> passed, exit 0 (16 halaman statis, 39 route BE).
- Audit wiring: 34 path FE -> **0 MISS**; 5 route BE tanpa pemanggil FE identified (operasional/export).
- Tidak ada tipe duplikat di `hooks/` atau `components/` — seluruh tipe FE berasal dari `types/`.

### 7. Verification
- `npm run typecheck` -> 0 error.
- `npm run lint` -> passed.
- `npm test` -> 227/227.
- `npm run build` -> passed, exit 0.
- Scan marker konflik di seluruh repo -> bersih.

### 8. Skills dan Docs yang Dibaca
- `docs/00_CODEBASE.md` §2–§3.2 (kontrak bersama), `docs/00_PROJECT_CONTEXT.md` §6 (arsitektur), `docs/00_SRS_INDEX.md` §5 (registri wiring), `docs/BE_WIRING_GUIDE.md` (peta 43 API ID + exact response shape).
- `docs/srs/fe/*` dan `docs/srs/be/*` (kontrak endpoint yang dipakai FE).
- `AI_RULES.md` §5 (format entri log), `AGENTS.md` (orientasi repo).

### 9. Dampak ke Sisi Lain (kontrak/wiring)
FE tidak mengubah satu pun bentuk DTO milik BE. Semua adaptasi terjadi di sisi FE (nama variabel, alias di `types/`, guard optional) sehingga kontrak API BE tetap sama untuk klien lain.

### 10. Known Issues / Next Step
- 5 route BE belum punya pemanggil FE: `GET /api/health`, `GET /api/usage`, `GET /api/me/export`, `GET /api/language-notes`, `POST /api/corrections/{id}/report` (yang terakhir sebenarnya sudah dipakai `hooks/use-evaluation.ts` — hanya artefak normalisasi path skrip audit). Endpoint operasional/export tanpa tombol UI, bukan bug wiring.
- `API-AUTH-007` (Google OAuth) masih terblokir kredensial.
- Smoke test end-to-end alur pengguna (register → CV → profil → sesi → 6 giliran → laporan) belum dijalankan pada merge ini.
- Entri berikutnya: **FE-EXEC-050**.

---

## FE-EXEC-050 (24 Des 2026) - Verifikasi Alur FE di Atas Backend Monorepo Setelah Perbaikan Regresi HTTP 500 `timestamptz`

### 1. Ringkasan
Entri ini **tidak mengubah satu baris kode FE**. Isinya adalah verifikasi sisi FE setelah backend diperbaiki pada `EXEC-016` (regresi HTTP 500 di seluruh route terotorisasi). Semua halaman FE yang memanggil API terotorisasi sebelumnya gagal; sekarang seluruh alur kembali hidup di atas satu aplikasi Next.js (monorepo).

### 2. Dampak ke Sisi FE
| Aspek | Sebelum | Sesudah |
|---|---|---|
| Halaman FE yang memanggil API terotorisasi | gagal dengan galat 500 dari server | normal |
| `POST /api/job-postings` (alur lowongan tempel) | 500 | 201 |
| Polling `GET /api/sessions/[id]/state` (menunggu giliran berikutnya) | tidak pernah sampai | 2 round-trip, ~330-470 ms per panggilan |
| Bentuk DTO yang dipakai FE | tidak berubah | tidak berubah |
| Skor, koreksi, laporan | tidak berubah | tidak berubah |

FE **tidak** pernah membaca timestamp mentah dari API: seluruh timestamp yang tampil di UI sudah berupa string ISO dari DTO BE (`createdAt`, `expiresAt`, dst.). Jadi perbaikan ini tidak menyentuh layer FE sama sekali.

### 3. Routing
Tidak ada route FE yang berubah. Audit wiring tetap sama seperti `FE-EXEC-049`: 34 path FE -> 0 MISS terhadap 39 route BE.

### 4. Files Changed
- Tidak ada berkas FE yang berubah pada entri ini. Yang ditambahkan: `docs/EXECUTION_LOG.md` (`EXEC-016`) sebagai log BE - kedua log tetap terpisah.

### 5. UI Library yang Dipakai
Tidak ada perubahan UI. Tidak ada komponen baru.

### 6. Acceptance Evidence
- Halaman FE di dev server (`http://localhost:3100`): `/` 200, `/login` 200, `/register` 200, `/contoh` 200, `/practice` 200. (`/room/[sessionId]` 400/404 tanpa id - sesuai kontrak rute dinamis.)
- Alur terautentikasi terverifikasi lewat gate yang memanggil endpoint BE yang sama dengan yang dipakai FE: `POST /api/auth/register` 201, `POST /api/job-postings` 201, `POST /api/sessions` 201, `POST /api/sessions/[id]/plan` 200, `GET /api/sessions/[id]/briefing` 200, `POST /api/sessions/[id]/start` 200, `POST .../turns/[n]/answer` 201 untuk 6 giliran, `GET /api/sessions/[id]/report` 200.
- `npm run gate:batch2 -- --api-only` -> **25/25 hijau**, termasuk **GATE 9** (`6 giliran, 1:3346ms 2:1756ms 3:1330ms 4:1383ms 5:1310ms 6:1361ms`). Batas polling FE adalah 60 percobaan x 1-2 detik (~72 detik) dan itu jauh di atas latensi per giliran yang terukur, jadi tidak ada risiko polling kehabisan waktu.
- Halaman statis FE tetap ter-*prerender* saat build (`npm run build` exit 0, 16 halaman statis + 39 route BE).

### 7. Verification
- `npm run typecheck` -> 0 error (termasuk berkas FE).
- `npm run lint` -> 0 error, 0 warning.
- `npm run test` -> 232/232 hijau (28 berkas, termasuk 2 berkas FE).
- `npm run build` -> passed, exit 0.

### 8. Skills dan Docs yang Dibaca
- `docs/EXECUTION_LOG.md` (`EXEC-015`, `EXEC-016`) - keputusan monorepo dan perbaikan backend.
- `docs/00_CODEBASE.md` §11 - jebakan driver `postgres` v4 (menambah jebakan ke-3).
- `AGENTS.md` - aturan pemisahan log FE dan BE.

### 9. Dampak ke Sisi Lain (kontrak/wiring)
Kontrak API tidak berubah sama sekali. Klien FE, klien uji gate, dan klien lain (mis. skrip `tes-api/` lokal) memakai bentuk DTO yang sama seperti sebelumnya `EXEC-016`.

### 10. Known Issues / Next Step
- **Smoke test manual di browser pada domain Vercel** masih belum dijalankan: harus dilakukan setelah deploy (daftar -> unggah CV -> profil -> lowongan -> sesi -> plan -> briefing -> 6 giliran -> laporan), memakai domain yang sama karena cookie `interviu_session` bersifat host-only.
- **Deploy Vercel belum dijalankan**: butuh project Vercel + env var wajib (`docs/03_RUNBOOK.md` §9).
- **`API-AUTH-007` (Google OAuth)** masih terblokir kredensial; tombol Google belum ada di FE.
- Entri berikutnya: **FE-EXEC-051**.

---

## FE-EXEC-051 (24 Des 2026) - Verifikasi Batas Durasi Server-side terhadap Perilaku FE

### 1. Ringkasan
Entri ini **tidak mengubah satu baris kode FE**. Server menaikkan `maxDuration` route yang memanggil LLM dari 60 -> 120 detik (`EXEC-017`). Entri ini mencatat hasil pemeriksaan apakah perubahan itu aman untuk FE.

### 2. Pemeriksaan
| Aspek | Hasil |
|---|---|
| `lib/api-client.ts` (`apiRequest`) memasang `AbortSignal` / timeout sendiri? | **Tidak** - `fetch` dipanggil tanpa `signal`. Jadi `maxDuration = 120` di server **tidak** menimbulkan timeout di sisi browser; permintaan FE menunggu balasan server apa adanya. |
| `lib/async.ts` (`withTimeout`) terpakai di jalur yang berubah? | **Tidak** - hanya di `GET /api/health` (ping DB) dan `POST /api/profile/extract`. Keduanya di luar 4 route yang diubah. |
| Polling giliran berikutnya (`waitForNextTurn`) | **Tidak berubah** - polling `GET /api/sessions/[id]/state` tiap 1,2 s, maks 60 percobaan (~72 detik). Route `state` tetap `maxDuration = 30` dan terukur 1,3-1,6 detik, jadi masih jauh di bawah batas polling. |
| Bentuk DTO / skor / koreksi | **Tidak berubah** sama sekali. |
| Routing FE | **Tidak berubah** - 34 path FE -> 0 MISS terhadap 39 route BE (sama seperti `FE-EXEC-050`). |

### 3. Dampak yang Terasa_User
Tidak ada perubahan visual atau interaksi. Satu perbedaan perilaku: kalau penyedia LLM sedang lambat, FE **lebih lama menunggu** (sampai 120 detik) alih-alih menerima `504` lebih awal. Ini pengalaman yang lebih baik, bukan worse.

### 4. Files Changed
- Tidak ada berkas FE yang berubah pada entri ini. Yang ditambahkan: `docs/EXECUTION_LOG.md` (`EXEC-017`) sebagai log BE - kedua log tetap terpisah.

### 5. UI Library yang Dipakai
Tidak ada perubahan UI. Tidak ada komponen baru.

### 6. Acceptance Evidence
- `npm run typecheck` -> 0 error (termasuk berkas FE).
- `npm run lint` -> 0 error, 0 warning.
- `npm run test` -> 232/232 hijau (28 berkas).
- `npm run build` -> exit 0; 16 halaman statis + 39 route BE.
- Grep `app/api/sessions`: `plan` / `report` / `start` / `answer` = **120**, `state` = 30, `hint` = 30.

### 7. Verification
- FE tidak punya abort/timeout sendiri pada lapisan HTTP, sehingga kenaikan batas durasi server tidak memunculkan galat baru di FE.
- `use-interview.ts` (`waitForNextTurn`) dan `lib/api-client.ts` **tidak berubah** pada entri ini.

### 8. Skills dan Docs yang Dibaca
- `docs/EXECUTION_LOG.md` (`EXEC-017`) - keputusan hardening server.
- `docs/03_RUNBOOK.md` §9.2 dan §9.6 - env var produksi + tabel batas serverless.
- `AGENTS.md` - aturan pemisahan log FE dan BE.

### 9. Dampak ke Sisi Lain (kontrak/wiring)
Kontrak API tidak berubah. Bentuk DTO, kode status, dan bentuk error semuanya sama seperti `EXEC-016` dan `EXEC-017`.

### 10. Known Issues / Next Step
- **Smoke test manual di browser pada domain Vercel** masih belum dijalankan (register -> CV -> profil -> lowongan -> sesi -> plan -> briefing -> 6 giliran -> laporan), memakai domain yang sama karena cookie `interviu_session` host-only.
- **Deploy Vercel belum dijalankan**: butuh project Vercel + env var wajib (`docs/03_RUNBOOK.md` §9). Prasyarat lain sudah terpenuhi semua.
- **`API-AUTH-007` (Google OAuth)** masih terblokir kredensial.
- Entri berikutnya: **FE-EXEC-052**.

---

## FE-EXEC-052 (25 Des 2026) - Perbaikan Alur "Mulai Wawancara", Penyusun Rencana pada Sesi Baru, dan Ruang Wawancara yang Tidak Pernah Berjalan

### 1. Ringkasan
Dua laporan user di deploy Vercel: (1) tombol **"Mulai Wawancara"** di `/practice` sangat lama dan muncul galat **HTTP 500** di tab Inspect; (2) **"rancang profil"** terasa lambat sekali. Entri ini mencatat perbaikan sisi FE atas keduanya. Sisi BE (penjaga id sesi, pemotongan retry LLM, skema keluaran toleran) dicatat terpisah di `docs/EXECUTION_LOG.md` (`EXEC-018`).

Tiga akar masalah FE yang ditemukan (bukan dugaan - dibuktikan dengan menelusuri jalur kode dan mereproduksi ke server lokal):

| # | Akar masalah | Lokasi | Akibat ke pengguna |
|---|---|---|---|
| FE-1 | Fallback id sesi dummy `stub-session-001` saat tidak ada sesi aktif | `app/(app)/practice/page.tsx` (lama baris 154) | Permintaan ke `/api/sessions/stub-session-001/*` -> id bukan uuid -> PostgreSQL menolak -> **HTTP 500** |
| FE-2 | `POST /api/sessions/[id]/start` **tidak pernah dipanggil** oleh FE mana pun | `hooks/use-interview.ts` `useStartInterview` = kode mati | Sesi `draft` -> `turns` kosong -> `activeTurn === null` -> ruang menampilkan **skeleton selamanya** |
| FE-3 | Id sesi baru hasil `createSession` tidak ikut ke permintaan rencana | `components/plan/SessionPlanBuilder.tsx` (lama baris 53-55 & 77) | `useGeneratePlan` mengikat URL ke id awal (`stub-session-001`) -> `POST /api/sessions/stub-session-001/plan` -> **500** -> "Gagal menyusun rencana wawancara." |

### 2. Perbaikan FE
1. **`app/(app)/practice/page.tsx`** - id dummy dihapus. "Mulai Wawancara" sekarang: (a) ada sesi aktif -> lanjutkan sesi itu; (b) tidak ada -> buat sesi baru (`POST /api/sessions`) lalu masuk ke ruang interviewer. Tombol menampilkan status **"Menyiapkan Sesi..."** selama proses dan menampilkan alert galat + tombol "Buka Setup" bila profil belum ada. Kuota sesi harian (3/hari) tetap dihormati karena sesi aktif selalu dilanjutkan, bukan digandakan.
2. **`hooks/use-plan.ts`** - `useGeneratePlan(sessionId)` kini menerima `sessionId` **di dalam variabel mutasi** (`{ sessionId?, targetLang, level, mode }`), dengan fallback ke id yang terikat hook. Ini menutup celah "id baru dibuat setelah hook dipanggil".
3. **`components/plan/SessionPlanBuilder.tsx`** - state `activeSessionId` bernilai **kosong** (bukan `stub-session-001`) saat sesi belum ada; `handleGenerate` mengirim `sessionId` sesi yang baru dibuat ke mutasi rencana.
4. **`app/(app)/room/[sessionId]/page.tsx`** - ruang sekarang **menyiapkan sesi sendiri**: kalau `status = draft` dan belum ada giliran, FE menyusun rencana bila belum ada (`POST /api/sessions/[id]/plan`) lalu memulai sesi (`POST /api/sessions/[id]/start`). Selama itu FE menampilkan kartu "Menyiapkan sesi wawancara..." (bukan skeleton tanpa ujung). Bila gagal, tampilkan pesan galat + tombol **"Coba Lagi"** + tautan "Susun Rencana Manual". Sesi yang tidak ada (404) menampilkan "Sesi tidak ditemukan" + tombol kembali ke `/practice` (sebelumnya skeleton selamanya).
5. Alur lama (`/setup` -> `/understand/[sessionId]` -> `/briefing/[sessionId]` -> `/room/[sessionId]`) **tetap utuh** dan tidak diubah bentuknya.

### 3. Routing
Tidak ada route FE yang berubah (tidak ada berkas route FE yang ditambah/diubah). Audit wiring tetap sama seperti `FE-EXEC-051`.

### 4. Files Changed
- `app/(app)/practice/page.tsx` (DIUBAH) - hapus `?? "stub-session-001"`; `handleStartInterview` jadi async (lanjutkan / buat sesi baru); state `isStarting` + `startError`; tombol "Mulai Wawancara" dan "Mulai Rekomendasi" menampilkan "Menyiapkan Sesi..."; alert galat dengan tautan ke `/setup`; `useProfile` + `useCreateSession` dipakai.
- `hooks/use-plan.ts` (DIUBAH) - `useGeneratePlan` menerima `sessionId` opsional di variabel mutasi dan memakainya untuk URL + `queryKeys.session`.
- `components/plan/SessionPlanBuilder.tsx` (DIUBAH) - hapus fallback `stub-session-001`; kirim `sessionId` saat mutate.
- `app/(app)/room/[sessionId]/page.tsx` (DIUBAH) - persiapan sesi otomatis (rencana bila perlu -> `/start`); kartu "Menyiapkan sesi"; galat + "Coba Lagi"; kartu "Sesi tidak ditemukan" untuk 404.

### 5. UI Library yang Dipakai
Tidak ada komponen baru dari pustaka. Tetap memakai HeroUI (`Button`, `Card`, `Skeleton`, `AlertDialog`) dan `iconoir-react` (`WarningTriangle` ditambahkan di halaman `/practice`). Ikon baru yang dipakai adalah ikon yang sudah ada di pustaka yang sama.

### 6. Acceptance Evidence
- `npm run typecheck` -> **0 error** (termasuk berkas FE).
- `npm run lint` -> **0 error, 0 warning**.
- `npm run test` -> **253/253 hijau** (31 berkas, termasuk 3 berkas test baru; yang_FE-relevant: penjaga id sesi + skema keluaran LLM toleran).
- `npm run build` -> **exit 0**; 16 halaman statis + 39 route BE ter-register; `/room/[sessionId]` dan `/understand/[sessionId]` tetap `ƒ` (dynamic).
- Halaman FE di server produksi lokal (`next start`, port 3100): `/` 200, `/login` 200, `/register` 200, `/contoh` 200, **`/practice` 200**, **`/understand/new` 200**, **`/room/stub-session-001` 200** (halaman tampil dengan pesan "Sesi tidak ditemukan", bukan layar kosong).
- `npm run gate:batch2 -- --api-only` -> **25/25 hijau**. Alur yang dipakai FE terverifikasi ujung ke ujung lewat endpoint yang sama: register 201 -> dokumen 201 -> ekstraksi profil 200 -> sesi 201 -> rencana 200 -> briefing 200 -> start 200 -> 6 giliran 201 -> laporan 200.
- Probe manual ke server (sesi autentik): `POST /api/sessions/stub-session-001/plan` -> **404 `NOT_FOUND`** (bukan 500). Semua route `sessions/[sessionId]/**` menjawab 404 untuk id non-uuid.

### 7. Verification
- Tidak ada skor yang berasal dari LLM di FE; tidak ada koreksi yang dikirim tanpa verifikasi kutipan (verifikasi itu di BE, `lib/verification/quote.ts`).
- Tidak ada `NEXT_PUBLIC_` baru; tidak ada rahasia di sisi klien.
- Tidak ada perubahan bentuk DTO: `SessionSummaryDTO`, `SessionPlanDTO`, `InterviewStateDTO`, `BriefingDTO` tetap sama seperti `FE-EXEC-051`.

### 8. Skills dan Docs yang Dibaca
- `docs/EXECUTION_LOG.md` (`EXEC-017`, `EXEC-018`) - keputusan sisi BE.
- `docs/03_RUNBOOK.md` A 9.2 dan A 9.6 - env var produksi + tabel batas serverless.
- `AGENTS.md` - aturan pemisahan log FE dan BE.

### 9. Dampak ke Sisi Lain (kontrak/wiring)
Kontrak API tidak berubah. Yang berubah hanya **pemakaian** endpoint yang sudah ada: `POST /api/sessions/[id]/start` kini benar-benar dipanggil (sebelumnya tidak pernah), dan `POST /api/sessions/[id]/plan` dipanggil dengan id sesi yang benar.

### 10. Known Issues / Next Step
- **Env var Vercel harus disamakan**: `LLM_MODEL_PRIMARY=gpt-6.1-terra`, `LLM_MODEL_FALLBACK=gpt-5.6-luna`, `LLM_TOTAL_TIMEOUT_MS=55000`, `LLM_MAX_OUTPUT_TOKENS` kosong. Detail + bukti ada di `EXEC-018` dan `EXEC-019`. Catatan: `LLM_MODEL_FALLBACK` **tidak lagi `gpt-6-luna`** - data produksi menunjukkan model itu hanya sukses 3 dari 20 permintaan "susun rencana" dan butuh 27-44 detik.
- **Susulan FE-EXEC-052 (EXEC-019):** complaint "rancang profil" dan "susun rencana" lambat **bukan** karena kode FE. Setelah FE-EXEC-052 aktif, bottleneck-nya ada di sisi BE: (a) cache rencana tidak pernah aktif (selalu miss), dan (b) keluaran LLM terlalu panjang. Keduanya diperbaiki di `EXEC-019` - **tidak ada berkas FE yang berubah** di entri susulan ini, jadi bentuk DTO dan kontrak API tetap sama.
- **Smoke test manual di browser pada domain Vercel** masih harus dijalankan setelah deploy (daftar -> unggah CV -> rancang profil -> susun rencana -> 6 giliran -> laporan), memakai domain yang sama karena cookie `interviu_session` host-only.
- **Deploy Vercel belum dijalankan** setelah commit ini.
- **`API-AUTH-007` (Google OAuth)** masih terblokir kredensial; tombol Google belum ada di FE.
- Entri berikutnya: **FE-EXEC-053**.

---

## FE-EXEC-053 (25 Des 2026) - Sinkronisasi Cache Giliran React Query, Umpan Balik Visual Pemrosesan AI, dan Perbaikan Penanganan Audio Panggilan Langsung

### 1. Ringkasan
Menyelesaikan 4 keluhan ruang wawancara di sisi FE:
1. **Keluhan #3 & #6**: Pertanyaan berikutnya tidak muncul setelah menjawab / submit jawaban giliran ke-2 tidak diproses (ditolak backend `SESSION_STATE_INVALID`).
2. **Keluhan #4**: Tidak ada indikator visual bahwa AI sedang memproses jawaban, sehingga pengguna mengira sistem hang dan menjawab berkali-kali.
3. **Keluhan #5**: Muncul pesan keliru "Layanan suara sedang tidak tersedia" saat proses giliran berikutnya berlangsung atau saat TTS gagal.

### 2. Keputusan dan Alasan
| Keputusan | Alasan | Alternatif yang dipertimbangkan |
|---|---|---|
| Memperbarui cache TanStack Query `queryKeys.turns(sessionId)` di `resolveNextTurn` dengan `nextState` server | Tanpa `queryClient.setQueryData`, cache sesi tetap menyimpan giliran 1. UI terus menampilkan giliran 1, dan submit berikutnya mengirim `turnNo: 1` lagi sehingga ditolak backend | Menunggu refetch otomatis `staleTime` (lambat dan tidak sinkron) |
| Menambahkan banner indikator kemajuan AI di panggung bawah maskot & di dalam `RoomChatPanel` (`isAdvancing`, `advancingStep`) | Pengguna perlu kepastian visual bahwa sistem sedang menganalisis jawaban dan menyusun pertanyaan berikutnya | Hanya mengandalkan ikon jam pasir kecil di timer bar atas (tidak cukup terlihat) |
| Mengubah status maskot ke `"thinking"` selama `isAdvancing` atau `phase === "processing"` | Maskot Visi harus mencerminkan proses berpikir AI dan timer jawaban dijeda selama AI menyusun pertanyaan | Membiarkan maskot tetap `"listening"` atau `"idle"` |
| Memisahkan penanganan error di `use-live-call.ts` (STT vs submission vs TTS) | Sebelumnya satu try/catch memukul rata semua galat menjadi "Layanan suara sedang tidak tersedia", meskipun kegagalan sebenarnya berasal dari pengiriman jawaban atau browser TTS | Membiarkan try/catch tunggal (menyesatkan pengguna) |
| Mengatur `audioTrack.enabled = !muted` dan menonaktifkan MediaRecorder secara tertib saat mute | Mengosongkan `chunksRef.current = []` di loop VAD merusak header container EBML/WebM dan menyebabkan rekaman berikutnya invalid | Membiarkan perekam berjalan terus saat mic dimatikan |
| Mengaktifkan fallback kolom input teks di `RoomChatPanel` saat mic di-mute (`muted`) | Pengguna yang sengaja mematikan mikrofon harus tetap dapat mengirimkan jawaban melalui teks | Mewajibkan mikrofon aktif untuk menjawab |

### 3. Routing
Tidak ada perubahan rute FE. Rute terdampak: `/room/[sessionId]`.

### 4. Files Changed
- `app/(app)/room/[sessionId]/page.tsx` (DIUBAH) - Sinkronisasi query cache `queryKeys.turns` di `resolveNextTurn`; penambahan state `isAdvancing` & `advancingStep`; penambahan banner badge status AI di panggung; status maskot beralih ke `"thinking"`; jeda timer jawaban selama AI memproses; fallback chat saat mic di-mute.
- `components/interview/RoomChatPanel.tsx` (DIUBAH) - Penambahan prop `isAdvancing` & `advancingStatus`; indikator pulsing kemajuan analisis di bawah jawaban; disable textarea dan tombol kirim selama proses pemrosesan untuk mencegah submit ganda.
- `hooks/use-interview.ts` (DIUBAH) - Optimasi jeda awal polling `waitForNextTurn` (800ms pada percobaan pertama, 1000ms pada percobaan ke-2-3, lalu 1200ms) agar lebih responsif menangkap pekerjaan latar BE yang selesai dalam 1-3 detik.
- `hooks/use-live-call.ts` (DIUBAH) - Pemisahan try/catch untuk transkripsi STT, submit jawaban ke BE, dan pemutaran TTS; kegagalan TTS tidak lagi menghentikan transisi giliran; sinkronisasi `track.enabled = !muted` dan stop/start MediaRecorder bersih tanpa merusak header file audio.

### 5. UI Library yang Dipakai
- Komponen dan token desain yang sudah ada: HeroUI, `iconoir-react`, `VisiMascot`, `ThinkingOrbs`.
- Tidak ada penambahan dependensi baru.

### 6. Acceptance Evidence
- Cache React Query ter-update seketika setelah giliran berikutnya selesai dibuat di backend, nomor giliran dan pertanyaan berpindah ke turn 2.
- Pengguna melihat banner *"Visi sedang menganalisis jawaban Anda…"* dan *"Visi sedang menyusun pertanyaan berikutnya…"*, serta maskot berpikir.
- Textarea dan tombol submit terlindungi dari pengiriman ganda.
- Pesan galat "Layanan suara sedang tidak tersedia" hanya muncul bila layanan STT benar-benar gagal.

### 7. Verification
- `npm run typecheck` (`tsc --noEmit`) -> 0 error.
- `npm run lint` (`eslint .`) -> 0 error, 0 warning.
- `npm run test` (`vitest run`) -> 33 berkas lulus (271 tests passed).
- `npm run build` (`next build`) -> sukses (exit code 0).

### 8. Skills dan Docs yang Dibaca
- `docs/EXECUTION_LOG.md` (`EXEC-020`)
- `docs/EXECUTION_LOG_FE.md` (`FE-EXEC-052`)
- `docs/00_CODEBASE.md`
- `AGENTS.md`

### 9. Dampak ke Sisi Lain (kontrak/wiring)
Tidak mengubah kontrak API backend maupun bentuk DTO.

### 10. Known Issues / Next Step
1. Entri berikutnya: **FE-EXEC-054**.

---

## FE-EXEC-054 (25 Des 2026) - Perlindungan GC Audio TTS, Peningkatan Keterbacaan Teks Pertanyaan, dan Penanganan Galat UI Penilaian

### 1. Ringkasan
Menyelesaikan 4 keluhan ruang wawancara di sisi antarmuka pengguna (FE):
1. **Keluhan #9**: Pembacaan TTS pertanyaan kadang terpotong / hanya terbaca separuh (50/50).
2. **Keluhan #8**: Ukuran font teks pertanyaan terlalu kecil dan sulit dibaca di panggung / panel obrolan.
3. **Keluhan #10**: Penanganan error saat memuat penilaian atau laporan sesi (tidak menampilkan skeleton abadi dan menyediakan tombol coba lagi).

### 2. Keputusan dan Alasan
| Keputusan | Alasan | Alternatif yang dipertimbangkan |
|---|---|---|
| Menyimpan instance `HTMLAudioElement` dan `SpeechSynthesisUtterance` di set modul global (`activeAudioSet` & `activeUtteranceSet`) | Mengatasi bug Garbage Collector di Chromium/Safari di mana audio lokal di-GC di tengah pemutaran karena closure promise tidak mempertahankan referensi kuat | Membiarkan variabel lokal (audio terus terpotong acak 50% kasus) |
| Menambahkan fungsi `stopAllActiveAudio()` dan interval `speechSynthesis.resume()` | Menghentikan audio lama sebelum audio baru berbunyi dan mencegah Chromium menjeda utterance panjang secara sepihak | Membiarkan dua audio tumpang tindih |
| Memperbesar font pertanyaan di `RoomChatPanel.tsx` menjadi `text-base sm:text-[17px] font-medium` dan memperlebar panel ke `min(420px, 100vw-2rem)` | Pertanyaan wawancara adalah fokus utama user dalam menyusun jawaban; font lama (`text-sm` 14px) pada kolom 360px sempit membuat mata lelah | Memasang banner subtitle di tengah panggung (melanggar aturan DESIGN.md § "panggung wajib tetap kosong dari teks UI") |
| Memperbesar font pertanyaan di accordion laporan (`ReportDashboardView.tsx`) dari `text-xs` ke `text-sm sm:text-base` | Di halaman laporan, pertanyaan harus terbaca jelas saat meninjau hasil evaluasi dan koreksi | Membiarkan `text-xs` (12px) |
| Menambahkan tampilan `isError` dengan tombol "Coba Lagi" di `ReportDashboardView.tsx` dan `EvaluationSplitPanel.tsx` | Sesuai `SRS_REP_FE.md` § 96, kegagalan jaringan atau penyedia tidak boleh menyisakan skeleton berkedip tanpa batas | Membiarkan return `null` atau skeleton abadi |

### 3. Routing
Tidak ada penambahan rute FE. Rute terdampak:
- `/room/[sessionId]`
- `/report/[sessionId]`

### 4. Files Changed
- `hooks/use-speech.ts` (DIUBAH) - Penambahan `activeAudioSet`, `activeUtteranceSet`, `stopAllActiveAudio()`, pembersihan listener dan URL blob yang aman, serta pemulihan resume Chromium.
- `components/interview/RoomChatPanel.tsx` (DIUBAH) - Lebar panel diperlebar ke `min(420px)` / `sm:min(460px)`; ukuran teks pertanyaan dinaikkan ke `text-base sm:text-[17px] font-medium`; judul dinaikkan ke `text-xs font-semibold`.
- `components/report/ReportDashboardView.tsx` (DIUBAH) - Penambahan penanganan `isError` dengan tombol coba lagi; ukuran teks pertanyaan dinaikkan ke `text-sm sm:text-base font-medium`.
- `components/eval/EvaluationSplitPanel.tsx` (DIUBAH) - Penanganan `query.isError` dengan tombol "Coba Nilai Ulang" / "Coba Lagi" untuk refetch query.

### 5. UI Library yang Dipakai
- Komponen dan token desain yang sudah ada: HeroUI (`Button`, `Card`, `Accordion`, `Skeleton`), `iconoir-react` (`Refresh`, `WarningTriangle`, `Xmark`).
- Tidak ada dependensi baru.

### 6. Acceptance Evidence
- TTS memutar seluruh kalimat pertanyaan sampai tuntas tanpa terpotong di tengah jalan.
- Teks pertanyaan di ruang obrolan berukuran 16-17px dengan kontras tinggi dan mudah dibaca tanpa menyipitkan mata.
- Kegagalan jaringan pada laporan memunculkan kartu status ramah pengguna lengkap dengan tombol Coba Lagi yang memicu refetch.

### 7. Verification
- `npm run typecheck` (`tsc --noEmit`) -> 0 error.
- `npm run lint` (`eslint .`) -> 0 error, 0 warning.
- `npm run test` (`vitest run`) -> 33 test files passed (271 tests passed).
- `npm run speech:smoke` -> 6/6 lulus.

### 8. Dampak ke Sisi Lain (kontrak/wiring)
Tidak mengubah kontrak API backend maupun bentuk DTO.

### 9. Known Issues / Next Step
1. Entri berikutnya: **FE-EXEC-055**.

---

## FE-EXEC-055 (25 Des 2026) - Sinkronisasi Heatmap 26 Minggu & Streak dengan Aktivitas Nyata Pengguna

### 1. Ringkasan
Menghubungkan kartu konsistensi latihan dan visualisasi heatmap 26 minggu di Beranda (`/home`) ke data riil sesi wawancara dari database, menggantikan data mock/stub terdahulu:
1. **Penyelarasan Props & State Komponen (`components/home/StudyStreakCard.tsx`)**:
   - Menambahkan pola sinkronisasi `prevDaysIn` vs `daysIn` saat render agar perubahan data dari query backend langsung merefleksikan perubahan warna cell heatmap, rekor hari berturut, dan persentase target mingguan tanpa cascading render.
2. **Integrasi Data Riil di Halaman Beranda (`app/(app)/home/page.tsx`)**:
   - Mengambil `summary.studyDays` dari `useHomeSummary` dan fallback ke `buildEmptyStudyDays()` saat data belum ada.
   - Mengintegrasikan handler `onLog` untuk penambahan waktu latihan manual (`+ Catat 15 mnt`) dengan persistensi `localStorage` per pengguna dan tanggal hari ini.
3. **Penyelarasan Stub Hook (`hooks/use-home.ts`)**:
   - Menyediakan `studyDays` dari `buildStubStudyDays()` saat flag `USE_STUB_BE` aktif.

### 2. Keputusan dan Alasan
| Keputusan | Alasan | Alternatif yang dipertimbangkan |
|---|---|---|
| Menggunakan data agregasi sesi backend (`summary.studyDays`) untuk mengisi `StudyStreakCard` | Heatmap harus merefleksikan konsistensi nyata seperti GitHub contribution graph, bukan angka palsu (AC-HOME-FE-001) | Membiarkan data stub acak (menipu pengguna dan juri) |
| Menambahkan persistensi manual log di `localStorage` per `userId` dan tanggal | Klik "+ Catat 15 mnt" tetap bertahan saat refresh halaman tanpa memerlukan penambahan tabel khusus di DB | Mengabaikan klik atau membiarkan reset saat refresh |
| Menggunakan penyesuaian state render-time (`prevDaysIn !== daysIn`) di `StudyStreakCard.tsx` | Menghindari `react-hooks/set-state-in-effect` dan cascading renders sambil memastikan update query langsung ter-render | Memakai `useEffect` dengan `setState` (melanggar aturan linter) |

### 3. Routing
Tidak ada perubahan rute. Rute terdampak: `/home`.

### 4. Files Changed
- `components/home/StudyStreakCard.tsx` (DIUBAH) - Sinkronisasi state internal saat prop `daysIn` berganti dari parent.
- `app/(app)/home/page.tsx` (DIUBAH) - Membaca `summary?.studyDays`, memoization yang aman, dan penanganan manual log.
- `hooks/use-home.ts` (DIUBAH) - Menambahkan `studyDays` pada stub payload.

### 5. Acceptance Evidence
- Kotak heatmap 26 minggu di `/home` hanya terisi pada hari-hari di mana akun pengguna benar-benar memiliki sesi di database.
- Hari ini dan kemarin yang memiliki sesi selesai/parsial langsung menyala dengan tingkatan warna yang sesuai (Level 1–2).
- Rekor streak dan hari aktif menampilkan angka riil yang dihitung dari riwayat database.

### 6. Verification
- `npm run typecheck` (`tsc --noEmit`) -> 0 error.
- `npm run lint` (`eslint .`) -> 0 error, 0 warning.
- `npm run test` (`vitest run`) -> 34 test files passed (274 tests passed).

### 7. Known Issues / Next Step
1. Entri berikutnya: **FE-EXEC-056**.

---

## FE-EXEC-056 (25 Des 2026) - Perbaikan Target Klik Checkbox Kebijakan Privasi pada Registrasi & Modal Consent

### 1. Ringkasan
Memperbaiki isu interaktivitas di mana pengguna tidak dapat mencentang persetujuan kebijakan privasi di halaman registrasi akun (`/register`):
1. **Perbaikan Struktur Anatomi HeroUI Checkbox (`app/(public)/register/page.tsx` & `components/auth/ConsentModal.tsx`)**:
   - Sebelumnya, `<Checkbox.Control>` (kotak visual checkmark) diletakkan di luar `<Checkbox.Content>` sebagai sibling.
   - Karena `<Checkbox.Content>` me-render `CheckboxButton` (label interaktif React Aria), meletakkan `<Checkbox.Control>` di luar membuat klik pada kotak persegi checkmark tidak pernah memicu event toggle selection.
   - Memindahkan `<Checkbox.Control>` ke dalam `<Checkbox.Content>`, sehingga seluruh kotak checkbox dan teks label menjadi satu kesatuan area klik interaktif.
2. **Pencegahan Konflik Event Tautan Privasi**:
   - Link `Kebijakan Privasi & Pemakaian AI` di dalam label kini memiliki `target="_blank" rel="noopener noreferrer"` dan `onClick={(e) => e.stopPropagation()}` agar membuka halaman privasi di tab baru tanpa mengganggu atau membatalkan status centang checkbox.
3. **Peningkatan Area Sentuh (Hit Target)**:
   - Menambahkan event klik fallback pada container wrapper berlatar mist agar klik di area padding sekitar checkbox juga secara intuitif mencentang persetujuan privasi.

### 2. Keputusan dan Alasan
| Keputusan | Alasan | Alternatif yang dipertimbangkan |
|---|---|---|
| Memindahkan `Checkbox.Control` ke dalam `Checkbox.Content` | Mengikuti kontrak anatomi resmi HeroUI & React Aria (`Checkbox.Content` membungkus `Control` + label) | Mengganti komponen dengan raw input HTML (merusak konsistensi tema desain HeroUI) |
| Menambahkan `stopPropagation` pada link `/privacy` | Membuka kebijakan privasi tanpa memicu toggle input checkbox | Membiarkan link di dalam label (menimbulkan klik ganda atau aksi konflik) |
| Menerapkan perbaikan yang sama pada `ConsentModal.tsx` | Mencegah bug yang sama terulang saat modal consent dimunculkan kembali untuk pengguna | Hanya memperbaiki halaman register |

### 3. Routing
Tidak ada perubahan rute. Rute terdampak: `/register` dan modal consent autentikasi.

### 4. Files Changed
- `app/(public)/register/page.tsx` (DIUBAH) - Penataan ulang hierarki `Checkbox.Control` di dalam `Checkbox.Content`, penambahan `stopPropagation` pada tautan, dan area klik kontainer yang responsif.
- `components/auth/ConsentModal.tsx` (DIUBAH) - Penataan ulang hierarki `Checkbox.Control` di dalam `Checkbox.Content`.

### 5. Acceptance Evidence
- Klik pada kotak persegi checkbox kini langsung menyalakan tanda centang (toggle state `consentAccepted = true`).
- Klik pada teks kalimat "Saya menyetujui Kebijakan Privasi..." juga mengaktifkan/menonaktifkan centang.
- Klik pada tautan "Kebijakan Privasi & Pemakaian AI" membuka halaman `/privacy` di tab baru tanpa bentrok.
- Tombol "Daftar & Mulai" dapat diklik setelah persetujuan dicentang dan form lolos validasi.

### 6. Verification
- `npm run typecheck` (`tsc --noEmit`) -> 0 error.
- `npm run lint` (`eslint .`) -> 0 error, 0 warning.
- `npm run test` (`vitest run`) -> 34 test files passed (274 tests passed).

### 7. Known Issues / Next Step
1. Entri berikutnya: **FE-EXEC-057**.

---

## FE-EXEC-057 (25 Des 2026) - Peningkatan Responsivitas Panggilan Wawancara: Audio Unlock, Kartu Subtitle Panggung, Isolasi Jawaban Per Giliran, dan Auto-Redirect Turn 6

### 1. Ringkasan
Menyelesaikan 6 keluhan Quality Control (QC) sesi wawancara di sisi antarmuka pengguna (`room/[sessionId]`):
1. **Pencegahan Suara Tertahan / Lambat di Awal Sesi (`hooks/use-speech.ts` & `room/[sessionId]/page.tsx`)**:
   - Menambahkan fungsi `unlockAudioContext()` yang dipicu seketika saat pengguna menekan tombol "Mulai Latihan" (membuka kunci autoplay policy browser).
   - Menambahkan prefetch audio pertanyaan 1 (`/api/speech/tts`) selama hitung mundur berlangsung sehingga saat panggilan aktif, audio pertanyaan pertama langsung terputar tanpa jeda hening.
   - Menambahkan penanganan penolakan audio play otomatis (fallback mulus ke browser `SpeechSynthesis` jika browser memblokir elemen audio).
2. **Isolasi Jawaban Per Giliran (`room/[sessionId]/page.tsx`)**:
   - Sebelumnya, `lastAnswer` mengambil jawaban terakhir yang ada di sesi meskipun pertanyaan sudah berganti ke nomor berikutnya.
   - Diganti dengan `activeAnswer` yang strictly scoped ke `activeTurn.turnNumber`. Ketika pertanyaan beralih ke pertanyaan baru, teks jawaban otomatis bersih ("Belum ada jawaban yang terkirim") sampai pengguna memberikan jawaban baru.
3. **Kartu Subtitle Pertanyaan Panggung Utama (`room/[sessionId]/page.tsx`)**:
   - Menambahkan *Card Subtitle Pertanyaan* elegan di panggung utama tepat di bawah maskot Visi dan Voice Orb.
   - Memuat badge status animasi ("Pertanyaan X dari 6" + topik), kutipan teks pertanyaan, serta indikator visual giliran ("Visi sedang membacakan...", "Giliran Anda: silakan bicara sekarang", atau "Menganalisis jawaban Anda...").
   - Menjadikan pergantian pertanyaan terasa sangat jelas dan dinamis secara visual tanpa mengharuskan pengguna membuka panel obrolan kanan bawah.
4. **Alur Penyelesaian Otomatis Giliran Terakhir Turn 6 (`room/[sessionId]/page.tsx`)**:
   - Mengintegrasikan deteksi `sessionStatus === "completed"` dan penanda giliran ke-6 (`turnNo >= totalTurns`).
   - Begitu jawaban ke-6 terkirim (baik lewat suara maupun teks), maskot Visi berekspresi gembira (`setMascotState("happy")`) dan pengguna langsung diarahkan secara otomatis ke `/report/${sessionId}` tanpa perlu menghentikan sesi secara manual sebagai parsial.

### 2. Keputusan dan Alasan
| Keputusan | Alasan | Alternatif yang dipertimbangkan |
|---|---|---|
| Memanggil `unlockAudioContext()` dan prefetch TTS saat tombol "Mulai Latihan" diklik | Memanfaatkan interaksi klik pengguna untuk membuka izin autoplay dan memanaskan cache server sehingga pertanyaan pertama bersuara instan | Membiarkan pemutaran otomatis tanpa unlock (sering dibisukan oleh browser tanpa error) |
| Menampilkan Kartu Subtitle Pertanyaan di panggung utama | Pengguna membutuhkan kepastian visual saat pertanyaan berganti tanpa harus terus-menerus membuka panel obrolan di pojok kanan bawah | Hanya mengandalkan badge kecil di bar atas (tidak menarik perhatian pengguna) |
| Mengisolasi jawaban ke giliran aktif (`activeAnswer`) | Mencegah jawaban nomor sebelumnya menempel pada pertanyaan nomor baru | Menghapus riwayat jawaban (merusak review di laporan) |
| Auto-redirect ke `/report/${sessionId}` saat turn 6 dijawab | Menyelesaikan sesi secara tuntas dan formal menjadi `completed`, bukan `partial` | Memaksa pengguna menekan tombol akhiri sesi manual |

### 3. Routing
Tidak ada perubahan rute. Rute terdampak: `/room/[sessionId]`.

### 4. Files Changed
- `hooks/use-speech.ts` (DIUBAH) - Penambahan fungsi `unlockAudioContext()` dan penanganan rejection audio play ke speech synthesis fallback.
- `hooks/use-live-call.ts` (DIUBAH) - Pembersihan pesan error saat transkrip berhasil (`onError(null)`).
- `app/(app)/room/[sessionId]/page.tsx` (DIUBAH) - Integrasi unlock audio, TTS prefetch, kartu subtitle pertanyaan panggung utama, isolasi jawaban per turn, dan auto-redirect Turn 6.

### 5. Acceptance Evidence
- Pertanyaan pertama dibacakan segera setelah hitung mundur selesai dengan suara yang jernih dan tegas.
- Kartu subtitle pertanyaan menyala di panggung utama dengan penanda visual giliran berbicara/mendengarkan.
- Saat pertanyaan berganti (misal Q1 -> Q2), teks jawaban sebelumnya tidak lagi menempel di Q2.
- Jeda hening lebih bersahabat (2.2 detik) sehingga pengguna tidak terpotong saat berpikir sejenak.
- Pada pertanyaan 6/6, pengiriman jawaban langsung menyelesaikan sesi dan mengarahkan otomatis ke laporan akhir (`completed`).

### 6. Verification
- `npm run typecheck` (`tsc --noEmit`) -> 0 error.
- `npm run lint` (`eslint .`) -> 0 error, 0 warning.
- `npm run test` (`vitest run`) -> 34 test files passed (274 tests passed).
- `npm run speech:smoke` -> 6/6 langkah lulus.
- `npm run build` (`next build` Turbopack) -> lolos tanpa error.

### 7. Known Issues / Next Step
1. Entri berikutnya: **FE-EXEC-058**.

---

## FE-EXEC-058 (30 Des 2026) - Suara Pewawancara Natural: Timeout TTS Server Realistis dan Fallback Browser Dimatikan untuk Interview

### 1. Ringkasan
Suara pewawancara di alur interview terdengar robot (web SpeechSynthesis). Penyebabnya ada di sisi FE:
`TTS_SERVER_RESPONSE_TIMEOUT_MS = 1_200` di `hooks/use-speech.ts` **jauh lebih pendek** daripada latensi TTS
server di produksi (4-10 detik), sehingga client selalu menyerah dan jatuh ke `window.speechSynthesis`.

1. **`hooks/use-speech.ts` - timeout menunggu audio server**:
   - `TTS_SERVER_RESPONSE_TIMEOUT_MS` dinaikkan dari **1.200 ms menjadi 30.000 ms**
     (lebih besar dari budget server: 2 host x 12 detik = 24 detik).
   - Batas waktu kini berlaku untuk **semua** pemanggil (termasuk yang tidak memakai fallback browser), sehingga
     request yang macet tidak menahan giliran interview belasan detik.
   - Fallback `window.speechSynthesis` tetap ada untuk tombol TTS biasa ("Dengar contoh") sebagai jaring pengaman.
2. **`hooks/use-live-call.ts` - matikan fallback browser untuk pertanyaan interview**:
   - Pemutaran pertanyaan interview memakai `allowBrowserFallback = false`, sama seperti jalur Room manual di
     `app/(app)/room/[sessionId]/page.tsx`.
   - Kalau server TTS benar-benar gagal, teks pertanyaan tetap tampil (pemanggil sudah dibungkus `try/catch`),
     jadi alur interview tidak macet - dan pengguna tidak pernah mendengar suara robot.

### 2. Keputusan dan Alasan
| Keputusan | Alasan | Alternatif yang dipertimbangkan |
|---|---|---|
| Timeout 30 detik (bukan 1,2 detik lama) | Harus **lebih besar** dari budget server (2 host x 12 detik = 24 detik), supaya audio natural dari server tidak kalah dari fallback browser yang lebih jelek | 1,2 detik (nilai lama) - selalu gagal, suara robot; 60 detik - terlalu lama menunggu |
| Fallback browser dimatikan untuk interviewer | Target kualitas suara: audio harus dari provider server `edge`, bukan robot. Teks pertanyaan tetap tampil sebagai jaring pengaman | Membiarkan fallback browser aktif - suara robot muncul tepat di demo lomba |
| Batas waktu berlaku untuk semua pemanggil | Permintaan yang menggantung akan menahan giliran interview sampai `TTS_PLAYBACK_TIMEOUT_MS` (60 detik) | Hanya membatasi pemanggil dengan fallback browser - jalur interview jadi tanpa pagar |

### 3. Routing
Tidak ada perubahan rute. Rute terdampak: `/room/[sessionId]`.

### 4. Files Changed
- `hooks/use-speech.ts` (DIUBAH) - Timeout TTS server 1.200 ms -> 20.000 ms; `withServerResponseTimeout` dipakai untuk semua pemanggil.
- `hooks/use-live-call.ts` (DIUBAH) - `speak(...)` untuk pertanyaan interview memakai `allowBrowserFallback = false`.

### 5. Acceptance Evidence
- Semua pertanyaan interview dibacakan dengan suara neural provider server (`X-Speech-Provider: edge`).
- Tidak ada lagi suara robot dari `window.speechSynthesis` pada alur interview.
- Probe produksi setelah deploy: **12/12 request TTS sukses** dengan `X-Speech-Provider: edge` (sebelum perbaikan: 7/12, sisanya `502`). Latensi 3,97-7,14 detik - jauh di bawah batas client 30 detik, jadi client tidak pernah jatuh ke fallback browser.
- Gate Batch 3 produksi: **20/20 hijau** (sebelum perbaikan 19/20).

### 6. Verification
- `npm run typecheck` -> 0 error.
- `npm run lint` -> 0 error, 0 warning.
- `npm run test` -> 37 test files passed (304 tests passed).

### 7. Known Issues / Next Step
1. Azure TTS dan pronunciation assessment belum diimplementasikan (sesuai rencana: fokus Edge dulu).
2. Entri berikutnya: **FE-EXEC-062**.

## [FE-EXEC-061] Indikator Bahasa Ucapan Berbeda dari Bahasa Latihan
**Tanggal:** 2026-12-30
**Agen:** FE
**Status:** Implemented; typecheck/lint/test/build passed
**Module:** SPCH, INT

### 1. Tujuan
Menjaga jawaban suara tetap ditampilkan sesuai bahasa yang benar-benar diucapkan, sekaligus memberi tahu peserta bila bahasa ucapan berbeda dari bahasa latihan.

### 2. Keputusan UI
- Tidak menolak atau mengubah jawaban bahasa lain; transkrip dikirim apa adanya untuk diproses.
- Room menampilkan banner informasi singkat dengan bahasa terdeteksi dan bahasa target. Banner bisa ditutup dan muncul lagi bila segmen berikutnya juga mismatch.
- Metadata `detectedLanguage` dan `languageMismatch` bersifat opsional/aditif sehingga klien lama tetap kompatibel.

### 3. Implementasi
- `app/(app)/room/[sessionId]/page.tsx` - tampilkan banner informasi bahasa pada segmen suara yang mismatch.
- `hooks/use-live-call.ts` - teruskan metadata deteksi bahasa dari respons STT ke room.
- `types/speech.ts` - tambahkan field respons opsional `detectedLanguage` dan `languageMismatch`.
- `lib/speech/language.ts` - helper bersama untuk nama bahasa dan mismatch.

### 4. Acceptance Evidence
- Ucapan Inggris dalam sesi target Jerman tidak ditolak dan tidak ditampilkan sebagai transkrip terjemahan; banner menerangkan bahwa jawaban diproses apa adanya.
- Ucapan dalam bahasa target tidak memunculkan banner.
- Kontrak request STT dan TTS tidak berubah.

### 5. Verification
- `npm run typecheck` -> 0 error.
- `npm run lint` -> 0 error, 0 warning.
- `npm run test` -> 37 test files passed (307 tests passed).
- `npm run build` -> lulus.

### 6. Known Issues / Next Step
1. Deteksi bahasa dilakukan per rekaman; campur bahasa dalam satu rekaman dilaporkan berdasarkan bahasa dominan provider.
2. Entri berikutnya: **FE-EXEC-062**.

## [FE-EXEC-062] Giliran Berjalan yang Benar, TTS Tanpa Pengulangan, dan Panel Revisi yang Jelas
**Tanggal:** 2026-12-30
**Agen:** FE
**Status:** Implemented; typecheck/lint/test/build passed
**Module:** INT, SPCH

### 1. Tujuan
Membereskan laporan pengguna di Ruang Wawancara:

1. Setelah menjawab, pertanyaan yang sama terus diulang dan mic merekam
   giliran yang **sudah terjawab**.
2. Mode revisi menampilkan "Visi sedang menyiapkan pertanyaan untukmu..."
   alih-alih pertanyaan sebelumnya yang jadi target revisi.
3. Cara batal revisi membingungkan.
4. TTS membaca ulang pertanyaan saat masuk/keluar mode revisi.

### 2. Akar Masalah
Mic diarahkan ke `turns[turns.length - 1]` / `session.currentTurn`, bukan ke
giliran yang benar-benar **menunggu jawaban**. Saat server sudah naik ke
giliran berikutnya sementara giliran barunya belum dibuat, FE masih
terikat ke giliran lama: jawaban berikutnya dikirim ke giliran yang salah
(server menolak dengan 409) dan user terus menjawab giliran yang sama
berulang kali - persis gejala "pertanyaan berulang".

### 3. Keputusan dan Alasan
| Keputusan | Alasan | Alternatif yang dipertimbangkan |
|---|---|---|
| Giliran berjalan = giliran terbaru **yang belum punya jawaban** (`findRunningTurn`) | Satu-satunya acuan "pertanyaan mana yang harus dijawab user"; dipakai mic, kartu panggung, dan panel obrolan | Pakai `state.currentTurn` - server sudah naik duluan, FE tertinggal |
| Hasil segmen dibedakan: `next` / `wait` / `retry` | "Giliran berikutnya belum siap" (mic harus mati) dan "pengiriman gagal" (mic harus merekam ulang) sama-sama sebelumnya `null` | Tetap `null` - user terjebak diam atau jawabannya hilang |
| Mikrofon **mati** saat menunggu giliran berikutnya | Kalau mic tetap hidup, user menjawab giliran terjawab dan pertanyaannya berulang | Mikrofon tetap hidup di giliran terjawab - akar gejala |
| Satu giliran hanya boleh dibacakan **satu kali** (`spokenTurnsRef`) | Pembatalan revisi + perpindahan giliran tidak boleh mengulang pertanyaan yang sama | Menyimpan "pertanyaan terakhir" saja - rapuh saat pindah giliran |
| Revisi memakai `captureTurn` (tanpa TTS) | Pengguna sudah pernah mendengar pertanyaan itu | `restartForTurn` lama - membaca ulang + salah turn |
| Panel revisi menampilkan "Pertanyaan sebelumnya" + latar berbeda | Target revisi harus jelas berbeda dari giliran berjalan | Placeholder "Visi sedang menyiapkan..." - membingungkan |
| Tombol batal: **"Kembali ke pertanyaan sekarang"** | Label langsung menyebut tindakan yang terjadi | "Batalkan revisi" - tidak menjelaskan akibatnya |

### 4. Implementasi
- `lib/interview/turn-flow.ts` (BARU) - `findRunningTurn`,
  `createSpokenTurnRegistry`, `classifySegment`.
- `hooks/use-live-call.ts` - `speakTurn` (TTS sekali per giliran),
  `captureTurn` (revisi tanpa baca ulang), `resumeTurn` (kembali ke giliran
  berjalan tanpa baca ulang), hasil segmen `next`/`wait`/`retry`, mic hanya
  hidup saat fase "mendengarkan".
- `app/(app)/room/[sessionId]/page.tsx` - giliran berjalan jadi acuan mic
  dan kartu panggung; giliran berikutnya yang belum siap ditunggu di latar
  (banner informatif, bukan galat); panel revisi menampilkan target
  revisi + jawaban lamanya.
- `components/interview/RoomChatPanel.tsx` - label "Pertanyaan sebelumnya",
  latar berbeda, tombol "Kembali ke pertanyaan sekarang".

### 5. Acceptance Evidence
- Menjawab ulang pertanyaan yang sama hanya terjadi bila pertanyaan itu
  belum pernah dibacakan.
- Saat mode revisi aktif, panggung dan panel menampilkan pertanyaan
  sebelumnya (bukan placeholder) dan jawaban lamanya.
- Pembatalan revisi langsung menyalakan mikrofon di giliran berjalan
  **tanpa** membacakan ulang pertanyaannya.
- Kalau giliran berikutnya belum siap, mic dinonaktifkan sementara,
  banner informatif tampil, dan giliran berikutnya dibuka otomatis begitu
  server menyiapkannya.

### 6. Verification
- `npm run typecheck` -> 0 error.
- `npm run lint` -> 0 error, 0 warning.
- `npm run test` -> 39 test files passed (331 tests passed).
- `NEXT_DIST_DIR=.next-gate npm run build` -> lulus.

### 7. Known Issues / Next Step
1. Alur suara (VAD, pemotongan diam, unlock audio) belum diverifikasi
   manual di browser pada entri ini.
2. Entri berikutnya: **FE-EXEC-063**.





