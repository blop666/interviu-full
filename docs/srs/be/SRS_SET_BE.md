# SRS SET — Backend
**Modul:** Pengaturan dan Privasi (`SET`) · **Feature PRD:** F-SET-01—05 · **Versi:** 1.0
**Implementation Status:** Pending
**SRS FE terkait:** `SRS_SET_FE.md`
**Sumber kebenaran:** `01_PRD.md` §3.13 & §9, `00_PROJECT_CONTEXT.md` §5, `00_CODEBASE.md` §4 & §11

---

## 1. Ringkasan dan Alur (`WF-SET-001`)

Modul `SET` mengelola pengaturan profil akun (`name`, preferensi bahasa/mode default), pengelolaan status persetujuan privasi (`F-SET-04`), serta fitur krusial **Hard Delete Akun & Seluruh Data (`F-SET-03`, `BR-SET-001`)**.

---

## 2. Business Rules

### BR-SET-001: Hard Delete Akun & Data Pengguna *(ex BR-13)*
- Saat pengguna meminta penghapusan akun/data (`DELETE /api/me`), sistem **wajib menghapus permanen** seluruh data pribadi pengguna (`users`, `auth_sessions`, `documents`, `profiles`, `job_postings`, `sessions`, `turns`, `answers`, `evaluations`, `corrections`, `pronunciation_results`, `reports`, `language_notes`, `consents`, `usage_counters`) dalam transaksi DB + menghapus session cookie.
- Role `DEMO_JUDGE` **dilarang** melakukan hard delete akun demo (`403 FORBIDDEN`; gunakan `POST /api/demo/reset`).
- Catat `audit_events` (`action: 'account.deleted'`) dengan `actor_id = null` / redacted tanpa menyimpan nama atau email pengguna.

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
  "meta": { "requestId": "req_..." }
}
```

### API-SET-002: Perbarui Pengaturan Akun
- **Method dan route:** `PATCH /api/me/settings`
- **Auth/Role/Ownership:** Wajib login (`LEARNER`); `DEMO_JUDGE` ditolak `403`.
- **Request Body:** `{ "name"?: string, "defaultTargetLang"?: string, "defaultMode"?: string }`
- **Response (`200 OK`):** `UserSettingsDTO`.

### API-SET-003: Cabut Persetujuan Privasi
- **Method dan route:** `POST /api/me/consent/revoke`
- **Auth/Role/Ownership:** Wajib login (`LEARNER`).
- **Response (`200 OK`):** `{ "data": { "status": "revoked" }, "meta": { "requestId": "req_..." } }`

### API-SET-004: Hapus Akun & Seluruh Data Permanen (Hard Delete)
- **Method dan route:** `DELETE /api/me`
- **Auth/Role/Ownership:** Wajib login (`LEARNER`); `DEMO_JUDGE` ditolak `403 FORBIDDEN`.
- **Request Body:** `{ "confirmationText": "HAPUS" }`
- **Response (`200 OK`):** `{ "data": { "deleted": true }, "meta": { "requestId": "req_..." } }` + clear session cookie.
- **Error mapping:** `400 VALIDATION_ERROR` (teks konfirmasi salah), `403 FORBIDDEN` (`DEMO_JUDGE`).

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
app/api/me/settings/route.ts
app/api/me/consent/revoke/route.ts
app/api/me/route.ts        # DELETE /api/me
```

---

## 8. Open Issues dan `[ISI]`
1. **`[ISI]` F-SET-05 (Antarmuka Berbahasa Inggris):** Berprioritas `Low` (Batch 5 Stretch); default MVP adalah Bahasa Indonesia (`BR-SYS-001`).
