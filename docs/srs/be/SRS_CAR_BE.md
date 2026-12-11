# SRS CAR — Backend
**Modul:** Arah Karier (`CAR`) · **Feature PRD:** F-CAR-01—03 · **Versi:** 1.0
**Implementation Status:** Pending
**SRS FE terkait:** `SRS_CAR_FE.md`
**Sumber kebenaran:** `01_PRD.md` §3.12 & §9, `00_PROJECT_CONTEXT.md` §2, `00_CODEBASE.md` §4

---

## 1. Ringkasan dan Alur (`WF-CAR-001`)

Modul `CAR` melayani pengguna yang **belum memiliki lowongan kerja** (`F-JOB-05`) dengan memberikan **2–3 saran arah karier/posisi magang atau kerja pemula** berdasarkan fakta CV mereka (`BR-CAR-001`), tanpa mengklaim sebagai tes bakat atau psikotes resmi. Pengguna dapat langsung memilih salah satu saran untuk membuat sesi wawancara baru.

```text
POST /api/career/suggestions
  → requireAuth() + consentGranted === true
  → cek Profile milik user (wajib sudah ada) + cek kuota AI
  → panggil LLMProvider (berdasar ProfileDTO saja, tanpa mengarang fakta)
  → validasi JSON schema (2–3 saran peran, alasan dari CV, contoh kata kunci lowongan, saran bahasa)
  → kembalikan CareerSuggestionsDTO
```

---

## 2. Business Rules

### BR-CAR-001: Arah Karier Hanya dari CV *(ex BR-11)*
- Saran arah karier **wajib** merujuk fakta nyata dari `profiles` pengguna (keahlian, pendidikan, pengalaman PKL/proyek).
- Wajib menyertakan disclaimer bahwa saran bukan tes bakat atau penilaian psikologi resmi (`F-CAR-02`).

---

## 3. Validation Rules

### VR-CAR-001: Request Saran Karier
- `profileId`: UUID profil milik user.
- `preferredLang`: opsional `'en-US' | 'de-DE' | 'ja-JP'`.

---

## 4. API

### API-CAR-001: Hasilkan Saran Arah Karier dari Profil CV
- **Method dan route:** `POST /api/career/suggestions`
- **Auth/Role/Ownership:** Wajib login + consent; cek `profile.user_id === authorizedUserId`.
- **Request Body:** `{ "profileId": "uuid", "preferredLang"?: "en-US" }`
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
      }
    ]
  },
  "meta": { "requestId": "req_..." }
}
```
- **Error mapping:** `404 NOT_FOUND` (profil belum ada), `429 QUOTA_EXCEEDED`, `502 EVALUATION_INVALID_OUTPUT` / `PROVIDER_UNAVAILABLE`.

---

## 5. Functional Requirements

### FR-CAR-BE-001: Rekomendasi Arah Karier Berbasis CV (Status: Pending)
- **Feature:** F-CAR-01, F-CAR-02 · **Implements:** `API-CAR-001`
- **Acceptance:** `AC-CAR-BE-001` — Mengembalikan 2–3 saran peran beserta `matchedFacts` dari CV dan `disclaimerId`.

---

## 6. Data Model dan Migrasi
Tidak memerlukan tabel baru (hasil saran dipakai langsung untuk membuat `job_posting` sintetis atau sesi baru lewat `POST /api/sessions`).

---

## 7. Struktur Folder & DTO Bersama

```text
types/career.ts            # CareerSuggestionsDTO, CareerSuggestionItem
lib/prompts/career-suggestions.ts
app/api/career/suggestions/route.ts
```

---

## 8. Open Issues dan `[ISI]`
Tidak ada open issue khusus; bergantung pada `LLMProvider` (`OPS`).
