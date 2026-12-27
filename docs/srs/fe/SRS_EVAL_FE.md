# SRS EVAL — Frontend
**Modul:** Penilaian (`EVAL`) · **Feature PRD:** F-EVAL-01—08 · **Versi:** 1.0
**Implementation Status:** Implemented in the current FE+BE monorepo snapshot (commit `98a739f`)
**SRS BE terkait:** `docs/srs/be/SRS_EVAL_BE.md`

**Last verified:** 27 December 2026 · typecheck, lint, and 35 test files / 291 tests passed.
**Sumber kebenaran:** `01_PRD.md` §3.9, `00_TECH_STACK.md` §5 (Polling), `00_CODEBASE.md` §7–8

---

## 1. Ringkasan dan Layar

Modul `EVAL` bersifat tertanam (*embedded*) di **Ruang Wawancara** (`H5`, khusus Mode Latihan setelah tiap jawaban) dan di **Laporan & Review per Jawaban** (`H6`, `H7`). Komponen menampilkan dua jalur penilaian terpisah (**Isi** dan **Bahasa**), label disclaimer skor estimasi, kutipan koreksi terverifikasi, serta tombol pelaporan `"Koreksi ini kurang tepat?"`.

| Layar | Kode | Rute | Guard Akses | Penempatan |
|---|---|---|---|---|
| Ruang Wawancara (Mode Latihan) | H5 | `/room/[sessionId]` | Wajib login + pemilik sesi | Panel di bawah jawaban terakhir |
| Review Jawaban di Laporan | H7 | `/report/[sessionId]` | Wajib login + pemilik sesi | Di dalam setiap item accordion giliran |

### Alur UX Polling & Review
```text
Jawaban terkirim (status: 'pending')
  → useAnswerEvaluation(answerId) polling setiap 3.000 ms
  → status === 'evaluating' → tampilkan Skeleton 2 jalur + estimasi jujur (≤ 15 detik)
  → status === 'failed' → stop polling → tampilkan Alert + tombol "Coba Nilai Ulang" (POST /retry)
  → status === 'ready' → stop polling → render EvaluationSplitPanel (Isi vs Bahasa + CorrectionCard)
```

> **Mekanisme BE ( transparansi ke FE):** evaluasi dijalankan asinkron di server via Next.js `after()` setelah respons jawaban terkirim. FE **tidak** melakukan polling lebih cepat dari 3 detik dan **tidak** menampilkan error saat proses masih berjalan. Bila proses server mati, polling yang sama menjadi pemicu *reaper* — pengguna tetap melihat alur normal, bukan pesan error teknis.

---

## 2. Referensi UI Library & Blocks

| Elemen UI | Sumber & Nama Asli di `ui-libbrary/` | Catatan Adaptasi & Sanitasi |
|---|---|---|
| Kartu Lapor Koreksi | `ui-libbrary/spectrum-ui/.../cards/report-issue.tsx` | Adaptasi pola form singkat untuk modal/popover `"Koreksi ini kurang tepat?"`. |
| Tombol Salin Saran | `ui-libbrary/cult-ui/.../ui/copy-button.tsx` | Pakai di `CorrectionCard` agar user mudah menyalin `suggestedFix`; ganti `@tabler/icons-react` → `iconoir-react` (`Copy`, `Check`). |
| Tab & Panel Penilaian | `ui-libbrary/cult-ui/.../ui/direction-aware-tabs.tsx` & `ui-libbrary/heroui`: `Tabs`, `Card`, `ProgressBar`, `Badge`, `Popover`, `Modal`, `Alert`, `Skeleton`, `Spinner`, `Button`, `Tooltip` | Pisahkan jalur Isi vs Bahasa secara jelas dengan `DirectionAwareTabs` (atau compound `Tabs.ListContainer/List/Tab/Panel` HeroUI v3) di mobile, dan `Modal.Backdrop/Container/Dialog` untuk lapor koreksi. |
| Ikon | `ui-libbrary/iconoir` (`iconoir-react`) | `CheckCircle`, `WarningTriangle`, `Flag`, `Copy`, `Refresh`, `InfoCircle`. |

---

## 3. Functional Requirements

### FR-EVAL-FE-001: Polling Status Evaluasi Asinkron (Status: Implemented)
- **Feature:** F-EVAL-05
- **Memakai API:** `API-EVAL-001` (`GET /api/answers/[answerId]/evaluation`), `API-EVAL-002` (`POST /retry`)
- **Komponen UI Library:** `Card`, `Skeleton`, `Spinner`, `Alert`, `Button`, `Badge`.
- **State UI (5 State Wajib):**
  - *Loading (Pending / Evaluating):* `Skeleton` 2 kartu (Isi & Bahasa) + teks jujur `"Sedang menilai jawaban Anda (biasanya ≤ 15 detik)..."`. Polling tiap **3.000 ms** (`refetchInterval`) dan **berhenti otomatis** saat `status === 'ready' || status === 'failed'`.
  - *Stale (evaluating > 2 menit):* teks yang sama tetap ditampilkan; **jangan** tampilkan error atau tombol "Coba Nilai Ulang" hanya karena lama. Tombol retry manual tetap tersedia sebagai jaring pengaman.
  - *Empty:* Jika belum ada evaluasi (jawaban baru dibuat), tampilkan state menunggu.
  - *Error (`failed`):* `Alert` ramah + tombol `"Coba Nilai Ulang"` (`useRetryEvaluation`).
  - *Disabled:* Tombol retry disabled saat mutasi retry berjalan.
  - *Success (`ready`):* Render `EvaluationSplitPanel` (Isi vs Bahasa).
- **Query/Mutation:** `useAnswerEvaluation(answerId)` (`staleTime: 0` saat proses, `staleTime: 60_000` setelah `ready`), `useRetryEvaluation(answerId)` (`retry: 0`).
- **Acceptance:** `AC-EVAL-FE-001` — Polling berhenti seketika pada status terminal; tombol retry memicu evaluasi ulang tanpa duplikasi.
- **Catatan Mekanisme:** polling `GET /api/answers/[answerId]/evaluation` juga menjadi pemicu reaper sisi BE bila status `evaluating` sudah melebihi 2 menit — FE tidak melakukan apa pun khusus untuk ini.

### FR-EVAL-FE-002: Tampilan Dua Jalur Terpisah (Isi & Bahasa) + Disclaimer (Status: Implemented)
- **Feature:** F-EVAL-01, F-EVAL-02, F-EVAL-04, F-EVAL-06
- **Memakai API:** `API-EVAL-001`
- **Komponen UI Library:** `Card`, `Tabs`, `ProgressBar`, `Badge`, `Tooltip`, `Description`.
- **State UI:** Menampilkan skor estimasi (`tabular-nums`), rincian 4 aspek masing-masing jalur (`Relevansi, Kedalaman, Struktur, Bukti` vs `Tata Bahasa, Kosakata, Kewajaran, Etiket`), saran berbahasa Indonesia, dan badge/catatan wajib: `"Skor ini adalah estimasi latihan, bukan hasil tes bahasa resmi."`
- **Acceptance:** `AC-EVAL-FE-002` — Jalur Isi dan Bahasa selalu terpisah jelas; disclaimer terlihat di setiap tampilan skor.

### FR-EVAL-FE-003: Kartu Koreksi Terverifikasi & Tombol Lapor (Status: Implemented)
- **Feature:** F-EVAL-03, F-EVAL-07
- **Memakai API:** `API-EVAL-003` (`POST /api/corrections/[correctionId]/report`)
- **Komponen UI Library:** `Card`, `Badge`, `Button`, `Modal` / `Popover` (opsional isi alasan singkat maks 300 karakter), `TextArea`, `Alert`, plus `copy-button`.
- **State UI:**
  - Menampilkan `originalQuote` (diberi tanda kutip) → `suggestedFix` (dengan tombol salin) → `explanationId` (Bahasa Indonesia).
  - Bila `corrections` kosong (jawaban sudah sangat baik), tampilkan catatan positif `"Tidak ada koreksi bahasa yang perlu diperbaiki pada jawaban ini."`
  - Tombol `"Koreksi ini kurang tepat?"` disabled dan berubah menjadi badge `"Dilaporkan"` setelah `status === 'reported'`.
- **Query/Mutation:** `useReportCorrection()` (`retry: 0`, invalidate `queryKeys.evaluation(answerId)`).
- **Acceptance:** `AC-EVAL-FE-003` — Pengguna dapat melaporkan koreksi yang dirasa keliru dan status langsung ter-update.

---

## 4. Spesifikasi Form & Validasi Client

| Field | Tipe | Aturan Validasi Client | Pesan Error UI |
|---|---|---|---|
| `reason` (Report Correction) | `string` | Opsional, trim maks 300 karakter | `"Alasan maksimal 300 karakter."` |

---

## 5. Komponen, Hook & Struktur Folder

```text
components/eval/
  EvaluationSplitPanel.tsx  # Jalur Isi vs Jalur Bahasa + disclaimer estimasi
  AspectScoreList.tsx       # 4 bar aspek dengan tabular-nums
  CorrectionCard.tsx        # Kutipan → saran (+ copy-button) → penjelasan + tombol Lapor
  ReportCorrectionModal.tsx # Adaptasi cards/report-issue untuk lapor koreksi
hooks/use-evaluation.ts     # useAnswerEvaluation (polling 3s), useRetryEvaluation, useReportCorrection
```

---

## 6. Mapping Error → Pesan UI

| Kode Error BE | HTTP | Perilaku & Pesan UI (Bahasa Indonesia) |
|---|---:|---|
| `FORBIDDEN` | 403 | Di mode Simulasi: `"Hasil penilaian akan ditampilkan setelah wawancara selesai."` |
| `NOT_FOUND` | 404 | `"Data penilaian tidak ditemukan."` |
| `QUOTA_EXCEEDED` | 429 | Buka `QuotaExceededModal` + CTA ke `/contoh`. |
| `EVALUATION_INVALID_OUTPUT` | 502 | `"Penilaian belum berhasil diproses. Silakan klik Coba Nilai Ulang."` |

---

## 7. Verification Notes
`hooks/use-evaluation.ts` menyediakan data uji kompatibel `EvaluationDTO` lengkap dengan 4 aspek Isi, 4 aspek Bahasa, dan 2 contoh `CorrectionDTO` berstatus `verified`.

---

## 8. Edge Cases, Checklist & Open Issues
- **Edge Cases:** `originalQuote` panjang tanpa spasi memakai `break-words` agar tidak mendorong lebar kartu di 360px; status error tidak hanya memakai warna (pakai ikon + teks).
- **Checklist Implementasi:**
  - [ ] Polling berhenti saat komponen unmount atau status `ready`/`failed`.
  - [ ] Tidak ada `<button>` di dalam `<button>` pada `CorrectionCard`.
- [ ] Polling `refetchInterval` tetap 3.000 ms dan tidak dipercepat oleh `staleTime`.
- **TS-05 & TS-06 (SELESAI):** HeroUI v3 + `iconoir-react` sudah final (lihat `00_TECH_STACK.md`).

---

## 9. Kontrak DTO Bersama (`types/evaluation.ts`) & Copy Keys

```ts
export interface CorrectionDTO {
  id: string;
  category: "grammar" | "vocabulary" | "naturalness" | "etiquette";
  originalQuote: string;
  suggestedFix: string;
  explanationId: string;
  status: "verified" | "reported";
}

export interface EvaluationDTO {
  answerId: string;
  status: "pending" | "evaluating" | "ready" | "failed";
  isEstimation: true;
  contentEval: {
    score: number;
    aspects: Array<{ key: string; label: string; score: number }>;
    feedbackId: string;
  } | null;
  languageEval: {
    score: number;
    aspects: Array<{ key: string; label: string; score: number }>;
    corrections: CorrectionDTO[];
  } | null;
}
```

| Copy Key | Teks Default (Bahasa Indonesia) |
|---|---|
| `eval.loading.notice` | `"Sedang menilai jawaban Anda (biasanya ≤ 15 detik)..."` |
| `eval.disclaimer` | `"Skor ini adalah estimasi latihan, bukan hasil tes bahasa resmi."` |
| `eval.correction.reportCta` | `"Koreksi ini kurang tepat?"` |
| `eval.correction.reportedBadge` | `"Dilaporkan"` |

---

## 10. Perilaku Responsif & Standardisasi Codebase

| Breakpoint | Perilaku Layout |
|---|---|
| **Mobile (`360–414px`)** | Jalur Isi dan Bahasa dipisah dengan `Tabs` (`direction-aware-tabs`) agar tidak perlu scroll terlalu panjang; `originalQuote` memakai `break-words`. |
| **Tablet (`768px`)** | `Tabs` atau stack 2 kartu; tombol salin & lapor di `CorrectionCard` memakai `flex-wrap gap-2`. |
| **Desktop (`1280px+`)** | Split 2 kolom (`lg:grid-cols-2 gap-6`): Jalur Isi di kiri, Jalur Bahasa + koreksi di kanan. |

- **Standardisasi Codebase:** Pemanggilan API lewat `lib/api-client.ts`; polling berhenti di `ready` atau `failed`; seluruh ikon dari `iconoir-react`.
