# SRS SYS — Frontend
**Modul:** Sistem (`SYS`) · **Feature PRD:** F-SYS-01—04 · **Versi:** 1.0
**Implementation Status:** Pending
**SRS BE terkait:** `N/A` (memakai kode galat standar dari `00_CODEBASE.md` §4)
**Sumber kebenaran:** `01_PRD.md` §3.14, `00_CODEBASE.md` §4 & §8, `UNIVERSAL_DESIGN_PLAYBOOK.md` §6

---

## 1. Ringkasan dan Layar

Modul `SYS` menyediakan halaman dan komponen sistem global agar aplikasi tidak pernah menampilkan layar putih, stack trace mentah, atau kehilangan draf pengguna saat terjadi error, offline, sesi login kedaluwarsa, atau kuota habis.

| Layar / Komponen | Rute / Lokasi | Pemicu |
|---|---|---|
| Halaman 404 | `app/not-found.tsx` | Rute tidak ditemukan |
| Error Boundary Global | `app/error.tsx` & `app/global-error.tsx` | Unhandled runtime error |
| Banner / Halaman Offline | Komponen global di `app/providers.tsx` | `navigator.onLine === false` |
| Modal Login Kedaluwarsa | `SessionExpiredModal.tsx` | Response `401 UNAUTHENTICATED` saat berada di `(app)/**` |
| Panel Kuota Habis | `QuotaExceededModal.tsx` | Response `429 QUOTA_EXCEEDED` |

---

## 2. Functional Requirements

### FR-SYS-FE-001: Halaman 404, Error Boundary & Offline Banner (Status: Pending)
- **Feature:** F-SYS-01
- **Komponen UI Library:** `Card`, `Button`, `Alert`, `Link`.
- **State:**
  - `not-found.tsx`: Pesan ramah `"Halaman tidak ditemukan"` + tombol kembali ke `/home` atau `/`.
  - `error.tsx`: Pesan aman tanpa stack trace + tombol `"Coba Muat Ulang"` (`reset()`).
  - *Offline:* Banner non-intrusif di atas layar `"Koneksi terputus. Draf Anda tetap tersimpan di perangkat."` + maskot status `offline`.
- **Acceptance:** `AC-SYS-FE-001` — Tidak ada stack trace atau detail teknis yang bocor ke UI.

### FR-SYS-FE-002: Modal Login Kedaluwarsa Tanpa Kehilangan Jawaban (Status: Pending)
- **Feature:** F-SYS-02
- **Komponen UI Library:** `Modal`, `Form`, `TextField`, `Input`, `Button`, `Alert`.
- **Alur:** Ketika API mengembalikan `401 UNAUTHENTICATED` saat pengguna sedang mengetik di `/room/[sessionId]` atau `/setup`, aplikasi **tidak langsung me-redirect paksa** yang menghapus state form; sebaliknya `api-client.ts` memicu event global untuk membuka `SessionExpiredModal` sehingga user bisa masuk ulang di tempat dan langsung melanjutkan submit dari draf lokal.
- **Acceptance:** `AC-SYS-FE-002` — Login ulang lewat modal mempertahankan teks jawaban yang sedang diketik di `AnswerComposer`.

### FR-SYS-FE-003: Penanganan Kuota Habis → Sesi Contoh (Status: Pending)
- **Feature:** F-SYS-03
- **Komponen UI Library:** `Modal` / `Alert`, `Button`, `Link`.
- **State:** Ketika server mengembalikan `429 QUOTA_EXCEEDED`, tampilkan penjelasan batas harian (3 sesi / 40 AI call WIB) dan tombol CTA utama **"Lihat Sesi Contoh"** (`/contoh`) serta informasi kapan kuota direset (00:00 WIB).
- **Acceptance:** `AC-SYS-FE-003` — Pengguna yang kehabisan kuota selalu mendapat jalan keluar ke `/contoh`.

### FR-SYS-FE-004: Status Asinkron yang Jujur (Status: Pending)
- **Feature:** F-SYS-04
- **Komponen UI Library:** `Spinner`, `Skeleton`, `Alert`.
- **State:** Setiap proses AI (`extract`, `plan`, `evaluate`, `report`) menampilkan estimasi jujur (mis. `"Biasanya selesai dalam 5–15 detik"`) dan bila melewati timeout menampilkan opsi `"Coba Lagi"`.
- **Acceptance:** `AC-SYS-FE-004` — Tidak ada spinner tanpa batas waktu atau status palsu.

---

## 3. Komponen, Hook & Struktur Folder

```text
app/not-found.tsx
app/error.tsx
components/sys/
  OfflineBanner.tsx
  SessionExpiredModal.tsx
  QuotaExceededModal.tsx
hooks/use-online-status.ts
```

---

## 4. Mapping Error → Pesan UI
Menangani event global dari `lib/api-client.ts` untuk `401 UNAUTHENTICATED` dan `429 QUOTA_EXCEEDED`.

---

## 5. Fixture Stub
Dapat diuji dengan simulasi `offline` di DevTools atau mock status `401`/`429` pada `api-client`.

---

## 6. Checklist Implementasi & Open Issues (`[ISI]`)
- [ ] Pastikan `SessionExpiredModal` dapat ditutup dengan Escape/tombol Batal dan memiliki focus trap.
- **`[ISI]` TS-05 & TS-06:** Menunggu konfirmasi final HeroUI v3 & `iconoir-react`.
