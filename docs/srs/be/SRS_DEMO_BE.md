# SRS DEMO — Backend
**Modul:** Demo dan Juri (`DEMO`) · **Feature PRD:** F-DEMO-01—04 · **Versi:** 1.0
**Implementation Status:** Pending
**SRS FE terkait:** `SRS_DEMO_FE.md`
**Sumber kebenaran:** `01_PRD.md` §3.15 & §9, `00_PROJECT_CONTEXT.md` §3 & §10, `00_CODEBASE.md` §5

---

## 1. Ringkasan dan Alur (`WF-DEMO-001`)

Modul `DEMO` menyediakan:
1. **Sesi Contoh statis (`F-DEMO-01`, `BR-18`)** yang dapat diakses publik di `/contoh` tanpa login dan **tanpa pemanggilan AI/database berbiaya**.
2. **Reset & isolasi sandbox untuk akun `DEMO_JUDGE` (`F-DEMO-02`, `F-DEMO-04`)** agar juri lomba dapat mengulang pengujian dengan bersih tanpa menyentuh data pengguna nyata.
3. Dukungan status tombol darurat **`DEMO_ONLY` (`F-DEMO-03`)**.

---

## 2. Business Rules

### BR-DEMO-001: Sesi Contoh Tanpa Login & Tanpa AI *(ex BR-18)*
- Data Sesi Contoh bersifat statis/terkurasi (mencakup 3 bahasa: `en-US`, `de-DE`, `ja-JP`, profil contoh, rencana 6 topik, transkrip wawancara, evaluasi dua jalur, kutipan terverifikasi, kartu pengucapan, dan Jejak Keputusan).
- Mengakses Sesi Contoh **tidak** mengurangi kuota harian dan **tidak** memanggil `LLMProvider`, `Azure`, atau `ElevenLabs`.

### BR-DEMO-002: Isolasi & Reset Sandbox `DEMO_JUDGE`
- Pengguna ber-role `DEMO_JUDGE` hanya boleh me-reset data miliknya sendiri (`POST /api/demo/reset`) dan dibatasi rate limit agar tidak disalahgunakan.

---

## 3. Validation Rules

### VR-DEMO-001: Query Sesi Contoh
- `?lang=en-US | de-DE | ja-JP` (default `en-US`). Nilai di luar daftar mengembalikan `400 VALIDATION_ERROR`.

---

## 4. API

### API-DEMO-001: Ambil Data Sesi Contoh Statis
- **Method dan route:** `GET /api/demo/sample`
- **Auth/Role/Ownership:** Publik (tanpa auth).
- **Request Query:** `?lang=en-US` (`en-US | de-DE | ja-JP`).
- **Response (`200 OK` — `SampleSessionDTO`):** Mengembalikan `{ profile, jobPosting, plan, turns, report }` yang strukturnya selaras dengan DTO modul `PROF`, `PLAN`, `INT`, `REP`.
- **Error mapping:** `400 VALIDATION_ERROR`.

### API-DEMO-002: Reset Data Sandbox Akun Demo Juri
- **Method dan route:** `POST /api/demo/reset`
- **Auth/Role/Ownership:** Wajib login dengan `role === 'DEMO_JUDGE'`. Role `LEARNER` ditolak `403 FORBIDDEN`.
- **Response (`200 OK`):** `{ "data": { "reset": true, "seededSessionsCount": 1 }, "meta": { "requestId": "req_..." } }`
- **Rate limit:** Maks 5 kali / 15 menit per akun demo.
- **Audit:** Catat `demo.reset` ke `audit_events`.

---

## 5. Functional Requirements

### FR-DEMO-BE-001: Endpoint Sesi Contoh Statis 3 Bahasa (Status: Pending)
- **Feature:** F-DEMO-01 · **Implements:** `API-DEMO-001`
- **Acceptance:** `AC-DEMO-BE-001` — `GET /api/demo/sample` mengembalikan data lengkap 3 bahasa dengan 0 pemanggilan LLM/DB write.

### FR-DEMO-BE-002: Sandbox Reset & Flag `DEMO_ONLY` (Status: Pending)
- **Feature:** F-DEMO-02, F-DEMO-03, F-DEMO-04 · **Implements:** `API-DEMO-002`
- **Acceptance:** `AC-DEMO-BE-002` — `POST /api/demo/reset` hanya bisa dipanggil `DEMO_JUDGE` dan mengembalikan data sandbox awal dengan bersih.

---

## 6. Data Model dan Migrasi
Tidak ada tabel baru; memakai fixture statis di `lib/demo/sample-sessions.ts` dan me-reset baris milik `DEMO_JUDGE` di `documents`, `profiles`, `job_postings`, `sessions`, `language_notes`.

---

## 7. Struktur Folder & DTO Bersama

```text
types/demo.ts              # SampleSessionDTO, DemoResetResponse
lib/demo/sample-sessions.ts # Fixture terkurasi en-US, de-DE, ja-JP
app/api/demo/sample/route.ts
app/api/demo/reset/route.ts
```

---

## 8. Open Issues dan `[ISI]`
1. **`[ISI]` Kredensial Seed `DEMO_JUDGE`:** Email/password atau mekanisme one-click login demo (`API-AUTH-003`) disimpan di env deployment Vercel sebelum penjurian.
