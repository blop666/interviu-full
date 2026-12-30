# SRS DEMO — Backend
**Modul:** Demo dan Juri (`DEMO`) · **Feature PRD:** F-DEMO-01—04 · **Versi:** 1.0
**Implementation Status:** Implemented (Batch 2 - `EXEC-008`; gate 28/28 hijau)
**SRS FE terkait:** `docs/srs/fe/SRS_DEMO_FE.md`
**Sumber kebenaran:** `01_PRD.md` §3.15 & §9, `00_PROJECT_CONTEXT.md` §3 & §10, `00_CODEBASE.md` §5

---

## 1. Ringkasan dan Alur (`WF-DEMO-001`)

Modul `DEMO` menyediakan:
1. **Sesi Contoh statis (`F-DEMO-01`, `BR-18`)** yang dapat diakses publik di `/contoh` tanpa login dan **tanpa pemanggilan AI maupun database berbiaya**.
2. **Reset & isolasi sandbox untuk akun `DEMO_JUDGE` (`F-DEMO-02`, `F-DEMO-04`)** agar juri lomba dapat mengulang pengujian dari kondisi awal tanpa menyentuh data pengguna nyata.
3. Dukungan status tombol darurat **`DEMO_ONLY` (`F-DEMO-03`)** saat provider eksternal bermasalah.

```text
Publik membuka /contoh → GET /api/demo/sample?lang=en-US
  → validasi lang ∈ {en-US, de-DE, ja-JP}
  → kembalikan fixture statis dari lib/demo/sample-sessions.ts (0 DB query, 0 AI call)

Juri login sebagai DEMO_JUDGE → klik Reset Sandbox → POST /api/demo/reset
  → requireAuth() + cek role === 'DEMO_JUDGE'
  → rate limit (5 req / 15 menit)
  → hapus data milik DEMO_JUDGE (documents, profiles, job_postings, sessions, language_notes)
   → hapus usage_counters agar kuota kembali 0 → catat audit_events ('demo.reset')
```

---

## 2. Business Rules

### BR-DEMO-001: Sesi Contoh Tanpa Login & Tanpa AI *(ex BR-18)*
- Data Sesi Contoh bersifat statis/terkurasi (mencakup 3 bahasa: `en-US`, `de-DE`, `ja-JP`, profil contoh, rencana 6 topik, transkrip wawancara, evaluasi dua jalur, kutipan terverifikasi, kartu pengucapan dengan `prosodyStatus: "not_available"` untuk `de-DE`/`ja-JP`, dan Jejak Keputusan).
- Mengakses Sesi Contoh **tidak** mengurangi kuota harian dan **tidak** memanggil `LLMProvider`, `Azure`, atau `ElevenLabs`.

### BR-DEMO-002: Isolasi & Reset Sandbox `DEMO_JUDGE`
- Pengguna ber-role `DEMO_JUDGE` hanya boleh me-reset data miliknya sendiri (`POST /api/demo/reset`). Role `LEARNER` ditolak `403 FORBIDDEN`.

### BR-DEMO-003: Kredensial Demo Tidak Di-commit
- Akun `DEMO_JUDGE` di-seed menggunakan nilai environment (`DEMO_JUDGE_EMAIL`, `DEMO_JUDGE_PASSWORD`), tidak pernah ditulis plaintext di kode sumber publik.
- Endpoint autentikasi demo memeriksa password request terhadap hash akun sebelum membuat session; endpoint reset sandbox tetap menerima body `{}`.

---

## 3. Validation Rules

### VR-DEMO-001: Query Sesi Contoh
- `?lang`: `'en-US' | 'de-DE' | 'ja-JP'` (default `'en-US'`). Nilai di luar daftar mengembalikan `400 VALIDATION_ERROR`.

---

## 4. API

### API-DEMO-001: Ambil Data Sesi Contoh Statis
- **Method dan route:** `GET /api/demo/sample`
- **Auth/Role/Ownership:** Publik (tanpa auth).
- **Request Query:** `?lang=en-US` (`en-US | de-DE | ja-JP`).
- **Response (`200 OK` — `SampleSessionDTO`):**
```json
{
  "data": {
    "isStaticSample": true,
    "targetLang": "en-US",
    "profile": { "headline": "Siswi SMK Rekayasa Perangkat Lunak", "skills": ["React", "TypeScript"] },
    "jobPosting": { "roleTitle": "Frontend Engineering Intern", "companyName": "PT Contoh Global" },
    "plan": { "topics": [], "decisionTrace": {} },
    "report": { "contentScore": 82, "languageScore": 76, "turnsReview": [] }
  },
  "meta": { "requestId": "req_01J..." }
}
```
- **Error mapping:** `400 VALIDATION_ERROR`.

### API-DEMO-002: Reset Data Sandbox Akun Demo Juri
- **Method dan route:** `POST /api/demo/reset`
- **Auth/Role/Ownership:** Wajib login dengan `role === 'DEMO_JUDGE'`. Role `LEARNER` ditolak `403 FORBIDDEN`.
- **Request Body:** `{}` (kosong).
- **Response (`200 OK`):**
```json
{
  "data": {
    "reset": true,
    "seededSessionsCount": 1
  },
  "meta": { "requestId": "req_01J..." }
}
```
- **Error mapping:** `401 UNAUTHENTICATED`, `403 FORBIDDEN`, `429 RATE_LIMITED`.
- **Rate limit:** Maks 5 kali / 15 menit per akun demo.
- **Audit:** Catat `demo.reset` ke `audit_events`.

---

## 5. Functional Requirements

### FR-DEMO-BE-001: Endpoint Sesi Contoh Statis 3 Bahasa (Status: Implemented - Batch 2)
- **Feature:** F-DEMO-01 · **Implements:** `API-DEMO-001`
- **Acceptance:** `AC-DEMO-BE-001` — `GET /api/demo/sample` mengembalikan data lengkap 3 bahasa (`en-US`, `de-DE`, `ja-JP`) dengan 0 pemanggilan LLM dan 0 penulisan DB.

### FR-DEMO-BE-002: Sandbox Reset & Flag `DEMO_ONLY` (Status: Implemented - Batch 2)
- **Feature:** F-DEMO-02, F-DEMO-03, F-DEMO-04 · **Implements:** `API-DEMO-002`
- **Acceptance:** `AC-DEMO-BE-002` — `POST /api/demo/reset` hanya bisa dipanggil `DEMO_JUDGE`, menghapus seluruh data sandbox dan usage counter milik akun dalam satu transaksi atomik.

---

## 6. Data Model dan Migrasi
Tidak ada tabel baru; memakai fixture statis di `lib/demo/sample-sessions.ts` untuk Sesi Contoh publik dan me-reset baris milik `DEMO_JUDGE` di `documents`, `profiles`, `job_postings`, `sessions`, `language_notes`, dan `usage_counters`. Reset sandbox tidak men-seed data baru; akun kembali kosong.

---

## 7. Struktur Folder & DTO Bersama

```text
types/demo.ts               # SampleSessionDTO, DemoResetResponse
lib/demo/sample-sessions.ts # Fixture terkurasi en-US, de-DE, ja-JP
app/api/demo/sample/route.ts
app/api/demo/reset/route.ts
```

---

## 8. Edge Cases, Checklist & Open Issues (`[ISI]`)
- **Edge Cases:** `DEMO_JUDGE` mencoba mengakses `DELETE /api/me` (ditolak di `SET` agar akun demo juri tidak terhapus permanen saat penjurian).
- **Checklist Implementasi:**
  - [ ] Pastikan data fixture `de-DE` & `ja-JP` di `sample-sessions.ts` menandai `prosodyStatus: "not_available"`.
- **`[ISI]` Kredensial Seed `DEMO_JUDGE`:** Email/password sandbox disetel via env deployment Vercel sebelum penjurian.

---

## 9. Standardisasi Codebase & Tipe DTO (`types/demo.ts`)

```ts
export interface SampleSessionDTO {
  isStaticSample: true;
  targetLang: "en-US" | "de-DE" | "ja-JP";
  profile: {
    headline: string;
    summary: string;
    skills: string[];
  };
  jobPosting: {
    roleTitle: string;
    companyName: string;
    requirements: string[];
  };
  plan: {
    topics: Array<{ index: number; title: string; weight: number; focus: string }>;
    decisionTrace: {
      cvFactsUsed: string[];
      jobRequirementsUsed: string[];
      rationaleId: string;
    };
  };
  report: {
    contentScore: number;
    languageScore: number;
    summaryId: string;
    topPriorities: string[];
    turnsReview: Array<{
      turnNumber: number;
      questionText: string;
      answerText: string;
      contentFeedbackId: string;
      corrections: Array<{
        originalQuote: string;
        suggestedFix: string;
        explanationId: string;
      }>;
    }>;
  };
}
```

- **Standar Response & Error:** Menggunakan `ok()` dan `fail()` dari `lib/http.ts` sesuai `00_CODEBASE.md` §4 (`ApiSuccess<T>` / `ApiError`).
- **Checklist Implementasi BE:**
  - [ ] Unit test memastikan `GET /api/demo/sample` mengembalikan data valid untuk `en-US`, `de-DE`, dan `ja-JP`.
  - [ ] Integration test memastikan `POST /api/demo/reset` menolak role `LEARNER` dengan `403 FORBIDDEN`.
