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
