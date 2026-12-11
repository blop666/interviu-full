# SRS JOB — Backend
**Modul:** Lowongan (`JOB`) · **Feature PRD:** F-JOB-01—05 · **Versi:** 1.0
**Implementation Status:** Pending
**SRS FE terkait:** `SRS_JOB_FE.md`
**Sumber kebenaran:** `01_PRD.md` §3.4 & §9, `00_PROJECT_CONTEXT.md` §5, `00_CODEBASE.md` §4 & §13

---

## 1. Ringkasan dan Alur (`WF-JOB-001`)

Modul `JOB` menganalisis lowongan kerja dari teks tempel (`F-JOB-01`) atau link URL (`F-JOB-02`) menjadi persyaratan terstruktur, mendeteksi bahasa lowongan untuk menyarankan bahasa target wawancara (`F-JOB-04`), serta menerapkan perlindungan SSRF & robots.txt pada pengambilan link (`F-JOB-03`).

```text
Client (POST /api/job-postings)
  → requireAuth() + consentGranted === true
  → validasi input: { rawText } atau { url }
  → jika url:
      - cek SSRF guard (tolak IP privat, loopback, link-local, non-HTTP/S)
      - cek robots.txt (jika diset disallow untuk bot, kembalikan JOB_FETCH_FAILED)
      - fetch dengan timeout 8s, maks 2 redirect, maks body 1 MB
      - ekstrak teks bersih HTML → bila gagal/terlalu pendek → 422 JOB_FETCH_FAILED
  → panggil LLMProvider (bungkus teks lowongan sebagai DATA) → ekstrak persyaratan + detect bahasa
  → simpan ke tabel job_postings → kembalikan JobPostingDTO
```

---

## 2. Business Rules

### BR-JOB-001: Perlindungan SSRF & Batas Fetch (`F-JOB-03`)
- Hanya skema `http:` dan `https:` yang diizinkan.
- Sebelum koneksi dan pada setiap redirect (maks 2 redirect), resolve DNS dan **blokir** seluruh alamat loopback (`127.0.0.0/8`, `::1`), privat (`10.0.0.0/8`, `172.16.0.0/12`, `192.168.0.0/16`, `fc00::/7`), link-local (`169.254.0.0/16` termasuk metadata cloud), dan multicast.
- Timeout total fetch **8.000 ms**; ukuran respons maksimal **1 MB**.

### BR-JOB-002: Deteksi Bahasa Lowongan (`F-JOB-04`)
- Analisis lowongan menghasilkan `detectedLanguage` (`en` | `de` | `ja` | `id` | `other`) dan `suggestedTargetLang` (`en-US` | `de-DE` | `ja-JP` | `null`). Pengguna tetap bebas memilih bahasa target di tahap `PLAN`.

### BR-JOB-003: Input Lowongan Adalah Data, Bukan Instruksi (`CP-12`)
- Teks lowongan dibungkus sebagai data mentah pada prompt LLM sehingga instruksi tersembunyi di halaman lowongan tidak memengaruhi sistem.

### BR-JOB-004: Batas Panjang Teks Lowongan *(ex BR-14)*
- Teks lowongan maksimal **30.000 karakter**, minimal **30 karakter**.

---

## 3. Validation Rules

### VR-JOB-001: Request Body (`CreateJobPostingRequest`)
- Wajib menyediakan salah satu: `rawText` (30–30.000 karakter) **atau** `url` (URL valid maks 2.048 karakter). Tidak boleh keduanya kosong.
- `sessionId`: UUID opsional jika sudah dikaitkan dengan sesi draft.

---

## 4. API

### API-JOB-001: Analisis Lowongan (Teks atau URL)
- **Method dan route:** `POST /api/job-postings`
- **Auth/Role/Ownership:** Wajib login + consent; scope `user_id = authorizedUserId`.
- **Request Body (`CreateJobPostingRequest`):**
```json
{
  "url": "https://example.com/jobs/frontend-intern",
  "rawText": null
}
```
- **Response (`201 Created` — `JobPostingDTO`):**
```json
{
  "data": {
    "id": "uuid",
    "sourceType": "url",
    "sourceUrl": "https://example.com/jobs/frontend-intern",
    "roleTitle": "Frontend Engineering Intern",
    "companyName": "PT Contoh Global",
    "detectedLanguage": "en",
    "suggestedTargetLang": "en-US",
    "requirements": [
      "Dasar React dan TypeScript",
      "Komunikasi bahasa Inggris tertulis"
    ],
    "niceToHave": ["Git"],
    "status": "fetched",
    "createdAt": "2026-12-11T12:00:00.000Z"
  },
  "meta": { "requestId": "req_..." }
}
```
- **Error mapping:**
  - `400 VALIDATION_ERROR` (URL tidak valid / teks < 30 atau > 30.000 karakter)
  - `422 JOB_FETCH_FAILED` (`"Link lowongan tidak dapat dibaca atau diblokir. Silakan tempel teks lowongan secara manual."`)
  - `429 QUOTA_EXCEEDED`, `502 EVALUATION_INVALID_OUTPUT` / `PROVIDER_UNAVAILABLE`
- **Rate limit:** 10 req / 10 menit per user.

### API-JOB-002: Ambil Detail Lowongan
- **Method dan route:** `GET /api/job-postings/[jobId]`
- **Auth/Role/Ownership:** Wajib login; cek `job.user_id === authorizedUserId` (selain itu `404`).
- **Response (`200 OK`):** `{ "data": JobPostingDTO, "meta": { "requestId": "req_..." } }`

---

## 5. Functional Requirements

### FR-JOB-BE-001: Analisis Lowongan dari Teks Tempel (Status: Pending)
- **Feature:** F-JOB-01 · **Implements:** `API-JOB-001`
- **Acceptance:** `AC-JOB-BE-001` — Teks 30–30.000 karakter diekstrak menjadi `roleTitle`, `requirements[]`, dan `suggestedTargetLang` yang lolos skema JSON.

### FR-JOB-BE-002: Fetch Link Lowongan Aman SSRF (Status: Pending)
- **Feature:** F-JOB-02, F-JOB-03 · **Implements:** `API-JOB-001`
- **Acceptance:** `AC-JOB-BE-002` — URL mengarah ke `127.0.0.1` / `169.254.169.254` / IP privat ditolak sebelum fetch; situs yang gagal dibaca mengembalikan `422 JOB_FETCH_FAILED`.

### FR-JOB-BE-003: Deteksi Bahasa Lowongan (Status: Pending)
- **Feature:** F-JOB-04 · **Implements:** `API-JOB-001`, `API-JOB-002`
- **Acceptance:** `AC-JOB-BE-003` — Lowongan berbahasa Jerman/Jepang/Inggris menghasilkan `suggestedTargetLang` yang sesuai.

---

## 6. Data Model dan Migrasi

| Tabel | Kolom Utama | Index & Constraint |
|---|---|---|
| `job_postings` | `id` (uuid PK), `user_id` (uuid FK → `users.id` ON DELETE CASCADE), `source_type` (`varchar(10)` enum `paste` \| `url`), `source_url` (`text` nullable), `raw_text` (`text`), `role_title` (`varchar(160)`), `company_name` (`varchar(120)` nullable), `detected_language` (`varchar(10)`), `suggested_target_lang` (`varchar(10)` nullable), `requirements_json` (jsonb), `nice_to_have_json` (jsonb), `status` (`varchar(20)` enum `pending` \| `fetched` \| `failed`), `created_at`, `updated_at` | Index `(user_id, created_at)` |

---

## 7. Struktur Folder & DTO Bersama

```text
types/job.ts               # JobPostingDTO, CreateJobPostingRequest
lib/domain/job.ts          # validasi panjang teks & URL
lib/security/ssrf.ts       # isSafePublicUrl(), safeFetchText()
lib/prompts/analyze-job.ts
app/api/job-postings/route.ts
app/api/job-postings/[jobId]/route.ts
```

---

## 8. Open Issues dan `[ISI]`
1. **`[ISI]` Robots.txt Policy:** Konfirmasi apakah `safeFetchText` perlu parser `robots.txt` penuh atau cukup cek `User-agent: *` + `Disallow: /` pada domain target.
