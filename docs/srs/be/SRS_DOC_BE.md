# SRS DOC — Backend
**Modul:** Dokumen (`DOC`) · **Feature PRD:** F-DOC-01—06 · **Versi:** 1.0
**Implementation Status:** Implemented (Batch 1 - `EXEC-006`; verifikasi runtime tertunda karena `DATABASE_URL` belum diisi)
**SRS FE terkait:** `docs/srs/fe/SRS_DOC_FE.md`
**Sumber kebenaran:** `01_PRD.md` §3.2 & §9, `00_PROJECT_CONTEXT.md` §5, `00_CODEBASE.md` §4 & §11

---

## 1. Ringkasan dan Alur (`WF-DOC-001`)

Modul `DOC` menangani unggah CV (PDF, DOCX, TXT, atau teks tempel) serta dokumen pendukung (maksimal 3 per sesi). Sesuai prinsip privasi **hanya teks yang disimpan (`BR-DOC-001`)**, berkas biner diekstrak di memori server lalu langsung dibuang tanpa pernah ditulis ke disk atau object storage.

```text
Client (POST /api/documents)
  → requireAuth() + cek consentGranted === true
  → rate limit unggah (10 req / 10 menit per user_id)
  → validasi multipart/form-data (MIME, magic bytes, ukuran ≤ 4 MB) atau JSON (rawText 50..60.000 char)
  → cek batas jumlah dokumen pada sessionId (maks 1 cv, maks 3 supporting)
  → jika file: ekstrak teks di memori (lib/documents/extractor.ts)
      - jika gagal/kosong/scan gambar → 422 EXTRACTION_FAILED (FE tawarkan tempel teks)
  → normalisasi whitespace & cek batas panjang 50..60.000 karakter
  → simpan hanya extracted_text & metadata (title, kind, source_type, char_count) ke tabel documents
  → kembalikan DocumentDTO (201 Created)
```

---

## 2. Business Rules

### BR-DOC-001: Hanya Teks yang Disimpan *(ex BR-12)*
- Berkas PDF/DOCX **tidak boleh** disimpan ke database, filesystem permanen, maupun object storage. Hanya teks hasil ekstraksi (`extracted_text`) dan metadata ringkas (`title`, `kind`, `source_type`, `char_count`) yang disimpan.

### BR-DOC-002: Batas Input & Jumlah Dokumen *(ex BR-14)*
- Ukuran berkas maksimal **4 MB** (`4_194_304` bytes).
- Batas ini **selaras** dengan batas body request Vercel (4,5 MB) dan **sama** dengan batas audio rekaman jawaban (`SRS_SPCH_BE.md` VR-SPCH-001) — satu konstanta untuk seluruh unggahan.
- Panjang teks hasil ekstraksi atau teks tempel minimal **50 karakter** dan maksimal **60.000 karakter**.
- Dokumen tambahan (`kind = 'supporting'`) maksimal **3 dokumen per sesi**; CV utama (`kind = 'cv'`) maksimal **1 per sesi**.

### BR-DOC-003: Input Dokumen Adalah Data, Bukan Instruksi (`CP-12`)
- Teks hasil ekstraksi disanitasi dari karakter kontrol berbahaya (`\x00`), tidak pernah dirender sebagai HTML mentah, dan saat dikirim ke LLM selalu dibungkus sebagai data terisolasi.

---

## 3. Validation Rules

### VR-DOC-001: Validasi File Upload
- MIME & ekstensi yang diizinkan:
  - `application/pdf` (`.pdf`, magic bytes `%PDF-`)
  - `application/vnd.openxmlformats-officedocument.wordprocessingml.document` (`.docx`, magic bytes `PK\x03\x04`)
  - `text/plain` (`.txt`, valid UTF-8)
- Ukuran: `1 <= file.size <= 4_194_304`. Melebihi batas → `413 PAYLOAD_TOO_LARGE`.

### VR-DOC-002: Validasi Teks Tempel & Parameter
- `kind`: `'cv' | 'supporting'`.
- `rawText`: string trim, `50 <= length <= 60_000`.
- `title`: string trim opsional, 1–120 karakter (default `"CV Tempel"` atau nama file).
- `sessionId`: UUID opsional milik `authorizedUserId`.

---

## 4. API

Kontrak envelope standar: `ApiSuccess<T>` (`{ data, meta: { requestId } }`) dan `ApiError` (`{ error: { code, message, fieldErrors?, requestId } }`).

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
  "meta": { "requestId": "req_01J..." }
}
```
- **Error Response (`422 Unprocessable Entity` — `EXTRACTION_FAILED`):**
```json
{
  "error": {
    "code": "EXTRACTION_FAILED",
    "message": "Berkas tidak dapat dibaca (mungkin berupa gambar hasil scan). Silakan tempel teks CV secara manual.",
    "requestId": "req_01J..."
  }
}
```
- **Error mapping lengkap:**
  - `400 VALIDATION_ERROR` (format/magic bytes tidak valid, atau teks < 50 / > 60.000 karakter)
  - `401 UNAUTHENTICATED`, `403 CONSENT_REQUIRED`
  - `409 CONFLICT` (dokumen tambahan sudah mencapai 3 untuk sesi tersebut)
  - `413 PAYLOAD_TOO_LARGE` (> 4 MB)
  - `422 EXTRACTION_FAILED`, `429 RATE_LIMITED`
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
- **Audit:** Catat `document.deleted` ke `audit_events`.

---

## 5. Functional Requirements

### FR-DOC-BE-001: Unggah & Ekstraksi PDF/DOCX/TXT di Memori (Status: Implemented - Batch 1)
- **Feature:** F-DOC-01, F-DOC-02, F-DOC-05 · **Implements:** `API-DOC-001`
- **Acceptance:** `AC-DOC-BE-001` — File PDF/DOCX valid ≤ 4 MB diekstrak menjadi teks bersih dan disimpan tanpa file biner; file > 4 MB ditolak `413`; PDF scan/kosong mengembalikan `422 EXTRACTION_FAILED`.

### FR-DOC-BE-002: Fallback Tempel Teks & Dokumen Tambahan (Status: Implemented - Batch 1)
- **Feature:** F-DOC-03, F-DOC-04 · **Implements:** `API-DOC-001`, `API-DOC-002`
- **Acceptance:** `AC-DOC-BE-002` — Teks tempel 50–60.000 karakter tersimpan; dokumen `supporting` ke-4 pada sesi yang sama ditolak `409 CONFLICT`.

### FR-DOC-BE-003: Hapus Dokumen Terisolasi (Status: Implemented - Batch 1)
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
lib/documents/extractor.ts # extractTextFromBuffer(buffer, mime) — PDF: unpdf, DOCX: mammoth, TXT: decode UTF-8
lib/documents/pdf.ts       # extractPdfText() via unpdf
lib/documents/docx.ts      # extractDocxText() via mammoth
app/api/documents/route.ts
app/api/documents/[documentId]/route.ts
```

> **TS-08 (SELESAI):** `unpdf` untuk PDF dan `mammoth` untuk DOCX — keduanya **pure JS tanpa native binding**, sehingga aman di runtime Vercel serverless (tidak butuh `node-canvas`/binding native). `pdf-parse` **ditolak** karena bergantung pada binding native pada versi lama.

---

## 8. Edge Cases, Checklist & Open Issues (`[ISI]`)
- **Edge Cases:** File `.pdf` yang sebenarnya file gambar/exe (ditolak magic bytes check `%PDF-`); PDF terenkripsi/password (tangkap error dan kembalikan `422 EXTRACTION_FAILED`).
- **Checklist Implementasi:**
  - [ ] Tidak ada `fs.writeFile` untuk berkas unggahan user.
  - [ ] Unit test `lib/domain/document.ts` untuk batas ukuran, karakter, dan magic bytes.
- **`[ISI]` TS-08 (Library Ekstraksi PDF/DOCX):** Pilihan final package (mis. `unpdf` / `pdf-parse` untuk PDF dan `mammoth` untuk DOCX) agar kompatibel dengan runtime Vercel serverless.
- **TS-08 (SELESAI):** **`unpdf`** (PDF) + **`mammoth`** (DOCX). Keduanya pure JS → aman di Vercel serverless tanpa binding native. Pemeriksaan magic bytes tetap wajib sebelum memanggil parser (pertahanan lapis pertama terhadap file berbahaya).
- **`[ISI]` Batas karakter PDF hasil ekstraksi:** `unpdf` mengembalikan teks per halaman; perlu Putusan apakah `extracted_text` digabung dengan pemisah `\n\n` atau spasi — memengaruhi konsistensi `char_count` dan verifikasi kutipan. **Belum dikunci.**
- **`[ISI]` Timeout ekstraksi:** `API-DOC-001` menetapkan timeout 10.000 ms. `mammoth` pada DOCX besar (≤ 4 MB) dapat melampaui itu pada instance Vercel cold start. Perlu diukur saat implementasi.
