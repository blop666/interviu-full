# SRS AUTH — Backend
**Modul:** Akun dan Privasi (`AUTH`) · **Feature PRD:** F-AUTH-01—08 · **Versi:** 1.0
**Implementation Status:** Implemented (Batch 1 - `EXEC-006`; gate **26/26** hijau `EXEC-007`)
**SRS FE terkait:** `SRS_AUTH_FE.md`
**Sumber kebenaran:** `01_PRD.md` §3.1, `00_PROJECT_CONTEXT.md` §3 & §10, `00_CODEBASE.md` §4–5

---

## 1. Ringkasan dan Alur (`WF-AUTH-001`)

Modul `AUTH` mengelola pendaftaran, autentikasi email/password & Google OAuth, pencatatan persetujuan privasi & pemakaian AI (`consents`), proteksi sesi berbasis `httpOnly` cookie, isolasi data per `user_id`, akun demo juri (`DEMO_JUDGE`), serta rate limit auth.

```text
Client (Login / Register)
  → POST /api/auth/register | /api/auth/login | Google OAuth callback
  → rate limit per IP + email hash
  → verifikasi kredensial (timing-safe hash) → set httpOnly session cookie
  → cek status consent terbaru:
      - jika belum granted → FE menampilkan persetujuan privasi → POST /api/auth/consent
      - jika sudah granted → lanjut ke /home
```

---

## 2. Business Rules

### BR-AUTH-001: Sesi Cookie `httpOnly` Server-Side
- Autentikasi menggunakan sesi cookie `httpOnly`, `SameSite=Lax`, `Secure` (di produksi) yang diverifikasi di server (`lib/auth/session.ts`). Client tidak pernah menyimpan token atau secret di `localStorage`.
- **Token sesi disimpan sebagai hash.** Nilai cookie adalah token acak (≥ 32 byte, `crypto.randomBytes`) yang **tidak pernah** disimpan apa adanya; hanya `SHA-256(token)` yang tersimpan di `auth_sessions.token_hash`. Perbandingan dilakukan dengan hash → `timingSafeEqual`.
- **Password di-hash dengan `crypto.scrypt` bawaan Node** (tanpa package pihak ketiga): `scrypt(password, salt, 64)` dengan salt acak per-user dan `timingSafeEqual` saat verifikasi. Format tersimpan: `scrypt$<saltB64>$<hashB64>`.
- **Tanpa library autentikasi** (TS-02). Seluruh kontrak `/api/auth/*` di SRS ini diimplementasikan sendiri di `lib/auth/session.ts`; tidak ada Auth.js / Better Auth / Lucia yang perlu dikonfigurasi.
- **Masa berlaku sesi:** 30 hari (dikonfigurabel via `AUTH_SESSION_TTL_DAYS`); `auth_sessions` yang kedaluwarsa dibersihkan saat login berikutnya.

### BR-AUTH-002: Pesan Galat Kredensial Generik
- Login gagal (email tidak ditemukan atau password salah) **wajib** mengembalikan pesan generik yang sama (`"Email atau kata sandi salah."`, `401 UNAUTHENTICATED`) agar tidak membocorkan keberadaan akun.

### BR-AUTH-003: Persetujuan Privasi & AI Wajib (`F-AUTH-03`)
- Pengguna (`LEARNER`) wajib menyetujui kebijakan privasi (teks-saja, tanpa penyimpanan audio/file, hak hard delete) dan penggunaan AI sebelum dapat membuat sesi wawancara atau mengunggah CV.
- Persetujuan dicatat di tabel `consents` dengan `user_id`, `version`, `status = 'granted'`, dan `granted_at` (UTC). Endpoint terlindungi selain `/api/auth/*` mengembalikan `403 CONSENT_REQUIRED` jika belum disetujui.

### BR-AUTH-004: Isolasi Data & Ownership (`F-AUTH-05`)
- `userId` dari body/query client hanya hint; BE wajib mengambil `authorizedUserId` dari sesi server dan memfilter seluruh query dengan `user_id = authorizedUserId`.

### BR-AUTH-005: Akun Demo Juri (`DEMO_JUDGE`, `F-AUTH-06`)
- Akun demo juri disediakan untuk penilaian lomba. Kredensial demo **tidak boleh** di-hardcode di source code publik (diambil dari env atau seed khusus sandbox). Role `DEMO_JUDGE` terisolasi di sandbox dan tidak dapat menyentuh data `LEARNER` nyata.
- Login demo wajib memverifikasi password yang dikirim pengguna terhadap `users.password_hash` akun demo. Password plaintext tidak pernah disimpan atau dikembalikan oleh API.

### BR-AUTH-006: Rate Limit & Anti-Abuse (`F-AUTH-07`)
- Endpoint `/api/auth/login` dan `/api/auth/register` dibatasi maksimal **10 percobaan / 15 menit** per IP + email; melebihi batas mengembalikan `429 RATE_LIMITED`.

---

## 3. Validation Rules

### VR-AUTH-001: Register & Login Input
- `email`: format email valid, lowercase, trim, maks 254 karakter.
- `password`: minimal **8 karakter**, maksimal 72 karakter (batas aman scrypt); wajib kombinasi huruf dan angka saat register.
- `name`: string trim, 2–80 karakter (wajib saat register).

### VR-AUTH-002: Consent Input
- `version`: string non-empty (mis. `"2026-12-v1"`).
- `accepted`: boolean `true` (jika `false`, ditolak `400 VALIDATION_ERROR`).

---

## 4. API

Kontrak envelope standar: `ApiSuccess<T>` (`{ data, meta: { requestId } }`) dan `ApiError` (`{ error: { code, message, fieldErrors?, requestId } }`).

### API-AUTH-001: Daftar Akun Baru (Email & Password)
- **Method dan route:** `POST /api/auth/register`
- **Auth/Role/Ownership:** Publik (guest).
- **Request Body (`RegisterRequest`):**
```json
{
  "name": "Rani Putri",
  "email": "rani@example.com",
  "password": "Password123",
  "consentAccepted": true,
  "consentVersion": "2026-12-v1"
}
```
- **Response (`201 Created` — `AuthUserResponse`):**
```json
{
  "data": {
    "user": {
      "id": "uuid",
      "name": "Rani Putri",
      "email": "rani@example.com",
      "role": "LEARNER",
      "consentGranted": true
    }
  },
  "meta": { "requestId": "req_..." }
}
```
- **Error mapping:** `400 VALIDATION_ERROR`, `409 CONFLICT` (`"Email sudah terdaftar."`), `429 RATE_LIMITED`, `500 INTERNAL_ERROR`.
- **Audit:** Catat `auth.register` dan `consent.granted` ke `audit_events`.

### API-AUTH-002: Masuk (Email & Password)
- **Method dan route:** `POST /api/auth/login`
- **Auth/Role/Ownership:** Publik.
- **Request Body (`LoginRequest`):**
```json
{
  "email": "rani@example.com",
  "password": "Password123"
}
```
- **Response (`200 OK` — `AuthUserResponse`):** Sama dengan `API-AUTH-001`.
- **Error mapping:** `400 VALIDATION_ERROR`, `401 UNAUTHENTICATED` (`"Email atau kata sandi salah."`), `429 RATE_LIMITED`.
- **Audit:** Catat `auth.login_failed` jika gagal.

### API-AUTH-003: Masuk Akun Demo Juri
- **Method dan route:** `POST /api/auth/demo`
- **Auth/Role/Ownership:** Publik (hanya aktif jika `DEMO_JUDGE_ENABLED=true`).
- **Request Body (`DemoLoginRequest`):**
```json
{
  "password": "PasswordDemo123"
}
```
- **Response (`200 OK` — `AuthUserResponse`):** Mengembalikan user ber-role `DEMO_JUDGE` dengan `consentGranted: true` dan set session cookie sandbox.
- **Error mapping:** `400 VALIDATION_ERROR` (password kosong/terlalu panjang), `401 UNAUTHENTICATED` (password demo salah), `403 FORBIDDEN` (jika demo mode dinonaktifkan), `404 NOT_FOUND` (akun demo belum disiapkan), `429 RATE_LIMITED`.
- **Rate limit:** Maksimal 5 percobaan per 15 menit per IP; tetap berlaku sebelum verifikasi password.
- **Audit:** Catat `auth.demo_login_failed` saat verifikasi password gagal dan `auth.demo_login` setelah login berhasil.

### API-AUTH-004: Keluar (Logout)
- **Method dan route:** `POST /api/auth/logout`
- **Auth/Role/Ownership:** Auth opsional (idempotent).
- **Response (`200 OK`):** `{ "data": { "loggedOut": true }, "meta": { "requestId": "req_..." } }` + hapus session cookie.

### API-AUTH-005: Ambil Sesi Pengguna Aktif
- **Method dan route:** `GET /api/auth/me`
- **Auth/Role/Ownership:** Wajib login; scope `authorizedUserId`.
- **Response (`200 OK` — `AuthUserResponse`):** Mengembalikan profil ringkas `user` dan `consentGranted`.
- **Error mapping:** `401 UNAUTHENTICATED` (bila cookie hilang/kedaluwarsa).

### API-AUTH-006: Catat Persetujuan Privasi & AI
- **Method dan route:** `POST /api/auth/consent`
- **Auth/Role/Ownership:** Wajib login (`LEARNER`).
- **Request Body (`ConsentRequest`):** `{ "version": "2026-12-v1", "accepted": true }`
- **Response (`200 OK`):** `{ "data": { "consentGranted": true, "version": "2026-12-v1", "grantedAt": "2026-12-11T12:00:00.000Z" }, "meta": { "requestId": "req_..." } }`
- **Error mapping:** `400 VALIDATION_ERROR`, `401 UNAUTHENTICATED`.

### API-AUTH-007: Google OAuth (`F-AUTH-02`)
- **Method dan route:** `GET /api/auth/google` & `GET /api/auth/google/callback` (atau ditangani route handler auth library).
- **Deskripsi:** Mengarahkan ke Google OAuth, memvalidasi `state`, membuat/menautkan `users`, set cookie sesi, lalu redirect ke `/home` (atau `/login?consent=required` jika consent belum ada).
- **Implementasi (tanpa library):** redirect manual ke endpoint OAuth Google + `callback` route yang menukar `code` → token, memvalidasi `state` (random per-request, disimpan sementara di cookie bertanda tangan `AUTH_SECRET`), lalu **`POST /api/auth/google` + `GET /api/auth/google/callback`** tetap dipakai. Batch 5 (stretch) — tidak memblokir MVP.

---

## 5. Functional Requirements

### FR-AUTH-BE-001: Registrasi & Login Email/Password (Status: Implemented - Batch 1)
- **Feature:** F-AUTH-01 · **Implements:** `API-AUTH-001`, `API-AUTH-002`, `API-AUTH-004`, `API-AUTH-005`
- **Acceptance:** `AC-AUTH-BE-001` — Password di-hash dengan `crypto.scrypt` + salt per-user; `auth_sessions` hanya menyimpan hash token; login valid membuat cookie `httpOnly`; kredensial salah mengembalikan pesan generik `401`.

### FR-AUTH-BE-002: Google OAuth (Status: Pending - Batch 5 stretch, tidak dipakai di MVP)
- **Feature:** F-AUTH-02 · **Implements:** `API-AUTH-007`
- **Acceptance:** `AC-AUTH-BE-002` — Login Google berhasil membuat akun/sesi tanpa membocorkan token OAuth ke client.

### FR-AUTH-BE-003: Pencatatan Persetujuan Privasi & AI (Status: Implemented - Batch 1)
- **Feature:** F-AUTH-03 · **Implements:** `API-AUTH-006`
- **Acceptance:** `AC-AUTH-BE-003` — Akses ke endpoint modul lain tanpa consent `granted` ditolak `403 CONSENT_REQUIRED`.

### FR-AUTH-BE-004: Guard Sesi, Ownership & Demo Juri (Status: Implemented - Batch 1)
- **Feature:** F-AUTH-04, F-AUTH-05, F-AUTH-06 · **Implements:** `API-AUTH-003` + `requireAuth()`
- **Acceptance:** `AC-AUTH-BE-004` — Helper `requireAuth()` memverifikasi sesi dan role di setiap Route Handler terlindungi; `DEMO_JUDGE` hanya mengakses data sandbox.

### FR-AUTH-BE-005: Rate Limit Auth (Status: Implemented - Batch 1 - `rate_limit_buckets`)
- **Feature:** F-AUTH-07 · **Implements:** Rate limiter pada `API-AUTH-001`, `API-AUTH-002`, `API-AUTH-003`
- **Acceptance:** `AC-AUTH-BE-005` — Percobaan ke-11 dalam 15 menit ditolak `429 RATE_LIMITED`.

---

## 6. Data Model dan Migrasi

| Tabel | Kolom Utama | Index & Constraint |
|---|---|---|
| `users` | `id` (uuid PK), `email` (`varchar(254)` unique), `name` (`varchar(80)`), `password_hash` (`text` nullable untuk OAuth), `role` (`varchar(20)` enum `LEARNER` \| `DEMO_JUDGE` \| `ADMIN`), `preferred_ui_lang` (`varchar(5)` default `'id'`), `created_at`, `updated_at` | Unique index `(email)` |
| `consents` | `id` (uuid PK), `user_id` (uuid FK → `users.id` ON DELETE CASCADE), `version` (`varchar(30)`), `status` (`varchar(20)` enum `pending` \| `granted` \| `revoked`), `granted_at` (timestamptz), `revoked_at` (timestamptz nullable) | Index `(user_id, granted_at)` |
| `auth_sessions` | `id` (uuid PK), `user_id` (uuid FK → `users.id` ON DELETE CASCADE), `token_hash` (`text` unique), `expires_at` (timestamptz), `created_at` | Index `(user_id)`, `(expires_at)` |

---

## 7. Struktur Folder & DTO Bersama

```text
types/auth.ts              # AuthUser, RegisterRequest, LoginRequest, ConsentRequest
lib/domain/auth.ts         # validasi email, password, name, consentVersion
lib/auth/session.ts        # requireAuth(), getSessionUser(), setSessionCookie(), createSession(), destroySession()
lib/auth/password.ts       # hashPassword() (crypto.scrypt), verifyPassword() (timing-safe)
lib/auth/oauth.ts          # Google OAuth manual (Batch 5)
app/api/auth/register/route.ts
app/api/auth/login/route.ts
app/api/auth/demo/route.ts
app/api/auth/logout/route.ts
app/api/auth/me/route.ts
app/api/auth/consent/route.ts
```

---

## 8. Open Issues dan `[ISI]`
1. **TS-02 (SELESAI):** **Session cookie custom** di `lib/auth/session.ts` — tanpa library pihak ketiga. Alasan: tabel `auth_sessions` sudah ada di skema, kontrak `/api/auth/*` sudah bespoke, dan `crypto.scrypt`/`crypto.randomBytes` bawaan Node cukup untuk hash password maupun token sesi. Risiko yang diterima: harus-careful saat implementasikan rotasi token, invalidasi, dan hard delete.
2. **`[ISI]` F-AUTH-08 (Lupa Password):** Berprioritas `Low` (Batch 5 Stretch); belum masuk kontrak MVP karena Non-Goals PRD menyatakan tidak ada notifikasi email di MVP.
3. **Rate limit auth - tempat penyimpanan (SELESAI 15 Des 2026):** memakai **tabel baru `rate_limit_buckets`** (tabel ke-18) dengan fixed window dan penambahan counter atomik `INSERT ... ON CONFLICT DO UPDATE ... WHERE count < limit`. Alasan: in-memory tidak konsisten antar-instance serverless Vercel; tabel khusus lebih rapi daripada mencampur di `audit_events`/`usage_counters`; edge rate limit berbayar tidak sesuai target nol dolar. Bucket lama dibersihkan berkala. Lihat `CC-05` di `docs/00_SRS_INDEX.md`.
