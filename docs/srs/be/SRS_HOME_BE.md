# SRS HOME — Backend
**Modul:** Beranda dan Riwayat (`HOME`) · **Feature PRD:** F-HOME-01—05 · **Versi:** 1.1
**Implementation Status:** Pending
**SRS FE terkait:** `docs/srs/fe/SRS_HOME_FE.md`
**Sumber kebenaran:** `01_PRD.md` §3.11, `00_TECH_STACK.md` §7, `00_CODEBASE.md` §4 & §11

---

## 1. Ringkasan dan Alur (`WF-HOME-001`)

Modul `HOME` menyediakan data agregat untuk **Beranda** (`/home`), **Hub Latihan** (`/practice`), dan **Riwayat Sesi** (`/history`), meliputi:
1. Ringkasan sesi aktif (`in_progress`) agar pengguna bisa melanjutkan lintas perangkat.
2. Tren perkembangan skor Isi & Bahasa antar sesi (`F-HOME-03`).
3. Ringkasan kuota harian WIB (`OPS`) dan jumlah Catatan Bahasa Pribadi (`PROF`).
4. Daftar riwayat sesi dengan **cursor pagination** (`{ items, nextCursor }`) serta penghapusan sesi milik pengguna (`F-HOME-05`).
   - Catatan UI (v1.1): `/history` kini khusus sebagai **indeks sesi** (KPI rata-rata, grafik perbandingan antar sesi, filter status, tabel riwayat, hapus sesi). Detail evaluasi & review per giliran dibuka di `/report/[sessionId]` (`REP`).
   - Catatan UI (v1.1): `QuotaSummaryCard` di `/home` membaca kuota dari `HomeSummaryDTO.quota` (`GET /api/home/summary`), bukan dari `GET /api/usage`.
   - Catatan UI (v1.1): `StudyStreakCard` di `/home` saat ini memakai data stub/turunan lokal (`lib/study-streak.ts`); `HomeSummaryDTO` belum mengirim durasi belajar harian (opsional untuk fase berikutnya).

```text
GET /api/home/summary
  → requireAuth() + scope user_id = authorizedUserId
  → paralel query ringan (tanpa select * kolom JSONB besar):
      1. latest active session (status = 'in_progress')
      2. max 10 laporan terakhir (content_score, language_score, target_lang, created_at)
      3. count active language_notes
      4. usage_counters hari WIB ini
  → kembalikan HomeSummaryDTO
```

---

## 2. Business Rules

### BR-HOME-001: Isolasi & Ownership Sesi
- Seluruh query daftar, ringkasan, dan hapus sesi wajib difilter dengan `user_id = authorizedUserId`.

### BR-HOME-002: Cursor Pagination (`00_TECH_STACK.md` §7)
- Daftar riwayat sesi (`GET /api/sessions`) memakai cursor pagination `{ items, nextCursor }` berbasis `(created_at, id)` dengan batas `limit` default `10` (maks `30`), tanpa `select *` pada kolom JSONB besar (`plan_json`, `decision_trace_json`).

### BR-HOME-003: Tren Perkembangan Antar Sesi (`F-HOME-03`)
- Data tren perkembangan mengambil maksimal **10 sesi terakhir** yang berstatus `completed` atau `partial` beserta `contentScore`, `languageScore`, `targetLang`, dan `createdAt` dari tabel `reports`.

---

## 3. Validation Rules

### VR-HOME-001: Query List Sessions
- `cursor`: string base64 opsional (`createdAt|id`). Cursor rusak/invalid mengembalikan `400 VALIDATION_ERROR`.
- `limit`: integer `1..30` (default `10`).
- `targetLang`: opsional `'en-US' | 'de-DE' | 'ja-JP'`.
- `status`: opsional `'draft' | 'in_progress' | 'completed' | 'partial' | 'abandoned'`.

---

## 4. API

### API-HOME-001: Ringkasan Beranda & Tren Perkembangan
- **Method dan route:** `GET /api/home/summary`
- **Auth/Role/Ownership:** Wajib login; scope `user_id = authorizedUserId`.
- **Response (`200 OK` — `HomeSummaryDTO`):**
```json
{
  "data": {
    "activeSession": {
      "id": "uuid",
      "status": "in_progress",
      "targetLang": "en-US",
      "mode": "practice",
      "currentTurn": 3,
      "updatedAt": "2026-12-11T12:00:00.000Z"
    },
    "scoreTrend": [
      {
        "sessionId": "uuid",
        "date": "2026-12-10T10:00:00.000Z",
        "targetLang": "en-US",
        "contentScore": 72,
        "languageScore": 68
      }
    ],
    "topLanguageNotesCount": 3,
    "quota": {
      "dateWib": "2026-12-11",
      "sessionsUsed": 1,
      "sessionsLimit": 3,
      "aiCallsUsed": 12,
      "aiCallsLimit": 40
    }
  },
  "meta": { "requestId": "req_01J..." }
}
```
- **Error mapping:** `401 UNAUTHENTICATED`, `500 INTERNAL_ERROR`.

### API-HOME-002: Daftar Riwayat Sesi (Cursor Pagination)
- **Method dan route:** `GET /api/sessions`
- **Auth/Role/Ownership:** Wajib login; scope `user_id = authorizedUserId`.
- **Request Query:** `?cursor=...&limit=10&targetLang=...&status=...`
- **Response (`200 OK`):**
```json
{
  "data": {
    "items": [
      {
        "id": "uuid",
        "targetLang": "en-US",
        "level": "intermediate",
        "mode": "practice",
        "status": "completed",
        "currentTurn": 6,
        "contentScore": 78,
        "languageScore": 74,
        "createdAt": "2026-12-11T12:00:00.000Z"
      }
    ],
    "nextCursor": "MjAyNi0xMi0xMVQxMjowMDowMC4wMDBafHV1aWQ="
  },
  "meta": { "requestId": "req_01J..." }
}
```
- **Error mapping:** `400 VALIDATION_ERROR`, `401 UNAUTHENTICATED`, `500 INTERNAL_ERROR`.

### API-HOME-003: Hapus Sesi (`F-HOME-05`)
- **Method dan route:** `DELETE /api/sessions/[sessionId]`
- **Auth/Role/Ownership:** Wajib login; cek `session.user_id === authorizedUserId` (bila bukan milik user → `404 NOT_FOUND`).
- **Response (`200 OK`):** `{ "data": { "deleted": true, "id": "uuid" }, "meta": { "requestId": "req_..." } }`
- **Deskripsi:** Menghapus sesi beserta `turns`, `answers`, `evaluations`, `corrections`, `pronunciation_results`, dan `reports` terkait lewat `ON DELETE CASCADE`.
- **Error mapping:** `401 UNAUTHENTICATED`, `404 NOT_FOUND`.

---

## 5. Functional Requirements

### FR-HOME-BE-001: Ringkasan Beranda & Tren Perkembangan (Status: Pending)
- **Feature:** F-HOME-01, F-HOME-03 · **Implements:** `API-HOME-001`
- **Acceptance:** `AC-HOME-BE-001` — Mengembalikan sesi aktif (untuk tombol Lanjutkan), tren skor maks 10 sesi terakhir, dan kuota hari ini (WIB).

### FR-HOME-BE-002: Riwayat Sesi Paginated & Hapus Sesi (Status: Pending)
- **Feature:** F-HOME-02, F-HOME-05 · **Implements:** `API-HOME-002`, `API-HOME-003`
- **Acceptance:** `AC-HOME-BE-002` — Cursor pagination tidak mengembalikan item duplikat; hapus sesi membersihkan seluruh turunan via cascade.

---

## 6. Data Model dan Migrasi
Menggunakan tabel `sessions`, `reports`, `language_notes`, dan `usage_counters` yang sudah didefinisikan pada modul `PLAN`, `REP`, `PROF`, dan `OPS` (dengan index `(user_id, created_at)`).

---

## 7. Struktur Folder & DTO Bersama

```text
types/home.ts              # HomeSummaryDTO, SessionListItemDTO
lib/domain/pagination.ts   # encodeCursor(), decodeCursor()
app/api/home/summary/route.ts
app/api/sessions/route.ts  # GET list (bersama POST create di PLAN)
app/api/sessions/[sessionId]/route.ts # DELETE
```

---

## 8. Edge Cases, Checklist & Open Issues (`[ISI]`)
- **Edge Cases:** Pengguna baru dengan 0 sesi mengembalikan `activeSession: null`, `scoreTrend: []`, `items: []`, `nextCursor: null`; cursor invalid mengembalikan `400 VALIDATION_ERROR`.
- **Checklist Implementasi:**
  - [ ] Tidak menggunakan `select *` pada query daftar sesi.
  - [ ] Verifikasi `EXPLAIN ANALYZE` memakai index `(user_id, created_at)`.
- **`[ISI]` Tampilan Catatan Bahasa (`F-HOME-04`):** Menggunakan endpoint `GET /api/language-notes` (`API-PROF-004`) secara langsung di FE tanpa duplikasi endpoint.
