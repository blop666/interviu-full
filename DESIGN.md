# InterviU — Design System (`DESIGN.md`)

**Versi:** 1.1
**Tanggal:** 2026-12-21
**Status:** Resmi untuk InterviU (diadaptasi dari referensi **Pipit** di `design-refference/DESIGN.md` dan arahan `00_PROJECT_CONTEXT.md` §14).

> **Sumber kebenaran implementasi:** `app/globals.css` (isi `:root`). Dokumen ini menjelaskan
> *pola pakai*, bukan hanya daftar token. Pembaruan token wajib menyinkronkan kedua file.

> **Prinsip Inti:** *Ramah di luar, serius di dalam.*
> Landing dan onboarding terasa hangat dan mengundang; Ruang Wawancara dan Laporan terasa tenang, fokus, dan dewasa.

---

## 1. Palet Warna & Semantic Tokens (`app/globals.css`)

Palet mengikuti ruang wawancara: **kanvas lavender, tinta indigo, panel periwinkle**.
Seluruh komponen **wajib** memakai token di bawah; hex liar di dalam JSX dilarang.

Pola intinya **satu warna dominan per peran**, bukan rainbow:

```
kanvas putih  →  permukaan putih (card-flat)      →  panel lembut (tint / mist / cream)
      →  aksen indigo (primary)  →  tile kontras (card-indigo)  →  status (hijau/amber/merah)
```

Artinya: 1 warna ungu sebagai penanda aksi, 1 warna biru sebagai penanda data kedua,
1 warna hangat sebagai jeda, dan warna status hanya untuk status. Warna lain dilarang.

| Token CSS | Nilai Hex | Fungsi | Catatan Kontras |
|---|---|---|---|
| `--color-page` | `#ffffff` | Kanvas aplikasi (putih polos) | — |
| `--color-background` | `#ffffff` | Latar halaman utama (Landing/Auth) | — |
| `--color-surface` | `#ffffff` | Kartu, panel, form field | — |
| `--color-surface-tint` | `#efedff` | Panel lavender lembut, chip aktif | Pasangkan dengan `--color-on-surface` |
| `--color-surface-mist` | `#f2f1fa` | Panel sekunder, chip, background header tabel | Pasangkan dengan `--color-on-surface` |
| `--color-cream` | `#f7f1ea` | Nada hangat lembut (highlight kartu/landing) | Pasangkan dengan `--color-on-surface` |
| `--color-primary` | `#3930b8` | Deep Indigo — Primary CTA, indikator aktif, focus ring | Teks putih `#ffffff` di atasnya (9.2:1) |
| `--color-primary-hover` | `#26225e` | Hover tombol primary | — |
| `--color-tertiary` | `#c9d0ff` | Periwinkle — gradien, ring dekoratif, aksen tile | 1.5:1 di putih → **dilarang** untuk teks |
| `--color-on-surface` | `#26225e` | Teks utama body, heading, dan latar footer gelap | Kontras 14.3:1 di atas `#ffffff` |
| `--color-secondary` | `#5b5f87` | Teks sekunder, caption, metadata, helper | Kontras 6.1:1 di atas `#ffffff` & `#efedff` |
| `--color-border` | `#cbd5e1` | Garis tepi kontrol/field (non-text contrast) | ~1.6:1 |
| `--color-border-card` | `#e5e5f0` | Hairline kartu | — |
| `--color-border-subtle` | `#efeff7` | Divider halus antar baris | — |
| `--color-chart-secondary` | `#2563eb` | Seri grafik & bilah "Skor Bahasa" | 5.2:1 di putih — aman untuk teks kecil |
| `--color-chart-tertiary` | `#4f46e5` | Seri meter tambahan | — |

Kontras terverifikasi (rasio): `on-surface` di putih **14.3:1**, `primary` dengan teks putih **9.2:1**,
`secondary` di putih **6.1:1** (di tint **5.3:1**), `chart-secondary` di putih **5.2:1**,
`tertiary` di putih **1.5:1** (tombol di atas putih).

### Warna Semantik Status (Harmonis & WCAG AA)
| Status | Background | Border | Text |
|---|---|---|---|
| **Success** (`baik` / `verified` / `ready`) | `#ecfdf5` (`emerald-50`) | `#a7f3d0` (`emerald-200`) | `#065f46` (`emerald-800`) |
| **Warning** (`perlu dilatih` / kuota menipis) | `#fffbeb` (`amber-50`) | `#fde68a` (`amber-200`) | `#92400e` (`amber-800`) |
| **Danger** (`error` / `failed` / hapus) | `#fef2f2` (`red-50`) | `#fecaca` (`red-200`) | `#b91c1c` (`red-700`) |
| **Info / Neutral** | `#eef1f8` (`--color-surface-mist`) | `#cbd5e1` | `#47457c` (`--color-secondary`) |

Warna status boleh memakai skala Tailwind (`emerald-*`, `amber-*`, `red-*`) — ini satu-satunya
keluarga hex yang boleh muncul di JSX, dan hanya di dalam badge, alert, banner galat,
atau bar progres yang **menggambarkan keadaan** (sukses / perhatian / gagal).
Kelas `card-*` **tidak pernah** memakai warna status sebagai warna surface.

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
| `--radius-shell` | `28px` (`1.75rem`) | Permukaan kartu (semua kelas `card-*`) | — |
| `--radius-inner` | `22px` (`1.375rem`) | Well/panel di dalam kartu | `rounded-[22px]` |
| `--radius-field` | `12px` (`0.75rem`) | Input / Field | `rounded-xl` |
| `--radius-modal` | `20px` (`1.25rem`) | Modal / Popover | `rounded-[20px]` |
| — | `9999px` | Button & Chip | `rounded-full` |

- **Radius App (`(app)/**`):** `28px` untuk setiap permukaan kartu (kelas `card-*`) dan `22px` untuk well di dalam kartu (lebih bulat & matang, selaras `StudyStreakCard`). Radius `rounded-2xl` (`16px`) **hanya** untuk elemen kecil (chip, badge, well, bar).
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
- `--shadow-soft: 0 14px 34px -18px rgba(38, 34, 94, 0.35);` (navbar melayang, modal, kartu fokus).
- `--shadow-glow: 0 18px 42px -22px rgba(57, 48, 184, 0.5);` (kartu unggulan `card-gradient`/`card-indigo`, sidebar kaca).
- `--shadow-card: 0 8px 24px -12px rgba(38, 34, 94, 0.18);` (kartu putih `card-flat`).
- `--shadow-card-tinted: 0 4px 18px -12px rgba(57, 48, 184, 0.22);` (kartu lavender `card-tinted`).

### 3.4 Card System (`app/globals.css`)

Semua permukaan kartu memakai **satu** kelas. Kartu berlapis-lapis (shell + inner card) **dilarang** — hanya satu garis tepi per kartu.

| Kelas | Penampilan | Tipikal dipakai untuk |
|---|---|---|
| `card-flat` | putih, hairline `--color-border-card`, bayangan halus | Kartu umum di kanvas putih (Landing/Auth) |
| `card-glass` | kaca buram (blur + saturate), border periwinkle, glow | Panel besar (chart, panel utama) — butuh area cukup agar efek kaca terbaca |
| `card-tinted` | gradien lavender → periwinkle, teks gelap | Panel informasi, status, tips |
| `card-cream` | isian hangat `#f7f1ea` | Aksi/landing, kartu ajakan |
| `card-gradient` | gradien indigo, teks putih | Kartu unggulan besar |
| `card-indigo` | tile indigo tua, teks putih | Kontras tinggi (ringkasan, prep) |
| `card-outline` | garis putus-putus, transparan | Empty state |

- Variasikan antar kartu dalam satu halaman. **Jangan** memakai kelas yang sama untuk semua kartu di halaman yang sama.
- Kanvas aplikasi = **putih polos**. Di halaman auth/landing (putih penuh) pakai `card-flat`; `card-glass` dipakai di dalam aplikasi yang sudah punya lapisan warna (indigo tile, sidebar, gradien panggung).
- `card-glass` dipakai untuk **panel besar** (chart, panel utama). Di kanvas putih ia tetap terbaca karena border periwinkle + glow, jadi tidak wajib ada warna di belakangnya — tapi jangan memakainya untuk kartu kecil atau chip, karena efek kacanya hilang.
- Radius kartu selalu `--radius-shell` (28px).
- Modifier: `card-glow` menambah `--shadow-glow` pada kartu unggulan (dipakai di launcher `/practice`).
- `card-gradient` masih **0 pemakaian** di repo — disisakan untuk hero besar; jangan dipaksa ke panel kecil.

### 3.4.1 Komposisi Warna per Halaman (final)

Setiap halaman punya **kombinasi kelas kartu sendiri**. Ini yang membuat antar halaman terasa
berbeda meski satu palet.

| Halaman | Komposisi kartu | Peran warna dominan |
|---|---|---|
| `/practice` | glass + indigo + cream + flat + tinted | Tile indigo = PERSIAPAN (kontras tinggi), cream = aksi |
| `/home` | flat + cream + tinted + glass | Cream = ajakan, flat = data |
| `/history` | glass + flat + tinted | Flat = tabel sesi, tinted = perbandingan |
| `/report/[id]` | flat + glass + tinted + indigo | Indigo = ringkasan hasil, tinted = umpan balik |
| `/career` | flat + cream + indigo + tinted + outline | Indigo = saran paling cocok, cream = cara kerja |
| `/room` | glass + flat + tinted + outline | Panggung full-bleed, bukan kanvas kartu |
| `/settings` | tinted + cream + flat + outline | — |
| `/briefing`, `/understand`, `/setup`, `/contoh`, `/privacy` | 2 jenis | — |
| `/login`, `/register` | 1 jenis (shell auth) | — |

### 3.4.2 Sidebar Kaca (Ungu Tua + Gradien)

| Token | Nilai | Fungsi |
|---|---|---|
| `--sidebar-bg` | `var(--color-on-surface)` (`#26225e`) | Warna utama sidebar — **ungu tua pekat** |
| `--sidebar-gradient` | `linear-gradient(180deg, mix(primary 62%, on-surface) → on-surface)` | Variasi nada atas→bawah (`#322d95` → `#26225e`) |
| `--sidebar-border` | `rgba(255,255,255,0.14)` | Garis tepi kaca + `inset 0 1px 0` highlight |
| `--sidebar-active-bg` | `rgba(255,255,255,0.14)` | Item aktif (pill kaca, teks putih) |

- Gradien dipasang lewat `background-image` (kelas `.sidebar-glass`), **bukan** lewat `--sidebar-bg`: token itu dipakai sebagai `background-color`, dan nilai gradient di `background-color` invalid → sidebar jadi transparan.
- Efek kaca pada sidebar gelap datang dari tepi putih + saturate + glow, bukan dari transparansi (transparansi membuat kanvas lavender menerus dan warna ungu tuanya hilang).
- Glow: `0 0 48px -12px rgba(57,48,184,0.55)`.

### 3.5 Aturan Repetisi Layout

- **Anatomi panel harus bervariasi.** Dilarang memakai ulang kombinasi yang sama (panel → header `card-title-sans` + link aksi kanan) di semua panel. Variasikan lewat: panel datar, panel dengan chart besar, panel strip, panel daftar, panel gauge tunggal, panel tile berwarna.
- **Satu permukaan = satu kartu.** Dilarang membungkus kartu di dalam kartu (double outline). Isi panel ditata langsung di dalam satu permukaan `card-*`.
- **Inner well tanpa garis.** Sub-panel/well/list-row di dalam kartu **tidak boleh** punya `border`/`ring` sendiri (itu outline kedua). Pakai blok `bg` saja (`bg-[var(--color-surface-mist)]/NN`). Border hanya untuk kontrol (input, chip, tombol) dan `card-outline` untuk empty state.
- **Link aksi tidak boleh berpola.** Maksimal satu link aksi berpola panah per halaman. Teks aksi (`Kelola`, `Riwayat`, `Semua`) tanpa ikon panah dekoratif.
- **Kartu metrik tidak boleh seragam.** Satu baris KPI wajib berisi minimal satu kartu "leader" (lebih lebar, ada sparkline/progress) dan maksimal dua kartu ringkas.
- **Ikon dekoratif.** Panah, kilau, dan ikon generik AI (`Sparks`) dilarang muncul sebagai hiasan pada tombol/panel.

### 3.6 Pola Warna: Aturan Pemakaian (WAJIB dibaca sebelum bikin UI)

| Kebutuhan | Token yang benar | Larangan |
|---|---|---|
| CTA utama, tab aktif, chip aktif | `--color-primary` (indigo) | Bukan abu-abu, bukan biru |
| Teks utama / heading | `--color-on-surface` | Bukan `--color-secondary` untuk judul |
| Teks helper, caption, metadata | `--color-secondary` | Jangan pakai `--color-on-surface` untuk deskripsi panjang |
| Isian panel sekunder di dalam kartu | `--color-surface-mist` / `--color-surface-tint` | Jangan pakai `border` (double outline) |
| Nada hangat (CTA ajakan, kartu ajakan) | `--color-cream` | Jangan dipakai untuk grafik |
| Kartu kontras tinggi (ringkasan, prep, pilihan utama) | `card-indigo` (teks putih) | Maksimal 1 per halaman, jangan untuk daftar |
| Seri grafik #1 (Skor Isi) | `--color-primary` | — |
| Seri grafik #2 (Skor Bahasa) | `--color-chart-secondary` (biru) | Jangan ungu (akan tertukar dengan seri #1) |
| Keadaan (sukses/perhatian/gagal) | emerald / amber / red | Jangan jadi warna surface kartu |
| Kaca buram | `card-glass` | Untuk panel besar saja, bukan kartu kecil |

**Tiga aturan praktis:**

1. **Satu aksen ungu per layar.** Kalau sebuah layar punya dua+ permukaan indigo, hierarki warna runtuh — accent itu penanda, bukan dekorasi.
2. **Warna mengikuti peran, bukan selera.** Kartu "hasil" = indigo, kartu "cara" = cream, kartu "data" = flat, kartu "catatan" = tinted. Mengganti peran = ganti warna.
3. **Legibilitas lebih penting dari estetika.** `--color-tertiary` (`#c9d0ff`) tidak boleh jadi teks kecil di atas putih; status text harus pakai skala 700/800, bukan 500.

---

## 4. Token Maskot

Satu kontrak state (`MascotAppState`), dua render:

| Render | Pustaka | Dipakai di | Berkas |
|---|---|---|---|
| `Mascot` | `robot-heads` (MIT) | seluruh halaman **kecuali** Ruang Wawancara | `components/mascot/Mascot.tsx` |
| `VisiMascot` | `visi-react` (MIT) | **hanya** Ruang Wawancara (`/room/[sessionId]`) | `components/mascot/VisiMascot.tsx` |

### 4.1 `robot-heads` (di luar Room)

| Prop `robot-heads` | Nilai Token | Keterangan |
|---|---|---|
| `color` | `#f2f1fa` (`--color-surface-mist`) | Bodi kepala robot kalem selaras surface |
| `trimColor` | `#3930b8` (`--color-primary`) | Aksen bingkai deep indigo |
| `screenColor` | `#26225e` (`--color-on-surface`) | Layar wajah kontras tinggi |

### 4.2 `visi-react` (Ruang Wawancara)

Palet per feeling, urutan **crown kepala → dasar badan**. Kepala gelap (indigo) dan badan terang (periwinkle) agar siluet tetap terbaca di lingkaran lavender (`--color-surface-tint`). Semua hex di bawah adalah nilai token §1.

| Feeling `visi-react` | Palet (crown → base) | State aplikasi |
|---|---|---|
| `calm` | `#26225e` → `#3930b8` → `#4f46e5` → `#c9d0ff` | `idle`, `thinking`, `offline` |
| `curious` | `#26225e` → `#3930b8` → `#4f46e5` → `#efedff` | `listening`, `probing` |
| `warm` | `#26225e` → `#3930b8` → `#4f46e5` → `#c9d0ff` | `speaking` |
| `delighted` | `#26225e` → `#3930b8` → `#2563eb` → `#c9d0ff` | `happy` |
| `startled` | `#26225e` → `#3930b8` → `#5b5f87` → `#c9d0ff` | `error` |

- `error` **tidak pernah** memakai feeling negatif (`angry`, `deflated`, `disdainful`) — aturan non-menilai tetap berlaku.
- `prefers-reduced-motion` ditangani pustaka (gambar diam), tanpa `paused` manual.

### 4.3 `thinking-orbs` (Tanda Status Agent, Ruang Wawancara)

Sphere titik beranimasi sebagai tanda suara agent. Digambar dengan `fill="currentColor"`, jadi warnanya mengikuti kelas `text-*`.

| Bagian | Nilai Token | Keterangan |
|---|---|---|
| Warna orb | `--color-primary` (`#3930b8`) | `className="text-[var(--color-primary)]"`; orb ikut warna teks |
| Ukuran | `56 px` (voice orb, panggung Room) | Pustaka disetel terbaca optimal di `20 px`; di panggung dinaikkan agar orb jelas |
| Letak | Di bawah maskot Visi, satu kolom | Bukan overlay pojok; menyatu dengan interviewer |
| Look per state | `base`, `waiting`, `reasoning`, `working`, `retrying`, `background` | Dipetakan dari bucket suara (`silent`/`soft`/`loud`) + fase live — bukan skor jawaban |
| Label | Hanya `aria-label` netral ("Anda berbicara", "Mikrofon dimatikan", …) | Tanpa teks visual di panggung |
| Reduced motion | Diam (pustaka) | `prefers-reduced-motion` → orb berhenti berputar |

---

## 5. Aturan Browser, Motion & Ikon
- **Icon Family Lock:** **Hanya** `iconoir-react`. Dilarang meng-import `lucide-react` atau library lain.
- **Ikon harus semantik, satu ikon satu tujuan.** Ikon yang sama tidak boleh dipakai untuk 2 aksi berbeda lintas halaman. Ikon generik AI (`Sparks`, `Spark`, `CircleSpark`) dilarang sebagai ikon fitur; pakai ikon domain (`LightBulb`, `Brain`, `RobotHead` tidak tersedia → `Brain`). Ikon dekoratif pada tombol/link (mis. `ArrowRight` di setiap CTA) dilarang.
- **Firefox & Reduced Motion:** Efek *scroll-driven animation* (`animation-timeline: view()`) hanya di Landing Page dan wajib dibungkus `@supports (animation-timeline: view())` + `@media (prefers-reduced-motion: no-preference)`.
- **Minimal Touch Target:** Semua tombol dan tautan interaktif minimal `44px × 44px` di mobile (`360–414px`).

---

## 6. Ruang Wawancara: Panggilan Layar Penuh

Fase aktif `/room/[sessionId]` tampil seperti panggilan video, bukan seperti form. Interviewer (Visi) memenuhi panggung; semua informasi lain masuk ke panel obrolan di kanan bawah.

### 6.1 Panggung

| Bagian | Nilai | Catatan |
|---|---|---|
| Tinggi | `100dvh` penuh (`-mx-4 -my-3 sm:-mx-6` untuk menembus padding shell) | Tanpa scroll halaman; panggung `overflow-hidden` |
| Latar | `radial-gradient(circle at 50% 34%, --color-surface-tint → --color-surface)` | Token saja, tanpa hex |
| Visi | `size="full"` → `clamp(200px, min(56vh, 84vw), 560px)` | Menyelimuti layar tanpa overflow di 360px & 1920px |
| Bar atas | Tombol beranda, chip `Qx/N`, topik, timer jawaban, tombol opsi | `bg-white` + `shadow-sm` (kaca di atas panggung) |
| Bar bawah | Kontrol panggilan (Mic, Speaker, Akhiri) | Bar bulat `border` + `shadow-sm`; tombol `size-11` (≥ 44px) |
| Voice orb | Orb status suara, diletakkan di bawah maskot Visi | `size={56}`; tanpa outline/pill dan tanpa teks visual (label hanya `aria-label`) |

### 6.2 Panel Obrolan

Tidak ada pop-up modal di panggung. Dialog chat non-modal di kanan bawah panggung, dibuka lewat tombol `ChatLines` (atau otomatis saat Visi mulai bicara). Isinya tiga blok saja: **Pertanyaan**, **Jawaban kita**, **Pengucapan**. Shell: `components/interview/RoomChatPanel.tsx`. Panggung wajib tetap kosong dari teks UI.

| Permukaan | Isi | Kapan terlihat |
|---|---|---|
| Pertanyaan | Topik, teks pertanyaan (`aria-live="polite"`), tombol dengarkan | Selalu di panel |
| Jawaban kita | Jawaban terakhir yang terkirim (suara atau ketik) | Selalu di panel |
| Pengucapan | Akurasi per kata dari jawaban terakhir | Selalu di panel |

### 6.3 Aturan

- Tidak ada tombol "Kirim Jawaban" / "Rekam Jawaban" di jalur suara. Mikrofon permanen; jawaban terkirim otomatis setelah jenjang diam `1.5 s`.
- Tombol **Speaker** mematikan TTS interviewer; tombol **Mic** membuang audio masuk.
- Semua warna lewat token `var(--color-*)`; nol hex literal di JSX.
- Ikon hanya `iconoir-react`.

---

## 7. Peran Halaman & Peta Informasi

Setiap rute punya **satu peran**; dua rute tidak boleh menampilkan isi yang sama.

| Rute | Peran | Isi inti |
|---|---|---|
| `/home` | Beranda | Ringkasan, sesi aktif, kuota, tren skor |
| `/practice` | Mulai latihan | Launcher sesi, mode/bahasa, KPI, tabel sesi terakhir |
| `/room/[sessionId]` | Panggung wawancara | Panggilan layar penuh + panel obrolan |
| `/history` | **Indeks sesi** | KPI rata-rata, perbandingan skor antar sesi, filter status, tabel sesi |
| `/report/[sessionId]` | **Hasil satu wawancara** | Identitas sesi, rincian skor, kurva per giliran, review per giliran, langkah berikutnya |
| `/career` | Arah karier | Profil aktif, cara kerja, saran posisi dari CV |
| `/setup` | Persiapan | Unggah CV / tempel lowongan |
| `/understand`, `/briefing` | Pahami & brief | Konfirmasi profil, rencana, ringkasan sesi |
| `/settings` | Akun | Profil, catatan bahasa, privasi, hapus data |

- `/history` = **membandingkan antar sesi** (agregat). `/report` = **membedah satu sesi** (detail).
- Prasyarat: `/history` butuh `SessionListItemDTO`; `/report` butuh `ReportDTO.turnsReview`.
- Halaman yang butuh data per giliran **tidak boleh** dirender di halaman agregat.

---

## 8. Logo & Brand Mark

Rujukan lengkap untuk desainer: **`docs/LOGO_SPEC.md`**. Ringkasnya:

| Peran | Token | Hex | Boleh |
|---|---|---|---|
| Warna utama logo | `--color-primary` | `#3930b8` | Semua latar terang (9.2:1 di putih) |
| Teks logo | `--color-on-surface` | `#26225e` | Semua latar terang (14.3:1) |
| Aksen terang | `--color-tertiary` | `#c9d0ff` | **Hanya** latar gelap (9.5:1) |
| Aksen data (maks 1 elemen kecil) | `--color-chart-secondary` | `#2563eb` | Latar terang saja (5.2:1) |

- Maksimal **2 warna** dalam logo utama. Tidak ada warna baru, tidak ada warna status.
- Di sidebar (latar `#26225e`) logo **wajib** putih / tertiary.
- Lockup: `Intervi` = `--color-on-surface`, `U` = `--color-primary` (aksen merek, jangan diubah).
- Mark sidebar: 28px, radius 8px, inisial 2 huruf, weight 600.
- Hasil akhir harus **SVG** (bukan PNG) agar warnanya bisa memakai `var(--color-*)`.
