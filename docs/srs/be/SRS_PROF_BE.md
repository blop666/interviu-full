# SRS PROF — Backend
**Modul:** Profil dan Memori (`PROF`) · **Feature PRD:** F-PROF-01—06 · **Versi:** 1.0
**Implementation Status:** Implemented (Batch 1 - `EXEC-006`; verifikasi runtime tertunda karena `DATABASE_URL` + `LLM_API_KEY` belum diisi)
**SRS FE terkait:** `SRS_PROF_FE.md`
**Sumber kebenaran:** `01_PRD.md` §3.3, `00_PROJECT_CONTEXT.md` §5–6, `00_CODEBASE.md` §4 & §9

---

## 1. Ringkasan dan Alur (`WF-PROF-001`)

Modul `PROF` bertugas mengekstrak CV menjadi profil terstruktur via `LLMProvider`, memfasilitasi verifikasi/edit profil oleh pengguna, serta mengelola **Catatan Bahasa Pribadi** (memori kelemahan berulang lintas sesi) dan preferensi default.

```text
User memiliki document (CV)
  → POST /api/profile/extract { documentId }
  → cek ownership document + cek kuota AI (OPS)
  → panggil LLMProvider (tanda data CV sebagai DATA, bukan instruksi)
  → validasi JSON schema hasil ekstraksi (retry 1x bila gagal)
  → simpan ke tabel profiles (is_confirmed = false)
  → User review & edit di FE → PATCH /api/profile (is_confirmed = true)
```

---

## 2. Business Rules

### BR-PROF-001: Profil Berbasis Fakta CV
- Ekstraksi profil hanya boleh mengambil fakta yang tertulis di dokumen pengguna. Field yang tidak ada di CV dibiarkan kosong/array kosong, tidak boleh dikarang.

### BR-PROF-002: Memori Kelemahan Lintas Sesi (`F-PROF-03`, `F-PROF-04`)
- Tabel `language_notes` menyimpan pola kelemahan berulang (mis. `grammar`, `vocabulary`, `register`, `pronunciation`, `content`) per pengguna dan bahasa target (`en-US`, `de-DE`, `ja-JP`).
- Saat menyusun rencana/pertanyaan wawancara, maksimal **5 catatan aktif teratas** (`is_active = true`, diurutkan berdasar `frequency` & `last_seen_at`) dikirim sebagai konteks ringkas ke LLM agar tetap hemat token.

### BR-PROF-003: Kendali Penuh Pengguna atas Memori (`F-PROF-05`)
- Pengguna berhak melihat, mengedit isi catatan, menonaktifkan (`is_active = false`), atau menghapus permanen setiap entri `language_notes`.

---

## 3. Validation Rules

### VR-PROF-001: Struktur Profil (`ProfileData`)
- `headline`: string maks 140 karakter.
- `summary`: string maks 1.000 karakter.
- `skills`: array of string, maks 40 item, tiap item maks 60 karakter.
- `experiences`: array of `{ role, organization, period, highlights[] }`, maks 15 item.
  - `role`: string (wajib - entri tanpa `role` dibuang).
  - `organization`, `period`: `string | null` — `null` berarti "tidak tertulis di CV" (`CC-06`).
- `education`: array of `{ institution, degreeOrMajor, period }`, maks 10 item.
  - `institution`: string (wajib - entri tanpa `institution` dibuang).
  - `degreeOrMajor`, `period`: `string | null` (`CC-06`).
- `languages`: array of `{ name, selfLevel }`, maks 10 item.
  - `name`: string (wajib - entri tanpa `name` dibuang).
  - `selfLevel`: `string | null` (`CC-06`).

> Normalisasi (string kosong -> `null`, buang entri tanpa identitas, hapus duplikat, batas jumlah item) dilakukan **di kode** (`normalizeProfile()` di `lib/domain/profile.ts`), bukan diserahkan ke model.

### VR-PROF-002: Catatan Bahasa (`LanguageNoteInput`)
- `targetLang`: `'en-US' | 'de-DE' | 'ja-JP'`.
- `category`: `'grammar' | 'vocabulary' | 'register' | 'pronunciation' | 'content'`.
- `pattern`: string trim, 3–200 karakter.
- `noteId`: string trim opsional (penjelasan Indonesia), maks 500 karakter.

---

## 4. API

### API-PROF-001: Ekstrak Profil dari Dokumen CV
- **Method dan route:** `POST /api/profile/extract`
- **Auth/Role/Ownership:** Wajib login + consent; cek `document.user_id === authorizedUserId`.
- **Request Body:** `{ "documentId": "uuid" }`
- **Response (`200 OK` — `ProfileDTO`):**
```json
{
  "data": {
    "id": "uuid",
    "headline": "Siswi SMK Rekayasa Perangkat Lunak",
    "summary": "Berpengalaman membangun proyek web React...",
    "skills": ["React", "TypeScript", "HTML/CSS"],
    "experiences": [
      {
        "role": "Praktik Kerja Lapangan",
        "organization": "PT Contoh Digital",
        "period": "2026",
        "highlights": ["Membuat komponen dashboard"]
      }
    ],
    "education": [
      { "institution": "SMK Negeri 1", "degreeOrMajor": "RPL", "period": "2024–2027" }
    ],
    "languages": [{ "name": "Inggris", "selfLevel": "Menengah" }],
    "isConfirmed": false,
    "updatedAt": "2026-12-11T12:00:00.000Z"
  },
  "meta": { "requestId": "req_..." }
}
```
- **Error mapping:** `400 VALIDATION_ERROR`, `404 NOT_FOUND` (dokumen bukan milik user), `429 QUOTA_EXCEEDED`, `502 EVALUATION_INVALID_OUTPUT` / `PROVIDER_UNAVAILABLE`.
- **Timeout:** 15.000 ms.

### API-PROF-002: Ambil Profil Pengguna
- **Method dan route:** `GET /api/profile`
- **Auth/Role/Ownership:** Wajib login; scope `user_id = authorizedUserId`.
- **Response (`200 OK`):** `{ "data": ProfileDTO | null, "meta": { "requestId": "req_..." } }`

### API-PROF-003: Perbarui & Konfirmasi Profil
- **Method dan route:** `PATCH /api/profile`
- **Auth/Role/Ownership:** Wajib login; scope `user_id = authorizedUserId`.
- **Request Body (`UpdateProfileRequest`):** Field `ProfileData` + `isConfirmed?: boolean`.
- **Response (`200 OK`):** `{ "data": ProfileDTO, "meta": { "requestId": "req_..." } }`

### API-PROF-004: Daftar Catatan Bahasa Pribadi
- **Method dan route:** `GET /api/language-notes`
- **Auth/Role/Ownership:** Wajib login; scope `user_id = authorizedUserId`.
- **Query:** `?targetLang=en-US&activeOnly=true&cursor=...&limit=20`
- **Response (`200 OK`):** `{ "data": { "items": [LanguageNoteDTO], "nextCursor": null }, "meta": { "requestId": "req_..." } }`

### API-PROF-005: Ubah atau Hapus Catatan Bahasa
- **Method dan route:** `PATCH /api/language-notes/[noteId]` dan `DELETE /api/language-notes/[noteId]`
- **Auth/Role/Ownership:** Wajib login; cek `note.user_id === authorizedUserId` (selain itu `404`).
- **Request Body (`PATCH`):** `{ "pattern"?: string, "explanationId"?: string, "isActive"?: boolean }`
- **Response (`200 OK`):** `LanguageNoteDTO` (`PATCH`) atau `{ "deleted": true, "id": "uuid" }` (`DELETE`).

---

## 5. Functional Requirements

### FR-PROF-BE-001: Ekstraksi Profil CV Tervalidasi Skema (Status: Implemented - Batch 1)
- **Feature:** F-PROF-01 · **Implements:** `API-PROF-001`
- **Acceptance:** `AC-PROF-BE-001` — Prompt injection di dalam teks CV diabaikan; hasil ekstraksi lolos skema JSON (maks 1x retry).

### FR-PROF-BE-002: Baca, Edit & Konfirmasi Profil (Status: Implemented - Batch 1)
- **Feature:** F-PROF-02, F-PROF-06 · **Implements:** `API-PROF-002`, `API-PROF-003`
- **Acceptance:** `AC-PROF-BE-002` — Perubahan user tersimpan dengan `isConfirmed = true`.

### FR-PROF-BE-003: Manajemen Memori Catatan Bahasa Lintas Sesi (Status: Implemented - Batch 1)
- **Feature:** F-PROF-03, F-PROF-04, F-PROF-05 · **Implements:** `API-PROF-004`, `API-PROF-005`
- **Acceptance:** `AC-PROF-BE-003` — Catatan dapat difilter per bahasa, diedit, dinonaktifkan, atau dihapus permanen.

---

## 6. Data Model dan Migrasi

| Tabel | Kolom Utama | Index & Constraint |
|---|---|---|
| `profiles` | `id` (uuid PK), `user_id` (uuid FK unique → `users.id` ON DELETE CASCADE), `source_document_id` (uuid FK nullable → `documents.id` ON DELETE SET NULL), `headline` (`varchar(140)`), `summary` (`text`), `skills_json` (jsonb), `experiences_json` (jsonb), `education_json` (jsonb), `languages_json` (jsonb), `default_target_lang` (`varchar(10)` default `'en-US'`), `default_mode` (`varchar(20)` default `'practice'`), `is_confirmed` (boolean default false), `created_at`, `updated_at` | Unique index `(user_id)` |
| `language_notes` | `id` (uuid PK), `user_id` (uuid FK → `users.id` ON DELETE CASCADE), `target_lang` (`varchar(10)`), `category` (`varchar(30)`), `pattern` (`varchar(200)`), `explanation_id` (`text`), `frequency` (int default 1), `is_active` (boolean default true), `last_seen_at` (timestamptz), `created_at`, `updated_at` | Index `(user_id, target_lang, is_active)` |

---

## 7. Struktur Folder & DTO Bersama

```text
types/profile.ts           # ProfileDTO, UpdateProfileRequest, LanguageNoteDTO
lib/domain/profile.ts      # validasi ProfileData & LanguageNoteInput
lib/prompts/extract-profile.ts
app/api/profile/route.ts
app/api/profile/extract/route.ts
app/api/language-notes/route.ts
app/api/language-notes/[noteId]/route.ts
```

---

## 8. Open Issues dan `[ISI]`
1. **`[ISI]` Mapping ID A1–A7:** Penomoran komponen AI (`ExtractProfile`) menunggu pemetaan final ke dokumen 03 jika ada.
