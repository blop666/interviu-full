# SRS INT — Frontend
**Modul:** Ruang Wawancara (`INT`) · **Feature PRD:** F-INT-01—09 · **Versi:** 1.0
**Implementation Status:** Pending
**SRS BE terkait:** `SRS_INT_BE.md`
**Sumber kebenaran:** `01_PRD.md` §3.6, `00_CODEBASE.md` §7–8, `UNIVERSAL_DESIGN_PLAYBOOK.md` §4.4, §5.2, §7.3

---

## 1. Ringkasan dan Layar

Modul `INT` adalah layar inti **Ruang Wawancara** (`/room/[sessionId]`, `H5`), tempat pengguna melihat pertanyaan interviewer (didampingi Maskot `MASC` + audio TTS `SPCH` bila aktif), melihat **Jejak Keputusan**, mengirim jawaban teks atau suara, meminta kerangka jawaban di mode Latihan, serta menghentikan sesi lebih awal.

| Layar | Kode | Rute | Guard Akses |
|---|---|---|---|
| Ruang Wawancara | H5 | `/room/[sessionId]` | Wajib login + pemilik sesi |

---

## 2. Functional Requirements

### FR-INT-FE-001: Shell Ruang Wawancara & Progres 6 Giliran (Status: Pending)
- **Feature:** F-INT-01, F-INT-02, F-INT-05, F-INT-08
- **Memakai API:** `API-INT-001` (`POST /start`), `API-INT-002` (`GET /state`)
- **Komponen UI Library:** `Card`, `ProgressBar` (giliran `X dari 6` dengan `tabular-nums`), `Badge` (Mode Simulasi/Latihan + bahasa target), `Disclosure` (Jejak Keputusan), `Button`, `Skeleton`, `Alert`.
- **State:**
  - *Loading:* `Skeleton` panel pertanyaan + status maskot `thinking`.
  - *Error:* `Alert` dengan tombol `"Muat Ulang State"`.
  - *Success:* Menampilkan pertanyaan aktif, riwayat giliran sebelumnya dalam container scrollable (`.custom-scrollbar`), dan `Disclosure` Jejak Keputusan (`decisionNote`).
- **Query/Mutation:** `useInterviewState(sessionId)` (`staleTime: 10_000`), `useStartInterview(sessionId)`.
- **Aksesibilitas:** Kontras tenang/fokus; `aria-live="polite"` saat pertanyaan baru muncul.
- **Acceptance:** `AC-INT-FE-001` — Membuka URL `/room/[sessionId]` dari perangkat lain memulihkan giliran terakhir dengan tepat.

### FR-INT-FE-002: Composer Jawaban Teks, Draft Lokal & Anti Double-Submit (Status: Pending)
- **Feature:** F-INT-04
- **Memakai API:** `API-INT-003` (`POST /turns/[turnNo]/answer`)
- **Komponen UI Library:** `TextArea`, `Button`, `Badge`, `Alert`.
- **State:**
  - Composer memakai wrapper `rounded-2xl` dengan `focus-within` (tanpa outline ganda bawaan browser pada `<textarea>`, sesuai `UNIVERSAL_DESIGN_PLAYBOOK.md` §5.2).
  - Counter karakter `0 / 4.000` (`tabular-nums`). Jika `< 80` karakter, tampilkan helper peringatan lembut (`"Jawaban cukup singkat, yakin ingin mengirim?"`) tanpa memblokir pengiriman.
  - Draf jawaban disimpan sementara di `sessionStorage`/`localStorage` per `(sessionId, turnNo)` sehingga tidak hilang bila sesi login kedaluwarsa (`SYS`).
  - Setiap submit menghasilkan `idempotencyKey` baru per percobaan; tombol kirim `isDisabled` saat mutation berjalan.
- **Query/Mutation:** `useSubmitAnswer(sessionId)` (`retry: 0`, invalidate `queryKeys.session(sessionId)` & `queryKeys.turns(sessionId)`).
- **Acceptance:** `AC-INT-FE-002` — Jawaban > 4.000 karakter dicegah; klik ganda tidak mengirim dua kali; draf aman saat 401.

### FR-INT-FE-003: Kerangka Jawaban (Latihan) & Umpan Balik Langsung (Status: Pending)
- **Feature:** F-INT-02, F-INT-07
- **Memakai API:** `API-INT-004` (`POST /turns/[turnNo]/hint`) + polling `EVAL`
- **Komponen UI Library:** `Button`, `Card`, `Chip`, `Skeleton`, `Alert`.
- **State:** Tombol `"Bantu Kerangka Jawaban"` hanya muncul di `mode === 'practice'`. Setelah jawaban terkirim di mode Latihan, tampilkan panel evaluasi (`EVAL`) yang melakukan polling hingga `ready` atau `failed` sebelum atau sambil lanjut ke giliran berikutnya. Di mode Simulasi, panel evaluasi tidak ditampilkan sampai Laporan akhir.
- **Acceptance:** `AC-INT-FE-003` — Mode Simulasi tidak membocorkan skor/koreksi di tengah wawancara.

### FR-INT-FE-004: Hentikan Sesi Lebih Awal (Status: Pending)
- **Feature:** F-INT-06
- **Memakai API:** `API-INT-005` (`POST /stop`)
- **Komponen UI Library:** `AlertDialog` (konfirmasi hentikan sesi), `Button`.
- **State:** Menjelaskan dalam modal konfirmasi: jika sudah ada ≥ 1 jawaban, pengguna akan diarahkan ke **Laporan Parsial** (`/report/[sessionId]`); jika 0 jawaban, sesi dibatalkan ke `/home`.
- **Acceptance:** `AC-INT-FE-004` — Modal konfirmasi dapat ditutup dengan Escape/Batal; tombol modal memakai flex anti-overlap.

---

## 3. Komponen, Hook & Struktur Folder

```text
app/(app)/room/[sessionId]/page.tsx
components/interview/
  InterviewRoomShell.tsx    # Layout sidebar/header progres + area pertanyaan + composer
  QuestionStageCard.tsx     # Pertanyaan aktif, tombol putar TTS, Jejak Keputusan
  AnswerComposer.tsx        # Textarea focus-within, tombol mic/teks, counter, hint button
  PracticeHintCard.tsx      # Kerangka poin dari fakta CV
  StopSessionDialog.tsx     # AlertDialog konfirmasi stop
hooks/use-interview.ts      # useInterviewState, useStartInterview, useSubmitAnswer, useAnswerHint, useStopSession
```

---

## 4. Mapping Error → Pesan UI

| Kode Error BE | HTTP | Perilaku & Pesan UI (Bahasa Indonesia) |
|---|---:|---|
| `VALIDATION_ERROR` | 400 | Tampilkan pesan batas 1–4.000 karakter di bawah composer. |
| `UNAUTHENTICATED` | 401 | Simpan draf lokal, buka `SessionExpiredModal` (`SYS`). |
| `SESSION_STATE_INVALID` | 409 | Sinkronkan ulang `useInterviewState` atau arahkan ke `/report/[sessionId]` bila sudah selesai. |
| `QUOTA_EXCEEDED` | 429 | Tampilkan banner kuota habis dengan tombol ke `/contoh`. |
| `PROVIDER_UNAVAILABLE` | 502 | `"Pertanyaan berikutnya gagal dimuat sementara. Jawaban Anda sudah tersimpan—klik Coba Lagi."` |

---

## 5. Fixture Stub (bila BE belum `Done`)
`hooks/use-interview.ts` menyediakan fixture `InterviewStateDTO` 6 giliran sesuai `types/interview.ts`.

---

## 6. Checklist Implementasi & Open Issues (`[ISI]`)
- [ ] Uji layout `InterviewRoomShell` di 360px dan 1280px (tanpa horizontal scroll).
- [ ] Pastikan `AnswerComposer` bebas kotak outline ganda browser.
- **`[ISI]` TS-05 & TS-06:** Menunggu konfirmasi final HeroUI v3 & `iconoir-react`.
