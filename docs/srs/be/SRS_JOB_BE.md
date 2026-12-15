# SRS JOB — Backend
**Modul:** Lowongan (`JOB`) · **Feature PRD:** F-JOB-01—05 · **Versi:** 1.0
**Implementation Status:** Implemented (Batch 1 - `EXEC-006`; verifikasi runtime tertunda karena `DATABASE_URL` + `LLM_API_KEY` belum diisi)
**SRS FE terkait:** `docs/srs/fe/SRS_JOB_FE.md`
**Sumber kebenaran:** `01_PRD.md` §3.4 & §9, `00_PROJECT_CONTEXT.md` §5, `00_CODEBASE.md` §4 & §13

---

## 1. Ringkasan dan Alur (`WF-JOB-001`)

Modul `JOB` menganalisis lowongan kerja dari teks tempel (`F-JOB-01`) atau link URL (`F-JOB-02`) menjadi persyaratan terstruktur, mendeteksi bahasa lowongan untuk menyarankan bahasa target wawancara (`F-JOB-04`), serta menerapkan perlindungan **SSRF, robots.txt, dan batas fetch** pada pengambilan link (`F-JOB-03`).

```text
Client (POST /api/job-postings)
  → requireAuth() + cek consentGranted === true
  → rate limit (10 req / 10 menit per user)
  → validasi input: { rawText } atau { url }
  → jika url:
      - cek SSRF guard (tolak IP privat, loopback, link-local, non-HTTP/S)
      - cek robots.txt domain target (bila disallow → 422 JOB_FETCH_FAILED)
      - fetch manual redirect (maks 2 redirect, re-cek SSRF tiap hop), timeout 8s, maks body 1 MB
      - ekstrak teks bersih HTML (strip <script>/<style>) → bila gagal/< 30 char → 422 JOB_FETCH_FAILED
  → cek kuota AI (OPS) → panggil LLMProvider (bungkus teks lowongan sebagai DATA)
  → validasi JSON schema output (retry 1x bila gagal)
  → simpan ke tabel job_postings → kembalikan JobPostingDTO (201 Created)
```

---

## 2. Business Rules

### BR-JOB-001: Perlindungan SSRF & Batas Fetch (`F-JOB-03`)
- Hanya skema `http:` dan `https:` yang diizinkan (tolak `file:`, `ftp:`, `gopher:`, dll.).
- Sebelum koneksi dan pada setiap redirect (maks **2 redirect**), resolve DNS (`dns.lookup`) dan **blokir** seluruh alamat loopback (`127.0.0.0/8`, `::1`), privat (`10.0.0.0/8`, `172.16.0.0/12`, `192.168.0.0/16`, `fc00::/7`), link-local (`169.254.0.0/16` termasuk metadata cloud AWS/GCP), dan multicast.
- Timeout total fetch **8.000 ms**; ukuran respons maksimal **1 MB** (`1_048_576` bytes).
- **robots.txt (keputusan final):** pemeriksaan **sederhana** — ambil `https://<host>/robots.txt` (timeout 2.000 ms, maks 64 KB, **abaikan** error jaringan apa pun), lalu cari blok yang berlaku untuk `User-agent: *`:
  - bila blok tersebut memuat `Disallow: /` (setelah normalisasi whitespace dan mengabaikan baris komentar `#`) → **tolak fetch** dengan `422 JOB_FETCH_FAILED`.
  - selain itu → **boleh** fetch.
  - **Tidak** ada parser `robots.txt` penuh (tanpa penanganan `Allow`, `Disallow` per-path, `Crawl-delay`, atau wildcard `*`/`$`). Ini disengaja: tujuannya penghormatan dasar, bukan kepatuhan penuh pada RFC 9309.
  - Bila `robots.txt` tidak ditemukan / timeout / status non-2xx → **boleh** fetch (fail-open).

### BR-JOB-002: Deteksi Bahasa Lowongan (`F-JOB-04`)
- Analisis lowongan menghasilkan `detectedLanguage` (`en` | `de` | `ja` | `id` | `other`) dan `suggestedTargetLang` (`en-US` | `de-DE` | `ja-JP` | `null`). Pengguna tetap bebas memilih bahasa target di tahap `PLAN`.

### BR-JOB-003: Input Lowongan Adalah Data, Bukan Instruksi (`CP-12`)
- Teks lowongan dibungkus dalam delimiter data pada prompt LLM sehingga instruksi tersembunyi di halaman lowongan diabaikan.

### BR-JOB-004: Batas Panjang Teks Lowongan *(ex BR-14)*
- Teks lowongan minimal **30 karakter** dan maksimal **30.000 karakter** (teks hasil fetch HTML yang lebih panjang dipotong aman ke 30.000 karakter).

---

## 3. Validation Rules

### VR-JOB-001: Request Body (`CreateJobPostingRequest`)
- Wajib menyediakan tepat salah satu: `rawText` (trim 30–30.000 karakter) **atau** `url` (URL valid maks 2.048 karakter).
- `sessionId`: UUID opsional milik `authorizedUserId`.

---

## 4. API

Kontrak envelope standar: `ApiSuccess<T>` (`{ data, meta: { requestId } }`) dan `ApiError` (`{ error: { code, message, fieldErrors?, requestId } }`).

### API-JOB-001: Analisis Lowongan (Teks atau URL)
- **Method dan route:** `POST /api/job-postings`
- **Auth/Role/Ownership:** Wajib login (`LEARNER`, `DEMO_JUDGE`) + consent; scope `user_id = authorizedUserId`.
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
  "meta": { "requestId": "req_01J..." }
}
```
- **Error Response (`422 Unprocessable Entity` — `JOB_FETCH_FAILED`):**
```json
{
  "error": {
    "code": "JOB_FETCH_FAILED",
    "message": "Link lowongan tidak dapat dibaca atau diblokir. Silakan tempel teks lowongan secara manual.",
    "requestId": "req_01J..."
  }
}
```
- **Error mapping lengkap:** `400 VALIDATION_ERROR`, `401 UNAUTHENTICATED`, `403 CONSENT_REQUIRED`, `422 JOB_FETCH_FAILED`, `429 QUOTA_EXCEEDED` / `RATE_LIMITED`, `502 EVALUATION_INVALID_OUTPUT` / `PROVIDER_UNAVAILABLE`.
- **Rate limit:** 10 req / 10 menit per user.

### API-JOB-002: Ambil Detail Lowongan
- **Method dan route:** `GET /api/job-postings/[jobId]`
- **Auth/Role/Ownership:** Wajib login; cek `job.user_id === authorizedUserId` (selain itu `404 NOT_FOUND`).
- **Response (`200 OK`):** `{ "data": JobPostingDTO, "meta": { "requestId": "req_..." } }`

---

## 5. Functional Requirements

### FR-JOB-BE-001: Analisis Lowongan dari Teks Tempel (Status: Implemented - Batch 1)
- **Feature:** F-JOB-01 · **Implements:** `API-JOB-001`
- **Acceptance:** `AC-JOB-BE-001` — Teks 30–30.000 karakter diekstrak menjadi `roleTitle`, `requirements[]`, dan `suggestedTargetLang` yang lolos skema JSON.

### FR-JOB-BE-002: Fetch Link Lowongan Aman SSRF (Status: Implemented - Batch 1)
- **Feature:** F-JOB-02, F-JOB-03 · **Implements:** `API-JOB-001`
- **Acceptance:** `AC-JOB-BE-002` — URL mengarah ke `127.0.0.1` / `169.254.169.254` / IP privat atau redirect ke IP privat ditolak sebelum koneksi; situs yang gagal dibaca mengembalikan `422 JOB_FETCH_FAILED`.

### FR-JOB-BE-003: Deteksi Bahasa Lowongan (Status: Implemented - Batch 1)
- **Feature:** F-JOB-04 · **Implements:** `API-JOB-001`, `API-JOB-002`
- **Acceptance:** `AC-JOB-BE-003` — Lowongan berbahasa Jerman/Jepang/Inggris menghasilkan `suggestedTargetLang` yang sesuai (`de-DE`/`ja-JP`/`en-US`).

---

## 6. Data Model dan Migrasi

| Tabel | Kolom Utama | Index & Constraint |
|---|---|---|
| `job_postings` | `id` (uuid PK), `user_id` (uuid FK → `users.id` ON DELETE CASCADE), `source_type` (`varchar(10)` enum `paste` \| `url`), `source_url` (`text` nullable), `raw_text` (`text`), `role_title` (`varchar(160)`), `company_name` (`varchar(120)` nullable), `detected_language` (`varchar(10)`), `suggested_target_lang` (`varchar(10)` nullable), `requirements_json` (jsonb), `nice_to_have_json` (jsonb), `status` (`varchar(20)` enum `pending` \| `fetched` \| `failed`), `created_at`, `updated_at` | Index `(user_id, created_at)` |

---

## 7. Struktur Folder & DTO Bersama

```text
types/job.ts               # JobPostingDTO, CreateJobPostingRequest
lib/domain/job.ts          # validasi panjang teks 30..30k & format URL
lib/security/ssrf.ts       # isSafePublicIp(), safeFetchText() + unit tests
lib/security/robots.ts     # isDisallowedByRobots(host) — cek User-agent: * + Disallow: / saja
lib/prompts/analyze-job.ts
app/api/job-postings/route.ts
app/api/job-postings/[jobId]/route.ts
```

---

## 8. Edge Cases, Checklist & Open Issues (`[ISI]`)
- **Edge Cases:** Redirect berantai > 2 kali (ditolak `422 JOB_FETCH_FAILED`), halaman SPA yang hanya merender `<div id="root"></div>` tanpa teks (terdeteksi teks < 30 char → `422 JOB_FETCH_FAILED`), DNS rebinding dicegah dengan validasi IP hasil resolve sebelum fetch.
- **Checklist Implementasi:**
  - [ ] Unit test `lib/security/ssrf.ts` mencakup IPv4 privat, IPv6 loopback, dan `169.254.169.254`.
  - [ ] Unit test `lib/security/robots.ts` mencakup: `User-agent: *` + `Disallow: /` → ditolak; `Disallow: /admin` saja → **diizinkan**; `robots.txt` 404 → diizinkan (fail-open); baris komentar `#` diabaikan.
- **Robots.txt Policy (SELESAI):** cukup cek **`User-agent: *` + `Disallow: /`** pada domain target. Parser penuh tidak dipakai. Rasional: fetch hanya dilakukan atas inisiatif pengguna sendiri (1 lowongan per permintaan, rate limit 10/10 menit), dan target adalah halaman lowongan publik — bukan crawler.
