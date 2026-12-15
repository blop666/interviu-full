# SRS INT — Frontend
**Modul:** Ruang Wawancara (`INT`) · **Feature PRD:** F-INT-01—09 · **Versi:** 1.0
**Implementation Status:** Pending
**SRS BE terkait:** `docs/srs/be/SRS_INT_BE.md`
**Sumber kebenaran:** `01_PRD.md` §3.6, `00_CODEBASE.md` §7–8, `UNIVERSAL_DESIGN_PLAYBOOK.md` §4.4, §5.2, §7.3

---

## 1. Ringkasan dan Layar

Modul `INT` adalah layar inti **Ruang Wawancara** (`/room/[sessionId]`, kode layar `H5`), tempat pengguna melihat pertanyaan interviewer (didampingi Maskot `MASC` + audio TTS `SPCH` bila aktif), melihat **Jejak Keputusan**, mengirim jawaban teks atau suara secara idempotent, meminta **Kerangka Jawaban** di mode Latihan, serta menghentikan sesi lebih awal untuk laporan parsial.

| Layar | Kode | Rute | Guard Akses | Layout Blueprint |
|---|---|---|---|---|
| Ruang Wawancara | H5 | `/room/[sessionId]` | Wajib login + pemilik sesi | App shell `h-screen overflow-hidden flex` (sidebar progres + stage pertanyaan + composer) |

### Alur UX Utama
```text
Masuk /room/[sessionId]
  → GET /api/sessions/[sessionId]/state (atau POST /start jika masih draft)
  → Maskot tampil + TTS membacakan pertanyaan aktif (bila suara aktif)
  → Pengguna menjawab via VoiceRecorderBar (SPCH) atau ketik langsung di AnswerComposer
  → Opsional (Mode Latihan): klik "Bantu Kerangka Jawaban" → POST /hint
  → Klik "Kirim Jawaban" (+ idempotencyKey) → POST /turns/[turnNo]/answer
  → Mode Latihan: tampilkan panel evaluasi EVAL (polling 3s) | Mode Simulasi: langsung lanjut pertanyaan berikutnya
  → Setelah giliran 6 selesai → arahkan ke /report/[sessionId]
```

---

## 2. Referensi UI Library & Blocks

| Elemen UI | Sumber & Nama Asli di `ui-libbrary/` | Catatan Adaptasi & Sanitasi |
|---|---|---|
| Prompt / Answer Composer | `ui-libbrary/cult-ui/.../ui/prompt-composer.tsx` | **Sangat relevan!** Adaptasi wrapper `rounded-2xl` + `focus-within`, hapus outline ganda `<textarea>`, ganti `lucide-react` → `iconoir-react`, dan lepas `@paper-design/shaders-react` bila memakai `Mascot` `robot-heads` sendiri. |
| Bubble Tanya–Jawab | `ui-libbrary/cult-ui/.../ui/speech-bubble.tsx` & `ui-libbrary/spectrum-ui/.../cards/chat.tsx` | Adaptasi untuk riwayat giliran interviewer vs jawaban user dengan token `DESIGN.md`. |
| Panel Samping / Hint | `ui-libbrary/cult-ui/.../ui/floating-panel.tsx` | Gunakan compound `FloatingPanelRoot/Trigger/Content/Form` (tutup Escape) untuk menampilkan `PracticeHintCard` tanpa mengganggu composer. |
| Kontrol & Dialog | `ui-libbrary/heroui`: `Card`, `ProgressBar`, `Badge`, `Disclosure`, `Button`, `TextArea`, `AlertDialog`, `Alert`, `Skeleton`, `Spinner` | Gunakan compound `<AlertDialog><AlertDialog.Backdrop><AlertDialog.Container><AlertDialog.Dialog>...` HeroUI v3 untuk konfirmasi `StopSessionDialog`. |
| Ikon | `ui-libbrary/iconoir` (`iconoir-react`) | `SendDiagonal`, `Microphone`, `SoundHigh`, `LightBulb`, `Pause`, `NavArrowDown`. |

---

## 3. Functional Requirements

### FR-INT-FE-001: Shell Ruang Wawancara & Progres 6 Giliran (Status: Pending)
- **Feature:** F-INT-01, F-INT-02, F-INT-05, F-INT-08
- **Memakai API:** `API-INT-001` (`POST /start`), `API-INT-002` (`GET /state`)
- **Komponen UI Library:** `Card`, `ProgressBar` (giliran `X dari 6` dengan `tabular-nums`), `Badge` (Mode Simulasi/Latihan + bahasa target), `Disclosure` (Jejak Keputusan), `Button`, `Skeleton`, `Alert`, `speech-bubble`.
- **State UI (5 State Wajib):**
  - *Loading:* `Skeleton` panel pertanyaan + status maskot `thinking`.
  - *Empty:* Jika sesi masih `draft`, otomatis memanggil `useStartInterview`.
  - *Error:* `Alert` dengan tombol `"Muat Ulang State"`.
  - *Disabled:* Kontrol navigasi aman saat transisi giliran.
  - *Success:* Menampilkan pertanyaan aktif, riwayat giliran sebelumnya dalam container scrollable (`.custom-scrollbar`) dengan auto-scroll aman, dan `Disclosure` Jejak Keputusan (`decisionNote`).
- **Query/Mutation:** `useInterviewState(sessionId)` (`staleTime: 10_000`), `useStartInterview(sessionId)` (`retry: 0`).
- **Aksesibilitas:** `aria-live="polite"` saat pertanyaan baru muncul; kontras tenang dan fokus (`UNIVERSAL_DESIGN_PLAYBOOK.md` §4.4).
- **Acceptance:** `AC-INT-FE-001` — Membuka URL `/room/[sessionId]` dari perangkat lain memulihkan giliran terakhir dengan tepat.

### FR-INT-FE-002: Composer Jawaban Teks, Draft Lokal & Anti Double-Submit (Status: Pending)
- **Feature:** F-INT-04
- **Memakai API:** `API-INT-003` (`POST /turns/[turnNo]/answer`)
- **Komponen UI Library:** Adaptasi `prompt-composer` + `TextArea`, `Button`, `Badge`, `Alert`.
- **State UI:**
  - Wrapper `rounded-2xl` dengan `focus-within` (tanpa kotak outline ganda browser pada `<textarea>`).
  - Counter karakter `0 / 4.000` (`tabular-nums`). Jika `< 80` karakter, tampilkan helper peringatan lembut (`"Jawaban cukup singkat, yakin ingin mengirim?"`) tanpa memblokir pengiriman.
  - Draf jawaban disimpan di `localStorage` per `(sessionId, turnNo)` agar aman bila sesi login kedaluwarsa (`SYS`).
  - Setiap percobaan submit menghasilkan `idempotencyKey` UUID yang sama jika terjadi retry jaringan pada jawaban yang sama; tombol kirim `isDisabled` saat mutation berjalan.
- **Query/Mutation:** `useSubmitAnswer(sessionId)` (`retry: 0`, invalidate `queryKeys.session(sessionId)` & `queryKeys.turns(sessionId)`).
- **Catatan kontrak dari BE (`EXEC-008`, `CC-07`):** respons `201` **selalu** berisi `nextTurn: null` + `nextTurnPending: true` - pertanyaan giliran berikutnya dibuat di pekerjaan latar server, bukan di respons. FE **tidak** membaca `nextTurn` dari respons; ia polling `GET /api/sessions/[sessionId]/state` (hook `useInterviewState`, `refetchInterval` ~2 detik) sampai giliran berikutnya muncul. `nextTurnPending` menandakan polling itu harus berjalan.
- **Acceptance:** `AC-INT-FE-002` — Jawaban > 4.000 karakter dicegah; klik ganda tidak mengirim dua kali; draf aman saat 401.

### FR-INT-FE-003: Kerangka Jawaban (Latihan) & Umpan Balik Langsung (Status: Pending)
- **Feature:** F-INT-02, F-INT-07
- **Memakai API:** `API-INT-004` (`POST /turns/[turnNo]/hint`) + polling `EVAL`
- **Komponen UI Library:** `Button`, `Card`, `Chip`, `Skeleton`, `Alert` (atau `floating-panel`).
- **State UI:** Tombol `"Bantu Kerangka Jawaban"` hanya muncul di `mode === 'practice'`. Setelah jawaban terkirim di mode Latihan, tampilkan panel evaluasi (`EVAL`) yang melakukan polling hingga `ready` atau `failed`. Di mode Simulasi, panel evaluasi tidak ditampilkan sampai Laporan akhir.
- **Acceptance:** `AC-INT-FE-003` — Mode Simulasi tidak membocorkan skor/koreksi di tengah wawancara.

### FR-INT-FE-004: Hentikan Sesi Lebih Awal (Status: Pending)
- **Feature:** F-INT-06
- **Memakai API:** `API-INT-005` (`POST /stop`)
- **Komponen UI Library:** `AlertDialog` (konfirmasi hentikan sesi), `Button`.
- **State UI:** Menjelaskan dalam modal: jika sudah ada ≥ 1 jawaban, pengguna diarahkan ke **Laporan Parsial** (`/report/[sessionId]`); jika 0 jawaban, sesi dibatalkan ke `/home`.
- **Acceptance:** `AC-INT-FE-004` — Modal konfirmasi dapat ditutup dengan Escape/Batal; tombol modal memakai `flex flex-wrap gap-2.5`.

---

## 4. Spesifikasi Form & Validasi Client

| Field | Tipe | Aturan Validasi Client | Pesan Error UI |
|---|---|---|---|
| `answerText` | `string` | Trim `1 <= length <= 4.000` karakter; warning lembut bila `< 80` | `"Jawaban tidak boleh kosong dan maksimal 4.000 karakter."` |
| `inputMode` | `enum` | `'text' \| 'voice'` | — |

---

## 5. Komponen, Hook & Struktur Folder

```text
app/(app)/room/[sessionId]/page.tsx
components/interview/
  InterviewRoomShell.tsx    # App shell h-screen + progres 6 giliran + area chat
  QuestionStageCard.tsx     # Pertanyaan aktif, tombol putar TTS, Jejak Keputusan
  AnswerComposer.tsx        # Adaptasi prompt-composer (focus-within, counter, hint, mic)
  PracticeHintCard.tsx      # Kerangka poin dari fakta CV
  StopSessionDialog.tsx     # AlertDialog konfirmasi stop
hooks/use-interview.ts      # useInterviewState, useStartInterview, useSubmitAnswer, useAnswerHint, useStopSession
```

---

## 6. Mapping Error → Pesan UI

| Kode Error BE | HTTP | Perilaku & Pesan UI (Bahasa Indonesia) |
|---|---:|---|
| `VALIDATION_ERROR` | 400 | Tampilkan pesan batas 1–4.000 karakter di bawah composer. |
| `UNAUTHENTICATED` | 401 | Simpan draf lokal, buka `SessionExpiredModal` (`SYS`). |
| `SESSION_STATE_INVALID` | 409 | Sinkronkan ulang `useInterviewState` atau arahkan ke `/report/[sessionId]` bila sudah selesai. |
| `QUOTA_EXCEEDED` | 429 | Buka `QuotaExceededModal` dengan tautan ke `/contoh`. |
| `PROVIDER_UNAVAILABLE` | 502 | `"Pertanyaan berikutnya gagal dimuat sementara. Jawaban Anda sudah tersimpan—klik Coba Lagi."` |

---

## 7. Fixture Stub (bila BE belum `Done`)
`hooks/use-interview.ts` menyediakan fixture `InterviewStateDTO` 6 giliran lengkap dengan `delivery.tone` dan `decisionNote` sesuai `types/interview.ts`.

---

## 8. Edge Cases, Checklist & Open Issues (`[ISI]`)
- **Edge Cases:** Pengguna menekan Enter di `AnswerComposer` (Enter membuat baris baru atau Ctrl+Enter mengirim agar tidak terkirim tak sengaja di mobile); teks panjang/URL di bubble memakai `break-words`.
- **Checklist Implementasi:**
  - [ ] Uji layout `InterviewRoomShell` di 360px dan 1280px (tanpa horizontal scroll).
  - [ ] Pastikan `AnswerComposer` bebas kotak outline ganda browser.
  - [ ] Seluruh ikon dari `iconoir-react`.
- **`[ISI]` TS-05 & TS-06:** Menunggu konfirmasi final HeroUI v3 & `iconoir-react`.

---

## 9. Kontrak DTO Bersama (`types/interview.ts`) & Copy Keys

```ts
export interface InterviewTurnDTO {
  id: string;
  turnNumber: number;
  topicTitle: string;
  questionText: string;
  isFollowUp: boolean;
  delivery: { tone: "warm" | "neutral" | "probing" | "closing" };
  decisionNote: string;
  answer: { id: string; answerText: string; inputMode: "text" | "voice" } | null;
}

export interface InterviewStateDTO {
  sessionId: string;
  status: "draft" | "in_progress" | "completed" | "partial" | "abandoned";
  mode: "simulation" | "practice";
  targetLang: "en-US" | "de-DE" | "ja-JP";
  currentTurn: number;
  totalTurns: 6;
  turns: InterviewTurnDTO[];
}
```

| Copy Key | Teks Default (Bahasa Indonesia) |
|---|---|
| `int.room.progress` | `"Pertanyaan {current} dari 6"` |
| `int.composer.placeholder` | `"Tulis jawaban Anda di sini atau gunakan mikrofon..."` |
| `int.composer.shortWarn` | `"Jawaban cukup singkat (< 80 karakter), yakin ingin mengirim?"` |
| `int.hint.cta` | `"Bantu Kerangka Jawaban"` |
| `int.stop.cta` | `"Akhiri Sesi"` |

---

## 10. Perilaku Responsif & Standardisasi Codebase

| Breakpoint | Perilaku Layout |
|---|---|
| **Mobile (`360–414px`)** | Sidebar progres berubah menjadi header bar ringkas + Maskot `sm` (`72px`) di atas stage pertanyaan; composer sticky di bawah (`pb-safe`). |
| **Tablet (`768px`)** | Stage & composer terpusat `max-w-3xl mx-auto`. |
| **Desktop (`1280px+`)** | `h-screen overflow-hidden flex`: panel kiri `w-72` (Maskot + progres 6 topik + Jejak Keputusan), area utama `flex-1 overflow-y-auto` + composer di bawah. |

- **Standardisasi Codebase:** Pemanggilan API lewat `lib/api-client.ts`; `queryKeys.turns(sessionId)`; seluruh ikon dari `iconoir-react`.
