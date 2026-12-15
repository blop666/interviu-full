# SRS SET — Backend
**Modul:** Pengaturan dan Privasi (`SET`) · **Feature PRD:** F-SET-01—05 · **Versi:** 1.0
**Implementation Status:** Implemented (Batch 4 - `EXEC-011`; gate 23/23 hijau)
**SRS FE terkait:** `docs/srs/fe/SRS_SET_FE.md`
**Sumber kebenaran:** `01_PRD.md` §3.13 & §9, `00_PROJECT_CONTEXT.md` §5, `00_CODEBASE.md` §4 & §11

> **Catatan implementasi Batch 4** (keputusan terkunci di
> `docs/05_BATCH4_PLAN.md`):
>
> 1. **K-6 — Ekspor data jadi endpoint nyata.** `GET /api/me/export`
>    (API ID baru `API-SET-005`) dibuat karena roadmap §7.3 mewajibkan
>    `lib/privacy/export.ts`. Penambahan endpoint (bukan perubahan kontrak
>    lama) dicatat sebagai *Contract Change* aditif di `EXECUTION_LOG`.
>    Registri wiring naik dari 43 menjadi 44 API.
> 2. **K-8 — Preferensi default tetap di tabel `profiles`.**
>    `PATCH /api/me/settings` melakukan **upsert** baris profil bila
>    profil belum ada (unique index `profiles_user_unique` membuat
>    upsert ini aman tanpa migrasi). `name` & `preferredUiLang` tetap di
>    `users`.
> 3. **K-9 — Pencabutan persetujuan memperbarui baris consent terakhir**,
>    bukan menyisipkan baris baru. `hasConsent()` membaca baris terbaru;
>    menyisipkan baris baru bisa menyisakan dua baris dengan `created_at`
>    identik sehingga status jadi ambigu. `version` kebijakan yang pernah
>    disetujui **dipertahankan** supaya pengguna masih bisa melihat versi
>    kebijakan yang ia setujui.
> 4. **Hard delete** menghapus baris `users` (seluruh tabel anak cascade
>    lewat `ON DELETE CASCADE`). `ai_runs.user_id` dan
>    `audit_events.actor_id` menjadi `NULL` (`ON DELETE SET NULL`) sehingga
>    jejak metadata tetap ada tanpa terhubung ke orangnya.

---

## 1. Ringkasan dan Alur (`WF-SET-001`)

Modul `SET` mengelola pengaturan profil akun (`name`, preferensi bahasa target & mode default), pengelolaan status persetujuan privasi (`F-SET-04`), serta fitur krusial **Hard Delete Akun & Seluruh Data (`F-SET-03`, `BR-SET-001`)** agar pengguna memiliki kendali penuh atas datanya.

```text
DELETE /api/me { confirmationText: "HAPUS" }
  → requireAuth()
  → cek role !== 'DEMO_JUDGE' (bila DEMO_JUDGE → 403 FORBIDDEN)
  → validasi confirmationText === "HAPUS"
  → transaksi DB:
      1. catat audit_events (action: 'account.deleted', actor_id: null, redacted)
      2. DELETE FROM users WHERE id = authorizedUserId (cascade hapus seluruh data pribadi)
  → hapus httpOnly session cookie → kembalikan 200 OK
```

---

## 2. Business Rules

### BR-SET-001: Hard Delete Akun & Data Pengguna *(ex BR-13)*
- Saat pengguna meminta penghapusan akun/data (`DELETE /api/me`), sistem **wajib menghapus permanen** seluruh data pribadi pengguna (`users`, `auth_sessions`, `documents`, `profiles`, `job_postings`, `sessions`, `turns`, `answers`, `evaluations`, `corrections`, `pronunciation_results`, `reports`, `language_notes`, `consents`, `usage_counters`) dalam transaksi DB + menghapus session cookie.
- Role `DEMO_JUDGE` **dilarang** melakukan hard delete akun demo (`403 FORBIDDEN`; gunakan `POST /api/demo/reset`).
- Catat `audit_events` (`action: 'account.deleted'`) secara redacted tanpa menyimpan nama, email, atau `user_id` mentah.

### BR-SET-002: Pencabutan Persetujuan (`F-SET-04`)
- Jika pengguna mencabut persetujuan (`POST /api/me/consent/revoke`), status consent berubah menjadi `revoked` sehingga seluruh endpoint AI/sesi baru otomatis ditolak `403 CONSENT_REQUIRED` sampai pengguna menyetujui ulang atau menghapus akun.

---

## 3. Validation Rules

### VR-SET-001: Update Account (`UpdateAccountRequest`)
- `name`: string trim, 2–80 karakter.
- `preferredUiLang`: `'id' | 'en'` (default `'id'`; `'en'` adalah fitur stretch `F-SET-05`).
- `defaultTargetLang`: `'en-US' | 'de-DE' | 'ja-JP'`.
- `defaultMode`: `'simulation' | 'practice'`.

### VR-SET-002: Konfirmasi Hard Delete (`DeleteAccountRequest`)
- `confirmationText`: wajib persis `"HAPUS"` (case-sensitive) untuk mencegah penghapusan tidak sengaja.

---

## 4. API

### API-SET-001: Ambil Pengaturan Akun & Status Consent
- **Method dan route:** `GET /api/me/settings`
- **Auth/Role/Ownership:** Wajib login; scope `user_id = authorizedUserId`.
- **Response (`200 OK` — `UserSettingsDTO`):**
```json
{
  "data": {
    "id": "uuid",
    "name": "Rani Putri",
    "email": "rani@example.com",
    "role": "LEARNER",
    "preferredUiLang": "id",
    "defaultTargetLang": "en-US",
    "defaultMode": "practice",
    "consent": {
      "status": "granted",
      "version": "2026-12-v1",
      "grantedAt": "2026-12-11T12:00:00.000Z"
    }
  },
  "meta": { "requestId": "req_01J..." }
}
```
- **Error mapping:** `401 UNAUTHENTICATED`, `500 INTERNAL_ERROR`.

### API-SET-002: Perbarui Pengaturan Akun
- **Method dan route:** `PATCH /api/me/settings`
- **Auth/Role/Ownership:** Wajib login (`LEARNER`); `DEMO_JUDGE` ditolak `403 FORBIDDEN`.
- **Request Body (`UpdateAccountRequest`):** `{ "name"?: string, "defaultTargetLang"?: string, "defaultMode"?: string, "preferredUiLang"?: string }`
- Minimal satu field harus dikirim; body kosong ditolak `400 VALIDATION_ERROR`.
- **Response (`200 OK`):** `UserSettingsDTO`.
- **Error mapping:** `400 VALIDATION_ERROR`, `401 UNAUTHENTICATED`, `403 FORBIDDEN`.

### API-SET-003: Cabut Persetujuan Privasi
- **Method dan route:** `POST /api/me/consent/revoke`
- **Auth/Role/Ownership:** Wajib login (`LEARNER`).
- **Response (`200 OK`):** `{ "data": { "status": "revoked" }, "meta": { "requestId": "req_..." } }`
- **Audit:** Catat `consent.revoked` ke `audit_events`.

### API-SET-004: Hapus Akun & Seluruh Data Permanen (Hard Delete)
- **Method dan route:** `DELETE /api/me`
- **Auth/Role/Ownership:** Wajib login (`LEARNER`); `DEMO_JUDGE` ditolak `403 FORBIDDEN`.
- **Request Body (`DeleteAccountRequest`):** `{ "confirmationText": "HAPUS" }`
- **Response (`200 OK`):** `{ "data": { "deleted": true }, "meta": { "requestId": "req_..." } }` + clear session cookie.
- **Error Response (`400 Bad Request`):**
```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Konfirmasi penghapusan tidak valid.",
    "fieldErrors": { "confirmationText": ["Ketik HAPUS dengan huruf kapital untuk mengonfirmasi."] },
    "requestId": "req_01J..."
  }
}
```
- **Error mapping:** `400 VALIDATION_ERROR`, `401 UNAUTHENTICATED`, `403 FORBIDDEN` (`DEMO_JUDGE`).

### API-SET-005: Ekspor Data Pengguna (Portabilitas Data)
- **Method dan route:** `GET /api/me/export`
- **Auth/Role/Ownership:** Wajib login; seluruh query di-scope `user_id = authorizedUserId`.
- **Response (`200 OK` — `UserDataExport`):**
```json
{
  "data": {
    "exportedAt": "2026-12-15T12:00:00.000Z",
    "account": { "id": "uuid", "email": "rani@example.com", "name": "Rani Putri" },
    "consents": [],
    "documents": [],
    "profiles": [],
    "jobPostings": [],
    "languageNotes": [],
    "sessions": [],
    "turns": [],
    "answers": [],
    "evaluations": [],
    "corrections": [],
    "pronunciationResults": [],
    "reports": [],
    "aiRuns": []
  },
  "meta": { "requestId": "req_01J..." }
}
```
- **Yang TIDAK ikut:** `password_hash`, token sesi, kunci API, dan isi
  `ai_runs` (hanya metadata: komponen, model, token, latensi, status).
- **Audit:** Catat `account.exported` ke `audit_events`.
- **Error mapping:** `401 UNAUTHENTICATED`, `500 INTERNAL_ERROR`.

---

## 5. Functional Requirements

### FR-SET-BE-001: Pengaturan Akun & Kelola Persetujuan (Status: Implemented)
- **Feature:** F-SET-01, F-SET-04 · **Implements:** `API-SET-001`, `API-SET-002`, `API-SET-003`
- **Acceptance:** `AC-SET-BE-001` — Pencabutan persetujuan langsung memblokir pembuatan sesi baru (`403 CONSENT_REQUIRED`).

### FR-SET-BE-002: Hard Delete Transaksional & Redacted Audit (Status: Implemented)
- **Feature:** F-SET-03 · **Implements:** `API-SET-004`
- **Acceptance:** `AC-SET-BE-002` — Setelah `DELETE /api/me`, query ke seluruh tabel milik `user_id` mengembalikan 0 baris dan cookie sesi terhapus.

---

## 6. Data Model dan Migrasi
Menggunakan tabel `users`, `profiles`, `consents`, dan `audit_events` yang sudah ada (dengan `ON DELETE CASCADE` pada seluruh FK `user_id`).

---

## 7. Struktur Folder & DTO Bersama

```text
types/settings.ts          # UserSettingsDTO, UpdateAccountRequest, DeleteAccountRequest
lib/domain/settings.ts     # validasi UpdateAccount & confirmationText === "HAPUS"
lib/privacy/export.ts      # ekspor seluruh data pengguna (tanpa passwordHash)
lib/privacy/purge.ts       # hard delete akun + daftar tabel yang dibersihkan
app/api/me/settings/route.ts
app/api/me/consent/revoke/route.ts
app/api/me/route.ts        # DELETE /api/me
app/api/me/export/route.ts # GET /api/me/export
```

---

## 8. Edge Cases, Checklist & Open Issues (`[ISI]`)
- **Edge Cases:** Pengguna mencoba hard delete saat masih punya sesi `in_progress` (tetap berhasil via cascade); `ai_runs` tetap ada sebagai metadata anonim (`user_id` di-set `NULL` via `ON DELETE SET NULL`).
- **Checklist Implementasi:**
  - [x] Gate Batch 4 memverifikasi `DELETE /api/me` mengosongkan 13 tabel milik pengguna.
  - [x] Gate Batch 4 memverifikasi `ai_runs` & `audit_events` tetap ada dengan `user_id`/`actor_id` NULL.
  - [x] Gate Batch 4 memverifikasi cookie sesi terhapus (akses berikutnya 401).
  - [x] Ekspor data tidak pernah memuat `passwordHash` (unit test + gate).
- **`[ISI]` F-SET-05 (Antarmuka Berbahasa Inggris):** Berprioritas `Low` (Batch 5 Stretch); default MVP adalah Bahasa Indonesia (`BR-SYS-001`).

---

## 9. Standardisasi Codebase & Tipe DTO (`types/settings.ts`)

```ts
export interface UserSettingsDTO {
  id: string;
  name: string;
  email: string;
  role: "LEARNER" | "DEMO_JUDGE" | "ADMIN";
  preferredUiLang: "id" | "en";
  defaultTargetLang: "en-US" | "de-DE" | "ja-JP";
  defaultMode: "simulation" | "practice";
  consent: {
    status: "pending" | "granted" | "revoked";
    version: string;
    grantedAt: string | null;
  };
}

export interface UpdateAccountRequest {
  name?: string;
  defaultTargetLang?: "en-US" | "de-DE" | "ja-JP";
  defaultMode?: "simulation" | "practice";
}

export interface DeleteAccountRequest {
  confirmationText: "HAPUS";
}
```

- **Standar Keamanan:** Seluruh query memakai `user_id = authorizedUserId` dari sesi `httpOnly`; `DELETE /api/me` menghapus cookie sesi secara langsung lewat `Set-Cookie` maxAge=0.
