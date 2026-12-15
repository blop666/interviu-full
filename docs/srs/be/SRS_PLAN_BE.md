# SRS PLAN — Backend
**Modul:** Rencana dan Briefing (`PLAN`) · **Feature PRD:** F-PLAN-01—06 · **Versi:** 1.0
**Implementation Status:** Implemented (Batch 2 - `EXEC-008`; gate 28/28 hijau)
**SRS FE terkait:** `docs/srs/fe/SRS_PLAN_FE.md`
**Sumber kebenaran:** `01_PRD.md` §3.5 & §9, `00_PROJECT_CONTEXT.md` §5–6, `00_CODEBASE.md` §4 & §12

---

## 1. Ringkasan dan Alur (`WF-PLAN-001`)

Modul `PLAN` menyusun **Rencana Wawancara 6 Topik berbobot** berdasarkan profil CV (wajib terkonfirmasi) + lowongan (opsional) + maksimal 5 Catatan Bahasa Pribadi aktif, menghitung kecocokan CV–lowongan, mencatat **Jejak Keputusan** tahap perencanaan, serta menyediakan materi **Briefing Etiket Budaya** per bahasa target.

```text
Client (POST /api/sessions) → buat sesi draft (cek kuota 3 sesi/hari WIB)
  → POST /api/sessions/[sessionId]/plan { targetLang, level, mode }
  → cek ownership sesi & status === 'draft' & kuota AI (OPS)
  → ambil Profile + JobPosting (opsional) + top 5 LanguageNotes aktif
  → panggil LLMProvider → susun 6 topik + kecocokan + reasoning Jejak Keputusan
  → validasi & timpa bobot di kode (lib/domain/plan.ts: [0.10, 0.20, 0.20, 0.20, 0.15, 0.15], jumlah = 1.00)
  → simpan ke sessions.plan_json, match_json, & decision_trace_json
  → kembalikan SessionPlanDTO
```

---

## 2. Business Rules

### BR-PLAN-001: Susunan 6 Topik dan Bobot Tetap *(ex BR-03)*
- Setiap rencana wawancara terdiri dari tepat **6 topik** dengan bobot tetap:
  `[0.10, 0.20, 0.20, 0.20, 0.15, 0.15]` (total `1.00`).
- Validasi panjang array dan penetapan bobot dilakukan di **kode** (`lib/domain/plan.ts`), bukan mengandalkan angka dari LLM.
- **Urutan topik = adaptif, bobot = per slot (perubahan kontrak `CC-04`).** LLM menentukan **urutan** topik berdasarkan relevansi CV–lowongan (mis. topik *"Proyek Teknis Utama"* bisa lebih relevan daripada *"Perkenalan"* untuk fresh grad dengan portofolio kuat). Namun **bobot** tetap diikat pada **slot posisi** (`slot 1..6`), bukan pada topik itu sendiri:
  | Slot | 1 | 2 | 3 | 4 | 5 | 6 |
  |---|---|---|---|---|---|---|
  | Bobot | 0.10 | 0.20 | 0.20 | 0.20 | 0.15 | 0.15 |
  - Dengan ini, "6 topik berbobot" tetap bermakna: slot 1 (pembuka) selalu berbobot rendah, tiga slot tengah berbobot tinggi, dua slot penutup berbobot sedang.
  - **Konsekuensi:** bila LLM menyusun urutan berbeda, skor sesi tetap memakai bobot slot — **bukan** bobot yang mengikuti topik. Implementasi wajib: array `topics` yang sudah diurutkan LLM **divalidasi ulang** di kode, dan setiap elemen diberi `weight = WEIGHTS[slotIndex]` (bukan `weight` dari LLM).
  - **Status: DIKONFIRMASI** oleh pemilik produk pada 15 Des 2026 (lihat `docs/EXECUTION_LOG.md` entri `EXEC-005`).

### BR-PLAN-002: Bahasa Target, Level, dan Mode *(ex BR-05)*
- `targetLang`: `'en-US' | 'de-DE' | 'ja-JP'`.
- `level`: `'beginner' | 'intermediate' | 'advanced'` (bukan penyetaraan CEFR/JLPT resmi).
- `mode`: `'simulation' | 'practice'`.

### BR-PLAN-003: Jejak Keputusan Transparan (`CP-04`, `F-PLAN-06`)
- Setiap rencana menyimpan `decisionTrace` berisi: `cvFactsUsed[]`, `jobRequirementsUsed[]`, `languageNotesApplied[]`, dan `rationaleId` dalam Bahasa Indonesia.

### BR-PLAN-004: Briefing Etiket Budaya (`F-PLAN-05`)
- Konten briefing etiket budaya (`en-US`: sapaan profesional & struktur STAR; `de-DE`: penggunaan *Sie* formal vs *du* & ketepatan langsung; `ja-JP`: *keigo* dasar & struktur jawaban sopan) disediakan dari data terkurasi di server (`lib/domain/briefing.ts`) sehingga 0 biaya token LLM.
- **Sumber konten:** `docs/content/briefing-content.md` — dokumen ini adalah sumber kebenaran **teks** untuk briefing (etiket per bahasa + frasa pembuka/penutup + teks fallback mode teks). BE mengimplementasikan isinya sebagai data statis di `lib/domain/briefing.ts`; FE merender copy Bahasa Indonesia dari hasil endpoint, bukan dari dokumen ini.
- Isi briefing **tidak boleh** dihasilkan LLM (biaya + risiko tidak konsisten antar sesi). Struktur data yang diharapkan: `etiquetteTips[]` (Bahasa Indonesia), `openingPhraseExample` (dalam `targetLang`), `closingPhraseExample` (dalam `targetLang`), `structureHint` (kode: `STAR` | `Situation-Problem-Approach` | `sopan`).

---

## 3. Validation Rules

### VR-PLAN-001: Create Session & Generate Plan Request
- `targetLang`: `'en-US' | 'de-DE' | 'ja-JP'`.
- `level`: `'beginner' | 'intermediate' | 'advanced'`.
- `mode`: `'simulation' | 'practice'`.
- `profileId`: UUID profil milik `authorizedUserId` (wajib ada; `isConfirmed` disarankan `true`).
- `jobPostingId`: UUID opsional milik `authorizedUserId`.

---

## 4. API

### API-PLAN-001: Buat Sesi Draft Baru
- **Method dan route:** `POST /api/sessions`
- **Auth/Role/Ownership:** Wajib login + consent; cek kuota sesi harian (maks 3/hari WIB).
- **Request Body:** `{ "profileId": "uuid", "jobPostingId"?: "uuid" | null, "targetLang": "en-US", "level": "intermediate", "mode": "practice" }`
- **Response (`201 Created` — `SessionSummaryDTO`):**
```json
{
  "data": {
    "id": "uuid",
    "status": "draft",
    "targetLang": "en-US",
    "level": "intermediate",
    "mode": "practice",
    "currentTurn": 0,
    "createdAt": "2026-12-11T12:00:00.000Z"
  },
  "meta": { "requestId": "req_01J..." }
}
```
- **Error mapping:** `400 VALIDATION_ERROR`, `403 CONSENT_REQUIRED`, `404 NOT_FOUND`, `429 QUOTA_EXCEEDED`.

### API-PLAN-002: Susun Rencana 6 Topik & Kecocokan
- **Method dan route:** `POST /api/sessions/[sessionId]/plan`
- **Auth/Role/Ownership:** Wajib login; cek `session.user_id === authorizedUserId`; hanya valid bila `session.status === 'draft'`.
- **Request Body:** `{ "targetLang": "en-US", "level": "intermediate", "mode": "practice" }`
- **Response (`200 OK` — `SessionPlanDTO`):**
```json
{
  "data": {
    "sessionId": "uuid",
    "targetLang": "en-US",
    "level": "intermediate",
    "mode": "practice",
    "matchSummary": {
      "level": "Cocok Cukup Kuat",
      "matchedSkills": ["React", "TypeScript"],
      "gaps": ["Pengalaman testing otomatis"],
      "note": "Fokus wawancara akan menggali proyek React Anda."
    },
    "topics": [
      { "index": 1, "title": "Perkenalan & Motivasi", "weight": 0.10, "focus": "Latar belakang SMK" },
      { "index": 2, "title": "Proyek Teknis Utama", "weight": 0.20, "focus": "Komponen React" },
      { "index": 3, "title": "Pemecahan Masalah", "weight": 0.20, "focus": "Debugging antarmuka" },
      { "index": 4, "title": "Kolaborasi Tim", "weight": 0.20, "focus": "Kerja tim saat PKL" },
      { "index": 5, "title": "Adaptasi & Belajar Cepat", "weight": 0.15, "focus": "Teknologi baru" },
      { "index": 6, "title": "Pertanyaan Balik & Penutup", "weight": 0.15, "focus": "Kesiapan magang" }
    ],
    "decisionTrace": {
      "cvFactsUsed": ["Proyek dashboard React"],
      "jobRequirementsUsed": ["Dasar React dan TypeScript"],
      "languageNotesApplied": ["Penggunaan past tense saat cerita pengalaman"],
      "rationaleId": "Topik 2 dan 3 diberi bobot lebih tinggi karena lowongan menekankan praktik React."
    }
  },
  "meta": { "requestId": "req_01J..." }
}
```
- **Error mapping:** `404 NOT_FOUND`, `409 SESSION_STATE_INVALID`, `429 QUOTA_EXCEEDED`, `502 EVALUATION_INVALID_OUTPUT` / `PROVIDER_UNAVAILABLE`.
- **Timeout:** 15.000 ms.

### API-PLAN-003: Ambil Briefing Etiket Budaya & Detail Rencana
- **Method dan route:** `GET /api/sessions/[sessionId]/briefing`
- **Auth/Role/Ownership:** Wajib login; cek `session.user_id === authorizedUserId`.
- **Response (`200 OK` — `BriefingDTO`):** Mengembalikan `plan`, `etiquetteTips[]` (berbahasa Indonesia), dan `openingPhraseExample` dalam `targetLang`.

---

## 5. Functional Requirements

### FR-PLAN-BE-001: Pembuatan Sesi & Penegakan Kuota Harian (Status: Implemented - Batch 2)
- **Feature:** F-PLAN-04 · **Implements:** `API-PLAN-001`
- **Acceptance:** `AC-PLAN-BE-001` — Sesi draft terbuat dengan ownership `user_id`; sesi ke-4 pada hari WIB yang sama ditolak `429 QUOTA_EXCEEDED`.

### FR-PLAN-BE-002: Penyusunan Rencana 6 Topik, Kecocokan & Jejak Keputusan (Status: Implemented - Batch 2)
- **Feature:** F-PLAN-01, F-PLAN-02, F-PLAN-03, F-PLAN-06 · **Implements:** `API-PLAN-002`
- **Acceptance:** `AC-PLAN-BE-002` — Output rencana selalu memiliki 6 topik dengan jumlah bobot tepat `1.00` dan `decisionTrace` terisi.

### FR-PLAN-BE-003: Briefing Etiket Budaya per Bahasa (Status: Implemented - Batch 2)
- **Feature:** F-PLAN-05 · **Implements:** `API-PLAN-003`
- **Acceptance:** `AC-PLAN-BE-003` — Briefing `de-DE` menekankan *Sie* formal, `ja-JP` menekankan *keigo*, `en-US` menekankan kejelasan STAR.

---

## 6. Data Model dan Migrasi

| Tabel | Kolom Utama | Index & Constraint |
|---|---|---|
| `sessions` | `id` (uuid PK), `user_id` (uuid FK → `users.id` ON DELETE CASCADE), `profile_id` (uuid FK nullable → `profiles.id` ON DELETE SET NULL), `job_posting_id` (uuid FK nullable → `job_postings.id` ON DELETE SET NULL), `target_lang` (`varchar(10)`), `level` (`varchar(20)`), `mode` (`varchar(20)`), `status` (`varchar(20)` enum `draft` \| `in_progress` \| `completed` \| `partial` \| `abandoned`), `current_turn` (int default 0), `plan_json` (jsonb nullable), `match_json` (jsonb nullable), `decision_trace_json` (jsonb nullable), `last_activity_at` (timestamptz), `completed_at` (timestamptz nullable), `created_at`, `updated_at` | Index `(user_id, created_at)`, `(status, last_activity_at)` |

---

## 7. Struktur Folder & DTO Bersama

```text
types/plan.ts              # SessionSummaryDTO, SessionPlanDTO, BriefingDTO, GeneratePlanRequest
lib/domain/plan.ts         # TOPIC_WEIGHTS = [0.10, 0.20, 0.20, 0.20, 0.15, 0.15], validator
lib/domain/briefing.ts     # data terkurasi etiket budaya en-US, de-DE, ja-JP
lib/prompts/generate-plan.ts
app/api/sessions/route.ts
app/api/sessions/[sessionId]/plan/route.ts
app/api/sessions/[sessionId]/briefing/route.ts
```

---

## 8. Edge Cases, Checklist & Open Issues (`[ISI]`)
- **Edge Cases:** Sesi tanpa `jobPostingId` (masih valid — `matchSummary` fokus pada kesiapan umum profil CV); memanggil `/plan` pada sesi `in_progress` ditolak `409 SESSION_STATE_INVALID`.
- **Checklist Implementasi:**
  - [ ] Unit test `lib/domain/plan.ts` memverifikasi jumlah bobot selalu `1.00`.
- - [ ] Unit test `lib/domain/plan.ts` memverifikasi bobot diikat ke **slot posisi**, bukan ke topik (lihat BR-PLAN-001).
- **Urutan Topik (BR-03) — SELESAI:** desain di BR-PLAN-001 (urutan adaptif dari LLM, bobot per slot posisi `[0.10, 0.20, 0.20, 0.20, 0.15, 0.15]`) **sudah dikonfirmasi** pemilik produk pada 15 Des 2026. Kontrak `CC-04` ditutup. Tidak ada perubahan DTO yang menyertainya — `SessionPlanDTO` tetap sama.
