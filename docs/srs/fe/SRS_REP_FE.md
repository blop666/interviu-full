# SRS REP — Frontend
**Modul:** Laporan dan Review (`REP`) · **Feature PRD:** F-REP-01—07 · **Versi:** 1.0
**Implementation Status:** Pending
**SRS BE terkait:** `SRS_REP_BE.md`
**Sumber kebenaran:** `01_PRD.md` §3.10 & §4, `00_CODEBASE.md` §7–8, `UNIVERSAL_DESIGN_PLAYBOOK.md` §6

---

## 1. Ringkasan dan Layar

Modul `REP` menampilkan halaman **Laporan & Review per Jawaban** (`/report/[sessionId]`, `H6` & `H7`), berisi skor estimasi Isi & Bahasa, ringkasan prioritas perbaikan, **Kartu Pengucapan** pendamping (dengan tombol `"Dengar contoh"` TTS `SPCH`), **Jejak Keputusan**, dan accordion/tab **Review per Jawaban**.

| Layar | Kode | Rute | Guard Akses |
|---|---|---|---|
| Laporan & Review Jawaban | H6, H7 | `/report/[sessionId]` | Wajib login + pemilik sesi |

---

## 2. Functional Requirements

### FR-REP-FE-001: Ringkasan Laporan, Skor Dua Jalur & Banner Parsial (Status: Pending)
- **Feature:** F-REP-01, F-REP-05, F-REP-06
- **Memakai API:** `API-REP-001` (`GET /api/sessions/[sessionId]/report`)
- **Komponen UI Library:** `Card`, `Badge`, `ProgressBar`, `Alert` (banner `"Laporan Parsial"` bila `isPartial === true`), `Disclosure` (Jejak Keputusan), `Skeleton`, `Button`.
- **State:**
  - *Loading:* `Skeleton` 2 kartu skor + daftar prioritas + 3 kartu review.
  - *Error:* `Alert` + tombol `"Muat Ulang Laporan"`.
  - *Success:* Tampilkan skor Isi & Bahasa (`tabular-nums`), disclaimer estimasi, 2–3 prioritas perbaikan berbahasa Indonesia, dan `Disclosure` Jejak Keputusan.
- **Query/Mutation:** `useSessionReport(sessionId)` (`staleTime: 60_000`).
- **Acceptance:** `AC-REP-FE-001` — Tidak ada klaim CEFR/JLPT; skor Isi dan Bahasa terpisah jelas.

### FR-REP-FE-002: Kartu Pengucapan Pendamping & Review per Kata (Status: Pending)
- **Feature:** F-REP-03, F-REP-04
- **Memakai API:** `API-REP-001` + `SPCH` TTS (`Dengar contoh`)
- **Komponen UI Library:** `Card`, `Chip` / `Badge` (kata `baik` vs `perlu dilatih`), `Popover` / `Tooltip` (detail per kata saat disentuh/diklik), `Button` (`"Dengar contoh"`).
- **State:**
  - Bila `pronunciationCard.available === false` (mode teks penuh), tampilkan catatan netral bahwa pengucapan tidak dinilai karena sesi memakai teks.
  - Bila tersedia, tampilkan 3–5 kata prioritas (bukan fokus angka skor); di Review per Jawaban, tiap kata pada transkrip diberi tanda `baik` / `perlu dilatih` (dengan ikon + teks, bukan warna saja) dan tombol `"Dengar contoh"` memutar suara model TTS (bukan rekaman user karena audio tidak disimpan).
- **Acceptance:** `AC-REP-FE-002` — Kata pengucapan mudah disentuh di mobile (target ≥ 44 px) dan `not_available` untuk prosody non-Inggris ditandai jujur.

### FR-REP-FE-003: Review per Jawaban (Status: Pending)
- **Feature:** F-REP-02
- **Memakai API:** `API-REP-001`
- **Komponen UI Library:** `Accordion` / `Tabs` (pilih Giliran 1–6), `EvaluationSplitPanel` (`EVAL`), `Button` (navigasi kembali ke `/home` atau mulai sesi baru `/setup`).
- **Acceptance:** `AC-REP-FE-003` — Pengguna dapat memeriksa setiap giliran, membaca kutipan → koreksi → penjelasan Indonesia, dan melaporkan koreksi bila kurang tepat.

---

## 3. Komponen, Hook & Struktur Folder

```text
app/(app)/report/[sessionId]/page.tsx
components/report/
  ReportSummaryHeader.tsx   # Skor Isi, Skor Bahasa, badge Parsial, disclaimer
  PronunciationCard.tsx     # 3-5 kata prioritas + tombol Dengar contoh
  DecisionTraceSummary.tsx  # Jejak Keputusan laporan
  TurnsReviewAccordion.tsx  # Review per giliran + detail kata pengucapan
hooks/use-report.ts         # useSessionReport
```

---

## 4. Mapping Error → Pesan UI

| Kode Error BE | HTTP | Perilaku & Pesan UI (Bahasa Indonesia) |
|---|---:|---|
| `NOT_FOUND` | 404 | `"Laporan tidak ditemukan."` + tombol ke `/home`. |
| `SESSION_STATE_INVALID` | 409 | `"Wawancara belum memiliki jawaban yang cukup untuk dilaporkan."` |
| `PROVIDER_UNAVAILABLE` | 502 | `"Gagal menyusun ringkasan laporan. Silakan klik Coba Lagi."` |

---

## 5. Fixture Stub (bila BE belum `Done`)
`hooks/use-report.ts` menyediakan fixture `ReportDTO` lengkap (6 giliran + `pronunciationCard`) sesuai `types/report.ts`.

---

## 6. Checklist Implementasi & Open Issues (`[ISI]`)
- [ ] Pastikan kata interaktif di transkrip tidak memakai nested `<button>`.
- [ ] Pastikan tombol aksi footer (`Kembali ke Beranda`, `Latihan Lagi`) memakai `flex flex-wrap gap-2.5`.
- **`[ISI]` TS-05 & TS-06:** Menunggu konfirmasi final HeroUI v3 & `iconoir-react`.
