# SRS EVAL — Backend
**Modul:** Penilaian (`EVAL`) · **Feature PRD:** F-EVAL-01—08 · **Versi:** 1.0
**Implementation Status:** Implemented (Batch 2 - `EXEC-008`; gate 28/28 hijau)
**SRS FE terkait:** `SRS_EVAL_FE.md`
**Sumber kebenaran:** `01_PRD.md` §3.9 & §9, `00_PROJECT_CONTEXT.md` §5–6, `00_CODEBASE.md` §4 & §9

---

## 1. Ringkasan dan Alur (`WF-EVAL-001`)

Modul `EVAL` menjalankan evaluasi dua jalur secara paralel (**Isi** dan **Bahasa**), memverifikasi kutipan koreksi terhadap teks jawaban asli di **kode** (`lib/verification`), menghitung skor berbobot di **kode** (`lib/scoring`), memvalidasi keluaran skema LLM (maksimal 1x retry), serta menangani pelaporan koreksi oleh pengguna (`"Koreksi ini kurang tepat?"`).

```text
Answer tersimpan (status = 'pending')
  → respons 201 dikirim ke FE (dengan evaluationStatus = 'pending')
  → Next.js after() menjalankan evaluasi di luar jalur request:
      1. ubah status → 'evaluating'
      2. panggil paralel via LLMProvider:
          - Evaluator Isi (4 aspek: relevansi, kedalaman, struktur, bukti fakta)
          - Evaluator Bahasa (4 aspek: tata bahasa, kosakata, kewajaran, etiket + koreksi bersertakan kutipan)
      3. validasi JSON schema masing-masing (retry 1x bila gagal; gagal lagi → status 'failed', code EVALUATION_INVALID_OUTPUT)
      4. verifikasi kutipan (lib/verification/quote.ts):
          - cek apakah originalQuote benar-benar ada di answerText (case/whitespace-normalized)
          - jika terbukti → status 'verified'
          - jika tidak terbukti → status 'dropped' (TIDAK pernah dikirim ke user sebagai koreksi!)
      5. hitung skor Isi & Bahasa di kode (lib/scoring/calculator.ts)
      6. simpan ke tabel evaluations & corrections; ubah status → 'ready'
  → reaper: bila status masih 'evaluating' > 2 menit saat FE polling, evaluasi diulang (idempoten)
```

---

## 2. Business Rules

### BR-EVAL-001: Bahasa Koreksi & Penjelasan *(ex BR-06)*
- Seluruh penjelasan kesalahan, saran perbaikan, dan ringkasan **wajib berbahasa Indonesia** dengan nada ramah dan konstruktif; kutipan (`originalQuote`) dan saran ungkapan (`suggestedFix`) tetap dalam bahasa target (`en-US`, `de-DE`, `ja-JP`).

### BR-EVAL-002: Skor Dihitung di Kode *(ex BR-07)*
- LLM hanya menghasilkan sub-skor mentah per aspek (`1..5` atau `0..100`). Perhitungan rata-rata aspek, skala `0..100`, dan agregasi skor sesi berbobot topik (`[0.10, 0.20, 0.20, 0.20, 0.15, 0.15]`) **wajib dilakukan di kode** (`lib/scoring/calculator.ts`).

### BR-EVAL-003: Disclaimer Skor Estimasi *(ex BR-08)*
- Skor selalu berlabel estimasi latihan dan dilarang menyetarakan dengan skor resmi (CEFR, IELTS, TOEFL, TestDaF, JLPT).

### BR-EVAL-004: Verifikasi Kutipan Koreksi *(ex BR-09, CP-01)*
- Setiap item koreksi dari Evaluator Bahasa wajib dicek di `lib/verification/quote.ts` terhadap `answer.answer_text`.
- Koreksi dengan kutipan yang tidak ditemukan di jawaban asli ditandai `status = 'dropped'` di DB (untuk audit metrik ≥ 95%) dan **tidak pernah ditampilkan** ke pengguna.

### BR-EVAL-005: Validasi Skema & Ulang Satu Kali (`F-EVAL-05`)
- Jika JSON keluaran LLM tidak memenuhi skema, gateway mengulang tepat **1 kali**. Jika masih gagal, evaluasi ditandai `failed` dengan `error_code = 'EVALUATION_INVALID_OUTPUT'`.

### BR-EVAL-006: Larangan Inferensi Demografi & Kepribadian (`F-EVAL-08`)
- Prompt evaluator melarang keras penilaian usia, gender, suku, aksen etnis, atau sifat kepribadian pengguna.

### BR-EVAL-007: Evaluasi Asinkron dengan `after()` dan Reaper
- Evaluasi **tidak boleh** dijalankan blocking di dalam handler `POST /api/sessions/[sessionId]/turns/[turnNo]/answer`; batas durasi fungsi serverless Vercel terlalu pendek untuk menjamin p95 ≤ 15 detik.
- Setelah jawaban tersimpan dan respons dikirim, pekerjaan evaluasi dijalankan lewat **Next.js `after()`** (background work setelah response terkirim) sehingga tidak ada message queue eksternal yang perlu disiapkan.
- Route handler yang menjalankan `after()` **wajib** menetapkan `maxDuration`, dan `after()` **wajib** dibungkus penanganan galat sendiri (rejection `after()` tidak boleh menggagalkan respons yang sudah terkirim).
- **Reaper:** bila proses background mati (instance di-restart), baris `evaluations` menggantung pada status `evaluating`. Polling FE `GET /api/answers/[id]/evaluation` menjadi pemicu reaper: bila `status === 'evaluating'` dan `updated_at` sudah lebih dari **2 menit**, evaluasi diulang secara idempoten — bukan mengembalikan error ke pengguna.
- Status `pending` → `evaluating` → `ready` / `failed` tetap sama; FE tidak perlu mengetahui mekanisme internalnya.

---

## 3. Validation Rules

### VR-EVAL-001: Report Correction (`ReportCorrectionRequest`)
- `reason`: string trim opsional, maks 300 karakter.

---

## 4. API

### API-EVAL-001: Ambil Status & Hasil Evaluasi Jawaban
- **Method dan route:** `GET /api/answers/[answerId]/evaluation`
- **Auth/Role/Ownership:** Wajib login; cek `answer.user_id === authorizedUserId`.
- **Response (`200 OK` — `EvaluationDTO`):**
```json
{
  "data": {
    "answerId": "uuid",
    "status": "ready",
    "isEstimation": true,
    "contentEval": {
      "score": 78,
      "aspects": [
        { "key": "relevance", "label": "Relevansi", "score": 80 },
        { "key": "depth", "label": "Kedalaman", "score": 75 },
        { "key": "structure", "label": "Struktur", "score": 78 },
        { "key": "evidence", "label": "Bukti Nyata", "score": 79 }
      ],
      "feedbackId": "Jawaban sudah relevan dengan pertanyaan, tambahkan hasil terukur dari proyek Anda."
    },
    "languageEval": {
      "score": 74,
      "aspects": [
        { "key": "grammar", "label": "Tata Bahasa", "score": 72 },
        { "key": "vocabulary", "label": "Kosakata", "score": 76 },
        { "key": "naturalness", "label": "Kewajaran", "score": 74 },
        { "key": "etiquette", "label": "Etiket", "score": 74 }
      ],
      "corrections": [
        {
          "id": "uuid",
          "category": "grammar",
          "originalQuote": "I work on React project last year",
          "suggestedFix": "I worked on a React project last year",
          "explanationId": "Karena kejadiannya tahun lalu, gunakan past tense (worked) dan artikel 'a'.",
          "status": "verified"
        }
      ]
    }
  },
  "meta": { "requestId": "req_..." }
}
```
- **Response saat proses (`status: "pending" | "evaluating"`):** field `contentEval` dan `languageEval` bernilai `null`.
- **Response saat `mode === 'simulation'` dan sesi masih `in_progress`:** `403 FORBIDDEN` (skor & koreksi ditahan hingga sesi selesai/dihentikan).

### API-EVAL-002: Coba Ulang Evaluasi yang Gagal
- **Method dan route:** `POST /api/answers/[answerId]/evaluation/retry`
- **Auth/Role/Ownership:** Wajib login; cek ownership; hanya valid bila `evaluation.status === 'failed'`.
- **Response (`202 Accepted`):** `{ "data": { "answerId": "uuid", "status": "evaluating" }, "meta": { "requestId": "req_..." } }`
- **Error mapping:** `409 SESSION_STATE_INVALID`, `429 QUOTA_EXCEEDED`.

### API-EVAL-003: Laporkan Koreksi Kurang Tepat (`F-EVAL-07`)
- **Method dan route:** `POST /api/corrections/[correctionId]/report`
- **Auth/Role/Ownership:** Wajib login; cek kepemilikan lewat `answer.user_id === authorizedUserId`.
- **Request Body:** `{ "reason"?: "Konteks kalimat saya sudah benar." }`
- **Response (`200 OK`):** `{ "data": { "id": "uuid", "status": "reported" }, "meta": { "requestId": "req_..." } }`

---

## 5. Functional Requirements

### FR-EVAL-BE-001: Evaluasi Dua Jalur Paralel & Skor di Kode (Status: Implemented - Batch 2)
- **Feature:** F-EVAL-01, F-EVAL-02, F-EVAL-04, F-EVAL-06, F-EVAL-08 · **Implements:** `API-EVAL-001`
- **Acceptance:** `AC-EVAL-BE-001` — Skor aspek dihitung ulang di `lib/scoring/calculator.ts`; di mode Simulasi, endpoint menolak akses sebelum sesi selesai.

### FR-EVAL-BE-002: Verifikasi Kutipan & Filter `dropped` (Status: Implemented - Batch 2)
- **Feature:** F-EVAL-03 · **Implements:** `lib/verification/quote.ts`
- **Acceptance:** `AC-EVAL-BE-002` — Kutipan yang tidak ada di `answer_text` ditandai `dropped` dan tidak muncul di `API-EVAL-001`.

### FR-EVAL-BE-003: Retry Evaluasi Gagal & Pelaporan Koreksi (Status: Implemented - Batch 2)
- **Feature:** F-EVAL-05, F-EVAL-07 · **Implements:** `API-EVAL-002`, `API-EVAL-003`
- **Acceptance:** `AC-EVAL-BE-003` — Retry hanya diizinkan saat `failed`; laporan pengguna mengubah status koreksi ke `reported`.

---

## 6. Data Model dan Migrasi

| Tabel | Kolom Utama | Index & Constraint |
|---|---|---|
| `evaluations` | `id` (uuid PK), `answer_id` (uuid FK unique → `answers.id` ON DELETE CASCADE), `session_id` (uuid FK → `sessions.id` ON DELETE CASCADE), `status` (`varchar(20)` enum `pending` \| `evaluating` \| `ready` \| `failed`), `content_score` (int nullable), `content_aspects_json` (jsonb nullable), `content_feedback_id` (`text` nullable), `language_score` (int nullable), `language_aspects_json` (jsonb nullable), `error_code` (`varchar(50)` nullable), `created_at`, `updated_at` | Unique index `(answer_id)`, Index `(session_id)` |
| `corrections` | `id` (uuid PK), `evaluation_id` (uuid FK → `evaluations.id` ON DELETE CASCADE), `category` (`varchar(30)`), `original_quote` (`text`), `suggested_fix` (`text`), `explanation_id` (`text`), `status` (`varchar(20)` enum `verified` \| `dropped` \| `reported`), `report_reason` (`text` nullable), `created_at` | Index `(evaluation_id, status)` |

---

## 7. Struktur Folder & DTO Bersama

```text
types/evaluation.ts        # EvaluationDTO, CorrectionDTO, ReportCorrectionRequest
lib/scoring/calculator.ts  # computeAspectScore(), computeWeightedSessionScore()
lib/verification/quote.ts  # verifyQuoteInAnswer() + unit tests
lib/evaluation/runner.ts   # evaluateAnswer() (dipanggil via after()), reaper check
lib/prompts/eval-content.ts
lib/prompts/eval-language.ts
app/api/answers/[answerId]/evaluation/route.ts
app/api/answers/[answerId]/evaluation/retry/route.ts
app/api/corrections/[correctionId]/report/route.ts
```

---

## 8. Open Issues dan `[ISI]`
1. **`[ISI]` Ambang Kualitas Golden Set (RK-02):** Metode pengujian akurasi koreksi `de-DE` dan `ja-JP` belum difinalkan.
2. **`[ISI]` Dukungan structured output gateway:** `response_format: json_schema` pada gateway aerolink belum dapat diverifikasi tanpa API key. Mitigasi: adapter memakai `response_format: { type: 'json_object' }` + validasi Zod + satu kali repair retry (BR-EVAL-005). Wajib diverifikasi pada `llm:smoke` pertama sebelum pipeline dievaluasi penuh.
