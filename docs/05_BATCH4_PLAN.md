# 05 - Rencana Batch 4: Retensi dan Polesan (HOME, SET, CAR, SYS)
**Modul:** Beranda & Riwayat (`HOME`), Pengaturan & Privasi (`SET`), Arah
Karier (`CAR`), Halaman Sistem (`SYS`)
**Tanggal mulai:** 15 Des 2026
**Prasyarat:** Batch 1-3 lulus gate (`EXEC-007` 26/26, `EXEC-008` 28/28,
`EXEC-010` 23/23)
**Status:** Sedang dikerjakan

> Batch 4 menutup **fondasi data dan privasi** produk: beranda yang bisa
> dilanjutkan, riwayat yang bisa dicari, pengaturan yang bisa disimpan,
> pencabutan persetujuan yang benar-benar berlaku, penghapusan akun yang
> benar-benar menghapus, dan saran karier yang jujur bersandar pada CV.
>
> Setelah Batch 4, apa pun yang berubah tinggal **mengganti isi**, bukan
> **memperbaiki fondasi**.

---

## 1. Tujuan

1. `HOME` - ringkasan beranda ( sesi aktif, tren skor, kuota hari ini,
   jumlah catatan bahasa) dan riwayat sesi dengan cursor pagination.
2. `HOME` - penghapusan satu sesi beserta seluruh turunannya.
3. `SET` - pengaturan akun (nama, bahasa target default, mode default) dan
   status persetujuan.
4. `SET` - pencabutan persetujuan yang langsung memblokir seluruh endpoint
   AI dan sesi baru.
5. `SET` - **hard delete** akun beserta seluruh data pribadi (BR-SET-001).
6. `SET` - ekspor seluruh data pengguna (portabilitas data).
7. `CAR` - 2-3 saran arah karier dari fakta CV, tanpa klaim tes bakat.
8. `SYS` - halaman sistem (`error.tsx`, `not-found.tsx`) dan kode galat
   bersama.

## 2. Batasan Biaya

- Modul `HOME` dan `SET` **tanpa panggilan AI** - biaya $0.
- Modul `CAR` memakai LLM yang sama seperti modul lain (satu pintu LLM).
  Satu permintaan = satu panggilan AI. Batas 10 permintaan / 10 menit per
  pengguna.
- Tidak ada env var baru. Tidak ada migrasi database baru.

## 3. Keputusan yang Dikunci

| ID | Keputusan | Alasan |
|---|---|---|
| **K-5** | `app/error.tsx` dan `app/not-found.tsx` **tidak** dibuat oleh BE; `SRS_SYS_FE` tetap `Pending` | Pasangan FE memiliki UI kit dan akan membuat halaman sistem. Modul SYS di sisi BE = kode galat bersama (`00_CODEBASE.md` §4) yang sudah dipakai semua route. |
| **K-6** | Ekspor data jadi endpoint nyata `GET /api/me/export` dengan API ID baru `API-SET-005` | Roadmap §7.3 mewajibkan `lib/privacy/export.ts`. Tanpa endpoint, ekspor tidak berguna. Penambahan endpoint (bukan perubahan kontrak lama) dicatat sebagai *Contract Change* aditif di `EXECUTION_LOG`. Registri 43 -> 44 API. |
| **K-7** | `GET /api/sessions` naik ke cursor pagination `createdAt|id` (base64), `limit` default 10 maks 30, filter `targetLang` + `status` | BR-HOME-002 + VR-HOME-001. Implementasi lama (offset, limit 20, tanpa filter, tanpa skor) tidak memenuhi kontrak. |
| **K-8** | Preferensi default (`defaultTargetLang`, `defaultMode`) tetap di tabel `profiles`; `PATCH /api/me/settings` melakukan **upsert** baris profil bila belum ada | `profiles` punya unique index `profiles_user_unique`, jadi upsert aman tanpa migrasi. `name` + `preferredUiLang` tetap di tabel `users`. |
| **K-9** | `POST /api/me/consent/revoke` **memperbarui** baris consent terakhir, bukan menyisipkan baris baru | `hasConsent()` membaca baris terbaru. Menyisipkan baris baru bisa menyisakan dua baris dengan `created_at` identik -> status jadi ambigu. Memperbarui satu baris membuat pencabutan deterministik. |
| **K-10** | `DELETE /api/sessions/[id]` menghapus data sesi saja; dokumen & lowongan **tetap** (aset pengguna) dengan `session_id` di-set `NULL` | Kontrak API-HOME-003 menyebut `turns`, `answers`, `evaluations`, `corrections`, `pronunciation_results`, `reports`. Dokumen/lowongan tidak disebut, dan dihapusnya berarti pengguna kehilangan CV-nya. |
| **K-11** | `GET /api/usage` (API-OPS-002) ditambah `speechSecondsUsed` + `speechSecondsLimit` | Menutup temuan `EXEC-010` butir 4 (kuota suara belum tampil). Perubahan **aditif** - field lama tidak berubah. Dicatat sebagai *Contract Change*. |

## 4. Aturan Kerja (R) yang Dipilih

| ID | Aturan |
|---|---|
| **R-7** | Gate keluar Batch 4 = **22 pemeriksaan API** + `npm run test` + `npm run lint` + `npm run build` = **25/25**. |
| **R-8** | Hard delete diverifikasi **per tabel**: gate melakukan `SELECT count(*)` pada seluruh tabel milik `user_id` setelah `DELETE /api/me` dan memeriksa semuanya 0 (kecuali `ai_runs` yang memang di-anonimkan). |
| **R-9** | Audit `account.deleted` **tidak** menyimpan `user_id`, nama, maupun email mentah (`actorId = null`, `resourceId = null`, metadata redacted). |
| **R-10** | Tidak ada migrasi database baru pada Batch 4. Skema yang ada sudah cukup (semua FK `user_id` sudah `ON DELETE CASCADE`, `ai_runs.user_id` & `audit_events.actor_id` sudah `ON DELETE SET NULL`). |
| **R-11** | Modul `CAR` tidak memanggil LLM di luar `lib/providers/llm/gateway.ts`. Prompt memakai `wrapUntrusted` supaya isi CV diperlakukan sebagai data. |
| **R-12** | `matchedFacts` hasil LLM **difilter di kode** terhadap fakta yang benar-benar ada di profil. Facta yang tidak ada di profil dibuang, bukan diteruskan ke FE. |
| **R-13** | Setiap fase selesai dengan `npm run typecheck && npm run lint && npm run test` hijau. |

## 5. Kontrak API

### 5.1 `GET /api/home/summary` (API-HOME-001)

```json
{
  "data": {
    "activeSession": {
      "id": "uuid", "status": "in_progress", "targetLang": "en-US",
      "mode": "practice", "currentTurn": 3,
      "updatedAt": "2026-12-15T12:00:00.000Z"
    },
    "scoreTrend": [
      { "sessionId": "uuid", "date": "2026-12-14T10:00:00.000Z",
        "targetLang": "en-US", "contentScore": 72, "languageScore": 68 }
    ],
    "topLanguageNotesCount": 3,
    "quota": {
      "dateWib": "2026-12-15", "sessionsUsed": 1, "sessionsLimit": 3,
      "aiCallsUsed": 12, "aiCallsLimit": 40,
      "speechSecondsUsed": 42, "speechSecondsLimit": 900
    }
  },
  "meta": { "requestId": "req_..." }
}
```

- `activeSession` = `null` untuk pengguna tanpa sesi aktif.
- `scoreTrend` = maksimal 10 sesi `completed`/`partial` terakhir yang punya
  laporan, **terkecil ke terbesar** (kronologis) supaya FE bisa menggambar
  garis tren.
- `contentScore` / `languageScore` boleh `null` (sesi parsial belum dinilai).
- Lazy check `markAbandonedSessions` dijalankan lebih dulu supaya sesi idle
  > 2 jam tidak muncul sebagai "Lanjutkan".

### 5.2 `GET /api/sessions` (API-HOME-002)

- Query: `?cursor=...&limit=10&targetLang=en-US&status=completed`.
- `cursor` = base64 dari `createdAt|id`. Cursor rusak -> `400 VALIDATION_ERROR`.
- `limit` = 1..30, default 10.
- Response: `{ items: SessionListItemDTO[], nextCursor: string | null }`.
- `SessionListItemDTO` adalah **superset** `SessionSummaryDTO` (field lama
  tidak berubah) plus `contentScore` dan `languageScore`.
- Query hanya memilih kolom yang dipakai - **tidak ada `select *`** pada
  `plan_json` / `decision_trace_json`.

### 5.3 `DELETE /api/sessions/[sessionId]` (API-HOME-003)

- Sesi milik pengguna lain -> `404 NOT_FOUND` (bukan 403).
- Response: `{ "data": { "deleted": true, "id": "uuid" } }`.
- Audit: `session.deleted`.

### 5.4 `GET /api/me/settings` (API-SET-001) & `PATCH /api/me/settings` (API-SET-002)

```json
{
  "data": {
    "id": "uuid", "name": "Rani Putri", "email": "rani@example.com",
    "role": "LEARNER", "preferredUiLang": "id",
    "defaultTargetLang": "en-US", "defaultMode": "practice",
    "consent": {
      "status": "granted", "version": "2026-12-v1",
      "grantedAt": "2026-12-11T12:00:00.000Z"
    }
  },
  "meta": { "requestId": "req_..." }
}
```

- `PATCH` body: `{ name?, defaultTargetLang?, defaultMode?, preferredUiLang? }`.
- `DEMO_JUDGE` -> `403 FORBIDDEN` untuk `PATCH`.
- `name` 2-80 karakter; `preferredUiLang` `id | en`.

### 5.5 `POST /api/me/consent/revoke` (API-SET-003)

- Response: `{ "data": { "status": "revoked" } }`.
- Setelahnya `GET /api/sessions` (POST) dan endpoint AI memblokir dengan
  `403 CONSENT_REQUIRED`.
- Audit: `consent.revoked`.

### 5.6 `DELETE /api/me` (API-SET-004)

- Body: `{ "confirmationText": "HAPUS" }` (case-sensitive).
- Salah ketik -> `400 VALIDATION_ERROR` + `fieldErrors.confirmationText`.
- `DEMO_JUDGE` -> `403 FORBIDDEN` (pakai `POST /api/demo/reset`).
- Menghapus: `users`, `auth_sessions`, `documents`, `profiles`,
  `job_postings`, `sessions`, `turns`, `answers`, `evaluations`,
  `corrections`, `pronunciation_results`, `reports`, `language_notes`,
  `consents`, `usage_counters` (baris milik user).
- **Tetap ada**: `ai_runs` (metadata, `user_id` -> `NULL`) dan `audit_events`
  (`actor_id` -> `NULL`). Tidak ada isi CV/jawaban di sana.
- Cookie sesi dihapus; response `{ "data": { "deleted": true } }`.

### 5.7 `GET /api/me/export` (API-SET-005, baru)

- Response: `{ "data": { "exportedAt": "...", "account": {...},
  "documents": [...], "profiles": [...], "sessions": [...], ... } }`.
- **Tidak** memuat `passwordHash`, token sesi, kunci API, atau isi `ai_runs`.
- Audit: `account.exported`.

### 5.8 `POST /api/career/suggestions` (API-CAR-001)

- Body: `{ "profileId": "uuid", "preferredLang": "en-US" }` (`preferredLang`
  opsional).
- Profil milik pengguna lain / belum ada -> `404 NOT_FOUND`.
- Rate limit 10 permintaan / 10 menit per pengguna.
- Response: `CareerSuggestionsDTO` dengan `isEstimation: true` dan
  `disclaimerId` yang menegaskan **bukan tes bakat resmi**.
- 2-3 saran, tiap saran berisi `matchedFacts` yang **wajib ada di profil**.

## 6. Skema Database

Tidak ada migrasi baru (R-10). Yang dipakai:

| Tabel | Dipakai untuk |
|---|---|
| `users` | identitas, `preferred_ui_lang`, target hard delete |
| `profiles` | `default_target_lang`, `default_mode`, facts untuk CAR |
| `consents` | status persetujuan (granted / revoked) |
| `sessions`, `reports` | ringkasan beranda, tren skor, riwayat |
| `language_notes` | jumlah catatan bahasa di beranda |
| `usage_counters` | kuota harian (sesi, AI, suara) |
| `documents`, `job_postings` | ekspor data; aset pengguna |
| `ai_runs`, `audit_events` | jejak metadata yang di-anonimkan |

Jebakan driver postgres-js yang berlaku: setiap parameter numerik wajib
beri cast `::int`, dan objek `Date` mentah tidak boleh jadi parameter.

## 7. Gate Keluar Batch 4 (23 pemeriksaan API + 3 pemeriksaan tooling)

```bash
npm run dev -- --port 3100
GATE_BASE=http://localhost:3100 npm run gate:batch4
```

| # | Pemeriksaan | Hasil yang diharapkan |
|---|---|---|
| 1 | `GET /api/home/summary` | 200, ada `quota.dateWib` + `scoreTrend` |
| 2 | `GET /api/home/summary` tanpa login | 401 `UNAUTHENTICATED` |
| 3 | `GET /api/sessions` | 200, `items` + `nextCursor` |
| 4 | `GET /api/sessions` limit 0 | 400 `VALIDATION_ERROR` |
| 5 | `GET /api/sessions` cursor rusak | 400 `VALIDATION_ERROR` |
| 6 | `GET /api/sessions` filter status + `targetLang` | hanya sesi yang cocok |
| 7 | `GET /api/sessions` cursor pagination | dua halaman, tidak ada id duplikat |
| 8 | `DELETE /api/sessions/[id]` milik orang lain | 404 `NOT_FOUND` (bukan 403) |
| 9 | `DELETE /api/sessions/[id]` milik sendiri | 200, `{ deleted: true }` |
| 10 | Sesi terhapus: 6 tabel turunan | 0 baris untuk semua id turunan |
| 11 | `GET /api/me/settings` | 200, `consent.status` ada |
| 12 | `PATCH /api/me/settings` | 200, tersimpan |
| 13 | `PATCH /api/me/settings` nama 1 huruf | 400 `VALIDATION_ERROR` |
| 14 | `GET /api/me/export` | 200, memuat akun + sesi, tanpa `passwordHash` |
| 15 | `POST /api/career/suggestions` | 200, 2-3 saran + `disclaimerId` + `matchedFacts` |
| 16 | `POST /api/career/suggestions` profil orang lain | 404 `NOT_FOUND` |
| 17 | `POST /api/me/consent/revoke` | 200, `{ status: "revoked" }` |
| 18 | Setelah pencabutan, `POST /api/sessions` | 403 `CONSENT_REQUIRED` |
| 19 | `DELETE /api/me` konfirmasi salah | 400 `VALIDATION_ERROR` + `fieldErrors` |
| 20 | `DELETE /api/me` | 200, `{ deleted: true }` |
| 21 | Hard delete: 13 tabel pengguna | 0 baris di seluruh tabel milik user |
| 22 | Hard delete: `ai_runs` + `audit_events` | baris tetap ada, `user_id`/`actor_id` NULL |
| 23 | Hard delete: cookie sesi | cookie terhapus, akses berikutnya 401 |

Tambahan: `npm run test`, `npm run lint`, `npm run build` harus hijau
(dilewati bila memakai `--api-only`). Total gate = **26/26**.

## 8. Batas Batch 4 yang Diketahui

1. **`GET /api/usage` dan `GET /api/home/summary` memakai `usage_counters`
   per hari WIB.** Baris dibuat lazy saat kuota dipakai, jadi kuotanya
   selalu 0 untuk pengguna yang belum memakai apa pun.
2. **Ekspor data** menghasilkan JSON di memori. Untuk akun dengan riwayat
   besar ukurannya bisa besar; belum ada paging atau streaming. Batas
   praktik InterviU: 300 sesi per peserta lomba, masih aman.
3. **`sampleJobSummary` minimal 30 karakter** agar langsung bisa dikirim
   ke `POST /api/job-postings` (VR-JOB-001). Ringkasan yang lebih pendek
   ditolak sebagai keluaran tidak valid.
4. **`matchedFacts` difilter ketat.** Model sering menulis fakta yang
   sebenarnya tidak ada di CV (mis. "pengalaman tim"). Fakta seperti itu
   dibuang; bila sebuah saran kehilangan seluruh faktanya, saran itu
   dibuang. Bila menyisakan < 2 saran, keluaran dianggap tidak valid dan
   LLM dicoba sekali lagi -> `502 EVALUATION_INVALID_OUTPUT`.
5. **`/privacy` dan `/settings` adalah halaman FE.** BE hanya menyiapkan
   datanya; halaman dibuat pasangan FE.

## 9. Referensi

- `docs/00_SRS_INDEX.md` §5 (registri wiring) dan §6 (prioritas batch).
- `docs/srs/be/SRS_HOME_BE.md`, `SRS_SET_BE.md`, `SRS_CAR_BE.md`.
- `docs/srs/fe/SRS_HOME_FE.md`, `SRS_SET_FE.md`, `SRS_CAR_FE.md`.
- `docs/00_CODEBASE.md` §4 (envelope API), §5 (auth/tenant), §11 (DB).
- `docs/02_BATCH_ROADMAP.md` §7 (rencana Batch 4) dan §9 (Definition of Done).
- `docs/01_PRD.md` §3.11-§3.13 (F-HOME, F-CAR, F-SET).
- `docs/EXECUTION_LOG.md` entri `EXEC-010` (temuan yang harus ditutup).
