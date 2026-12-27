# SRS SYS — Frontend
**Modul:** Sistem (`SYS`) · **Feature PRD:** F-SYS-01—04 · **Versi:** 1.0
**Implementation Status:** Partial — implemented in the current FE+BE monorepo snapshot (commit `98a739f`)
**SRS BE terkait:** `N/A` (memakai kode galat standar dari `00_CODEBASE.md` §4)
**Last verified:** 27 December 2026 · typecheck, lint, and 35 test files / 291 tests passed.
**Sumber kebenaran:** `01_PRD.md` §3.14, `00_CODEBASE.md` §4 & §8, `UNIVERSAL_DESIGN_PLAYBOOK.md` §6

---

## 1. Ringkasan dan Layar

Modul `SYS` menyediakan halaman dan komponen sistem global agar aplikasi tidak pernah menampilkan layar putih, stack trace mentah, atau kehilangan draf jawaban pengguna saat terjadi error runtime, koneksi terputus (offline), sesi login kedaluwarsa (`401`), atau kuota harian habis (`429`).

| Layar / Komponen | Rute / Lokasi | Pemicu | Layout Blueprint |
|---|---|---|---|
| Halaman 404 | `app/not-found.tsx` | Rute tidak ditemukan | Centered card `max-w-md` |
| Error Boundary Global | `app/error.tsx` & `app/global-error.tsx` | Unhandled runtime error | Centered card `max-w-md` |
| Banner Offline | `components/sys/OfflineBanner.tsx` | `navigator.onLine === false` | Sticky top bar non-intrusif |
| Modal Login Kedaluwarsa | `components/sys/SessionExpiredModal.tsx` | Event `401 UNAUTHENTICATED` di `(app)/**` | `Modal` overlay di atas halaman aktif |
| Modal Kuota Habis | `components/sys/QuotaExceededModal.tsx` | Event `429 QUOTA_EXCEEDED` | `Modal` overlay dengan CTA `/contoh` |

### Alur UX Penanganan Gangguan
```text
lib/api-client.ts menerima error HTTP
  ├─ 401 UNAUTHENTICATED (di halaman (app)/**)
  │     → JANGAN redirect paksa (agar draf AnswerComposer tidak hilang!)
  │     → emit event → buka SessionExpiredModal → login ulang → tutup modal & lanjutkan aksi
  ├─ 429 QUOTA_EXCEEDED
  │     → emit event → buka QuotaExceededModal → tawarkan "Lihat Sesi Contoh" (/contoh)
  └─ Network Error / navigator.onLine === false
        → tampilkan OfflineBanner + ubah status Mascot ke offline (sleeping)
```

---

## 2. Referensi UI Library & Blocks

| Elemen UI | Sumber & Nama Asli di `ui-libbrary/` | Catatan Adaptasi & Sanitasi |
|---|---|---|
| Empty / Error State Card | `ui-libbrary/spectrum-ui/.../blocks/demos-empty-states.tsx` | Adaptasi untuk `not-found.tsx` dan `error.tsx` dengan bahasa Indonesia ramah. |
| Modal Gate Sesi | `ui-libbrary/spectrum-ui/.../auth-gate-modal.tsx` | Adaptasi untuk `SessionExpiredModal` agar user bisa login ulang tanpa pindah halaman. |
| Komponen Kontrol | `ui-libbrary/heroui`: `Card`, `Modal`, `Form`, `TextField`, `Input`, `Button`, `Alert`, `Link`, `Spinner`, `Skeleton` | Gunakan compound `<Modal><Modal.Backdrop><Modal.Container><Modal.Dialog>...` HeroUI v3 dengan focus trap & Escape handler. |
| Ikon | `ui-libbrary/iconoir` (`iconoir-react`) | `WifiOff`, `WarningTriangle`, `Lock`, `Refresh`, `Home`, `Play`. |

---

## 3. Functional Requirements

### FR-SYS-FE-001: Halaman 404, Error Boundary & Offline Banner (Status: Implemented)
- **Feature:** F-SYS-01
- **Komponen UI Library:** `Card`, `Button`, `Alert`, `Link`.
- **State UI (5 State Wajib):**
  - `not-found.tsx`: Pesan ramah `"Halaman yang Anda cari tidak ditemukan."` + tombol `"Kembali ke Beranda"` (`/home` atau `/`).
  - `error.tsx`: Pesan aman tanpa stack trace atau kode mentah + tombol `"Coba Muat Ulang"` (`reset()`).
  - *Offline:* Banner non-intrusif di atas layar `"Koneksi internet terputus. Draf jawaban Anda tetap tersimpan di perangkat."` + status maskot `offline` (`sleeping`).
- **Aksesibilitas:** `role="status"` & `aria-live="polite"` pada `OfflineBanner`; tombol retry dapat diakses keyboard.
- **Acceptance:** `AC-SYS-FE-001` — Tidak ada stack trace, SQL, atau detail teknis yang bocor ke UI.

### FR-SYS-FE-002: Modal Login Kedaluwarsa Tanpa Kehilangan Jawaban (Status: Implemented)
- **Feature:** F-SYS-02
- **Memakai API:** `API-AUTH-002` (`POST /api/auth/login`)
- **Komponen UI Library:** `Modal`, `Form`, `TextField`, `Input`, `Button`, `Alert`, `Spinner`.
- **State UI:**
  - Ketika `api-client.ts` menerima `401 UNAUTHENTICATED` saat pengguna berada di `(app)/**` (mis. sedang mengetik di `/room/[sessionId]`), sistem membuka `SessionExpiredModal` di atas halaman aktif tanpa me-reload atau menghapus state form.
  - Setelah login ulang sukses, `queryKeys.me` di-invalidate, modal tertutup, dan pengguna tetap berada di giliran wawancara yang sama dengan draf jawaban utuh.
- **Acceptance:** `AC-SYS-FE-002` — Login ulang lewat modal mempertahankan teks jawaban yang sedang diketik di `AnswerComposer`.

### FR-SYS-FE-003: Penanganan Kuota Habis → Sesi Contoh (Status: Implemented)
- **Feature:** F-SYS-03
- **Komponen UI Library:** `Modal`, `Alert`, `Button`, `Link`.
- **State UI:** Ketika server mengembalikan `429 QUOTA_EXCEEDED`, tampilkan penjelasan batas harian (`3 sesi baru` / `40 pemanggilan AI` per hari, reset pukul **00:00 WIB**) serta tombol CTA utama **"Lihat Sesi Contoh"** (`/contoh`) agar pengguna tidak menemui jalan buntu.
- **Acceptance:** `AC-SYS-FE-003` — Pengguna yang kehabisan kuota selalu mendapat jalan keluar langsung ke `/contoh`.

### FR-SYS-FE-004: Status Asinkron yang Jujur (Status: Partial)
- **Feature:** F-SYS-04
- **Komponen UI Library:** `Spinner`, `Skeleton`, `Alert`.
- **State UI:** Helper/komponen status asinkron menampilkan estimasi waktu jujur (`"Biasanya selesai dalam 5–15 detik"`) dan tombol `"Coba Lagi"` bila melewati batas tunggu.
- **Acceptance:** `AC-SYS-FE-004` — Tidak ada spinner tanpa batas waktu atau status palsu.

---

## 4. Komponen, Hook & Struktur Folder

```text
app/not-found.tsx
app/error.tsx
app/global-error.tsx
components/sys/
  OfflineBanner.tsx
  SessionExpiredModal.tsx
  QuotaExceededModal.tsx
  AsyncStatusNotice.tsx
hooks/use-online-status.ts
```

---

## 5. Mapping Event Global (`lib/api-client.ts`) → UI

| Event / Kode | Pemicu | Aksi UI |
|---|---|---|
| `auth:expired` (`401`) | Cookie sesi habis di `(app)/**` | Buka `SessionExpiredModal` |
| `quota:exceeded` (`429`) | `QUOTA_EXCEEDED` dari BE | Buka `QuotaExceededModal` dengan CTA `/contoh` |
| `network:offline` | `window` offline event | Tampilkan `OfflineBanner` |

---

## 6. Verification Notes
Komponen global dapat diuji dengan simulasi `Offline` di Chrome DevTools dan event
`401`/`429` dari `lib/api-client.ts`. `AsyncStatusNotice` sebagai komponen generik
belum dibuat; status proses saat ini diimplementasikan langsung oleh layar yang
membutuhkan waktu tunggu (contohnya `/career` dan `/room`).

---

## 7. Edge Cases, Checklist & Open Issues
- **Edge Cases:** Beberapa request paralel mengembalikan `401` bersamaan (pastikan `SessionExpiredModal` hanya terbuka satu instance, tidak menumpuk).
- **Checklist Implementasi:**
  - [x] `SessionExpiredModal` memiliki focus trap, dapat ditutup Escape, dan tombol aksi memakai `flex flex-wrap gap-2.5`.
  - [ ] Seluruh ikon berasal dari `iconoir-react`.
- Status async generik masih menjadi gap yang dapat dipertimbangkan untuk iterasi berikutnya.

---

## 8. Copy Keys & Spesifikasi Aksesibilitas

| Copy Key | Teks Default (Bahasa Indonesia) |
|---|---|
| `sys.404.title` | `"Halaman tidak ditemukan"` |
| `sys.404.cta` | `"Kembali ke Beranda"` |
| `sys.error.title` | `"Terjadi kendala sementara"` |
| `sys.error.retryCta` | `"Coba Muat Ulang"` |
| `sys.offline.banner` | `"Koneksi internet terputus. Draf jawaban Anda tetap tersimpan di perangkat."` |
| `sys.authExpired.title` | `"Sesi login Anda telah berakhir"` |
| `sys.authExpired.subtitle` | `"Masuk kembali untuk melanjutkan tanpa kehilangan draf jawaban Anda."` |
| `sys.quota.title` | `"Kuota latihan harian Anda telah tercapai"` |
| `sys.quota.sampleCta` | `"Lihat Sesi Contoh"` |

---

## 9. Perilaku Responsif & Standardisasi Codebase

| Breakpoint | Perilaku Layout |
|---|---|
| **Mobile (`360–414px`)** | `OfflineBanner` menumpuk teks rapi (`text-xs sm:text-sm`); modal 401/429 penuh lebar dengan `mx-4 max-h-[85vh] overflow-y-auto`. |
| **Tablet (`768px`)** | Modal terpusat `max-w-md`; tombol aksi modal `flex-row justify-end gap-2.5`. |
| **Desktop (`1280px+`)** | Halaman 404 & Error terpusat vertikal dan horizontal (`min-h-[70vh] flex items-center justify-center`). |

- **Standardisasi Codebase:** Seluruh event global (`auth:expired`, `quota:exceeded`) dipicu terpusat dari `lib/api-client.ts` dan didengarkan oleh `AppSystemListeners` di `app/providers.tsx`; seluruh ikon dari `iconoir-react`.

---

## 10. Checklist Implementasi & Acceptance Criteria Lengkap
- `AC-SYS-FE-005`: Saat `navigator.onLine` kembali `true`, `OfflineBanner` otomatis menghilang dan status maskot kembali normal.
 - [ ] Uji skenario 401 saat sedang mengetik di `/room/[sessionId]` (verifikasi draf tetap utuh setelah login ulang lewat `SessionExpiredModal`).
 - [x] Halaman `/route-yang-tidak-ada` menampilkan `not-found.tsx` berbahasa Indonesia dengan CTA ke `/home`.
 - [x] `npm run typecheck`, `npm run lint`, dan `npm run test` lulus pada snapshot `98a739f`.
