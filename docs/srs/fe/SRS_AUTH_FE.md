# SRS AUTH — Frontend
**Modul:** Akun dan Privasi (`AUTH`) · **Feature PRD:** F-AUTH-01—08 · **Versi:** 1.0
**Implementation Status:** Pending
**SRS BE terkait:** `SRS_AUTH_BE.md`
**Sumber kebenaran:** `01_PRD.md` §3.1, `00_PROJECT_CONTEXT.md` §14, `00_CODEBASE.md` §7–8, `UNIVERSAL_DESIGN_PLAYBOOK.md` §7.5

---

## 1. Ringkasan dan Layar

Modul `AUTH` menangani halaman masuk, pendaftaran, tombol akun demo juri, persetujuan privasi & pemakaian AI, serta guard rute untuk halaman terproteksi (`(app)/**`).

| Layar | Kode | Rute | Guard Akses |
|---|---|---|---|
| Masuk | H12 | `/login` | Guest only (jika sudah login + consent → redirect `/home`) |
| Daftar | H12 | `/register` | Guest only (jika sudah login + consent → redirect `/home`) |
| Modal Persetujuan | — | Overlay di `/login`, `/register`, atau `/home` | Tampil bila `user` login tetapi `consentGranted === false` |

**Alur Utama:**
1. Pengguna membuka `/login` atau `/register`.
2. Pengguna mengisi form atau memilih **Masuk dengan Google** atau **Coba Akun Demo Juri**.
3. Saat daftar, checkbox persetujuan privasi & pemakaian AI wajib dicentang (disertai ringkasan: hanya teks disimpan, tanpa audio/file, bisa hapus permanen).
4. Setelah sukses, TanStack Query menyegarkan `queryKeys.me` dan mengarahkan ke `/home` (atau `?next=...` jika aman/internal).

---

## 2. Functional Requirements

### FR-AUTH-FE-001: Halaman Masuk (`/login`) (Status: Pending)
- **Feature:** F-AUTH-01, F-AUTH-02, F-AUTH-06
- **Memakai API:** `API-AUTH-002` (`POST /api/auth/login`), `API-AUTH-003` (`POST /api/auth/demo`), `API-AUTH-007` (`GET /api/auth/google`)
- **Komponen UI Library:** `Card`, `Form`, `TextField`, `Label`, `Input`, `InputGroup` (toggle show/hide password), `FieldError`, `Button`, `Alert`, `Separator`, `Link`.
- **State:**
  - *Loading:* Tombol submit menampilkan `Spinner` + teks `"Memproses..."` dan `isDisabled`.
  - *Error:* Error validasi tampil di `FieldError` bawah field; error kredensial (`401`) atau rate limit (`429`) tampil di `Alert` tanpa membocorkan detail teknis.
  - *Success:* Redirect ke `/home` atau `next` path.
- **Query/Mutation:** `useLogin()`, `useDemoLogin()` — saat sukses set `queryClient.setQueryData(queryKeys.me, data)` dan invalidate `queryKeys.me`.
- **Copy key:** `auth.login.title` (`"Masuk ke InterviU"`), `auth.login.demoCta` (`"Coba Akun Demo Juri"`), `auth.login.googleCta` (`"Masuk dengan Google"`).
- **Aksesibilitas:** Logo brand asli (bukan inisial placeholder), toggle password memiliki `aria-label="Tampilkan kata sandi"`, target sentuh tombol ≥ 44 px.
- **Acceptance:** `AC-AUTH-FE-001` — Login valid masuk ke `/home`; error 401/429 tampil ramah; tombol tidak double-submit.

### FR-AUTH-FE-002: Halaman Daftar & Persetujuan Privasi (`/register`) (Status: Pending)
- **Feature:** F-AUTH-01, F-AUTH-03
- **Memakai API:** `API-AUTH-001` (`POST /api/auth/register`)
- **Komponen UI Library:** `Card`, `Form`, `TextField`, `Label`, `Input`, `Checkbox`, `FieldError`, `Button`, `Alert`, `Link`.
- **State:** Tombol daftar nonaktif/validasi gagal jika checkbox persetujuan belum dicentang; password minimal 8 karakter (huruf + angka) divalidasi di client sebelum request.
- **Query/Mutation:** `useRegister()` — `retry: 0`, invalidate `queryKeys.me` saat sukses.
- **Copy key:** `auth.register.title`, `auth.consent.summary`, `auth.consent.checkboxLabel`.
- **Aksesibilitas:** `aria-describedby` mengarah ke helper rule password dan `FieldError`.
- **Acceptance:** `AC-AUTH-FE-002` — Pendaftaran tanpa centang privasi ditolak sebelum submit; error email duplikat (`409`) tampil jelas di field email.

### FR-AUTH-FE-003: Auth Guard & Modal Persetujuan Tertunda (Status: Pending)
- **Feature:** F-AUTH-03, F-AUTH-04
- **Memakai API:** `API-AUTH-005` (`GET /api/auth/me`), `API-AUTH-006` (`POST /api/auth/consent`), `API-AUTH-004` (`POST /api/auth/logout`)
- **Komponen UI Library:** `Modal` (untuk persetujuan tertunda pasca-OAuth), `Button`, `Checkbox`, `Skeleton` (saat cek sesi awal).
- **State:**
  - *Loading:* Skeleton shell saat `useMe()` sedang memverifikasi sesi.
  - *Unauthenticated:* Redirect ke `/login?next=<currentPath>`.
  - *Consent Required:* Tampilkan `Modal` persetujuan yang tidak bisa dilewati sampai disetujui atau logout.
- **Query/Mutation:** `useMe()` (`staleTime: 60_000`), `useGrantConsent()`, `useLogout()`.
- **Acceptance:** `AC-AUTH-FE-003` — Pengguna OAuth baru wajib menyetujui privasi sebelum mengakses `/setup` atau `/home`.

---

## 3. Komponen, Hook & Struktur Folder

```text
app/(public)/login/page.tsx
app/(public)/register/page.tsx
components/auth/
  AuthShell.tsx           # Layout terpusat max-w-md, logo nav, link kembali ke /
  LoginForm.tsx
  RegisterForm.tsx
  ConsentModal.tsx
  AuthGuard.tsx           # Pembungkus layout app/(app)/layout.tsx
hooks/use-auth.ts         # useMe, useLogin, useRegister, useDemoLogin, useLogout, useGrantConsent
```

---

## 4. Mapping Error → Pesan UI

| Kode Error BE | HTTP | Perilaku & Pesan UI (Bahasa Indonesia) |
|---|---:|---|
| `VALIDATION_ERROR` | 400 | Tampilkan `fieldErrors` di bawah masing-masing input (`FieldError`). |
| `UNAUTHENTICATED` | 401 | Di `/login`: tampilkan `"Email atau kata sandi salah."` Di `(app)`: arahkan ke login / modal sesi berakhir. |
| `CONSENT_REQUIRED` | 403 | Buka `ConsentModal` untuk persetujuan privasi & AI. |
| `CONFLICT` | 409 | Tampilkan di field email: `"Email ini sudah terdaftar. Silakan masuk."` |
| `RATE_LIMITED` | 429 | Tampilkan `Alert` warning: `"Terlalu banyak percobaan. Tunggu beberapa menit sebelum mencoba lagi."` |
| `INTERNAL_ERROR` | 500 | Tampilkan `Alert` error dengan tombol `"Coba Lagi"`. |

---

## 5. Fixture Stub (bila BE belum `Done`)
Selama `SRS_AUTH_BE.md` belum `Done`, `hooks/use-auth.ts` dapat mengembalikan fixture `AuthUserResponse` (`role: "LEARNER"`, `consentGranted: true`) yang persis mengikuti `types/auth.ts` dengan status modul `Pending — Stub BE`.

---

## 6. Checklist Implementasi & Open Issues (`[ISI]`)
- [ ] Halaman `/login` & `/register` responsif 360px dan 1280px tanpa button overlap.
- [ ] Tidak ada nested `<button>` atau `<Link>` di dalam `<button>`.
- [ ] Hanya 1 icon library resmi yang dipakai.
- **`[ISI]` TS-05 & TS-06:** Konfirmasi final HeroUI v3 & `iconoir-react` sebagai UI kit dan icon library resmi.
- **`[ISI]` Aset Brand:** Logo `design-refference/` belum tersedia; sementara gunakan wordmark teks bersih tanpa badge inisial lingkaran.
