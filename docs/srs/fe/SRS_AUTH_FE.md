# SRS AUTH — Frontend
**Modul:** Akun dan Privasi (`AUTH`) · **Feature PRD:** F-AUTH-01—08 · **Versi:** 1.0
**Implementation Status:** Implemented in the current FE+BE monorepo snapshot (commit `7cac753`)
**SRS BE terkait:** `docs/srs/be/SRS_AUTH_BE.md`

**Last verified:** 27 December 2026 · typecheck, lint, and 35 test files / 291 tests passed.
**Sumber kebenaran:** `01_PRD.md` §3.1, `00_PROJECT_CONTEXT.md` §14, `00_CODEBASE.md` §7–8, `UNIVERSAL_DESIGN_PLAYBOOK.md` §7.5

---

## 1. Ringkasan dan Layar

Modul `AUTH` menangani halaman masuk, pendaftaran, tombol akun demo juri, persetujuan privasi & pemakaian AI, serta guard rute untuk seluruh halaman terproteksi (`(app)/**`).

| Layar | Kode | Rute | Guard Akses | Layout Blueprint |
|---|---|---|---|---|
| Masuk | H12 | `/login` | Guest only (jika login + consent → `/home`) | Centered card `max-w-md` (`AuthShell`) |
| Daftar | H12 | `/register` | Guest only (jika login + consent → `/home`) | Centered card `max-w-md` (`AuthShell`) |
| Modal Persetujuan | — | Overlay di `(app)/**` | Tampil bila `user` login & `consentGranted === false` | `Modal` non-dismissible sampai setuju/logout |

### Alur UX Utama
```text
Pengguna buka /login atau /register
  ├─ Pilih "Masuk dengan Google" → GET /api/auth/google → callback
  │     └─ Jika consentGranted === false → tampilkan ConsentModal → POST /api/auth/consent → /home
  ├─ Pilih "Coba Akun Demo Juri" → modal password → POST /api/auth/demo { password } → set cookie sandbox → /home
  └─ Isi Form Email & Password → validasi client → POST /api/auth/login | /register
        ├─ Sukses → setQueryData(queryKeys.me) → redirect /home (atau ?next= internal aman)
        └─ Gagal (401/409/429) → tampilkan pesan aman di FieldError / Alert
```

---

## 2. Referensi UI Library & Blocks

| Elemen UI | Sumber & Nama Asli di `ui-libbrary/` | Catatan Adaptasi & Sanitasi |
|---|---|---|
| Layout & Shell Auth | `ui-libbrary/cult-ui/.../block/authentication-01.tsx` & `ui-libbrary/spectrum-ui/.../auth-page.tsx` | Adaptasi struktur card terpusat, hapus branding demo, pakai wordmark InterviU (`Platypi`). |
| Modal Gate Auth/Consent | `ui-libbrary/spectrum-ui/.../auth-gate-modal.tsx` | Adaptasi untuk `ConsentModal` (OAuth user baru) dengan token warna `DESIGN.md`. |
| Form, Input & Kontrol | `ui-libbrary/heroui`: `Card`, `Form`, `TextField`, `Label`, `Input`, `InputGroup`, `FieldError`, `Checkbox`, `Button`, `Alert`, `Separator`, `Link`, `Spinner`, `Skeleton`, `Modal` | Pakai compound pattern HeroUI v3 (`<Button variant="primary">`, `<Form>` React Aria, dan `<Modal><Modal.Backdrop><Modal.Container><Modal.Dialog>...</Modal.Dialog></Modal.Container></Modal.Backdrop></Modal>`). |
| Ikon | `ui-libbrary/iconoir` (`iconoir-react`) | `Eye`, `EyeClosed`, `Google`, `ShieldCheck`, `WarningTriangle` (ganti seluruh `lucide-react` dari template). |

---

## 3. Functional Requirements

### FR-AUTH-FE-001: Halaman Masuk (`/login`) (Status: Implemented)
- **Feature:** F-AUTH-01, F-AUTH-02, F-AUTH-06
- **Memakai API:** `API-AUTH-002` (`POST /api/auth/login`), `API-AUTH-003` (`POST /api/auth/demo`), `API-AUTH-007` (`GET /api/auth/google`)
- **Komponen UI Library:** `Card`, `Form`, `TextField`, `Label`, `Input`, `InputGroup`, `FieldError`, `Button`, `Alert`, `Separator`, `Link`, `Spinner`.
- **State UI (5 State Wajib):**
  - *Loading:* Tombol submit menampilkan `Spinner` + teks `"Memproses..."` dan `isDisabled={true}`; tombol Google & Demo juga disabled agar tidak terjadi race condition. CTA demo membuka modal password sebelum request dikirim.
  - *Empty / Initial:* Form kosong dengan placeholder realistis (`nama@email.com`), tanpa data dummy terisi.
  - *Error:* Error validasi format email/password tampil di `FieldError` tepat di bawah input; error `401` atau `429` login biasa tampil di `Alert` atas form tanpa membocorkan apakah email terdaftar. Password demo yang salah menampilkan error `401` di modal.
  - *Disabled / Partial:* Tombol submit tidak memicu double-submit saat `isPending`.
  - *Success:* Simpan `AuthUserResponse` ke `queryKeys.me` dan arahkan ke `/home` (atau `?next=...` yang divalidasi relative path).
- **Query/Mutation:** `useLogin()` (`retry: 0`), `useDemoLogin()` (`retry: 0`).
- **Copy key:** `auth.login.title` (`"Masuk ke InterviU"`), `auth.login.demoCta` (`"Coba Akun Demo Juri"`), `auth.login.googleCta` (`"Masuk dengan Google"`), `auth.login.noAccount` (`"Belum punya akun? Daftar"`).
- **Aksesibilitas:** Logo landing hanya ditampilkan di `/login`; tombol toggle show/hide password di `InputGroup` memiliki `aria-label="Tampilkan kata sandi"` / `"Sembunyikan kata sandi"`, target sentuh tombol ≥ 44 px.
- **Acceptance:** `AC-AUTH-FE-001` — Login valid masuk ke `/home`; error 401/429 tampil ramah; tombol tidak double-submit.

### FR-AUTH-FE-002: Halaman Daftar & Persetujuan Privasi (`/register`) (Status: Implemented)
- **Feature:** F-AUTH-01, F-AUTH-03
- **Memakai API:** `API-AUTH-001` (`POST /api/auth/register`)
- **Komponen UI Library:** `Card`, `Form`, `TextField`, `Label`, `Input`, `InputGroup`, `Checkbox`, `FieldError`, `Button`, `Alert`, `Link`.
- **State UI:** Checkbox persetujuan privasi & pemakaian AI wajib dicentang; tombol daftar menampilkan feedback validasi bila belum dicentang. Password minimal 8 karakter (kombinasi huruf + angka) divalidasi di client sebelum mengirim request.
- **Query/Mutation:** `useRegister()` (`retry: 0`, set `queryKeys.me` saat sukses).
- **Copy key:** `auth.register.title` (`"Buat Akun InterviU"`), `auth.consent.summary` (`"Hanya teks CV & jawaban yang disimpan. Berkas asli & rekaman suara tidak pernah disimpan, dan Anda bisa menghapus seluruh data kapan saja."`), `auth.consent.checkboxLabel`.
- **Aksesibilitas:** `aria-describedby` mengarah ke helper aturan password dan `FieldError`.
- **Acceptance:** `AC-AUTH-FE-002` — Pendaftaran tanpa centang privasi ditolak di client; error email duplikat (`409`) tampil jelas di field email.

### FR-AUTH-FE-003: Auth Guard & Modal Persetujuan Tertunda (Status: Implemented)
- **Feature:** F-AUTH-03, F-AUTH-04
- **Memakai API:** `API-AUTH-005` (`GET /api/auth/me`), `API-AUTH-006` (`POST /api/auth/consent`), `API-AUTH-004` (`POST /api/auth/logout`)
- **Komponen UI Library:** `Modal`, `Button`, `Checkbox`, `Skeleton`, `Alert`.
- **State UI:**
  - *Loading:* `Skeleton` app shell saat `useMe()` memverifikasi cookie sesi.
  - *Unauthenticated:* Redirect ke `/login?next=<currentPath>`.
  - *Consent Required:* Buka `ConsentModal` dengan ringkasan privasi, checkbox persetujuan, tombol `"Setuju & Lanjutkan"` (`primary`), dan tombol `"Keluar"` (`tertiary`).
- **Query/Mutation:** `useMe()` (`staleTime: 60_000`, `retry: 0` pada `401`), `useGrantConsent()`, `useLogout()`.
- **Acceptance:** `AC-AUTH-FE-003` — Pengguna Google OAuth baru wajib menyetujui privasi sebelum mengakses `/setup` atau `/home`.

---

## 4. Spesifikasi Form & Validasi Client

| Field | Tipe | Aturan Validasi Client | Pesan Error UI |
|---|---|---|---|
| `name` (Register) | `text` | Wajib, trim 2–80 karakter | `"Nama minimal 2 karakter."` |
| `email` | `email` | Wajib, format email valid, maks 254 | `"Masukkan alamat email yang valid."` |
| `password` | `password` | Wajib; saat Register min 8 karakter, maks 72, harus ada huruf & angka | `"Kata sandi minimal 8 karakter dengan huruf dan angka."` |
| `consentAccepted` | `boolean` | Wajib `true` saat Register / `ConsentModal` | `"Anda harus menyetujui kebijakan privasi untuk melanjutkan."` |

---

## 5. Komponen, Hook & Struktur Folder

```text
app/(public)/login/page.tsx
app/(public)/register/page.tsx
components/auth/
  AuthShell.tsx           # Layout terpusat max-w-md, wordmark, link kembali ke /
  LoginForm.tsx           # Form email/password + tombol Google & Demo Juri
  RegisterForm.tsx        # Form daftar + ringkasan & checkbox consent
  ConsentModal.tsx        # Modal persetujuan tertunda (adaptasi auth-gate-modal)
  AuthGuard.tsx           # Pembungkus app/(app)/layout.tsx
hooks/use-auth.ts         # useMe, useLogin, useRegister, useDemoLogin, useLogout, useGrantConsent
```

---

## 6. Mapping Error → Pesan UI

| Kode Error BE | HTTP | Perilaku & Pesan UI (Bahasa Indonesia) |
|---|---:|---|
| `VALIDATION_ERROR` | 400 | Petakan `fieldErrors` ke `FieldError` di bawah masing-masing input. |
| `UNAUTHENTICATED` | 401 | Di `/login`: tampilkan `Alert` `"Email atau kata sandi salah."` Di `(app)`: arahkan ke login / buka `SessionExpiredModal`. |
| `CONSENT_REQUIRED` | 403 | Buka `ConsentModal` untuk persetujuan privasi & AI. |
| `CONFLICT` | 409 | Tampilkan di field email: `"Email ini sudah terdaftar. Silakan masuk."` |
| `RATE_LIMITED` | 429 | Tampilkan `Alert` warning: `"Terlalu banyak percobaan. Tunggu beberapa menit sebelum mencoba lagi."` |
| `INTERNAL_ERROR` | 500 | Tampilkan `Alert` error dengan tombol `"Coba Lagi"`. |

---

## 7. Verification Notes
`hooks/use-auth.ts` memakai `AuthUserResponse` (`id`, `name`, `role`, dan
`consentGranted`) dari kontrak live `types/auth.ts`. Data uji kompatibel hanya
digunakan dalam test; jalur aplikasi memanggil route auth nyata.

---

## 8. Edge Cases, Checklist & Open Issues
- **Edge Cases:** Redirect `?next=` wajib divalidasi agar hanya menerima path internal dimulai `/` (bukan `//evil.com`); klik berulang tombol Demo Juri ditahan oleh `isPending`.
- **Checklist Implementasi:**
  - [ ] Halaman `/login` & `/register` responsif di 360px dan 1280px tanpa tombol overlap (`flex-col sm:flex-row`).
  - [ ] Tidak ada `<button>` di dalam `<button>` atau `<Link>` di dalam `<button>`.
  - [ ] Hanya `iconoir-react` yang di-import.
- Custom session cookie, HeroUI v3, dan `iconoir-react` sudah menjadi keputusan
  implementasi pada snapshot saat ini. Google OAuth tetap stretch/pending di sisi BE.
- Aset foto landing dari repo referensi masih memerlukan verifikasi credit/licence
  final sebelum rilis publik.

---

## 9. Kontrak DTO Bersama (`types/auth.ts`) & Copy Keys

```ts
export interface AuthUserDTO {
  id: string;
  name: string;
  email: string;
  role: "LEARNER" | "DEMO_JUDGE" | "ADMIN";
  consentGranted: boolean;
}

export interface AuthUserResponse {
  user: AuthUserDTO;
}

export interface RegisterRequest {
  name: string;
  email: string;
  password: string;
  consentAccepted: boolean;
  consentVersion: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}
```

| Copy Key | Teks Default (Bahasa Indonesia) |
|---|---|
| `auth.login.title` | `"Masuk ke InterviU"` |
| `auth.login.demoCta` | `"Coba Akun Demo Juri"` |
| `auth.login.googleCta` | `"Masuk dengan Google"` |
| `auth.register.title` | `"Buat Akun InterviU"` |
| `auth.consent.summary` | `"Hanya teks CV & jawaban yang disimpan. Berkas asli & rekaman suara tidak pernah disimpan."` |

---

## 10. Perilaku Responsif & Standardisasi Codebase

| Breakpoint | Perilaku Layout |
|---|---|
| **Mobile (`360–414px`)** | `AuthShell` full-width card dengan `px-4 py-6`; tombol Google & Demo bertumpuk vertikal (`flex-col gap-2.5`). |
| **Tablet (`768px`) & Desktop (`1280px+`)** | `AuthShell` terpusat (`max-w-md mx-auto min-h-screen flex items-center justify-center`). |

- **Standardisasi Codebase:** Pemanggilan API lewat `lib/api-client.ts`; `queryKeys.me`; tidak ada token/secret di `localStorage`; seluruh ikon dari `iconoir-react`.
