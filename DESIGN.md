# InterviU — Design System

**Status:** Baseline v1 (token **usulan** — menunggu penyelarasan dengan `design-refference/` oleh tim desain)
**Tanggal:** 15 Desember 2026
**Sumber:** `docs/content/briefing-content.md` §6 (prinsip feeling & adegan layar) · `docs/00_TECH_STACK.md` (HeroUI v3, `iconoir-react`, `robot-heads`) · `docs/00_PROJECT_CONTEXT.md` · `UNIVERSAL_DESIGN_PLAYBOOK.md`
**Pemakai:** Tim FE (implementasi token) · Tim BE (tidak memakai langsung, tetapi copy UI & struktur DTO mengikuti dokumen ini)

> **Catatan penting.** `design-refference/` **belum ada** di repo. Semua nilai warna, tipografi, dan radius di dokumen ini adalah **usulan baseline yang dapat disesuaikan** — bukan keputusan final brand. Begitu folder `design-refference/` tersedia, wajib lakukan audit kontras (§9) dan perbarui nilai di sini. Selama belum ada referensi, **dilarang** memakai hex acak di komponen: semuanya wajib lewat token di §3.

---

## 1. Mood & Prinsip

Tiga kata yang harus terasa di seluruh aplikasi — ini bersumber dari `docs/content/briefing-content.md` §6.1 dan mengikat semua keputusan di bawah:

1. **Tenang.** Ruang latihan, bukan ujian. Tidak ada hitung mundur yang menekan, tidak ada alarm, tidak ada warna yang menuding.
2. **Jujur.** Skor adalah estimasi dan aplikasi mengatakannya. Tidak ada pujian palsu, tidak ada euforia berlebihan, tidak ada klaim tak terverifikasi.
3. **Aman.** Teks privasi bisa dibaca orang tua dalam sekali lihat: rekaman tidak disimpan, data bisa dihapus, AI adalah alat bantu bukan penguji.

### 1.1 Kalimat Penolakan

Kalau sebuah keputusan visual terasa seperti ini, itu salah:

| Diterima | Ditolak |
|---|---|
| Tenang, lapang, banyak ruang kosong | Padat, penuh, menekan |
| Netral dan informatif | Menghakimi, menggurui, alarmis |
| Optimis tanpa berlebihan | Puji berlebihan, konfeti, ledakan rayuan |
| Merah hanya untuk error nyata | Merah untuk hal yang bukan error |
| Bahasa Indonesia yang lugas | Bahasa Inggris template, lorem ipsum, bahasa gaul |

### 1.2 Prinsip yang Mengikat

| # | Prinsip | Aturan praktis |
|---|---|---|
| P1 | Warna punya arti | Warna hanya punya satu makna. Aksen tidak boleh dipakai untuk dekorasi. |
| P2 | Surface berlapis | Canvas → Surface → Raised. Pemisahan pakai border tipis, bukan shadow hitam pekat. |
| P3 | Aksen itu diskrit | Aksen hanya untuk CTA utama, indikator aktif, badge penting, dan glow maskot. Maksimal satu fokus aksen per layar. |
| P4 | Angka selalu sejajar | Semua angka (skor, timer, durasi, kuota) memakai `tabular-nums`. |
| P5 | Satu ikon, satu keluarga | Hanya `iconoir-react`. Tidak ada library kedua. |
| P6 | Lima state wajib | Setiap panel data punya Loading, Empty, Error, Disabled/Partial, Success. |
| P7 | Gerak pendek | Transisi lebih dari 300 ms untuk state kecil terasa lambat. Hormati `prefers-reduced-motion`. |
| P8 | Tidak ada autoplay | Audio dan animasi hanya dimulai setelah aksi pengguna. |

---

## 2. Warna

### 2.1 Palet Inti — Light

Palet **warm stone** (netral kehangatan hangat) + **navy** sebagai warna merek. Alasannya: produk ini dipakai anak SMK yang sedang belajar — navy memberi rasa profesional tanpa kaku, stone hangat membuat halaman terasa ramah, dan tidak ada satu pun warna jenuh yang menuding pengguna.

| Token | Nilai | Peran |
|---|---|---|
| `--color-canvas` | `#FAF9F6` | Latar halaman (Lapisan 0) |
| `--color-surface` | `#FFFFFF` | Kartu, panel, sidebar (Lapisan 1) |
| `--color-surface-sunken` | `#F3F1EC` | Slot input, area kode, baris tabel |
| `--color-surface-muted` | `#EAE7DF` | Latar badge netral, baris hover |
| `--color-border` | `#E5E1D8` | Garis pemisah halus |
| `--color-border-strong` | `#D3CEC2` | Garis pada elemen fokus atau terpilih |
| `--color-foreground` | `#1E2430` | Teks utama |
| `--color-foreground-muted` | `#5B6270` | Teks sekunder, deskripsi |
| `--color-foreground-subtle` | `#8A8F9A` | Caption, metadata, placeholder |
| `--color-primary` | `#2C4A7C` | CTA utama, indikator aktif, link |
| `--color-primary-hover` | `#223A63` | Hover CTA |
| `--color-primary-active` | `#1B2E4E` | Tekan CTA |
| `--color-primary-soft` | `#E6ECF6` | Latar badge bertema primary |
| `--color-primary-foreground` | `#FFFFFF` | Teks di atas primary |
| `--color-accent` | `#C2703C` | Glow layar maskot, badge "AI", highlight satu-satunya |
| `--color-accent-soft` | `#FBEEE4` | Latar badge aksen |

### 2.2 Warna Status

Semua status memakai **latar lembut + border halus + teks gelap**. Tidak ada warna status yang dipakai sebagai background besar atau border tebal.

| Status | Teks | Latar | Border | Kapan dipakai |
|---|---|---|---|---|
| Success | `#256B4B` | `#E8F4EE` | `#BFE0CF` | Data tersimpan, status aktif, jawaban lolos verifikasi |
| Warning | `#8A6320` | `#FBF3E3` | `#EDD9B0` | Kuota mendekati batas, field perlu perhatian (bukan error) |
| Danger | `#A33A2A` | `#FBEAE7` | `#F0C6BE` | **Error sungguhan saja**: gagal muat, validasi gagal, hapus data |
| Info / Neutral | `#4A515F` | `#F1EFEA` | `#DFDBD2` | Badge kategori, metadata, tips |

> **Jangan** memakai Danger untuk: skor rendah, jawaban kurang bagus, koreksi bahasa, kuota habis (itu Warning), atau "koreksi ini kurang tepat?" (itu Netral + ikon).

### 2.3 Dark Mode

| Token | Nilai | Peran |
|---|---|---|
| `--color-canvas` | `#14161C` | Latar halaman |
| `--color-surface` | `#1B1E26` | Kartu, panel |
| `--color-surface-sunken` | `#22262F` | Slot input |
| `--color-surface-muted` | `#282C36` | Badge netral, hover |
| `--color-border` | `#2E3340` | Garis pemisah |
| `--color-border-strong` | `#414857` | Garis fokus |
| `--color-foreground` | `#E9EAEE` | Teks utama |
| `--color-foreground-muted` | `#A7ADBA` | Teks sekunder |
| `--color-foreground-subtle` | `#767D8B` | Caption |
| `--color-primary` | `#7EA6E4` | CTA utama (warna terang di atas dark) |
| `--color-primary-hover` | `#96B7EA` | Hover |
| `--color-primary-soft` | `#1E2B44` | Latar badge primary |
| `--color-primary-foreground` | `#0F1622` | Teks di atas primary |
| `--color-accent` | `#E39A67` | Glow maskot, badge AI |
| `--color-accent-soft` | `#3A2A1E` | Latar badge aksen |

Status pada dark mode mengikuti shade yang sama, dinaikkan satu tingkat agar kontras tetap terbaca di atas `#1B1E26`.

### 2.4 Aturan Kontras

1. **Minimum WCAG AA** untuk teks normal (4.5:1) dan teks besar (3:1). Semua pasangan foreground/background di atas sudah memenuhi.
2. Teks kecil (12–14 px) di atas badge berwarna **wajib** memakai shade gelap, **dilarang** memakai warna pastel muda.
3. Warna tidak pernah menjadi satu-satunya penanda status. Selalu ada ikon + teks (atau `aria-label`).
4. Fokus keyboard: `ring` 2 px warna `--color-primary` + `offset` 2 px terhadap `--color-surface`.

---

## 3. Kontrak Token CSS

Semua token hidup di `app/globals.css`. Komponen **dilarang** menulis hex atau `rgb()` langsung.

```css
/* app/globals.css — Tailwind 4 */
@import "tailwindcss";

@theme {
  /* Warna */
  --color-canvas: #FAF9F6;
  --color-surface: #FFFFFF;
  --color-surface-sunken: #F3F1EC;
  --color-surface-muted: #EAE7DF;
  --color-border: #E5E1D8;
  --color-border-strong: #D3CEC2;
  --color-foreground: #1E2430;
  --color-foreground-muted: #5B6270;
  --color-foreground-subtle: #8A8F9A;
  --color-primary: #2C4A7C;
  --color-primary-hover: #223A63;
  --color-primary-active: #1B2E4E;
  --color-primary-soft: #E6ECF6;
  --color-primary-foreground: #FFFFFF;
  --color-accent: #C2703C;
  --color-accent-soft: #FBEEE4;

  /* Tipografi */
  --font-sans: "Inter", "Noto Sans JP", ui-sans-serif, system-ui, sans-serif;
  --font-serif: "Source Serif 4", "Noto Serif JP", ui-serif, Georgia, serif;

  /* Radius */
  --radius-sm: 8px;
  --radius-md: 12px;
  --radius-lg: 16px;
  --radius-xl: 20px;

  /* Elevasi */
  --shadow-e1: 0 1px 2px rgba(30, 36, 48, 0.04);
  --shadow-e2: 0 2px 8px rgba(30, 36, 48, 0.06);
  --shadow-e3: 0 8px 24px rgba(30, 36, 48, 0.08);
  --shadow-e4: 0 16px 48px rgba(30, 36, 48, 0.12);
}
```

### 3.1 Aturan Penggunaan

| Konteks | Token yang boleh |
|---|---|
| Latar halaman | `canvas` |
| Kartu / panel | `surface` + `border` |
| Popover / modal / dropdown | `surface` + `border` + `shadow-e3` atau `e4` + backdrop blur |
| Input | `surface-sunken` + `border` |
| Badge netral | `surface-muted` + `foreground-muted` |
| Badge primary | `primary-soft` + `primary` |
| Badge aksen (AI) | `accent-soft` + `accent` |
| CTA utama | `primary` + `primary-foreground` |
| Teks utama | `foreground` |
| Teks sekunder | `foreground-muted` |
| Metadata / placeholder | `foreground-subtle` |

**Nested radius:** kartu luar `radius-lg` (16px) → elemen di dalamnya `radius-md` (12px) → elemen di dalamnya `radius-sm` (8px). Jangan pernah `rounded-none` di dalam kartu bulat.

---

## 4. Tipografi

### 4.1 Font

| Peran | Font | Fallback | Catatan |
|---|---|---|---|
| Heading | **Source Serif 4** | Noto Serif JP → ui-serif → Georgia | Serif yang tenang dan akademik, bukan playful. Menyamakan nuansa "wawancara profesional" tanpa terasa korporat kaku. |
| Body / UI | **Inter** | Noto Sans JP → ui-sans-serif → system-ui | Netral, tinggi keterbacaan di layar kecil. |
| Angka dan metrik | Inter + `tabular-nums` | — | Semua angka skor, timer, durasi, kuota. |

Kedua font dimuat lewat `next/font` (self-hosted, tanpa request ke Google Fonts saat runtime — relevan untuk privasi dan kecepatan di region).

**Fallback Jepang wajib.** Karena target bahasa menyertakan `ja-JP`, `Noto Sans JP` dan `Noto Serif JP` wajib tersedia. Kalau font Jepang gagal dimuat, teks Jepang jatuh ke font sistem — **wajib dicek** sebelum rilis.

### 4.2 Skala

| Token | Ukuran / line-height | Letter-spacing | Weight | Pemakaian |
|---|---|---|---|---|
| `display` | 44 / 1.05 | -0.03em | 600 | Headline utama landing (maks satu per halaman) |
| `h1` | 32 / 1.15 | -0.02em | 600 | Judul halaman aplikasi |
| `h2` | 24 / 1.25 | -0.015em | 600 | Judul section atau blok |
| `h3` | 19 / 1.35 | -0.01em | 600 | Judul kartu, sub-section |
| `body-lg` | 17 / 1.6 | 0 | 400 | Teks pertanyaan interviewer, jawaban pengguna |
| `body` | 15 / 1.6 | 0 | 400 | Teks isi, paragraf |
| `body-sm` | 13.5 / 1.55 | 0 | 400 | Teks sekunder, deskripsi pendek |
| `caption` | 12 / 1.5 | 0.01em | 500 | Metadata, badge, timestamp, disclaimer |

### 4.3 Aturan

1. **Heading serif, body sans.** Jangan pakai serif untuk body (mengurangi keterbacaan di layar kecil), jangan pakai sans untuk heading besar (hilang karakter).
2. **Judul maksimal dua baris.** Judul panjang memakai `text-balance` atau `line-clamp-2`.
3. **Teks panjang** (jawaban, kutipan koreksi, pesan error) memakai `break-words`. Kalimat tanpa spasi (URL, ID) memakai `break-all`.
4. **Metadata** memakai `caption` + `foreground-subtle`.
5. **Disclaimer AI** memakai `caption` + `foreground-muted`, selalu di bawah angka skor, tidak boleh hilang.

---

## 5. Spacing, Radius, Elevasi

### 5.1 Spacing

Basis **4px**. Skala yang dipakai: `4 · 8 · 12 · 16 · 20 · 24 · 32 · 40 · 48 · 64 · 80`.

| Konteks | Nilai |
|---|---|
| Padding kartu | 16 (kompak) / 20 (standar) / 24 (featured) |
| Gap antar item list | 8 / 12 |
| Gap antar section | 32 / 48 / 64 |
| Padding halaman mobile | 16 |
| Padding halaman desktop | 24 / 32 |
| Jarak label ke input | 6 / 8 |
| Jarak input ke pesan error | 4 |
| Jarak judul ke konten | 16 / 24 |

Nilai ganjil acak (13px, 7px, 23px) **dilarang** kecuali untuk menyamakan proporsi aset spesifik yang sudah ada.

### 5.2 Radius

| Token | Nilai | Pemakaian |
|---|---|---|
| `radius-sm` | 8px | Badge, input kecil, tag |
| `radius-md` | 12px | Tombol, input, elemen dalam kartu |
| `radius-lg` | 16px | Kartu, panel |
| `radius-xl` | 20px | Featured card, modal |
| `radius-full` | 9999px | Pil, avatar, meter |

### 5.3 Elevasi

| Token | Nilai | Pemakaian |
|---|---|---|
| `shadow-e1` | `0 1px 2px rgba(30,36,48,.04)` | Tombol, input |
| `shadow-e2` | `0 2px 8px rgba(30,36,48,.06)` | Kartu yang sedikit terangkat |
| `shadow-e3` | `0 8px 24px rgba(30,36,48,.08)` | Popover, dropdown, floating bar |
| `shadow-e4` | `0 16px 48px rgba(30,36,48,.12)` | Modal, dialog |

Shadow **tidak pernah** dipakai sebagai pengganti border pada kartu di atas latar sewarna — pakai `--color-border`.

---

## 6. Gerak (Motion)

| Token | Durasi | Pemakaian |
|---|---|---|
| `duration-instant` | 120ms | Hover button, ubah warna ikon |
| `duration-fast` | 180ms | Muncul/hilang badge, tooltip |
| `duration-base` | 240ms | Transisi state maskot, buka/tutup accordion |
| `duration-slow` | 320ms | Modal masuk (scale 0.98 ke 1) |

```css
--ease-standard: cubic-bezier(0.2, 0.6, 0.2, 1);
--ease-exit: cubic-bezier(0.4, 0, 1, 1);
```

### 6.1 Aturan Gerak

1. **Transisi state maskot** maksimal 240 ms. Animasi maskot yang lebih dari 300 ms terasa lambat dan mengganggu konsentrasi.
2. **Skor muncul seperti "dibuka"**, bukan meledak. Angka boleh menghitung naik (300–500 ms, `ease-standard`), tanpa suara, tanpa confetti.
3. **Pergantian giliran** terasa lewat perpindahan fokus dan posisi penanda, **bukan** transisi dramatis.
4. **Tidak ada autoplay** untuk audio maupun animasi. Semua dimulai dari aksi pengguna — `AudioContext` harus dimulai dari gestur klik agar lolos autoplay policy Chrome, Edge, dan Firefox.
5. **`prefers-reduced-motion`** wajib didukung. Lihat utilitas di `UNIVERSAL_DESIGN_PLAYBOOK.md` §8.

---

## 7. Ikon

### 7.1 Aturan

| Aturan | Nilai |
|---|---|
| Library | **`iconoir-react` — satu-satunya** (TS-06). Dilarang import library ikon lain, meskipun untuk satu ikon. |
| Ukuran | Dalam tombol dan badge: `16px` (`w-4 h-4`) · Navigasi: `20px` (`w-5 h-5`) · Empty state dan hero: `24–40px` |
| Ketebalan | `strokeWidth` default library, **tidak** di-override per komponen |
| Tombol icon-only | Wajib `aria-label` + `title` deskriptif |
| Ikon error | Wajib ikon + teks, **tidak** boleh warna saja |

### 7.2 Ikon yang Dipakai per Modul

| Modul | Ikon |
|---|---|
| AUTH | `Lock`, `Mail`, `Eye`, `EyeOff` |
| DOC | `Upload`, `Note`, `Trash`, `CheckCircle`, `WarningTriangle`, `FileText` |
| JOB | `Link`, `Search`, `Briefcase` |
| PLAN | `Calendar`, `Target`, `InfoCircle` |
| INT | `Microphone`, `MicrophoneMute`, `Square`, `Play`, `Pause`, `Send`, `Clock` |
| EVAL | `CheckCircle`, `WarningTriangle`, `Flag`, `Copy`, `Check`, `Refresh`, `InfoCircle` |
| SPCH | `Microphone`, `SoundHigh`, `Volume`, `VolumeOff` |
| REP | `ChartBar`, `Download`, `Print`, `Copy` |
| HOME | `Home`, `Clock`, `Trash`, `Plus` |
| CAR | `Compass`, `ArrowRight` |
| SET | `Gear`, `Shield`, `Trash`, `Download`, `Eye` |
| SYS | `WarningTriangle`, `InfoCircle`, `Refresh` |
| DEMO | `User`, `Star`, `Reset` |

> **Verifikasi wajib:** sebelum memakai nama ikon, pastikan export tersebut benar-benar ada di `iconoir-react` (jangan menebak nama). Kalau ragu, cari di `node_modules/iconoir-react` setelah `npm install`.

---

## 8. Maskot

Maskot memakai pustaka **`robot-heads`** (MIT), dibungkus di `components/mascot/Mascot.tsx`. Halaman **tidak** mengimpor `robot-heads` langsung.

### 8.1 Prop

| Prop | Nilai | Alasan |
|---|---|---|
| `state` | Lihat tabel state di §8.2 | Menyatukan reaksi maskot dengan status aplikasi |
| `color` | Body netral gelap — `#3A4252` (light) / `#5A6478` (dark) | Jangan ambil warna body dari palet merek; maskot harus terasa seperti objek, bukan elemen brand |
| `trimColor` | `--color-accent` (`#C2703C`) | Aksen dipakai **hanya** di sini dan CTA utama. Maksimal satu fokus aksen per layar — kalau CTA sedang memakai aksen, trim maskot boleh turun ke `--color-border-strong` |
| `screenColor` | `--color-primary` | Layar maskot = "otak" AI, boleh glow lembut |
| `size` | 96 (briefing) · 128 (ruang wawancara) · 160 (landing) · 64 (navbar) | Hierarki mengikuti konteks |
| `speed` | 0.8 (idle) · 1.0 (listening dan speaking) | `speaking` mengikuti amplitude TTS |
| `paused` | `true` saat `thinking` | Menghentikan animasi mulut agar tidak terlihat "bicara" saat tidak |
| `interactive` | `true` di landing dan briefing, `false` di ruang wawancara | Maskot tidak boleh mengganggu input |

### 8.2 Pemetaan State

| State produk | State `robot-heads` | Sumber state | Catatan |
|---|---|---|---|
| `idle`, `neutral` | `idle` | — | Default |
| `greeting` | `happy` | `delivery.tone = 'warm'` | Durasi pendek, lalu kembali idle |
| `listening` | `listening` | Mic aktif atau `inputMode='voice'` | Mulut mengikuti level `AnalyserNode` |
| `thinking` | `thinking` | Menunggu jawaban atau polling evaluasi | `speed` rendah |
| `speaking` | `speaking` | TTS memutar pertanyaan | Mulut mengikuti amplitude TTS |
| `encouraging` | `happy` | Skor aspek minimal 80 | Sesingkat mungkin |
| `celebrating` | `happy` | Skor sesi minimal 85 | Maks sekitar 1 detik, **tanpa konfeti** |
| `concerned` | `idle` + badge teks | Skor aspek di bawah 50 | **Jangan pakai `error`** — itu menyiratkan kegagalan sistem |
| `error` | `error` | Provider gagal | Satu siklus, lalu kembali `idle` |
| `sleepy` | `sleeping` | Sesi idle lebih dari 2 menit | Affordance "sesi masih hidup" |

**Aturan maskot:**

1. Maskot **tidak pernah** menampilkan ekspresi menghakimi.
2. Maskot **tidak pernah** menutupi teks — di ruang wawancara posisinya di kolom kanan, bukan menayang di tengah.
3. Status **selalu** ditulis dengan teks juga. Maskot bukan satu-satunya sumber status.
4. Atribusi MIT wajib di README, halaman Privasi dan Cara Kerja, dan proposal lomba.

---

## 9. Komponen dan Pemetaan HeroUI v3

Semua komponen berasal dari **HeroUI v3** (`ui-libbrary/heroui`). Komponen halaman (layout wrapper) boleh dibuat sebagai **komposisi** — tidak boleh membuat elemen UI dari nol.

### 9.1 Pemetaan Komponen

| Kebutuhan | Komponen HeroUI v3 | Catatan adaptasi |
|---|---|---|
| Tombol | `Button` | Variant: `primary` (CTA), `secondary`, `ghost`, `outline`, `danger` (hapus). `asChild` untuk link. |
| Kartu | `Card` | `Card.Header` / `Card.Body` / `Card.Footer` |
| Input | `Input`, `TextArea`, `Select` | Label selalu ada; pesan error tepat di bawah field |
| Form | `Form` | Validasi client per field, bukan toast global |
| Modal dan dialog | `Modal.Backdrop/Container/Dialog`, `AlertDialog.*` | Wajib punya X, Batal, Escape, dan backdrop-click (kecuali proses kritis) |
| Tab | `Tabs.ListContainer/List/Tab/Panel` | Untuk memisahkan Isi dan Bahasa di laporan |
| Badge dan tag | `Badge`, `TagGroup.List/Tag/Tag.RemoveButton` | Ikuti status color §2.2 |
| Alert | `Alert` | Pesan aman Bahasa Indonesia; selalu ada aksi (retry atau pindah ke mode teks) |
| Progress dan meter | `ProgressBar`, `Meter` | Untuk level mic, kuota, progres sesi |
| Skeleton | `Skeleton` | Bentuknya menyerupai layout asli, bukan teks "Loading…" |
| Toast | `Toast` | Konfirmasi singkat (mis. "Tersalin!") |
| Tooltip | `Tooltip` | Untuk tombol icon-only |
| Drawer | `Drawer` | Sidebar mobile |
| Accordion | `Accordion` | Review per giliran di laporan |
| Switch | `Switch` | Pengaturan privasi |

### 9.2 Aturan Sanitasi Adaptasi

Mengikuti `UNIVERSAL_DESIGN_PLAYBOOK.md` §3.3 dan `AI_RULES.md` §3:

1. Ganti **seluruh** import ikon dari library lain ke `iconoir-react`.
2. Hapus **seluruh** data demo, branding demo, dan teks berbahasa Inggris.
3. Ganti **seluruh** warna hardcoded template ke token `DESIGN.md`.
4. Hapus import mati, state mati, dan helper yang tidak terpakai.
5. Setiap komponen adaptasi wajib punya prop `className?: string` dan memakai `cn()` dari `lib/utils.ts`.
6. **Dilarang** install library UI atau charting pihak ketiga. Kalau butuh chart, cari komponen chart di `ui-libbrary/` dulu; kalau tidak ada → **berhenti dan laporkan**, jangan buat sendiri.

---

## 10. Layout dan Blueprint Layar

Blueprint desktop `lg:` / tablet `md:` / mobile (default).

| Kode | Layar | Desktop | Mobile |
|---|---|---|---|
| H0 | Landing | 2 kolom (konten 1fr, maskot 1fr di kanan) | 1 kolom, maskot di atas, lebar penuh |
| H1 | Masuk / Daftar | Kartu tengah `max-w-md` | Kartu `max-w-md` + padding `px-4` |
| H2 | Persetujuan | 2 kolom (penjelasan, ringkasan) | 1 kolom, ringkasan di bawah |
| H3 | Unggah CV | 2 kolom (upload, daftar dokumen) | 1 kolom, upload dulu |
| H4 | Briefing | 3 blok (topik, etiket, kesiapan) | 1 kolom berurutan: topik, etiket, kesiapan |
| H5 | Ruang Wawancara | 2 kolom (percakapan `flex-1`, rail kanan `w-72 shrink-0`) | 1 kolom, rail menjadi baris horizontal di atas input |
| H6 | Laporan | Skor besar + 2 jalur (Isi, Bahasa) | Skor dulu, jalur jadi tab |
| H7 | Review Jawaban | 2 kolom (jawaban asli, koreksi) | 1 kolom: jawaban asli di atas, koreksi di bawah |
| H8 | Profil dan Catatan | Sidebar `w-72 shrink-0` + konten | Drawer |
| H9 | Beranda / Riwayat | 4 kartu ringkas + tabel sesi | Kartu bertumpuk + list |
| H10 | Privasi | 2 kolom | 1 kolom |
| H11 | Detail sesi | Sama seperti H7 | Sama seperti H7 |
| H12 | Arah Karier | Kartu 3 kolom | 1 kolom |
| H13 | Pengaturan | Kartu tematik (Identitas, Preferensi, Zona Berbahaya) | 1 kolom |
| H14 | 404 / Error | 1 kolom tengah | 1 kolom tengah |

### 10.1 Aturan Layout Wajib

1. **Anti-overlap.** Baris aksi pakai `flex flex-wrap gap-2.5` — **dilarang** `grid-cols-2` untuk dua atau tiga tombol dengan teks panjang (Bahasa Indonesia sekitar 25% lebih panjang dari Inggris).
2. **Panjang teks.** Uji mental dengan teks **terpanjang** yang mungkin muncul.
3. **App shell.** `h-screen overflow-hidden flex` untuk shell (sidebar + area), masing-masing area `overflow-y-auto` sendiri. Halaman publik memakai `min-h-dvh`, bukan `h-screen`.
4. **Kontainer.** Landing `max-w-6xl`; ruang kerja `max-w-5xl`; auth `max-w-md`; tabel dibungkus `overflow-x-auto`.
5. **Scrollbar.** Gunakan `.custom-scrollbar` (utility di PLAYBOOK §8) pada sidebar, area chat, dan isi modal.
6. **Mobile-first.** Breakpoint `sm 640` · `md 768` · `lg 1024` · `xl 1280`. Target uji: 360 px, 375 px, 768 px, 1280 px.

---

## 11. State UI Wajib

Setiap panel yang menampilkan data **wajib** punya lima state. Tidak ada pengecualian.

| State | Isi | Contoh InterviU |
|---|---|---|
| Loading | Skeleton menyerupai layout asli | Placeholder kartu sesi dengan tiga baris |
| Empty | Ikon + judul + penjelasan ramah + **satu CTA** | "Belum ada sesi. Mulai latihan pertama." |
| Error | Pesan aman Bahasa Indonesia + aksi retry | "Layanan sedang tidak tersedia. Coba lagi." |
| Disabled / Partial | Penjelasan kenapa tidak bisa | Tombol "Kirim Jawaban" nonaktif: "Isi jawaban dulu" |
| Success | Data rapi + feedback instan | Toast "Tersimpan." |

Tambahan khusus InterviU:

| Konteks | State khusus |
|---|---|
| Mikrofon | `denied` dan `unsupported` → **fallback ke mode teks**, bukan error |
| Evaluasi | `pending` · `evaluating` (bisa lebih dari 2 menit, ditangani reaper) · `ready` · `failed` |
| Kuota | approaching (Warning) · exceeded (Warning + CTA ke `/contoh`) |
| Provider AI | `DEMO_ONLY` → arahkan ke `/contoh` |

---

## 12. Copy Bahasa Indonesia

Semua copy UI memakai Bahasa Indonesia. Sumber teks lengkap: `docs/content/briefing-content.md` §5.

### 12.1 Disclosure Wajib

Teks ini **wajib** tampil dan tidak boleh disembunyikan di balik menu.

| Kode | Copy | Tempat |
|---|---|---|
| `id.disclosure.ai-scoring` | "Jawaban dinilai oleh AI. Hasil ini adalah estimasi latihan — bukan nilai resmi." | Bawah setiap tampilan skor |
| `id.disclosure.ai-questions` | "Pertanyaan dibuat oleh AI berdasarkan CV dan lowongan kerjamu. Periksa sekali lagi sebelum dikirim." | Awal ruang wawancara |
| `id.disclosure.audio` | "Rekaman diproses untuk diubah jadi teks, lalu langsung dihapus. Yang disimpan hanya teksnya." | Briefing + halaman privasi |
| `id.disclosure.data` | "Kamu bisa menghapus CV, lowongan, dan semua hasil latihan kapan saja." | Profil / pengaturan |

### 12.2 Nada

| Dilewati | Dipakai |
|---|---|
| "Berhasil!" · "Hebat!" · "Luar biasa!" | "Tersimpan." · "Selesai." |
| "Ups, ada kesalahan" | "Layanan sedang tidak tersedia. Coba lagi." |
| "Kamu salah" | "Belum tepat — ini sarannya." |
| Emoji di tombol | Ikon dari `iconoir-react` |

Istilah wajib konsisten (sumber: `docs/content/briefing-content.md` §7): **sesi**, **giliran**, **Mode Latihan**, **Mode Simulasi**, **Briefing**, **topik**, **Skor Isi**, **Skor Bahasa**, **koreksi**, **maskot**, **etiket**, **penilaian**, **batas pemakaian**.

---

## 13. Aturan Larangan

1. Foto stok orang berjas. Orang yang sedang diwawancara **adalah** penggunanya.
2. Testimoni palsu atau statistik yang tidak bisa diverifikasi.
3. Leaderboard, badge kompetitif, atau streak yang menekan.
4. Emoji sebagai ikon utama.
5. Merah untuk hal yang bukan error.
6. Modal yang memaksa sebelum pengguna melihat sesuatu.
7. Animasi yang membuat menunggu lebih lama dari proses sebenarnya.
8. Skor tanpa label estimasi.
9. `<button>` di dalam `<button>`, `<Link>` di dalam `<button>`, atau `<button>` di dalam `<a>` → hydration error.
10. Hex warna di luar token. Tidak ada hex acak di komponen.
11. Import library ikon selain `iconoir-react`.
12. Logo placeholder berbentuk lingkaran plus inisial. Logo asli harus berasal dari `design-refference/` — belum tersedia, lihat §14.

---

## 14. Yang Belum Tersedia

| Item | Status | Dampak |
|---|---|---|
| `design-refference/` (logo light dan dark, favicon, aset brand) | **Belum ada** | Placeholder logo **dilarang** (aturan 12). FE perlu membuat favicon sementara atau menunggu aset. Logo baru harus dipasang **serempak** di semua titik kemunculan. |
| Font **Source Serif 4** dan **Inter** (file WOFF2) | Belum ada | `next/font/google` bisa dipakai, tapi self-hosted lebih baik untuk privasi dan kecepatan di region. |
| **Noto Sans JP** / **Noto Serif JP** | Belum ada | Wajib — tanpa ini teks `ja-JP` jatuh ke font sistem dan bisa rusak. |
| Aset ilustrasi maskot | Memakai pustaka `robot-heads` | Tidak perlu aset tambahan, tapi warna `color`, `trimColor`, dan `screenColor` wajib diverifikasi di playground. |
| Nama produk dan maskot | **Placeholder** (user memilih skip penamaan) | Semua copy memakai "maskot" generik. Kalau nanti dinamai, glosarium di `docs/content/briefing-content.md` §7 perlu diperbarui. |

---

## 15. Checklist QA (Self-Review Gate)

Sebelum menyatakan desain beres, jalankan audit ini (diisi FE, bukan agent):

### Visual dan brand
- [ ] Semua warna, font, dan radius dari dokumen ini; tidak ada hex acak.
- [ ] Logo asli terpasang di semua titik kemunculan dengan varian light dan dark yang tepat.
- [ ] Tidak ada placeholder logo inisial.
- [ ] Semua copy Bahasa Indonesia, istilah konsisten dengan §12.

### Komponen
- [ ] Semua komponen dari `ui-libbrary/` (HeroUI v3) — tidak ada komponen UI dari nol.
- [ ] Sisa demo template 0%.
- [ ] Satu library ikon saja (`iconoir-react`).

### Semantik dan layout
- [ ] Nol nested interactive.
- [ ] Nol overlap di 360, 375, 768, dan 1280 px.
- [ ] Teks panjang tidak meluap (`truncate` / `line-clamp` / `break-words`).
- [ ] Fokus input bersih (tidak ada outline ganda).
- [ ] Lima state UI lengkap di setiap panel data.
- [ ] `prefers-reduced-motion` dihormati.
- [ ] `npm run lint` dan `npm run build` lulus.

---

## 16. Referensi

| Dokumen | Isi yang diambil |
|---|---|
| `docs/content/briefing-content.md` | §6 prinsip feeling, adegan H0–H8, state maskot, §5 copy dan disclosure, §7 glosarium |
| `docs/00_TECH_STACK.md` | HeroUI v3 (TS-05), `iconoir-react` (TS-06), `robot-heads`, `next/font` |
| `docs/00_PROJECT_CONTEXT.md` | Bahasa UI wajib, aturan privasi, tone |
| `docs/01_PRD.md` | Peta layar H0–H14, fitur wajib |
| `docs/00_SRS_INDEX.md` | Peta modul ke layar, guard akses |
| `UNIVERSAL_DESIGN_PLAYBOOK.md` | Kontras, surface, radius, sanitasi template, anti-overlap, utilitas `globals.css` |
| `AI_RULES.md` | Larangan komponen dari nol, aturan UI library |

