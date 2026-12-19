# InterviU — Design System (`DESIGN.md`)

**Versi:** 1.0
**Tanggal:** 2026-12-12
**Status:** Resmi untuk InterviU (diadaptasi dari referensi **Pipit** di `design-refference/DESIGN.md` dan arahan `00_PROJECT_CONTEXT.md` §14).

> **Prinsip Inti:** *Ramah di luar, serius di dalam.*
> Landing dan onboarding terasa hangat dan mengundang; Ruang Wawancara dan Laporan terasa tenang, fokus, dan dewasa.

---

## 1. Palet Warna & Semantic Tokens (`app/globals.css`)

| Token CSS | Nilai Hex | Fungsi | Catatan Kontras |
|---|---|---|---|
| `--color-background` | `#ffffff` | Latar halaman utama (Canvas) | — |
| `--color-surface` | `#ffffff` | Kartu, panel, form field | — |
| `--color-surface-tint` | `#e6f0fb` | Sky tint lembut, panel onboarding, gradien bawah | Pasangkan dengan `--color-on-surface` |
| `--color-surface-mist` | `#eef1f8` | Panel sekunder, chip, background header tabel | Pasangkan dengan `--color-on-surface` |
| `--color-cream` | `#f2e8e0` | Nada hangat lembut (highlight kartu/landing) | Pasangkan dengan `--color-on-surface` |
| `--color-primary` | `#2f29a6` | Deep Indigo — Primary CTA, indikator aktif, focus ring | Teks putih `#ffffff` di atasnya (> 8:1) |
| `--color-primary-hover` | `#25208a` | Hover tombol primary | — |
| `--color-tertiary` | `#c9dcf2` | Sky blue atas gradien & hover fill sekunder | Jangan dipakai untuk teks/border tipis di atas putih |
| `--color-on-surface` | `#1d1b5e` | Teks utama body, heading, dan latar footer gelap | Kontras > 12:1 di atas `#ffffff` |
| `--color-secondary` | `#47457c` | Teks sekunder, caption, metadata, helper | Kontras > 6:1 di atas `#ffffff` & `#e6f0fb` |
| `--color-border` | `#cbd5e1` | Garis tepi kartu & input (diperkuat dari `#c9dcf2` agar lolos WCAG non-text contrast) | Kontras ~1.6:1+ |
| `--color-border-subtle` | `#e2e8f0` | Divider halus antar baris | — |

### Warna Semantik Status (Harmonis & WCAG AA)
| Status | Background | Border | Text |
|---|---|---|---|
| **Success** (`baik` / `verified` / `ready`) | `#ecfdf5` (`emerald-50`) | `#a7f3d0` (`emerald-200`) | `#065f46` (`emerald-800`) |
| **Warning** (`perlu dilatih` / kuota menipis) | `#fffbeb` (`amber-50`) | `#fde68a` (`amber-200`) | `#92400e` (`amber-800`) |
| **Danger** (`error` / `failed` / hapus) | `#fef2f2` (`red-50`) | `#fecaca` (`red-200`) | `#b91c1c` (`red-700`) |
| **Info / Neutral** | `#eef1f8` (`--color-surface-mist`) | `#cbd5e1` | `#47457c` (`--color-secondary`) |

---

## 2. Tipografi (`next/font/google`)

| Peran | Font Family | Bobot | Aturan |
|---|---|---|---|
| **Display, Heading (H1–H2), Wordmark** | `Platypi` | `400` (heading), `600` (wordmark) | *Sentence case*, `letter-spacing: -0.02em`, `line-height: 1.1`. Dilarang all-caps dengan tracking lebar. |
| **Body, UI, Tombol, Label, Form** | `Quicksand` | `400`, `500`, `600`, `700` | `line-height: 1.55`. Angka statistik, skor, bobot, dan timer **wajib** memakai `tabular-nums`. |
| **Teks Bahasa Jepang (`ja-JP`)** | `Noto Sans JP` | `400`, `500`, `700` | Wajib dimuat via `next/font/google` agar huruf kanji/kana pada briefing, pertanyaan, dan Sesi Contoh terbaca tajam. |

---

## 3. Bentuk, Radius & Elevasi

### 3.1 Radius

Token CSS (lihat `app/globals.css`):

| Token CSS | Nilai | Pemakaian | Kelas Tailwind ekuivalen |
|---|---|---|---|
| `--radius-shell` | `28px` (`1.75rem`) | Panel luar aplikasi (`surface-shell`) | `rounded-[28px]` |
| `--radius-inner` | `22px` (`1.375rem`) | Panel dalam aplikasi (`surface-inner-card`) | `rounded-[22px]` |
| `--radius-field` | `12px` (`0.75rem`) | Input / Field | `rounded-xl` |
| `--radius-modal` | `20px` (`1.25rem`) | Modal / Popover | `rounded-[20px]` |
| — | `9999px` | Button & Chip | `rounded-full` |

- **Radius App (`(app)/**`):** `28px` panel luar dan `22px` panel dalam (lebih bulat & matang, selaras `StudyStreakCard`). Radius `rounded-2xl` (`16px`) **hanya** untuk elemen kecil (chip, badge, well, bar).
- **Radius Landing (`/`):** Hero / Showcase Panel `24px–32px` (`rounded-3xl`).

### 3.2 Spacing

Token CSS (lihat `app/globals.css`):

| Token CSS | Nilai | Pemakaian |
|---|---|---|
| `--space-section` | `24px` (`1.5rem`) | Jarak antar seksi halaman (`space-y-6`) |
| `--space-panel` | `20px` (`1.25rem`) | Gap antar panel dalam satu grid (`gap-5`) |
| `--space-inset` | `16px` (`1rem`) | Padding isi panel dalam (`p-4`) |

Rhythm antar seksi **tidak boleh seragam**: gunakan `--space-section` untuk batas seksi besar, `--space-panel` untuk gap grid panel, dan jarak lebih rapat (`gap-3`/`gap-3.5`) di dalam satu panel. Seluruh halaman **dilarang** memakai pola `space-y-4` + `grid lg:grid-cols-12` yang sama persis.

### 3.3 Container & Elevasi

- `--container-app: 1180px` (maksimal lebar area konten di `AppShell`)
- `--shadow-soft: 0 14px 34px -18px rgba(29, 27, 94, 0.35);` (hanya untuk navbar melayang, modal, dan kartu fokus; kartu biasa cukup `border border-[var(--color-border)]`).

### 3.4 Aturan Repetisi Layout

- **Anatomi panel harus bervariasi.** Dilarang memakai ulang kombinasi yang sama (`surface-shell` → `surface-inner-card` → header `card-title-sans` + link aksi kanan) di semua panel. Variasikan lewat: panel tanpa shell, panel dengan chart besar, panel strip, panel daftar, panel gauge tunggal, panel tile berwarna.
- **Link aksi tidak boleh berpola.** Maksimal satu link aksi berpola panah per halaman. Teks aksi (`Kelola`, `Riwayat`, `Semua`) tanpa ikon panah dekoratif.
- **Kartu metrik tidak boleh seragam.** Satu baris KPI wajib berisi minimal satu kartu "leader" (lebih lebar, ada sparkline/progress) dan maksimal dua kartu ringkas.
- **Ikon dekoratif.** Panah, kilau, dan ikon generik AI (`Sparks`) dilarang muncul sebagai hiasan pada tombol/panel.

---

## 4. Token Maskot (`robot-heads` di `components/mascot/Mascot.tsx`)

| Prop `robot-heads` | Nilai Token | Keterangan |
|---|---|---|
| `color` | `#eef1f8` (`--color-surface-mist`) | Bodi kepala robot kalem selaras surface |
| `trimColor` | `#2f29a6` (`--color-primary`) | Aksen bingkai deep indigo |
| `screenColor` | `#1d1b5e` (`--color-on-surface`) | Layar wajah kontras tinggi |

---

## 5. Aturan Browser, Motion & Ikon
- **Icon Family Lock:** **Hanya** `iconoir-react`. Dilarang meng-import `lucide-react` atau library lain.
- **Ikon harus semantik, satu ikon satu tujuan.** Ikon yang sama tidak boleh dipakai untuk 2 aksi berbeda lintas halaman. Ikon generik AI (`Sparks`, `Spark`, `CircleSpark`) dilarang sebagai ikon fitur; pakai ikon domain (`LightBulb`, `Brain`, `RobotHead` tidak tersedia → `Brain`). Ikon dekoratif pada tombol/link (mis. `ArrowRight` di setiap CTA) dilarang.
- **Firefox & Reduced Motion:** Efek *scroll-driven animation* (`animation-timeline: view()`) hanya di Landing Page dan wajib dibungkus `@supports (animation-timeline: view())` + `@media (prefers-reduced-motion: no-preference)`.
- **Minimal Touch Target:** Semua tombol dan tautan interaktif minimal `44px × 44px` di mobile (`360–414px`).
