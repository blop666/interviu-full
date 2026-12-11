# SRS EVAL — Frontend
**Modul:** Penilaian (`EVAL`) · **Feature PRD:** F-EVAL-01—08 · **Versi:** 1.0
**Implementation Status:** Pending
**SRS BE terkait:** `SRS_EVAL_BE.md`
**Sumber kebenaran:** `01_PRD.md` §3.9, `00_TECH_STACK.md` §5 (Polling), `00_CODEBASE.md` §7–8

---

## 1. Ringkasan dan Layar

Modul `EVAL` bersifat tertanam (*embedded*) di **Ruang Wawancara** (`H5`, khusus mode Latihan) dan di **Laporan & Review per Jawaban** (`H6`, `H7`). Komponen menampilkan dua jalur terpisah (**Isi** dan **Bahasa**), label disclaimer skor estimasi, kutipan koreksi terverifikasi, serta tombol `"Koreksi ini kurang tepat?"`.

| Layar | Kode | Rute | Guard Akses |
|---|---|---|---|
| Ruang Wawancara (Mode Latihan) | H5 | `/room/[sessionId]` | Wajib login + pemilik sesi |
| Review Jawaban di Laporan | H7 | `/report/[sessionId]` | Wajib login + pemilik sesi |

---

## 2. Functional Requirements

### FR-EVAL-FE-001: Polling Status Evaluasi Asinkron (Status: Pending)
- **Feature:** F-EVAL-05
- **Memakai API:** `API-EVAL-001` (`GET /api/answers/[answerId]/evaluation`), `API-EVAL-002` (`POST /retry`)
- **Komponen UI Library:** `Card`, `Skeleton`, `Spinner`, `Alert`, `Button`, `Badge`.
- **State:**
  - *Pending / Evaluating:* `Skeleton` 2 kartu (Isi & Bahasa) + teks jujur `"Sedang menilai jawaban Anda (biasanya ≤ 15 detik)..."`. Polling tiap **3.000 ms** (`refetchInterval`) dan **berhenti otomatis** saat `status === 'ready' || status === 'failed'`.
  - *Failed:* `Alert` ramah + tombol `"Coba Nilai Ulang"` (`useRetryEvaluation`).
  - *Success:* Render `EvaluationSplitPanel` (Isi vs Bahasa).
- **Query/Mutation:** `useAnswerEvaluation(answerId)` (`staleTime: 0` saat proses), `useRetryEvaluation(answerId)`.
- **Acceptance:** `AC-EVAL-FE-001` — Polling berhenti seketika pada status terminal; tombol retry memicu evaluasi ulang tanpa duplikasi.

### FR-EVAL-FE-002: Tampilan Dua Jalur Terpisah (Isi & Bahasa) + Disclaimer (Status: Pending)
- **Feature:** F-EVAL-01, F-EVAL-02, F-EVAL-04, F-EVAL-06
- **Memakai API:** `API-EVAL-001`
- **Komponen UI Library:** `Card`, `Tabs` (di mobile untuk berpindah Isi / Bahasa atau stack vertikal), `ProgressBar`, `Badge`, `Tooltip` / `Description`.
- **State:** Menampilkan skor estimasi (`tabular-nums`), rincian 4 aspek masing-masing jalur, saran berbahasa Indonesia, dan badge/catatan wajib: `"Skor ini adalah estimasi latihan, bukan hasil tes bahasa resmi."`
- **Acceptance:** `AC-EVAL-FE-002` — Jalur Isi dan Bahasa selalu terpisah jelas; disclaimer terlihat di setiap tampilan skor.

### FR-EVAL-FE-003: Kartu Koreksi Terverifikasi & Tombol Lapor (Status: Pending)
- **Feature:** F-EVAL-03, F-EVAL-07
- **Memakai API:** `API-EVAL-003` (`POST /api/corrections/[correctionId]/report`)
- **Komponen UI Library:** `Card`, `Badge`, `Button`, `Modal` / `Popover` (opsional isi alasan singkat), `Alert`.
- **State:**
  - Menampilkan `originalQuote` → `suggestedFix` → `explanationId` (Bahasa Indonesia).
  - Tombol `"Koreksi ini kurang tepat?"` disabled dan berubah menjadi badge `"Dilaporkan"` setelah `status === 'reported'`.
- **Query/Mutation:** `useReportCorrection()`.
- **Acceptance:** `AC-EVAL-FE-003` — Pengguna dapat melaporkan koreksi yang dirasa keliru dan status langsung ter-update.

---

## 3. Komponen, Hook & Struktur Folder

```text
components/eval/
  EvaluationSplitPanel.tsx  # Jalur Isi vs Jalur Bahasa + disclaimer estimasi
  AspectScoreList.tsx       # 4 bar aspek dengan tabular-nums
  CorrectionCard.tsx        # Kutipan → saran → penjelasan + tombol Lapor
hooks/use-evaluation.ts     # useAnswerEvaluation (polling 3s), useRetryEvaluation, useReportCorrection
```

---

## 4. Mapping Error → Pesan UI

| Kode Error BE | HTTP | Perilaku & Pesan UI (Bahasa Indonesia) |
|---|---:|---|
| `FORBIDDEN` | 403 | Di mode Simulasi: `"Hasil penilaian akan ditampilkan setelah wawancara selesai."` |
| `NOT_FOUND` | 404 | `"Data penilaian tidak ditemukan."` |
| `QUOTA_EXCEEDED` | 429 | Banner kuota habis + CTA ke `/contoh`. |
| `EVALUATION_INVALID_OUTPUT` | 502 | `"Penilaian belum berhasil diproses. Silakan klik Coba Nilai Ulang."` |

---

## 5. Fixture Stub (bila BE belum `Done`)
`hooks/use-evaluation.ts` menyediakan fixture `EvaluationDTO` lengkap dengan 2 contoh `CorrectionDTO` berstatus `verified`.

---

## 6. Checklist Implementasi & Open Issues (`[ISI]`)
- [ ] Pastikan polling berhenti saat unmount atau saat status `ready`/`failed`.
- [ ] Pastikan `originalQuote` panjang memakai `break-words` agar tidak overflow di 360px.
- **`[ISI]` TS-05 & TS-06:** Menunggu konfirmasi final HeroUI v3 & `iconoir-react`.
