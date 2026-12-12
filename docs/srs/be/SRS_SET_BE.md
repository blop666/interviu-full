# SRS SET — Backend
**Modul:** Pengaturan dan Privasi (`SET`) · **Feature PRD:** F-SET-01—05 · **Versi:** 1.0
**Implementation Status:** Pending
**SRS FE terkait:** `docs/srs/fe/SRS_SET_FE.md`
**Sumber kebenaran:** `01_PRD.md` §3.13 & §9, `00_PROJECT_CONTEXT.md` §5, `00_CODEBASE.md` §4 & §11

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
- **Request Body (`UpdateAccountRequest`):** `{ "name"?: string, "defaultTargetLang"?: string, "defaultMode"?: string }`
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

---

## 5. Functional Requirements

### FR-SET-BE-001: Pengaturan Akun & Kelola Persetujuan (Status: Pending)
- **Feature:** F-SET-01, F-SET-04 · **Implements:** `API-SET-001`, `API-SET-002`, `API-SET-003`
- **Acceptance:** `AC-SET-BE-001` — Pencabutan persetujuan langsung memblokir pembuatan sesi baru (`403 CONSENT_REQUIRED`).

### FR-SET-BE-002: Hard Delete Transaksional & Redacted Audit (Status: Pending)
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
app/api/me/settings/route.ts
app/api/me/consent/revoke/route.ts
app/api/me/route.ts        # DELETE /api/me
```

---

## 8. Edge Cases, Checklist & Open Issues (`[ISI]`)
- **Edge Cases:** Pengguna mencoba hard delete saat masih punya sesi `in_progress` (tetap berhasil via cascade); `ai_runs` tetap ada sebagai metadata anonim (`user_id` di-set `NULL` via `ON DELETE SET NULL`).
- **Checklist Implementasi:**
  - [ ] Integration test memverifikasi `DELETE /api/me` menghapus seluruh data pribadi di semua tabel terkait.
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
