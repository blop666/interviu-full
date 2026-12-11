# SRS DOC — Backend
**Modul:** Dokumen (`DOC`) · **Feature PRD:** F-DOC-01—06 · **Versi:** 1.0
**Implementation Status:** Pending
**SRS FE terkait:** `SRS_DOC_FE.md`
**Sumber kebenaran:** `01_PRD.md` §3.2 & §9, `00_PROJECT_CONTEXT.md` §5, `00_CODEBASE.md` §4 & §11

---

## 1. Ringkasan dan Alur (`WF-DOC-001`)

Modul `DOC` menangani unggah CV (PDF, DOCX, atau teks tempel) serta dokumen pendukung (maksimal 3 per sesi). Sesuai prinsip privasi **hanya teks yang disimpan (`BR-DOC-001`)**, berkas biner diekstrak di memori server lalu dibuang tanpa pernah ditulis ke disk/object storage.

```text
Client (POST /api/documents)
  → requireAuth() + cek consentGranted === true
  → rate limit unggah (10 req / 10 menit per user)
  → validasi MIME, ekstensi, ukuran (≤ 4 MB) atau teks tempel (≤ 60.000 karakter)
  → jika file: ekstrak teks di memori (PDF/DOCX)
      - jika gagal/kosong → 422 EXTRACTION_FAILED (FE tawarkan tempel teks)
  → normalisasi whitespace & potong/tolak jika > 60.000 karakter
  → simpan hanya extracted_text & metadata (filename, kind, char_count) ke tabel documents
  → kembalikan DocumentDTO
```

---

## 2. Business Rules

### BR-DOC-001: Hanya Teks yang Disimpan *(ex BR-12)*
- Berkas PDF/DOCX **tidak boleh** disimpan ke database, filesystem permanen, maupun object storage. Hanya teks hasil ekstraksi (`extracted_text`) dan metadata ringkas (`original_name`, `doc_type`, `char_count`) yang disimpan.

### BR-DOC-002: Batas Input & Jumlah Dokumen *(ex BR-14)*
- Ukuran berkas maksimal **4 MB** (`4 * 1024 * 1024` bytes).
- Panjang teks hasil ekstraksi atau teks tempel maksimal **60.000 karakter**, minimal **50 karakter** agar bermakna untuk ekstraksi profil.
- Dokumen tambahan (`kind = 'supporting'`) maksimal **3 dokumen per sesi**; CV utama (`kind = 'cv'`) maksimal **1 per sesi**.

### BR-DOC-003: Input Dokumen Adalah Data, Bukan Instruksi (`CP-12`)
- Teks hasil ekstraksi tidak pernah dieksekusi sebagai HTML/script dan saat dikirim ke LLM selalu dibungkus sebagai data terisolasi.

---

## 3. Validation Rules

### VR-DOC-001: Validasi File Upload
- MIME & ekstensi yang diizinkan: `application/pdf` (`.pdf`), `application/vnd.openxmlformats-officedocument.wordprocessingml.document` (`.docx`), `text/plain` (`.txt`).
- Verifikasi magic bytes sederhana (`%PDF-` untuk PDF, `PK\x03\x04` untuk DOCX) agar ekstensi palsu ditolak dengan `400 VALIDATION_ERROR`.
- Ukuran: `1 <= file.size <= 4_194_304`. Melebihi batas → `413 PAYLOAD_TOO_LARGE`.

### VR-DOC-002: Validasi Teks Tempel & Parameter
- `kind`: `'cv' | 'supporting'`.
- `rawText`: string trim, `50 <= length <= 60_000`.
- `title`: string trim opsional, 1–120 karakter.

---

## 4. API

### API-DOC-001: Unggah Dokumen (Multipart File atau Teks Tempel)
- **Method dan route:** `POST /api/documents`
- **Auth/Role/Ownership:** Wajib login (`LEARNER`, `DEMO_JUDGE`) + `consentGranted === true`; scope `user_id = authorizedUserId`.
- **Request:** `multipart/form-data` (`file`, `kind`, `sessionId?`) **atau** `application/json` (`{ kind, title?, rawText, sessionId? }`).
- **Response (`201 Created` — `DocumentDTO`):**
```json
{
  "data": {
    "id": "uuid",
    "kind": "cv",
    "title": "CV_Rani_2026.pdf",
    "sourceType": "pdf",
    "charCount": 2450,
    "previewText": "Rani Putri — Siswi SMK Rekayasa Perangkat Lunak...",
    "status": "extracted",
    "createdAt": "2026-12-11T12:00:00.000Z"
  },
  "meta": { "requestId": "req_..." }
}
```
- **Error mapping:**
  - `400 VALIDATION_ERROR` (format tidak didukung / teks < 50 atau > 60.000 karakter)
  - `401 UNAUTHENTICATED`, `403 CONSENT_REQUIRED`
  - `409 CONFLICT` (dokumen tambahan sudah mencapai 3 untuk sesi tersebut)
  - `413 PAYLOAD_TOO_LARGE` (> 4 MB)
  - `422 EXTRACTION_FAILED` (`"Berkas tidak dapat dibaca (mungkin berupa gambar hasil scan). Silakan tempel teks CV secara manual."`)
  - `429 RATE_LIMITED`
- **Idempotency/Rate limit/Timeout:** Timeout ekstraksi 10.000 ms; rate limit 10 upload / 10 menit per user.

### API-DOC-002: Daftar Dokumen Pengguna
- **Method dan route:** `GET /api/documents`
- **Auth/Role/Ownership:** Wajib login; scope `user_id = authorizedUserId`.
- **Request Query:** `?sessionId=uuid` (opsional), `?cursor=...`, `?limit=20` (maks 50).
- **Response (`200 OK`):** `{ "data": { "items": [DocumentDTO], "nextCursor": null }, "meta": { "requestId": "req_..." } }`

### API-DOC-003: Hapus Dokumen (`F-DOC-06`)
- **Method dan route:** `DELETE /api/documents/[documentId]`
- **Auth/Role/Ownership:** Wajib login; cek `document.user_id === authorizedUserId` (bila bukan milik user → `404 NOT_FOUND`).
- **Response (`200 OK`):** `{ "data": { "deleted": true, "id": "uuid" }, "meta": { "requestId": "req_..." } }`
- **Audit:** Catat `document.deleted` jika menghapus dokumen aktif.

---

## 5. Functional Requirements

### FR-DOC-BE-001: Unggah & Ekstraksi PDF/DOCX/TXT di Memori (Status: Pending)
- **Feature:** F-DOC-01, F-DOC-02, F-DOC-05 · **Implements:** `API-DOC-001`
- **Acceptance:** `AC-DOC-BE-001` — File PDF/DOCX valid ≤ 4 MB diekstrak menjadi teks bersih dan disimpan tanpa file biner; file > 4 MB ditolak `413`; PDF scan/kosong mengembalikan `422 EXTRACTION_FAILED`.

### FR-DOC-BE-002: Fallback Tempel Teks & Dokumen Tambahan (Status: Pending)
- **Feature:** F-DOC-03, F-DOC-04 · **Implements:** `API-DOC-001`, `API-DOC-002`
- **Acceptance:** `AC-DOC-BE-002` — Teks tempel 50–60.000 karakter tersimpan; dokumen `supporting` ke-4 pada sesi yang sama ditolak `409 CONFLICT`.

### FR-DOC-BE-003: Hapus Dokumen Terisolasi (Status: Pending)
- **Feature:** F-DOC-06 · **Implements:** `API-DOC-003`
- **Acceptance:** `AC-DOC-BE-003` — Pengguna hanya dapat menghapus dokumen miliknya; akses milik pengguna lain mengembalikan `404`.

---

## 6. Data Model dan Migrasi

| Tabel | Kolom Utama | Index & Constraint |
|---|---|---|
| `documents` | `id` (uuid PK), `user_id` (uuid FK → `users.id` ON DELETE CASCADE), `session_id` (uuid nullable), `kind` (`varchar(20)` enum `cv` \| `supporting`), `title` (`varchar(120)`), `source_type` (`varchar(10)` enum `pdf` \| `docx` \| `txt` \| `paste`), `extracted_text` (`text`), `char_count` (int), `status` (`varchar(20)` enum `extracted` \| `failed`), `created_at`, `updated_at` | Index `(user_id, created_at)`, `(session_id)` |

---

## 7. Struktur Folder & DTO Bersama

```text
types/document.ts          # DocumentDTO, CreateDocumentPasteRequest
lib/domain/document.ts     # validasi file MIME/magic bytes, batas 4MB & 60k char
lib/documents/extractor.ts # extractTextFromBuffer(buffer, mime)
app/api/documents/route.ts
app/api/documents/[documentId]/route.ts
```

---

## 8. Open Issues dan `[ISI]`
1. **`[ISI]` TS-08 (Library Ekstraksi PDF/DOCX):** Pilihan final package (mis. `unpdf` / `pdf-parse` untuk PDF dan `mammoth` untuk DOCX) agar kompatibel dengan runtime Vercel serverless tanpa binary native berat.
