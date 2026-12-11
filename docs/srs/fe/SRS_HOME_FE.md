# SRS HOME — Frontend
**Modul:** Beranda dan Riwayat (`HOME`) · **Feature PRD:** F-HOME-01—05 · **Versi:** 1.0
**Implementation Status:** Pending
**SRS BE terkait:** `SRS_HOME_BE.md`
**Sumber kebenaran:** `01_PRD.md` §3.11, `00_CODEBASE.md` §7–8, `UNIVERSAL_DESIGN_PLAYBOOK.md` §6 & §7.8

---

## 1. Ringkasan dan Layar

Modul `HOME` mencakup halaman **Beranda** (`/home`, `H13`) dan **Riwayat Sesi** (`/history`, `H9`), serta halaman **Landing** (`/`, `H1`) sebagai gerbang publik aplikasi.

| Layar | Kode | Rute | Guard Akses |
|---|---|---|---|
| Landing | H1 | `/` | Publik |
| Beranda | H13 | `/home` | Wajib login + consent |
| Riwayat | H9 | `/history` | Wajib login + consent |

---

## 2. Functional Requirements

### FR-HOME-FE-001: Beranda Ringkas, Sesi Aktif & Kuota Harian (Status: Pending)
- **Feature:** F-HOME-01, F-HOME-04
- **Memakai API:** `API-HOME-001` (`GET /api/home/summary`), `API-PROF-004` (`GET /api/language-notes`)
- **Komponen UI Library:** `Card`, `Button`, `Badge`, `ProgressBar` (sisa kuota harian `X / 3 sesi`), `Skeleton`, `Alert`, `Link`.
- **State:**
  - *Loading:* `Skeleton` kartu kuota, banner sesi aktif, dan daftar riwayat.
  - *Empty (pengguna baru):* Ajakan ramah + tombol CTA `"Mulai Latihan Pertama"` (`/setup`) + tautan ke `/contoh`.
  - *Active Session:* Jika ada `activeSession` (`in_progress`), tampilkan kartu menonjol `"Lanjutkan Wawancara"` menuju `/room/[sessionId]`.
  - *Success:* Ringkasan kuota (`tabular-nums`), maksimal 3 Catatan Bahasa Pribadi teratas, dan tombol mulai sesi baru (jika kuota 0, tawarkan `/contoh`).
- **Query/Mutation:** `useHomeSummary()` (`staleTime: 30_000`).
- **Acceptance:** `AC-HOME-FE-001` — Tidak ada angka metrik palsu/karangan; seluruh modul utama terjangkau dari navigasi utama.

### FR-HOME-FE-002: Perkembangan Antar Sesi & Riwayat Paginated (Status: Pending)
- **Feature:** F-HOME-02, F-HOME-03, F-HOME-05
- **Memakai API:** `API-HOME-002` (`GET /api/sessions`), `API-HOME-003` (`DELETE /api/sessions/[sessionId]`)
- **Komponen UI Library:** `Card`, `Tabs` / `Select` (filter bahasa & status), `Table` atau daftar kartu responsif, `Badge`, `Button`, `AlertDialog` (konfirmasi hapus sesi), `Skeleton`.
- **State:**
  - Bedakan 2 Empty State sesuai `UNIVERSAL_DESIGN_PLAYBOOK.md` §7.8: *Empty Data* (belum pernah latihan) vs *Empty Filter* (`"Tidak ada sesi yang cocok"` + tombol `"Reset Filter"`).
  - Tombol `"Muat Lebih Banyak"` saat `nextCursor !== null`.
  - Tombol hapus sesi memakai `AlertDialog` dan menjadi sibling (bukan nested `<button>` di dalam `<Link>` kartu).
- **Query/Mutation:** `useSessionsHistory(filters)`, `useDeleteSession()` (invalidate `queryKeys.sessions(userId)` & `queryKeys.homeSummary`).
- **Acceptance:** `AC-HOME-FE-002` — Tren skor dan riwayat tampil rapi di 360px & 1280px; hapus sesi memperbarui daftar.

---

## 3. Komponen, Hook & Struktur Folder

```text
app/(public)/page.tsx         # Landing (H1)
app/(app)/home/page.tsx       # Beranda (H13)
app/(app)/history/page.tsx    # Riwayat (H9)
components/home/
  QuotaSummaryCard.tsx
  ActiveSessionBanner.tsx
  ScoreTrendPanel.tsx
  SessionHistoryList.tsx
hooks/use-home.ts             # useHomeSummary, useSessionsHistory, useDeleteSession
```

---

## 4. Mapping Error → Pesan UI

| Kode Error BE | HTTP | Perilaku & Pesan UI (Bahasa Indonesia) |
|---|---:|---|
| `NOT_FOUND` | 404 | `"Sesi sudah tidak tersedia."` + refresh daftar. |
| `INTERNAL_ERROR` | 500 | `"Gagal memuat beranda/riwayat."` + tombol `"Coba Lagi"`. |

---

## 5. Fixture Stub (bila BE belum `Done`)
`hooks/use-home.ts` menyediakan fixture `HomeSummaryDTO` dan `SessionListItemDTO[]` sesuai `types/home.ts`.

---

## 6. Checklist Implementasi & Open Issues (`[ISI]`)
- [ ] Pastikan Landing Page (`/`) mengikuti `UNIVERSAL_DESIGN_PLAYBOOK.md` §7.6 (tidak ada badge eyebrow dekoratif di atas H1, tidak ada angka/testimoni palsu).
- [ ] Pastikan kartu riwayat tidak membungkus `<button>` hapus di dalam `<Link>`.
- **`[ISI]` TS-05 & TS-06:** Menunggu konfirmasi final HeroUI v3 & `iconoir-react`.
