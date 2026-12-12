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
