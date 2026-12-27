# SRS INT — Frontend
**Modul:** Ruang Wawancara (`INT`) · **Feature PRD:** F-INT-01—09 · **Versi:** 1.0
**Implementation Status:** Implemented in the current FE+BE monorepo snapshot (commit `7cac753`)
**SRS BE terkait:** `docs/srs/be/SRS_INT_BE.md`

**Last verified:** 27 December 2026 · typecheck, lint, and 35 test files / 291 tests passed.
**Sumber kebenaran:** `01_PRD.md` §3.6, `00_CODEBASE.md` §7–8, `UNIVERSAL_DESIGN_PLAYBOOK.md` §4.4, §5.2, §7.3

---

## 1. Ringkasan dan Layar

Modul `INT` adalah layar inti **Ruang Wawancara** (`/room/[sessionId]`, kode layar `H5`). Fase aktifnya berjalan sebagai **panggilan video**: interviewer (Maskot `MASC` + audio TTS `SPCH`) memenuhi layar, mikrofon menyala terus-menerus, jawaban suara terkirim otomatis, dan informasi non-video (pertanyaan, jawaban, pengucapan) muncul dalam satu **panel obrolan di kanan bawah**. Modul ini juga menyediakan jalur **Balas lewat Teks** sebagai cadangan bila mikrofon tidak tersedia.

| Layar | Kode | Rute | Guard Akses | Layout Blueprint |
|---|---|---|---|---|
| Ruang Wawancara | H5 | `/room/[sessionId]` | Wajib login + pemilik sesi | Panggilan layar penuh: panggung interviewer (Visi) + bar kontrol bawah (Mic, Speaker, Akhiri) + panel obrolan kanan bawah |

### Alur UX Utama
```text
Masuk /room/[sessionId]
  → GET /api/sessions/[sessionId]/state (atau POST /start jika masih draft)
  → Briefing singkat → hitung mundur → fase aktif (panggilan)
  → Mikrofon menyala otomatis; Visi membacakan pertanyaan (TTS), panel obrolan kanan bawah terbuka
  → Pengguna bicara seperti pada panggilan; panel tetap terbuka untuk melihat jawaban & pengucapan
  → Diam 1.5 detik / 45 detik maksimum → rekaman dipotong → transkrip dikirim OTOMATIS
      (POST /api/speech/transcribe → POST /turns/[turnNo]/answer, idempotencyKey)
  → Visi membacakan pertanyaan berikutnya; panel obrolan menampilkan pertanyaan, jawaban, pengucapan
  → Mikrofon gagal → banner galat + kolom "Balas lewat Teks" di panel obrolan (sesi tetap berjalan)
  → Setelah giliran terakhir selesai → arahkan ke /report/[sessionId]
```

---

## 2. Referensi UI Library & Blocks

| Elemen UI | Sumber & Nama Asli di `ui-libbrary/` | Catatan Adaptasi & Sanitasi |
|---|---|---|
| Prompt / Answer Composer | `ui-libbrary/cult-ui/.../ui/prompt-composer.tsx` | **Sangat relevan!** Adaptasi wrapper `rounded-2xl` + `focus-within`, hapus outline ganda `<textarea>`, ganti `lucide-react` → `iconoir-react`, dan lepas `@paper-design/shaders-react` bila memakai `Mascot` `robot-heads` sendiri. |
| Bubble Tanya–Jawab | `ui-libbrary/cult-ui/.../ui/speech-bubble.tsx` & `ui-libbrary/spectrum-ui/.../cards/chat.tsx` | Adaptasi untuk riwayat giliran interviewer vs jawaban user dengan token `DESIGN.md`. |
| Panel Samping / Hint | `ui-libbrary/cult-ui/.../ui/floating-panel.tsx` | Gunakan compound `FloatingPanelRoot/Trigger/Content/Form` (tutup Escape) untuk menampilkan `PracticeHintCard` tanpa mengganggu composer. |
| Kontrol & Dialog | `ui-libbrary/heroui`: `Card`, `ProgressBar`, `Badge`, `Disclosure`, `Button`, `TextArea`, `AlertDialog`, `Alert`, `Skeleton`, `Spinner` | Gunakan compound `<AlertDialog><AlertDialog.Backdrop><AlertDialog.Container><AlertDialog.Dialog>...` HeroUI v3 untuk konfirmasi `StopSessionDialog`. |
| Tanda Status Agent (Orb) | `components/ui/thinking-orbs.tsx` (`@yogesharc/thinking-orbs`, MIT) | Sphere titik SVG sebagai tanda suara di bawah caption panggung; warna lewat `currentColor` (token `--color-primary`), `prefers-reduced-motion` → diam. Dipetakan dari `MascotAppState`, bukan skor jawaban. |
| Ikon | `ui-libbrary/iconoir` (`iconoir-react`) | `SendDiagonal`, `Microphone`, `SoundHigh`, `LightBulb`, `Pause`, `NavArrowDown`. |
| Panel obrolan Ruang Wawancara | `ui-libbrary/heroui`: `Button` (tombol dengarkan) + shell sendiri `components/interview/RoomChatPanel.tsx` | Dialog non-modal di kanan bawah; isi 3 blok: Pertanyaan, Jawaban kita, Pengucapan. Kolom "Balas lewat Teks" hanya tampil saat mikrofon gagal. |
| Bar kontrol panggilan | `ui-libbrary/heroui`: `Button`, `AlertDialog` | Tombol bulat `size-11` (Mic, Speaker, Akhiri) di atas `border-t` putih; ikon `iconoir-react`. |

---

## 3. Functional Requirements

### FR-INT-FE-001: Shell Ruang Wawancara & Progres 6 Giliran (Status: Implemented)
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

### FR-INT-FE-002: Mode Panggilan Langsung (Mic Permanen, Auto-Submit) & Jalur Cadangan Teks (Status: Implemented)
- **Feature:** F-INT-04
- **Memakai API:** `API-INT-003` (`POST /turns/[turnNo]/answer`)
- **Komponen UI Library:** `Button`, `Badge`, `Alert`, `Skeleton`; tidak ada composer di fase aktif.
- **State UI:**
  - **Tidak ada tombol "Kirim Jawaban" maupun "Rekam Jawaban".** Mikrofon aktif terus-menerus (`getUserMedia` + `MediaRecorder`).
  - **Auto-submit:** jenjang diam `1.5 s` atau durasi maksimum `45 s` memotong rekaman → transkrip dikirim otomatis dengan `inputMode: "voice"` + `idempotencyKey` UUID.
  - Segmen lebih pendek dari `900 ms` dianggap bukan jawaban, diabaikan (tanpa request).
  - Tombol **Mic** mematikan input (audio dibuang, rekaman tidak dipotong); tombol **Speaker** mematikan TTS otomatis interviewer.
  - **Cadangan teks:** bila mikrofon ditolak/tidak didukung, banner galat muncul dengan aksi "Balas lewat Teks" → kolom textarea di panel obrolan (`max 4.000` karakter, counter `tabular-nums`) → submit manual → giliran berikutnya tetap dibacakan TTS.
  - Anti double-submit: satu segmen = satu request; `idempotencyKey` baru dibuat per segmen.
- **Query/Mutation:** `useSubmitAnswer(sessionId)` (`retry: 0`, invalidate `queryKeys.session(sessionId)` & `queryKeys.turns(sessionId)`); hook live: `hooks/use-live-call.ts`; logika potong-segmen murni: `lib/live-audio.ts` (`stepVad`).
- **Acceptance:** `AC-INT-FE-002` — Pengguna tidak pernah menekan tombol kirim; jawaban > 4.000 karakter dicegah di jalur teks; mic mati tidak membocorkan audio.

### FR-INT-FE-003: Kerangka Jawaban (Latihan) & Umpan Balik Langsung (Status: Implemented)
- **Feature:** F-INT-02, F-INT-07
- **Memakai API:** `API-INT-004` (`POST /turns/[turnNo]/hint`) + polling `EVAL`
- **Komponen UI Library:** `Button`, `Chip`, `Skeleton`, `Alert`.
- **State UI:** Skor aspek + koreksi bahasa hanya tampil di Laporan (`/report/[sessionId]`, `EvaluationSplitPanel`). Di `/room` tidak ada permukaan penilaian — panel obrolan hanya berisi Pertanyaan, Jawaban kita, Pengucapan. Mode Simulasi tidak bocorkan skor/koreksi di tengah wawancara.
- **Acceptance:** `AC-INT-FE-003` — Mode Simulasi tidak membocorkan skor/koreksi di tengah wawancara.

### FR-INT-FE-005: Panel Obrolan Ruang Wawancara (Status: Implemented)
- **Feature:** F-INT-01, F-INT-07
- **Komponen UI Library:** `Button` HeroUI v3 (tombol dengarkan), `AlertDialog` (konfirmasi akhiri).
- **State UI:** Satu panel non-modal di kanan bawah (`components/interview/RoomChatPanel.tsx`), dibuka manual lewat tombol `ChatLines` dan otomatis saat Visi mulai bicara / mikrofon gagal. Isi tiga blok:
  - *Pertanyaan:* topik + teks pertanyaan (`aria-live="polite"`) + tombol dengarkan.
  - *Jawaban kita:* jawaban terakhir yang terkirim (suara atau ketik).
  - *Pengucapan:* skor akurasi per kata (dari `TranscribeResponseDTO.pronunciation`).
  - *Balas lewat Teks:* textarea cadangan (`max 4.000` karakter) — hanya tampil saat mikrofon gagal.
- **Acceptance:** `AC-INT-FE-005` — Panggung interviewer tetap kosong dari teks UI; tidak ada pop-up modal di tengah layar.

### FR-INT-FE-004: Hentikan Sesi Lebih Awal (Status: Implemented)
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
components/ui/thinking-orbs.tsx  # Orb tanda status agent (MIT, currentColor)
components/interview/
  RoomChatPanel.tsx         # Panel obrolan kanan bawah (Pertanyaan, Jawaban kita, Pengucapan)
components/mascot/
  VisiMascot.tsx            # Interviewer layar penuh (visi-react, size="full")
hooks/use-interview.ts      # useInterviewState, useStartInterview, useSubmitAnswer, useAnswerHint, useStopSession
hooks/use-live-call.ts      # Mode panggilan: mic + VAD + auto transcribe/submit + TTS otomatis
lib/live-audio.ts           # stepVad murni (ambang RMS, potong diam, batas durasi)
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

## 7. Verification Notes
`hooks/use-interview.ts` menyediakan data uji kompatibel `InterviewStateDTO` 6 giliran lengkap dengan `delivery.tone` dan `decisionNote` sesuai `types/interview.ts`.

---

## 8. Edge Cases, Checklist & Open Issues
- **Edge Cases:**
  - Mikrofon ditolak saat sesi berjalan → banner galat + jalur "Balas lewat Teks"; giliran tetap dapat dijawab manual.
  - Pengguna diam > 45 detik di tengah jawaban → segmen dipotong otomatis dan dikirim, sehingga tidak ada jawaban yang menggantung.
  - Noise latar (> 0,05 RMS) terpotong sebagai jawaban → segmen < 900 ms dibuang, rekaman dilanjutkan.
  - Pengguna mengunci mikrofon di tengah panggilan → giliran berjalan lewat teks tanpa kehilangan sesi.
- **Checklist Implementasi:**
  - [ ] Uji layout panggilan di 360px dan 1280px (tanpa horizontal scroll; bar kontrol tidak wrap).
  - [ ] Pastikan `MediaStream`/`AudioContext` dibersihkan saat keluar dari Room.
  - [ ] Pastikan tidak ada tombol kirim/rekam di fase aktif.
  - [ ] Seluruh ikon dari `iconoir-react`.
- HeroUI v3 dan `iconoir-react` sudah dipakai pada implementasi saat ini.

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
| `int.call.micOn` | `"Matikan Mic"` |
| `int.call.micOff` | `"Aktifkan Mic"` |
| `int.call.speakerOn` | `"Matikan Suara Visi"` |
| `int.call.speakerOff` | `"Aktifkan Suara Visi"` |
| `int.call.textFallback` | `"Balas lewat Teks"` |
| `int.call.micDenied` | `"Izin mikrofon ditolak atau mikrofon tidak tersedia."` |
| `int.composer.placeholder` | `"Ketik jawaban Anda di sini…"` |
| `int.hint.cta` | `"Bantu Kerangka Jawaban"` |
| `int.stop.cta` | `"Akhiri Sesi"` |

---

## 10. Perilaku Responsif & Standardisasi Codebase

| Breakpoint | Perilaku Layout |
|---|---|
| **Mobile (`360–414px`)** | Panggung occupies `100dvh` (tanpa margin shell, `-mx-4 -my-3`); bar atas ringkas (tombol beranda + `Qx/N` + timer); bar kontrol bawah 3 tombol (Mic, Speaker, Akhiri); panel obrolan penuh lebar (`min(360px, 100vw - 2rem)`). |
| **Tablet (`768px`)** | Panggung `100dvh` penuh; semua tombol kontrol tampil; panel obrolan di kanan bawah (non-modal). |
| **Desktop (`1280px+`)** | Panggung `100dvh` penuh (`lg:h-[calc(100dvh-1.5rem)]`), Visi `size="full"` = `clamp(200px, min(56vh, 84vw), 560px)`; bar kontrol terpusat di bawah. |

- **Standardisasi Codebase:** Pemanggilan API lewat `lib/api-client.ts`; `queryKeys.turns(sessionId)`; seluruh ikon dari `iconoir-react`.
