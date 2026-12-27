# SRS HOME — Frontend
**Modul:** Beranda dan Riwayat (`HOME`) · **Feature PRD:** F-HOME-01—05 · **Versi:** 1.0
**Implementation Status:** Implemented in the current FE+BE monorepo snapshot (commit `98a739f`)
**SRS BE terkait:** `docs/srs/be/SRS_HOME_BE.md`

**Last verified:** 27 December 2026 · typecheck, lint, and 35 test files / 291 tests passed.
**Sumber kebenaran:** `01_PRD.md` §3.11, `00_CODEBASE.md` §7–8, `UNIVERSAL_DESIGN_PLAYBOOK.md` §6, §7.6 & §7.8

---

## 1. Ringkasan dan Layar

Modul `HOME` mencakup **Landing Page** (`/`, `H1`), **Beranda** (`/home`, `H13`), dan **Riwayat Sesi** (`/history`, `H9`), serta menyediakan App Shell navigasi utama (`app-sidebar` + `mobile-nav`) agar seluruh modul terjangkau tanpa halaman yatim.

| Layar | Kode | Rute | Guard Akses | Layout Blueprint |
|---|---|---|---|---|
| Landing | H1 | `/` | Publik | `max-w-6xl mx-auto px-4`, section variatif (`RHYTHM`) |
| Beranda | H13 | `/home` | Wajib login + consent | KPI kuota + Banner sesi aktif + Tren & Catatan |
| Riwayat | H9 | `/history` | Wajib login + consent | Filter bar + daftar/tabel paginated `max-w-5xl` |

### Alur UX Utama
```text
Landing (/) → klik "Mulai Latihan" (/register) atau "Lihat Sesi Contoh" (/contoh)
Setelah login → /home
  ├─ Jika ada sesi in_progress → tampilkan ActiveSessionBanner ("Lanjutkan Wawancara")
  ├─ Tampilkan QuotaSummaryCard (X / 3 sesi hari ini) & ScoreTrendPanel
  └─ Navigasi ke /setup (Sesi Baru), /history (Riwayat Lengkap), /career, /settings
```

---

## 2. Referensi UI Library & Blocks

| Elemen UI | Sumber & Nama Asli di `ui-libbrary/` | Catatan Adaptasi & Sanitasi |
|---|---|---|
| App Shell & Navigasi | `ui-libbrary/spectrum-ui/.../app-sidebar.tsx`, `nav-main.tsx`, `mobile-nav.tsx`, `footer.tsx` | Adaptasi untuk `(app)/layout.tsx` & Landing Footer; hapus link template mati, pakai `iconoir-react`. |
| Landing Sections | `ui-libbrary/cult-ui/.../ui/bg-image-texture.tsx`, `feature-sticky-section.tsx` | Opsional untuk Landing (`H1`) dengan fallback statis Firefox (`RK-NEW-02`). |
| Grafik Tren Skor | `ui-libbrary/spectrum-ui/.../chart-area-interactive.tsx` atau `cards/metric.tsx` | Untuk `ScoreTrendPanel` (hanya tampil jika ada ≥ 2 sesi selesai, tanpa angka palsu!). |
| Empty States & Kontrol | `ui-libbrary/spectrum-ui/.../blocks/demos-empty-states.tsx` & `ui-libbrary/heroui`: `Card`, `Button`, `Badge`, `ProgressBar`, `Table`, `Tabs`, `Select`, `AlertDialog`, `Skeleton`, `Alert`, `Link` | Bedakan Empty Data vs Empty Filter; gunakan compound `Tabs.ListContainer/List/Tab/Panel` & `AlertDialog.Backdrop/Container/Dialog` HeroUI v3; tidak ada `<button>` di dalam `<Link>`. |
| Ikon | `ui-libbrary/iconoir` (`iconoir-react`) | `Home`, `Plus`, `Clock`, `GraphUp`, `Trash`, `Play`, `Menu`. |

---

## 3. Functional Requirements

### FR-HOME-FE-001: Landing Page (`/`) & Beranda (`/home`) (Status: Implemented)
- **Feature:** F-HOME-01, F-HOME-04
- **Memakai API:** `API-HOME-001` (`GET /api/home/summary`), `API-PROF-004` (`GET /api/language-notes`)
- **Komponen UI Library:** `Card`, `Button`, `Badge`, `ProgressBar`, `Skeleton`, `Alert`, `Link`, plus `app-sidebar` / `footer`.
- **State UI (5 State Wajib):**
  - *Loading:* `Skeleton` kartu kuota, banner sesi aktif, dan ringkasan catatan bahasa.
  - *Empty (pengguna baru):* Ajakan ramah + 1 CTA utama `"Mulai Latihan Pertama"` (`/setup`) + tautan sekunder `"Lihat Sesi Contoh"` (`/contoh`). Tidak ada angka/testimoni/logo bar palsu.
  - *Active Session:* Jika `activeSession` (`in_progress`) ada, tampilkan kartu menonjol `"Lanjutkan Wawancara"` menuju `/room/[sessionId]`.
  - *Error:* `Alert` + tombol `"Coba Lagi"`.
  - *Success:* Ringkasan kuota (`tabular-nums`), maks 3 Catatan Bahasa Pribadi teratas, dan tombol mulai sesi baru (bila kuota habis → tawarkan `/contoh`).
- **Query/Mutation:** `useHomeSummary()` (`staleTime: 30_000`).
- **Catatan kontrak dari BE (`EXEC-011`, `CC-09`):** `data.quota` kini punya
  2 field tambahan — `speechSecondsUsed` & `speechSecondsLimit` (kuota suara
  harian). Perubahan aditif, field lama tidak berubah. FE boleh menampilkan
  kuota suara sebagai baris keempat.
- **Acceptance:** `AC-HOME-FE-001` — Tidak ada metrik palsu; seluruh modul utama terjangkau dari navigasi utama.

### FR-HOME-FE-002: Perkembangan Antar Sesi & Riwayat Paginated (Status: Implemented)
- **Feature:** F-HOME-02, F-HOME-03, F-HOME-05
- **Memakai API:** `API-HOME-002` (`GET /api/sessions`), `API-HOME-003` (`DELETE /api/sessions/[sessionId]`)
- **Komponen UI Library:** `Card`, `Tabs` / `Select` (filter bahasa & status), `Table`, `Badge`, `Button`, `AlertDialog`, `Skeleton`, plus `chart-area-interactive` / `cards/metric`.
- **Implementasi saat ini:** `components/history/HistoryOverviewView.tsx` — KPI rata-rata (Isi & Bahasa, sparkline), grafik batang perbandingan skor antar sesi, filter status (`SegmentedControlTabs`), dan tabel sesi (`ProjectDataTable`) dengan aksi ke `/report/[sessionId]`. `/history` **tidak** menampilkan review per giliran (itu tugas `/report`).
- **State UI:**
  - Bedakan 2 Empty State (`UNIVERSAL_DESIGN_PLAYBOOK.md` §7.8): *Empty Data* (belum pernah latihan + CTA `/setup`) vs *Empty Filter* (`"Tidak ada sesi yang cocok"` + tombol `"Reset Filter"`).
  - Tombol `"Muat Lebih Banyak"` saat `nextCursor !== null`.
  - Tombol hapus sesi memakai `AlertDialog` dan menjadi **sibling** di luar `<Link>` kartu (tidak ada nested interactive).
- **Query/Mutation:** `useSessionsHistory(filters)`, `useDeleteSession()` (`retry: 0`, invalidate `queryKeys.sessions(userId)` & `queryKeys.homeSummary`).
- **Catatan kontrak dari BE (`EXEC-011`, `CC-08`):** `GET /api/sessions`
  memakai **cursor pagination**, bukan offset. Query:
  `?cursor=<base64url>&limit=<1..30>&targetLang=<en-US|de-DE|ja-JP>&status=<draft|in_progress|completed|abandoned>`.
  Respons: `{ "items": SessionListItemDTO[], "nextCursor": string | null }`.
  `limit` default **10**, maksimum **30**. `limit` di luar rentang atau
  cursor rusak → `400 VALIDATION_ERROR`. `SessionListItemDTO` adalah
  **superset** `SessionSummaryDTO` (field lama tidak berubah; tambah
  `contentScore` & `languageScore`). Tombol `"Muat Lebih Banyak"` memakai
  `nextCursor` apa adanya sebagai nilai `cursor` berikutnya.
- **Acceptance:** `AC-HOME-FE-002` — Tren skor dan riwayat tampil rapi di 360px & 1280px; hapus sesi memperbarui daftar.

---

## 4. Komponen, Hook & Struktur Folder

```text
app/(public)/page.tsx         # Landing (H1)
app/(app)/home/page.tsx       # Beranda (H13)
app/(app)/history/page.tsx    # Riwayat (H9)
components/history/
  HistoryOverviewView.tsx    # Indeks sesi: KPI + grafik perbandingan + filter + tabel sesi
components/layout/
  AppShell.tsx                # Sidebar (adaptasi app-sidebar) + Mobile Drawer
components/home/
  QuotaSummaryCard.tsx
  ActiveSessionBanner.tsx
  ScoreTrendPanel.tsx         # Adaptasi chart-area-interactive / cards/metric
  SessionHistoryList.tsx
hooks/use-home.ts             # useHomeSummary, useSessionsHistory, useDeleteSession
```

---

## 5. Mapping Error → Pesan UI

| Kode Error BE | HTTP | Perilaku & Pesan UI (Bahasa Indonesia) |
|---|---:|---|
| `NOT_FOUND` | 404 | `"Sesi sudah tidak tersedia."` + refresh daftar. |
| `INTERNAL_ERROR` | 500 | `"Gagal memuat beranda/riwayat."` + tombol `"Coba Lagi"`. |

---

## 6. Verification Notes
`hooks/use-home.ts` menyediakan data uji kompatibel `HomeSummaryDTO` dan `SessionListItemDTO[]` sesuai `types/home.ts`.

---

## 7. Edge Cases, Checklist & Open Issues
- **Edge Cases:** Pengguna baru dengan 0 sesi tidak menampilkan grafik kosong yang membingungkan (diganti ajakan latihan pertama); Firefox fallback statis untuk efek scroll di Landing (`RK-NEW-02`).
- **Checklist Implementasi:**
  - [ ] Landing Page (`/`) bebas badge eyebrow dekoratif di atas H1 dan bebas angka metrik/testimoni palsu.
  - [ ] Kartu riwayat tidak membungkus `<button>` hapus di dalam `<Link>`.
  - [ ] Seluruh ikon berasal dari `iconoir-react`.
- HeroUI v3 dan `iconoir-react` sudah dipakai pada implementasi saat ini.

---

## 8. Kontrak DTO Bersama (`types/home.ts`) & Copy Keys

```ts
export interface HomeSummaryDTO {
  activeSession: {
    id: string;
    status: "in_progress";
    targetLang: "en-US" | "de-DE" | "ja-JP";
    mode: "simulation" | "practice";
    currentTurn: number;
    updatedAt: string;
  } | null;
  scoreTrend: Array<{
    sessionId: string;
    date: string;
    targetLang: "en-US" | "de-DE" | "ja-JP";
    contentScore: number;
    languageScore: number;
  }>;
  topLanguageNotesCount: number;
  quota: {
    dateWib: string;
    sessionsUsed: number;
    sessionsLimit: number;
    aiCallsUsed: number;
    aiCallsLimit: number;
  };
}
```

| Copy Key | Teks Default (Bahasa Indonesia) |
|---|---|
| `home.welcome.newCta` | `"Mulai Latihan Pertama"` |
| `home.active.resumeCta` | `"Lanjutkan Wawancara"` |
| `home.quota.label` | `"Kuota Sesi Hari Ini (WIB)"` |
| `history.empty.filter` | `"Tidak ada sesi yang cocok dengan filter."` |
| `history.empty.resetFilter` | `"Reset Filter"` |

---

## 9. Perilaku Responsif & Standardisasi Codebase

| Breakpoint | Perilaku Layout |
|---|---|
| **Mobile (`360–414px`)** | Navigasi via `mobile-nav` drawer; kartu beranda & riwayat 1 kolom penuh. |
| **Tablet (`768px`)** | Grid 2 kolom untuk kartu kuota & catatan bahasa; filter bar horizontal. |
| **Desktop (`1280px+`)** | Sidebar tetap `w-64` (`app-sidebar`) + area konten utama `max-w-5xl` dengan grafik tren + daftar sesi. |

- **Standardisasi Codebase:** Pemanggilan API lewat `lib/api-client.ts`; `queryKeys.sessions(userId)`; seluruh ikon dari `iconoir-react`.
