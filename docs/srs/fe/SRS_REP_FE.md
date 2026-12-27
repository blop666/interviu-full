# SRS REP — Frontend
**Modul:** Laporan dan Review (`REP`) · **Feature PRD:** F-REP-01—07 · **Versi:** 1.0
**Implementation Status:** Implemented in the current FE+BE monorepo snapshot (commit `7cac753`)
**SRS BE terkait:** `docs/srs/be/SRS_REP_BE.md`

**Last verified:** 27 December 2026 · typecheck, lint, and 35 test files / 291 tests passed.
**Sumber kebenaran:** `01_PRD.md` §3.10 & §4, `00_CODEBASE.md` §7–8, `UNIVERSAL_DESIGN_PLAYBOOK.md` §6

---

## 1. Ringkasan dan Layar

Modul `REP` menampilkan halaman **Laporan & Review per Jawaban** (`/report/[sessionId]`, kode layar `H6` & `H7`), berisi skor estimasi Isi & Bahasa, ringkasan prioritas perbaikan berbahasa Indonesia, **Kartu Pengucapan** pendamping (dengan tombol `"Dengar contoh"` TTS `SPCH`), **Jejak Keputusan**, serta accordion/tab **Review per Jawaban**.

| Layar | Kode | Rute | Guard Akses | Layout Blueprint |
|---|---|---|---|---|
| Laporan & Review Jawaban | H6, H7 | `/report/[sessionId]` | Wajib login + pemilik sesi | `max-w-5xl mx-auto` (header skor + kartu pengucapan + review 1–6) |

### Alur UX Utama
```text
Masuk /report/[sessionId] (setelah giliran 6 selesai atau stop parsial)
  → GET /api/sessions/[sessionId]/report
  → Tampilkan ReportSummaryHeader (Skor Isi & Bahasa terpisah + disclaimer + badge Parsial jika ada)
  → Tampilkan PronunciationCard (3-5 kata prioritas, pendamping)
  → Tampilkan DecisionTraceSummary (Accordion)
  → Tampilkan TurnsReviewAccordion (Giliran 1..6: transkrip, kata pengucapan interaktif, EvaluationSplitPanel)
```

---

## 2. Referensi UI Library & Blocks

| Elemen UI | Sumber & Nama Asli di `ui-libbrary/` | Catatan Adaptasi & Sanitasi |
|---|---|---|
| Animasi Angka Skor | `ui-libbrary/cult-ui/.../ui/rolling-number.tsx` | Adaptasi `RollingNumber` untuk skor Isi & Bahasa (hormati `prefers-reduced-motion`, wajib `tabular-nums`). |
| Kartu Review Expandable | `ui-libbrary/cult-ui/.../ui/expandable-card.tsx` & `ui-libbrary/heroui`: `Accordion` | Untuk membuka detail Review per Jawaban (`H7`) tanpa memenuhi viewport sekaligus. |
| Komponen Laporan & Feedback | `ui-libbrary/heroui`: `Card`, `Badge`, `Chip`, `ProgressBar`, `Alert`, `Disclosure`, `Popover`, `Tooltip`, `Tabs`, `Skeleton`, `Button`, `Link` | Gunakan `Popover` saat kata pengucapan disentuh untuk detail skor kata. |
| Ikon | `ui-libbrary/iconoir` (`iconoir-react`) | `SoundHigh`, `Bookmark`, `CheckCircle`, `WarningTriangle`, `ArrowLeft`, `Refresh`. |

---

## 3. Functional Requirements

### FR-REP-FE-001: Ringkasan Laporan, Skor Dua Jalur & Banner Parsial (Status: Implemented)
- **Feature:** F-REP-01, F-REP-05, F-REP-06
- **Memakai API:** `API-REP-001` (`GET /api/sessions/[sessionId]/report`)
- **Komponen UI Library:** `Card`, `Badge`, `ProgressBar`, `Alert` (banner `"Laporan Parsial"` bila `isPartial === true`), `Disclosure` (Jejak Keputusan), `Skeleton`, `Button`, plus `rolling-number`.
- **State UI (5 State Wajib):**
  - *Loading:* `Skeleton` 2 kartu skor + daftar prioritas + 3 kartu review.
  - *Empty:* Jika sesi belum memiliki jawaban, arahkan kembali ke `/room/[sessionId]`.
  - *Error:* `Alert` ramah + tombol `"Muat Ulang Laporan"`.
  - *Disabled:* Tombol aksi dinonaktifkan saat navigasi/TTS loading.
  - *Success:* Tampilkan skor Isi & Bahasa (`tabular-nums`), disclaimer estimasi, 2–3 prioritas perbaikan berbahasa Indonesia, dan `Disclosure` Jejak Keputusan.
- **Query/Mutation:** `useSessionReport(sessionId)` (`staleTime: 60_000`).
- **Acceptance:** `AC-REP-FE-001` — Tidak ada klaim CEFR/JLPT; skor Isi dan Bahasa terpisah jelas.

### FR-REP-FE-002: Kartu Pengucapan Pendamping & Review per Kata (Status: Implemented)
- **Feature:** F-REP-03, F-REP-04
- **Memakai API:** `API-REP-001` + `API-SPCH-002` (`Dengar contoh`)
- **Komponen UI Library:** `Card`, `Chip`, `Badge`, `Popover`, `Button`.
- **State UI:**
  - Bila `pronunciationCard.available === false` (sesi teks penuh), tampilkan catatan netral bahwa pengucapan tidak dinilai karena sesi memakai teks.
  - Bila tersedia, tampilkan **3–5 kata prioritas** (bukan fokus angka skor). Di Review per Jawaban, tiap kata pada transkrip diberi tanda `baik` / `perlu dilatih` (ikon + teks, bukan warna saja), tombol `"Dengar contoh"` memutar suara model TTS (bukan rekaman user), dan metrik `not_available` (prosody `de-DE`/`ja-JP`) ditandai jujur.
- **Acceptance:** `AC-REP-FE-002` — Kata pengucapan mudah disentuh di mobile (target ≥ 44 px) dan tidak ada klaim prosody palsu untuk non-Inggris.

### FR-REP-FE-003: Review per Jawaban (Status: Implemented)
- **Feature:** F-REP-02
- **Memakai API:** `API-REP-001`
- **Komponen UI Library:** `Accordion` / `Tabs` (Giliran 1–6), `EvaluationSplitPanel` (`EVAL`), `Button`, `Link`.
- **State UI:** Setiap giliran menampilkan pertanyaan, jawaban user, evaluasi dua jalur, koreksi terverifikasi, dan detail pengucapan. Footer menyediakan tombol `"Kembali ke Beranda"` (`/home`) dan `"Latihan Lagi"` (`/setup`).
- **Acceptance:** `AC-REP-FE-003` — Pengguna dapat memeriksa setiap giliran, membaca kutipan → koreksi → penjelasan Indonesia, dan melaporkan koreksi bila kurang tepat.

---

## 4. Komponen, Hook & Struktur Folder

```text
app/(app)/report/[sessionId]/page.tsx
components/report/
  ReportDashboardView.tsx   # Satu-satunya isi /report (identitas sesi + skor + ringkasan
                            # + kurva per giliran + skill + umpan balik + langkah berikutnya
                            # + Accordion "Review per Giliran")
components/eval/
  EvaluationSplitPanel.tsx  # Jalur Isi vs Bahasa + koreksi + modal "Koreksi ini kurang tepat?"
hooks/use-report.ts         # useSessionReport
lib/demo/stub-report.ts     # buildStubReport(session) — fixture laporan PER SESI
lib/demo/stub-sessions.ts   # Daftar sesi stub (sumber tunggal)
```

---

## 5. Mapping Error → Pesan UI

| Kode Error BE | HTTP | Perilaku & Pesan UI (Bahasa Indonesia) |
|---|---:|---|
| `NOT_FOUND` | 404 | `"Laporan tidak ditemukan."` + tombol ke `/home`. |
| `SESSION_STATE_INVALID` | 409 | `"Wawancara belum memiliki jawaban yang cukup untuk dilaporkan."` |
| `PROVIDER_UNAVAILABLE` | 502 | `"Gagal menyusun ringkasan laporan. Silakan klik Coba Lagi."` |

---

## 6. Verification Notes
`lib/demo/stub-report.ts` menyediakan data uji kompatibel `ReportDTO` **per sesi** (`buildStubReport(session)`): skor sesi jadi patokan, tiap giliran punya variasi sendiri sehingga rata-rata giliran kembali ke skor sesi, dilengkapi `pronunciationCard` + `decisionTrace` sesuai `types/report.ts`. Daftar sesi stub tempat sumbernya ada di `lib/demo/stub-sessions.ts`.

---

## 7. Edge Cases, Checklist & Open Issues
- **Edge Cases:** Laporan parsial hanya menampilkan giliran yang sudah dijawab; tombol `"Dengar contoh"` dibatasi rate limit sehingga menampilkan toast/alert bila terlalu cepat diklik berulang.
- **Checklist Implementasi:**
  - [ ] Kata interaktif di transkrip tidak memakai nested `<button>`.
  - [ ] Tombol aksi footer (`Kembali ke Beranda`, `Latihan Lagi`) memakai `flex flex-col sm:flex-row flex-wrap gap-2.5` (anti-overlap).
  - [ ] Seluruh ikon berasal dari `iconoir-react`.
- HeroUI v3 dan `iconoir-react` sudah dipakai pada implementasi saat ini.

---

## 8. Kontrak DTO Bersama (`types/report.ts`) & Copy Keys

```ts
export interface PronunciationWordDTO {
  word: string;
  accuracyScore: number;
  status: "good" | "needs_practice";
}

export interface ReportDTO {
  sessionId: string;
  status: "completed" | "partial";
  isPartial: boolean;
  isEstimation: true;
  targetLang: "en-US" | "de-DE" | "ja-JP";
  mode: "simulation" | "practice";
  contentScore: number;
  languageScore: number;
  summaryId: string;
  topPriorities: string[];
  pronunciationCard: {
    available: boolean;
    priorityWords: PronunciationWordDTO[];
    noteId: string;
  };
  decisionTrace: {
    turnsEvaluated: number;
    verifiedCorrectionsCount: number;
    droppedCorrectionsCount: number;
    notesUpdatedCount: number;
  };
  turnsReview: Array<{
    turnNumber: number;
    topicTitle: string;
    questionText: string;
    answerText: string;
    inputMode: "text" | "voice";
    evaluation: unknown;
    pronunciation?: {
      available: boolean;
      prosodyStatus: "available" | "not_available";
      words: PronunciationWordDTO[];
    };
  }>;
  createdAt: string;
}
```

| Copy Key | Teks Default (Bahasa Indonesia) |
|---|---|
| `rep.header.partialBadge` | `"Laporan Parsial"` |
| `rep.score.disclaimer` | `"Skor estimasi latihan — bukan penyetaraan tes resmi (CEFR/JLPT)."` |
| `rep.pronunciation.title` | `"Pengucapan (Pendamping)"` |
| `rep.pronunciation.listenCta` | `"Dengar contoh"` |

---

## 9. Perilaku Responsif & Standardisasi Codebase

| Breakpoint | Perilaku Layout |
|---|---|
| **Mobile (`360–414px`)** | Kartu skor Isi & Bahasa bertumpuk 1 kolom; tombol footer `flex-col gap-2.5` (anti-overlap). |
| **Tablet (`768px`)** | Kartu skor 2 kolom (`grid-cols-2`); tombol footer `flex-row flex-wrap`. |
| **Desktop (`1280px+`)** | `max-w-5xl mx-auto` dengan 2 kolom skor + ringkasan prioritas di atas, accordion review di bawah. |

- **Standardisasi Codebase:** Pemanggilan API lewat `lib/api-client.ts`; `queryKeys.report(sessionId)`; seluruh ikon dari `iconoir-react`.
