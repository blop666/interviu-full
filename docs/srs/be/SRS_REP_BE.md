# SRS REP — Backend
**Modul:** Laporan dan Review (`REP`) · **Feature PRD:** F-REP-01—07 · **Versi:** 1.1
**Implementation Status:** Pending
**SRS FE terkait:** `docs/srs/fe/SRS_REP_FE.md`
**Sumber kebenaran:** `01_PRD.md` §3.10 & §4, `00_PROJECT_CONTEXT.md` §5–6, `00_CODEBASE.md` §4

---

## 1. Ringkasan dan Alur (`WF-REP-001`)

Modul `REP` menyusun dan menyajikan laporan akhir sesi di `/report/[sessionId]` (baik `completed` 6 giliran maupun `partial` ≥ 1 giliran), menggabungkan skor **Isi** dan **Bahasa** yang dihitung di kode (`lib/scoring/calculator.ts`), ringkasan prioritas dari `LLMProvider`, **Kartu Pengucapan** pendamping (3–5 kata prioritas), **Review per Jawaban** (termasuk `EvaluationSplitPanel` di Accordion per giliran, aksi lapor koreksi `API-EVAL-003`, dan retry evaluasi `API-EVAL-002`), **Jejak Keputusan** laporan, serta menyinkronkan pola berulang ke **Catatan Bahasa Pribadi** (`language_notes`).

> **Catatan UI (v1.1):** `/room/[sessionId]` tidak lagi menampilkan panel penilaian/ringkasan per giliran secara inline, dan `/history` tidak lagi menampilkan preview laporan. Karena itu `ReportDTO.turnsReview[].evaluation` **wajib** memuat `EvaluationDTO` lengkap (`contentEval.aspects`, `contentEval.feedbackId`, `languageEval.aspects`, `languageEval.corrections`) agar `/report/[sessionId]` dapat langsung merender review per giliran tanpa request tambahan per giliran.

```text
GET /api/sessions/[sessionId]/report
  → requireAuth() + cek session.user_id === authorizedUserId
  → cek status sesi ('completed' | 'partial') — selain itu 409 SESSION_STATE_INVALID
  → jika report sudah tersimpan di tabel reports → rakit ReportDTO + turnsReview → kembalikan langsung (idempotent)
  → jika belum:
      - ambil turns, answers, evaluations, verified corrections, pronunciation_results
      - hitung contentScore & languageScore berbobot topik di kode (normalisasi bobot bila partial)
      - agregasi maks 5 kata pengucapan prioritas (skor terendah, bukan kata confidence STT rendah)
      - cek kuota AI → panggil LLMProvider (Penyusun Laporan) untuk summaryId & topPriorities (2-3 poin)
      - simpan ke tabel reports + upsert language_notes dalam transaksi DB
      - kembalikan ReportDTO
```

---

## 2. Business Rules

### BR-REP-001: Pengucapan sebagai Pendamping *(ex BR-22)*
- Skor dan kata pengucapan **tidak digabungkan** ke dalam `contentScore` atau `languageScore`. Pengucapan tampil sebagai kartu pendamping terpisah berisi **3–5 kata prioritas** dan detail per kata di Review Jawaban.
- Metrik yang tidak didukung bahasa (mis. `prosody` untuk `de-DE` / `ja-JP`) tetap bernilai `not_available`.

### BR-REP-002: Laporan Parsial (`F-REP-05`)
- Sesi berstatus `partial` (dihentikan lebih awal dengan ≥ 1 jawaban) tetap menghasilkan laporan dengan normalisasi bobot atas topik yang terjawab (`weight_i / sum_answered_weights`) dan penanda `isPartial: true`.

### BR-REP-003: Agregasi Skor di Kode (`CP-02`)
- Skor sesi `contentScore` dan `languageScore` dihitung di `lib/scoring/calculator.ts` dari tabel `evaluations`, tidak pernah oleh LLM.

### BR-REP-004: Pembaruan Catatan Bahasa Pribadi (`F-PROF-03`)
- Saat laporan dibuat pertama kali untuk sesi, pola koreksi `verified` (dan kata pengucapan berulang) di-upsert ke `language_notes` dengan inkremen `frequency` dan `last_seen_at`.

---

## 3. Validation Rules

### VR-REP-001: Parameter Session Report
- `sessionId`: UUID valid milik `authorizedUserId`. Sesi berstatus `draft` atau `abandoned` (0 jawaban) ditolak dengan `409 SESSION_STATE_INVALID`.

---

## 4. API

### API-REP-001: Ambil / Susun Laporan Sesi
- **Method dan route:** `GET /api/sessions/[sessionId]/report`
- **Auth/Role/Ownership:** Wajib login; cek `session.user_id === authorizedUserId`.
- **Response (`200 OK` — `ReportDTO`):**
```json
{
  "data": {
    "sessionId": "uuid",
    "status": "completed",
    "isPartial": false,
    "isEstimation": true,
    "targetLang": "en-US",
    "mode": "practice",
    "contentScore": 78,
    "languageScore": 74,
    "summaryId": "Anda menjawab relevan dengan pengalaman PKL, namun perlu memperkaya bukti metrik dan ketepatan past tense.",
    "topPriorities": [
      "Gunakan past tense saat menceritakan proyek selesai",
      "Sebutkan hasil terukur (angka/dampak) di setiap jawaban"
    ],
    "pronunciationCard": {
      "available": true,
      "priorityWords": [
        { "word": "project", "accuracyScore": 62, "status": "needs_practice" },
        { "word": "React", "accuracyScore": 68, "status": "needs_practice" }
      ],
      "noteId": "Fokuskan latihan pada bunyi /r/ dan penekanan suku kata."
    },
    "decisionTrace": {
      "turnsEvaluated": 6,
      "verifiedCorrectionsCount": 4,
      "droppedCorrectionsCount": 0,
      "notesUpdatedCount": 2
    },
    "turnsReview": [
      {
        "turnNumber": 1,
        "topicTitle": "Perkenalan & Motivasi",
        "questionText": "Could you briefly introduce yourself?",
        "answerText": "I work on React project last year...",
        "inputMode": "voice",
        "evaluation": { "...": "EvaluationDTO" },
        "pronunciation": {
          "available": true,
          "prosodyStatus": "available",
          "words": [
            { "word": "worked", "status": "good", "accuracyScore": 90 },
            { "word": "project", "status": "needs_practice", "accuracyScore": 62 }
          ]
        }
      }
    ],
    "createdAt": "2026-12-11T12:15:00.000Z"
  },
  "meta": { "requestId": "req_01J..." }
}
```
- **Error mapping:** `401 UNAUTHENTICATED`, `404 NOT_FOUND`, `409 SESSION_STATE_INVALID`, `429 QUOTA_EXCEEDED`, `502 PROVIDER_UNAVAILABLE`.
- **Timeout:** 15.000 ms saat penyusunan laporan pertama kali.

---

## 5. Functional Requirements

### FR-REP-BE-001: Penyusunan Laporan & Skor Terverifikasi (Status: Pending)
- **Feature:** F-REP-01, F-REP-05, F-REP-06 · **Implements:** `API-REP-001`
- **Acceptance:** `AC-REP-BE-001` — Laporan menyimpan ringkasan, skor kode, Jejak Keputusan, dan bersifat idempotent pada pemanggilan ulang (0 LLM call tambahan setelah `reports` tersimpan).

### FR-REP-BE-002: Review per Jawaban & Kartu Pengucapan Pendamping (Status: Pending)
- **Feature:** F-REP-02, F-REP-03, F-REP-04 · **Implements:** `API-REP-001`
- **Acceptance:** `AC-REP-BE-002` — Setiap jawaban hanya menampilkan koreksi `verified` / `reported` (tidak pernah `dropped`); `pronunciationCard` menampilkan maksimal 5 kata prioritas bila sesi memakai suara.

---

## 6. Data Model dan Migrasi

| Tabel | Kolom Utama | Index & Constraint |
|---|---|---|
| `reports` | `id` (uuid PK), `session_id` (uuid FK unique → `sessions.id` ON DELETE CASCADE), `user_id` (uuid FK → `users.id` ON DELETE CASCADE), `is_partial` (boolean default false), `content_score` (int), `language_score` (int), `summary_id` (`text`), `top_priorities_json` (jsonb), `pronunciation_summary_json` (jsonb nullable), `decision_trace_json` (jsonb), `created_at` | Unique index `(session_id)`, Index `(user_id, created_at)` |

---

## 7. Struktur Folder & DTO Bersama

```text
types/report.ts            # ReportDTO, TurnReviewDTO, PronunciationCardDTO
lib/scoring/calculator.ts  # computeWeightedSessionScore() + dukungan partial
lib/prompts/generate-report.ts
app/api/sessions/[sessionId]/report/route.ts
```

---

## 8. Edge Cases, Checklist & Open Issues (`[ISI]`)
- **Edge Cases:** Sebagian jawaban di sesi `partial` evaluasinya masih `failed` (tetap tampilkan laporan untuk jawaban yang `ready`, tandai giliran yang gagal dengan opsi retry); sesi full teks menghasilkan `pronunciationCard.available = false`.
- **Checklist Implementasi:**
  - [ ] Unit test normalisasi bobot skor untuk sesi `partial` (mis. 3 dari 6 giliran).
  - [ ] Pastikan koreksi `status === 'dropped'` tidak pernah diserialisasi ke `turnsReview`.
- **`[ISI]` F-REP-07 (Jawab Ulang & Latihan Target):** Berprioritas `Low` (Batch 5 Stretch); kontrak endpoint jawab ulang belum masuk MVP.
