# SRS CAR — Backend
**Modul:** Arah Karier (`CAR`) · **Feature PRD:** F-CAR-01—03 · **Versi:** 1.0
**Implementation Status:** Implemented (Batch 4 - `EXEC-011`; gate 23/23 hijau)
**SRS FE terkait:** `docs/srs/fe/SRS_CAR_FE.md`
**Sumber kebenaran:** `01_PRD.md` §3.12 & §9, `00_PROJECT_CONTEXT.md` §2, `00_CODEBASE.md` §4

> **Catatan implementasi Batch 4** (keputusan terkunci di
> `docs/05_BATCH4_PLAN.md`):
>
> 1. **K-11 — `matchedFacts` difilter di kode (R-12).** Model sering
>    menulis fakta yang sebenarnya tidak ada di CV (mis. "pengalaman
>    tim"). Setiap kutipan fakta dicocokkan per token dengan daftar fakta
>    profil kanonik; yang tidak cocok **dibuang**, dan teks yang
>    dipakai adalah **fakta asli profil**, bukan teks model. Saran tanpa
>    fakta yang cocok ikut dibuang.
> 2. **Minimal 2 saran.** Bila setelah difilter tersisa < 2 saran,
>    keluaran dianggap tidak valid -> gateway mencoba model fallback ->
>    `502 EVALUATION_INVALID_OUTPUT`.
> 3. **Satu pintu LLM.** Modul `CAR` hanya boleh memanggil
>    `runStructuredJson()` dari `lib/providers/llm/gateway.ts`. Prompt
>    memakai `wrapUntrusted` supaya isi CV diperlakukan sebagai data,
>    bukan instruksi.
> 4. Rate limit 10 permintaan / 10 menit per pengguna; `id` dan
>    `rationaleId` saran dibuat di kode (bukan dari model).

---

## 1. Ringkasan dan Alur (`WF-CAR-001`)

Modul `CAR` melayani pengguna yang **belum memiliki lowongan kerja** (`F-JOB-05`) dengan memberikan **2–3 saran arah karier/posisi magang atau kerja pemula** berdasarkan fakta CV mereka (`BR-CAR-001`), tanpa mengklaim sebagai tes bakat atau psikotes resmi. Pengguna dapat langsung memilih salah satu saran untuk membuat lowongan sintetis (`JOB`) dan sesi wawancara baru (`PLAN`).

```text
POST /api/career/suggestions
  → requireAuth() + consentGranted === true
  → cek Profile milik user (wajib sudah ada) + cek kuota AI (OPS)
  → rate limit (10 req / 10 menit per user)
  → panggil LLMProvider (hanya berdasar fakta di ProfileDTO, tanpa mengarang pengalaman)
  → validasi JSON schema (2–3 saran peran, alasan dari CV, matchedFacts[], sampleJobSummary, suggestedTargetLang)
  → retry 1x bila gagal → kembalikan CareerSuggestionsDTO (200 OK)
```

---

## 2. Business Rules

### BR-CAR-001: Arah Karier Hanya dari CV *(ex BR-11)*
- Saran arah karier **wajib** merujuk fakta nyata dari `profiles` pengguna (keahlian, pendidikan, pengalaman PKL/proyek).
- Wajib menyertakan disclaimer eksplisit (`disclaimerId`) bahwa saran bukan tes bakat atau penilaian psikologi resmi (`F-CAR-02`).

### BR-CAR-002: Kelanjutan ke Pembuatan Sesi (`F-CAR-03`)
- Setiap saran menyertakan `sampleJobSummary` (30–500 karakter) agar FE dapat langsung mengirimkannya ke `POST /api/job-postings` (`API-JOB-001`) lalu membuat sesi baru tanpa perlu mengetik ulang.

---

## 3. Validation Rules

### VR-CAR-001: Request Saran Karier (`CareerSuggestionsRequest`)
- `profileId`: UUID profil milik `authorizedUserId`.
- `preferredLang`: opsional `'en-US' | 'de-DE' | 'ja-JP'`.

---

## 4. API

Kontrak envelope standar: `ApiSuccess<T>` (`{ data, meta: { requestId } }`) dan `ApiError` (`{ error: { code, message, fieldErrors?, requestId } }`).

### API-CAR-001: Baca atau Hasilkan Saran Arah Karier dari Profil CV
- **Method dan route:** `POST /api/career/suggestions`
- **Method tambahan:** `GET /api/career/suggestions` membaca hasil tersimpan
  untuk profil aktif pengguna tanpa memanggil LLM. `POST` dipakai untuk
  generate awal bila belum ada hasil dan untuk aksi regenerate eksplisit.
- **Auth/Role/Ownership:** Wajib login + consent; cek `profile.user_id === authorizedUserId`.
- **Request Body (`CareerSuggestionsRequest`):**
```json
{
  "profileId": "uuid",
  "preferredLang": "en-US"
}
```
- **Response (`200 OK` — `CareerSuggestionsDTO`):**
```json
{
  "data": {
    "isEstimation": true,
    "disclaimerId": "Saran ini disusun berdasarkan isi CV Anda sebagai inspirasi latihan, bukan tes bakat resmi.",
    "suggestions": [
      {
        "id": "sug_1",
        "roleTitle": "Frontend Developer Intern",
        "rationaleId": "Sesuai dengan pengalaman proyek React dan HTML/CSS pada CV Anda.",
        "matchedFacts": ["React", "PKL PT Contoh Digital"],
        "suggestedTargetLang": "en-US",
        "sampleJobSummary": "Membantu membangun komponen antarmuka web menggunakan React dan TypeScript."
      },
      {
        "id": "sug_2",
        "roleTitle": "Junior QA / Web Tester",
        "rationaleId": "Cocok untuk memulai dari pemahaman struktur web dan ketelitian debugging.",
        "matchedFacts": ["SMK RPL", "HTML/CSS"],
        "suggestedTargetLang": "en-US",
        "sampleJobSummary": "Melakukan pengujian fungsional antarmuka web dan mencatat temuan bug."
      }
    ]
  },
  "meta": { "requestId": "req_01J..." }
}
```
- **Error Response (`404 Not Found`):**
```json
{
  "error": {
    "code": "NOT_FOUND",
    "message": "Profil CV belum ditemukan. Silakan unggah CV terlebih dahulu.",
    "requestId": "req_01J..."
  }
}
```
- **Error mapping lengkap:** `400 VALIDATION_ERROR`, `401 UNAUTHENTICATED`, `403 CONSENT_REQUIRED`, `404 NOT_FOUND`, `429 QUOTA_EXCEEDED` / `RATE_LIMITED`, `502 EVALUATION_INVALID_OUTPUT` / `PROVIDER_UNAVAILABLE`.
- **Rate limit & Timeout:** 10 req / 10 menit per user; timeout LLM 15.000 ms.

---

## 5. Functional Requirements

### FR-CAR-BE-001: Rekomendasi Arah Karier Berbasis CV (Status: Implemented)
- **Feature:** F-CAR-01, F-CAR-02, F-CAR-03 · **Implements:** `API-CAR-001`
- **Acceptance:** `AC-CAR-BE-001` — Mengembalikan 2–3 saran peran beserta `matchedFacts` dari CV, `sampleJobSummary`, dan `disclaimerId`.

---

## 6. Data Model dan Migrasi
Hasil aktif disimpan dalam tabel `career_suggestions`, satu baris per profil,
melalui migrasi `drizzle/0004_brainy_rhino.sql`. Kolom `result_json` menyimpan
`CareerSuggestionsDTO`; `user_id` dan `profile_id` tetap di-scope pada setiap
GET/POST. Ini mencegah regenerasi LLM setiap kali pengguna berpindah halaman.

---

## 7. Struktur Folder & DTO Bersama

```text
types/career.ts            # CareerSuggestionsDTO, CareerSuggestionItem, CareerSuggestionsRequest
lib/domain/career.ts       # validasi CareerSuggestionsRequest & output schema 2..3 item
lib/career/suggestions.ts  # orkestrasi: facts -> prompt -> LLM -> sanitasi DTO
lib/prompts/career-suggestions.ts
app/api/career/suggestions/route.ts
```

---

## 8. Edge Cases, Checklist & Open Issues (`[ISI]`)
- **Edge Cases:** Profil dengan `skills: []` dan `experiences: []` (hanya `education`) tetap menghasilkan minimal 2 saran posisi magang/pemula yang jujur berbasis jurusan pendidikan tanpa mengarang skill.
- **Checklist Implementasi:**
  - [x] Tidak ada pemanggilan LLM langsung di luar `lib/providers/llm/gateway.ts`.
  - [x] `sampleJobSummary` selalu memenuhi syarat minimal 30 karakter milik `VR-JOB-001`.
  - [x] `matchedFacts` difilter terhadap fakta profil di kode (unit test + gate Batch 4 GATE 15).
  - [x] Disclaimer "bukan tes bakat" selalu menyertai respons.
  - [x] GET mengembalikan hasil tersimpan tanpa panggilan LLM.
  - [x] POST melakukan upsert hasil per profil saat generate/regenerate.
- **Open Issues:** Tidak ada open issue khusus; bergantung pada `LLMProvider` (`OPS`).

---

## 9. Standardisasi Codebase & Tipe DTO (`types/career.ts`)

```ts
export interface CareerSuggestionsRequest {
  profileId: string;
  preferredLang?: "en-US" | "de-DE" | "ja-JP";
}

export interface CareerSuggestionItem {
  id: string;
  roleTitle: string;
  rationaleId: string;
  matchedFacts: string[];
  suggestedTargetLang: "en-US" | "de-DE" | "ja-JP";
  sampleJobSummary: string;
}

export interface CareerSuggestionsDTO {
  isEstimation: true;
  disclaimerId: string;
  suggestions: CareerSuggestionItem[];
}
```

- **Standar Response & Error:** Menggunakan `ok()` dan `fail()` dari `lib/http.ts` sesuai `00_CODEBASE.md` §4.
- **Guardrail Prompt (`lib/prompts/career-suggestions.ts`):**
  - Prompt hanya menerima `ProfileDTO` terstruktur (tidak menerima raw HTML/file).
  - Menegaskan aturan `BR-CAR-001`: dilarang mengarang keahlian atau pengalaman kerja di luar `ProfileDTO`; sertakan `matchedFacts` yang persis ada di profil.
