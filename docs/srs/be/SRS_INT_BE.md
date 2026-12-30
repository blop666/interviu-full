# SRS INT — Backend
**Modul:** Ruang Wawancara (`INT`) · **Feature PRD:** F-INT-01—09 · **Versi:** 1.0
**Implementation Status:** Implemented (Batch 2 - `EXEC-008`; gate 28/28 hijau)
**SRS FE terkait:** `SRS_INT_FE.md`
**Sumber kebenaran:** `01_PRD.md` §3.6 & §9, `00_PROJECT_CONTEXT.md` §5–6, `00_CODEBASE.md` §4 & §12

---

## 1. Ringkasan dan Alur (`WF-INT-001`)

Modul `INT` mengorkestrasi jalannya wawancara **6 giliran** (`turns` 1..6), menghasilkan pertanyaan interviewer sesuai rencana & bahasa target, mendukung pertanyaan lanjutan adaptif (`F-INT-03`), menerima jawaban teks/transkrip secara idempotent, memicu evaluasi asinkron (`EVAL`), menyediakan **Kerangka Jawaban** dari fakta CV di mode Latihan (`F-INT-07`), melanjutkan sesi lintas perangkat (`F-INT-05`), serta menghentikan sesi lebih awal untuk laporan parsial (`F-INT-06`).

```text
POST /api/sessions/[sessionId]/start
  → ubah status draft → in_progress; generate Pertanyaan 1 + delivery.tone
Client mengirim jawaban (POST /api/sessions/[sessionId]/turns/[turnNo]/answer + idempotencyKey)
  → validasi panjang (1..4.000 char) & ownership
  → simpan jawaban di answers; update last_activity_at
  → enqueue/jalankan evaluasi (EVAL) secara asinkron/terkontrol
  → bila turnNo < 6: tentukan apakah perlu follow-up adaptif atau lanjut topik berikutnya → generate Pertanyaan turnNo + 1
  → bila turnNo === 6: tandai sesi siap diselesaikan → completed setelah evaluasi siap
```

---

## 2. Business Rules

### BR-INT-001: Wawancara 6 Giliran *(ex BR-01)*
- Satu sesi wawancara terdiri dari maksimal **6 giliran** (`turn_number` 1..6).

### BR-INT-002: Pertanyaan Lanjutan Adaptif *(ex BR-02)*
- Dalam batas 6 giliran, `Pewawancara` dapat menandai pertanyaan berikutnya sebagai `isFollowUp: true` bila jawaban sebelumnya terlalu singkat atau menyentuh topik relevan yang perlu digali, disertai alasan singkat untuk **Jejak Keputusan** di ruang wawancara (`F-INT-08`).

### BR-INT-003: Mode Simulasi vs Latihan *(ex BR-04)*
- Pada `mode = 'simulation'`, response pengiriman jawaban **tidak menyertakan** hasil evaluasi maupun kerangka jawaban (ditunda sampai Laporan akhir).
- Pada `mode = 'practice'`, FE dapat melakukan polling evaluasi per jawaban dan meminta kerangka jawaban.

### BR-INT-004: Kerangka Jawaban Tanpa Mengarang *(ex BR-10)*
- Fitur `F-INT-07` hanya tersedia di `mode = 'practice'` dan **wajib** menyusun kerangka poin jawaban hanya dari fakta di `profiles` / `documents` pengguna. Dilarang mengarang pengalaman kerja atau proyek fiktif.

### BR-INT-005: Sesi `abandoned` & Lanjut Lintas Perangkat *(ex BR-16)*
- Seluruh state sesi (`status`, `current_turn`, `turns`, `answers`) disimpan di PostgreSQL sehingga pengguna dapat melanjutkan sesi `in_progress` dari perangkat lain (`GET /api/sessions/[sessionId]/state`).
- Sesi `in_progress` yang tidak aktif melebihi ambang **2 jam** sejak `last_activity_at` ditandai `abandoned`.
- **Mekanisme (TS-10): *lazy check*, bukan cron).** Vercel Cron Hobby hanya berjalan 2×/hari — terlalu kasar untuk ambang 2 jam. Penandaan dilakukan saat `GET /api/sessions` (daftar sesi) dibaca: satu query `UPDATE sessions SET status='abandoned' WHERE user_id = ? AND status='in_progress' AND last_activity_at < now() - interval '2 hours'` dijalan **sebelum** query daftar. Update ini idempotent dan berjalan di dalam transaksi.
- `GET /api/sessions/[sessionId]/state` juga menjalankan pengecekan yang sama untuk sesi itu saja, supaya pengguna yang langsung membuka tautan sesi lama melihat status `abandoned` yang benar.
- **Reaper evaluasi (terpisah):** baris `evaluations` yang menggantung pada status `evaluating` dipulihkan oleh reaper yang dipicu polling `GET /api/answers/[answerId]/evaluation` (lihat `SRS_EVAL_BE.md` BR-EVAL-007).
- `last_activity_at` diperbarui pada setiap `POST .../answer`, `GET .../state`, dan `POST .../hint`.

### BR-INT-006: Laporan Parsial *(ex BR-17)*
- Pengguna dapat menghentikan sesi lebih awal (`POST /api/sessions/[sessionId]/stop`). Jika terdapat **≥ 1 jawaban**, status berubah menjadi `partial` dan laporan parsial dapat dibuat. Jika `0` jawaban, status menjadi `abandoned`.

### BR-INT-007: Isyarat Maskot (`delivery.tone`)
- Setiap pertanyaan menyertakan `delivery: { tone: 'warm' | 'neutral' | 'probing' | 'closing' }`. Nilai di luar enum dari LLM dinormalisasi di kode menjadi `'neutral'`.

---

## 3. Validation Rules

### VR-INT-001: Submit Jawaban (`SubmitAnswerRequest`)
- `answerText`: string trim, **1..4.000 karakter** (`BR-14`). (Catatan: peringatan < 80 karakter bersifat warning UX di FE, tetap boleh dikirim bila user mengonfirmasi).
- `inputMode`: `'text' | 'voice'`.
- `idempotencyKey`: string UUID wajib (mencegah duplikasi saat retry/double-click).
- `turnNo`: integer `1..6` dan harus sama dengan `session.current_turn`.

---

## 4. API

### API-INT-001: Mulai Sesi & Ambil Pertanyaan Pertama
- **Method dan route:** `POST /api/sessions/[sessionId]/start`
- **Auth/Role/Ownership:** Wajib login + consent; cek `session.user_id === authorizedUserId`; valid bila `draft` (atau idempotent bila sudah `in_progress` pada turn 1).
- **Response (`200 OK` — `InterviewStateDTO`):**
```json
{
  "data": {
    "sessionId": "uuid",
    "status": "in_progress",
    "mode": "practice",
    "targetLang": "en-US",
    "currentTurn": 1,
    "totalTurns": 6,
    "turns": [
      {
        "id": "uuid",
        "turnNumber": 1,
        "topicTitle": "Perkenalan & Motivasi",
        "questionText": "Could you briefly introduce yourself and why you are interested in this role?",
        "isFollowUp": false,
        "delivery": { "tone": "warm" },
        "decisionNote": "Memulai dengan perkenalan ringan sesuai bobot topik 1 (10%).",
        "answer": null
      }
    ]
  },
  "meta": { "requestId": "req_..." }
}
```
- **Error mapping:** `404 NOT_FOUND`, `409 SESSION_STATE_INVALID`, `429 QUOTA_EXCEEDED`, `502 PROVIDER_UNAVAILABLE`.

### API-INT-002: Ambil State Ruang Wawancara (Resume Lintas Perangkat)
- **Method dan route:** `GET /api/sessions/[sessionId]/state`
- **Auth/Role/Ownership:** Wajib login; cek `session.user_id === authorizedUserId`.
- **Response (`200 OK`):** `InterviewStateDTO` lengkap dengan `turns` dan `answers` yang sudah dikirim.

### API-INT-003: Kirim Jawaban & Dapatkan Pertanyaan Berikutnya
- **Method dan route:** `POST /api/sessions/[sessionId]/turns/[turnNo]/answer`
- **Auth/Role/Ownership:** Wajib login; cek `session.user_id === authorizedUserId`.
- **Request Body (`SubmitAnswerRequest`):**
```json
{
  "answerText": "Hello, I am Rani, a vocational high school student majoring in software engineering...",
  "inputMode": "text",
  "idempotencyKey": "550e8400-e29b-41d4-a716-446655440000"
}
```
- **Response (`201 Created` — `SubmitAnswerResponse`):**
```json
{
  "data": {
    "answerId": "uuid",
    "turnNumber": 1,
    "evaluationStatus": "pending",
    "nextTurn": null,
    "nextTurnPending": true,
    "sessionStatus": "in_progress"
  },
  "meta": { "requestId": "req_..." }
}
```
- **Idempotency:** Jika `idempotencyKey` sama sudah tersimpan pada `(sessionId, turnNo)`, kembalikan hasil yang sama (`200 OK`) tanpa memanggil LLM ulang.
- **Pembuatan pertanyaan berikutnya DI LUAR jalur request.** Pertanyaan giliran berikutnya dibuat di pekerjaan latar (bersamaan dengan penilaian), jadi respons `201` **selalu** berisi `nextTurn: null` dan `nextTurnPending: true`. Klien mengambil pertanyaannya lewat `GET /api/sessions/[sessionId]/state` (polling). *Refinement 15 Des 2026 (`EXEC-008`):* bentuk awal dokumen ini menuliskan objek `nextTurn` terisi; bentuk itu tidak lagi terjadi karena akan menunda respons sampai LLM selesai - bertentangan dengan BR-EVAL-007.
- **Lazy repair.** `GET /api/sessions/[sessionId]/state` memperbaiki sesi yang kehilangan giliran (pekerjaan latar mati). Perbaikan ditunda 90 detik sejak perubahan terakhir pada sesi, supaya tidak menghasilkan pertanyaan ganda selagi polling masih berjalan.
- **Asinkron (BR-EVAL-007):** respons `201` dikirim **segera** dengan `evaluationStatus = 'pending'`; pekerjaan evaluasi dijalankan di luar jalur request lewat Next.js `after()`. Route handler yang memanggil `after()` wajib menetapkan `maxDuration`.
- **Error mapping:** `400 VALIDATION_ERROR`, `409 SESSION_STATE_INVALID`, `429 QUOTA_EXCEEDED`, `502 PROVIDER_UNAVAILABLE`.

### API-INT-004: Kerangka Jawaban dari Fakta CV (Khusus Mode Latihan)
- **Method dan route:** `POST /api/sessions/[sessionId]/turns/[turnNo]/hint`
- **Auth/Role/Ownership:** Wajib login; hanya `mode === 'practice'`.
- **Response (`200 OK`):** `{ "data": { "bulletPoints": ["Sebutkan proyek dashboard React di PKL..."], "basedOnFacts": ["PKL PT Contoh Digital"] }, "meta": { "requestId": "req_..." } }`
- **Error mapping:** `403 FORBIDDEN` (jika `mode === 'simulation'`), `429 QUOTA_EXCEEDED`.

### API-INT-005: Hentikan Sesi Lebih Awal
- **Method dan route:** `POST /api/sessions/[sessionId]/stop`
- **Auth/Role/Ownership:** Wajib login; cek `session.user_id === authorizedUserId`.
- **Response (`200 OK`):** `{ "data": { "sessionId": "uuid", "status": "partial", "answeredCount": 3 }, "meta": { "requestId": "req_..." } }` (atau `"abandoned"` bila `answeredCount === 0`).

### API-INT-006: Revisi Jawaban yang Sudah Terkirim
- **Method dan route:** `POST /api/sessions/[sessionId]/turns/[turnNo]/revise`
- **Auth/Role/Ownership:** Wajib login + consent; cek `session.user_id === authorizedUserId`.
- **Request Body (`SubmitAnswerRequest`):** bentuk sama dengan `API-INT-003`
  (`answerText` 1..4.000 karakter, `inputMode` `text` | `voice`, `idempotencyKey` UUID).
- **Response (`200 OK` — `ReviseAnswerResponse`):**
```json
{
  "data": { "answerId": "uuid", "turnNumber": 2, "evaluationStatus": "pending" },
  "meta": { "requestId": "req_..." }
}
```
- **Aturan:**
  - Hanya untuk sesi `in_progress` atau `partial` yang **sudah punya jawaban** pada giliran tersebut; pertanyaan tanpa jawaban -> `409 SESSION_STATE_INVALID`.
  - Sesi `completed` tidak boleh direvisi karena laporannya sudah final.
  - Jawaban **diganti pada giliran yang sama**; progres sesi tidak mundur dan pertanyaan berikutnya tidak dibuat ulang.
  - Evaluasi lama, hasil pengucapan lama, dan baris laporan sesi lama dihapus supaya tidak ada hasil basi; penilaian dijalankan ulang di luar jalur request (`after()`, BR-EVAL-007).
- **Error mapping:** `400 VALIDATION_ERROR`, `404 NOT_FOUND`, `409 SESSION_STATE_INVALID`.

---

## 5. Functional Requirements

### FR-INT-BE-001: Orkestrasi 6 Giliran & Pertanyaan Adaptif (Status: Implemented - Batch 2)
- **Feature:** F-INT-01, F-INT-02, F-INT-03, F-INT-08 · **Implements:** `API-INT-001`, `API-INT-003`
- **Acceptance:** `AC-INT-BE-001` — Pertanyaan 1–6 tergenerate berurutan dengan `delivery.tone` valid dan `decisionNote`; retry dengan `idempotencyKey` sama tidak menggandakan jawaban.

### FR-INT-BE-002: Resume Lintas Perangkat & Stop Parsial (Status: Implemented - Batch 2)
- **Feature:** F-INT-05, F-INT-06 · **Implements:** `API-INT-002`, `API-INT-005`
- **Acceptance:** `AC-INT-BE-002` — `GET /state` mengembalikan progres terakhir; `stop` dengan ≥ 1 jawaban menghasilkan status `partial`.

### FR-INT-BE-003: Kerangka Jawaban Mode Latihan (Status: Implemented - Batch 2)
- **Feature:** F-INT-07 · **Implements:** `API-INT-004`
- **Acceptance:** `AC-INT-BE-003` — Ditolak `403` di mode Simulasi; di mode Latihan menyertakan `basedOnFacts` dari CV.

---

## 6. Data Model dan Migrasi

| Tabel | Kolom Utama | Index & Constraint |
|---|---|---|
| `turns` | `id` (uuid PK), `session_id` (uuid FK → `sessions.id` ON DELETE CASCADE), `turn_number` (int), `topic_title` (`varchar(120)`), `question_text` (`text`), `is_follow_up` (boolean default false), `delivery_tone` (`varchar(20)` default `'neutral'`), `decision_note` (`text`), `created_at` | Unique index `(session_id, turn_number)` |
| `answers` | `id` (uuid PK), `turn_id` (uuid FK unique → `turns.id` ON DELETE CASCADE), `session_id` (uuid FK → `sessions.id` ON DELETE CASCADE), `user_id` (uuid FK → `users.id` ON DELETE CASCADE), `answer_text` (`text`), `input_mode` (`varchar(10)` enum `text` \| `voice`), `idempotency_key` (`varchar(64)`), `created_at` | Unique index `(session_id, turn_id)`, Unique `(user_id, idempotency_key)` |

---

## 7. Struktur Folder & DTO Bersama

```text
types/interview.ts         # InterviewStateDTO, SubmitAnswerRequest, SubmitAnswerResponse, HintDTO
lib/domain/interview.ts    # validasi panjang jawaban 1..4000, normalisasi delivery.tone
lib/prompts/interviewer.ts
lib/sessions/abandon.ts    # markAbandonedSessions(userId) — lazy check 2 jam
app/api/sessions/[sessionId]/start/route.ts
app/api/sessions/[sessionId]/state/route.ts
app/api/sessions/[sessionId]/turns/[turnNo]/answer/route.ts
app/api/sessions/[sessionId]/turns/[turnNo]/hint/route.ts
app/api/sessions/[sessionId]/stop/route.ts
```

---

## 8. Open Issues dan `[ISI]`
1. **TS-10 (SELESAI):** **Lazy check** saat `GET /api/sessions` (dan `GET .../state`) dengan ambang **2 jam** sejak `last_activity_at`; **bukan** Vercel Cron (Hobby = 2×/hari, terlalu kasar). Reaper `evaluating` dipicu polling `GET /api/answers/[id]/evaluation` bila sudah > 2 menit.
2. **`[ISI]` F-INT-09 (Tingkat Kesulitan Adaptif):** Fitur `Low` (Batch 5 Stretch); belum masuk kontrak MVP.
3. **Catatan skema (TERPENUHI):** kolom `sessions.last_activity_at` dan index `(status, last_activity_at)` **sudah ada** di §6 Data Model modul `PLAN` — tidak perlu kolom baru.
