# UNIVERSAL DESIGN PLAYBOOK — Memori & Standar Desain UI untuk AI Agent

Dokumen ini adalah **memori desain universal** (project-agnostic) yang berfungsi sebagai pendamping wajib bagi `AI_RULES.md`. Tujuannya adalah memastikan setiap AI Agent yang mengerjakan proyek baru memiliki standar kualitas desain, ketelitian adaptasi komponen, kepekaan visual, dan disiplin pencegahan bug UI yang seragam—apa pun domain bisnis, palet warna, atau tech stack yang digunakan.

> **Prinsip Inti:** *Design with Intent, Adapt from Library, Zero Template Leftovers, Zero Broken Semantics.*
> Dokumen ini tidak mengunci Anda pada satu brand tertentu. Semua keputusan spesifik proyek (warna, font, bahasa, logo, stack, dan fitur) **wajib dibaca dari dokumen proyek aktif** sebelum menulis satu baris kode UI pun.

---

## Daftar Isi

1. [Protokol Pembacaan Konteks (Context Ingestion)](#1-protokol-pembacaan-konteks-context-ingestion)
2. [Penerjemahan Sistem Desain (`DESIGN.md` & `design-refference/`)](#2-penerjemahan-sistem-desain-designmd--design-refference)
3. [Metodologi Templating & Adaptasi dari `ui-libbrary/`](#3-metodologi-templating--adaptasi-dari-ui-libbrary)
4. [Arsitektur Layout, Responsivitas & Anti-Overlap](#4-arsitektur-layout-responsivitas--anti-overlap)
5. [Semantik HTML, Aksesibilitas & Pencegahan Bug Klasik](#5-semantik-html-aksesibilitas--pencegahan-bug-klasik)
6. [Kelengkapan State UI & Pola Halaman Aplikasi](#6-kelengkapan-state-ui--pola-halaman-aplikasi)
7. [Kamus Pola Desain Praktis (Design Pattern Cookbook)](#7-kamus-pola-desain-praktis-design-pattern-cookbook)
8. [Referensi Cepat Utilitas CSS Universal (`globals.css`)](#8-referensi-cepat-utilitas-css-universal-globalscss)
9. [Protokol Iterasi & Refactor UI Aman (Safe UI Surgery)](#9-protokol-iterasi--refactor-ui-aman-safe-ui-surgery)
10. [Protokol Komunikasi & Eskalasi Desain](#10-protokol-komunikasi--eskalasi-desain)
11. [Checklist QA Desain & Serah Terima (Self-Review Gate)](#11-checklist-qa-desain--serah-terima-self-review-gate)
12. [Template Prompt Handover untuk Agent Berikutnya](#12-template-prompt-handover-untuk-agent-berikutnya)

---

## 1. Protokol Pembacaan Konteks (Context Ingestion)

Sebelum menyentuh file CSS, komponen, atau halaman apa pun, AI Agent **WAJIB** membaca dan memetakan seluruh sumber kebenaran yang tersedia di workspace. Jangan pernah menebak warna, nama icon library, atau bahasa UI dari ingatan umum.

### 1.1 Urutan Wajib Membaca Dokumen

Lakukan pembacaan secara berurutan agar konteks bisnis, teknis, dan visual saling mengunci:

| Urutan | Dokumen / Folder | Apa yang Harus Diekstrak Agent |
|---|---|---|
| 1 | `AI_RULES.md` | Aturan keras engineering, alur SRS, larangan membuat komponen dari nol, dan format log. |
| 2 | `UNIVERSAL_DESIGN_PLAYBOOK.md` | Standar kualitas UI, sanitasi template, layouting, dan pencegahan bug (dokumen ini). |
| 3 | `docs/00_PROJECT_CONTEXT.md` | Target pengguna, persona, istilah domain lokal, **bahasa wajib UI**, dan tone komunikasi. |
| 4 | `docs/00_TECH_STACK.md` | Framework, styling engine, **icon library resmi yang diizinkan**, dan daftar package terlarang. |
| 5 | `DESIGN.md` | Token warna, skala tipografi, border radius, shadow/elevation, dan mood visual. |
| 6 | `design-refference/` | Aset brand asli (logo light/dark, favicon), CSS referensi, dan contoh layout/proporsi visual. |
| 7 | `HOW TO USE COMPONENT/` | Panduan setup, sintaks versi terbaru, compound components, dan aturan wrapper library UI. |
| 8 | `ui-libbrary/` | Daftar komponen mentah yang tersedia beserta `.md` dokumentasi dan contoh `.tsx`-nya. |
| 9 | `docs/00_CODEBASE.md` | Struktur direktori, konvensi penamaan file, lokasi hooks/types/lib, dan pola routing. |
| 10 | `docs/01_PRD.md` & `SRS` | Ruang lingkup fitur, daftar halaman, acceptance criteria, dan detail UI per modul. |
| 11 | `docs/EXECUTION_LOG.md` | Riwayat pekerjaan terakhir, keputusan desain sebelumnya, dan bug yang pernah diperbaiki. |

### 1.2 Matriks Sumber Kebenaran (Single Source of Truth)

Jika Anda ragu saat mendesain sebuah elemen, gunakan tabel rujukan cepat ini:

| Pertanyaan Desain | Rujuk ke Dokumen Ini | Dilarang Keras |
|---|---|---|
| "Warna tombol primary & background apa?" | `DESIGN.md` & `globals.css` | Mengarang hex warna acak atau memakai warna default template. |
| "Font apa yang dipakai dan seberapa besar?" | `DESIGN.md` | Memakai font sistem default tanpa alasan atau skala acak. |
| "Icon library apa yang boleh di-import?" | `docs/00_TECH_STACK.md` / `AI_RULES.md` | Mencampur dua icon library (mis. `lucide-react` + `iconoir-react`). |
| "Logo mana yang dipasang di navbar vs footer?" | `design-refference/` | Membuat badge lingkaran inisial teks sebagai pengganti logo asli. |
| "Bagaimana cara pakai Modal / Button / Card?" | `HOW TO USE COMPONENT/` & `ui-libbrary/` | Menebak API komponen versi lama atau membuat ulang dari nol. |
| "Teks tombol, label, dan error pakai bahasa apa?" | `docs/00_PROJECT_CONTEXT.md` | Mencampur bahasa tanpa sengaja atau membiarkan teks Inggris bawaan template. |

### 1.3 Penanganan Konflik atau Dokumen Hilang

- **Jika `DESIGN.md` belum ada:** Jangan mengarang palet warna diam-diam. Laporkan ke user atau ajukan usulan token di awal sebelum implementasi massal.
- **Jika komponen yang dibutuhkan tidak ada di `ui-libbrary/`:** Patuhi `AI_RULES.md` — berhenti pada bagian tersebut, laporkan komponen yang kurang beserta opsi komposisi dari komponen yang sudah ada, lalu tunggu keputusan user.
- **Jika ada konflik antara `design-refference/` dan `DESIGN.md`:** Tandai konfliknya secara eksplisit dan tanyakan ke user mana yang menjadi acuan final.

---

## 2. Penerjemahan Sistem Desain (`DESIGN.md` & `design-refference/`)

Desain yang baik bukan sekadar "kelihatan bagus", melainkan **konsisten secara matematis dan visual** di seluruh halaman. Tugas Agent adalah menerjemahkan definisi abstrak di `DESIGN.md` menjadi token nyata yang hidup di CSS dan komponen.

### 2.1 Memetakan Token ke CSS Variables / Tailwind

Pastikan seluruh warna, font, dan radius dari `DESIGN.md` terdaftar sebagai CSS variables atau `@theme` tokens di stylesheet utama (misalnya `app/globals.css`), bukan ditulis manual sebagai hex di setiap file `.tsx`.

```css
/* POLA BENAR: Sentralisasi token dari DESIGN.md ke CSS Variables */
:root {
  --color-primary: /* nilai dari DESIGN.md */;
  --color-surface: /* nilai dari DESIGN.md */;
  --color-cream: /* latar sekunder lembut jika ada di DESIGN.md */;
  --color-accent: /* warna aksen brand dari DESIGN.md */;
  --color-muted: /* teks sekunder dari DESIGN.md */;
  --color-border: /* garis pemisah halus dari DESIGN.md */;
  --radius-card: /* radius standar kartu dari DESIGN.md */;
}
```

**Aturan Penggunaan Token:**
1. **Surface vs Text Contrast:** Jangan pernah menaruh teks warna terang di atas surface terang, atau teks gelap di atas surface gelap. Selalu pasangkan `surface` dengan `primary`/`foreground`, dan `dark-surface` dengan teks terang.
2. **Accent Discipline:** Warna aksen (`accent` / `amber` / `brand`) hanya dipakai untuk **Primary CTA**, indikator aktif, badge penting, atau highlight fokus. Jika seluruh halaman penuh dengan warna aksen, tidak ada lagi elemen yang menonjol.
3. **Border & Elevation:** Gunakan border tipis dengan kontras lembut (`--color-border`) untuk memisahkan kartu di atas background sewarna, bukan drop-shadow hitam pekat yang membuat UI terlihat kotor.

### 2.2 Hirarki Tipografi & Keterbacaan

Terapkan skala tipografi dari `DESIGN.md` secara disiplin agar mata pengguna langsung tahu mana judul utama, subjudul, isi, dan metadata:

| Level | Fungsi | Aturan Penerapan |
|---|---|---|
| **Display / Hero** | Judul utama landing page | `line-height` ketat (`0.95–1.05`), `letter-spacing` negatif (`-0.03em` s/d `-0.045em`), bobot tebal. |
| **Page Title (H1)** | Judul halaman aplikasi | Jelas, singkat, maksimal 1–2 baris, beri jarak bawah yang cukup ke konten. |
| **Section Title (H2/H3)** | Pemisah blok konten | Kontras ukuran yang jelas dibanding body text (minimal 1.25x ukuran body). |
| **Body (Default)** | Paragraf, deskripsi, chat | `line-height` nyaman dibaca (`1.5–1.6`), gunakan warna `primary` atau `muted` untuk teks sekunder. |
| **Label / Caption / Meta** | Tanggal, badge, helper text | Ukuran kecil (`12px–14px`), tetap pastikan kontrasnya memenuhi keterbacaan. |
| **Angka & Metrik** | Statistik dashboard, harga, timer | Gunakan `tabular-nums` agar angka sejajar rapi dan tidak bergeser saat berubah. |

### 2.3 Aset Brand, Logo, dan Kontras Latar

Salah satu kesalahan paling sering terjadi pada AI Agent adalah **membuat logo placeholder sendiri** (misalnya lingkaran berwarna berisi inisial 2 huruf) padahal aset brand asli sudah disediakan di `design-refference/` atau `public/assets/brand/`.

**Aturan Mutlak Aset Brand:**
1. **Periksa `design-refference/` lebih dulu:** Cari file `.svg` atau `.png` untuk logo, wordmark, dan favicon. Salin ke folder aset publik aplikasi (mis. `public/assets/brand/`) jika belum ada.
2. **Pisahkan Varian Light vs Dark Background:**
   - Latar terang (`surface`, `cream`, navbar putih, halaman login/register) **wajib** memakai varian logo teks gelap (`logo-nav.svg` atau setara).
   - Latar gelap (`dark-surface`, footer gelap) **wajib** memakai varian logo teks terang/putih (`logo-footer.svg` atau setara).
3. **Proporsi & Ukuran yang Layak:**
   - Cek ukuran referensi di CSS `design-refference/` (misalnya jika referensi menetapkan lebar logo navbar sekitar `10rem–11rem` / `160px–192px`, jangan mengecilkannya menjadi `24px` sampai tulisan brand tidak terbaca).
   - Selalu gunakan `w-auto object-contain` pada `<img>` atau `<Image>` logo agar rasio aspek logo tidak pernah gepeng atau terpotong.
4. **Konsistensi Global:** Jika logo diganti atau ukurannya diperbarui, terapkan secara serentak di **seluruh** titik kemunculan (Landing Navbar, Footer, App Sidebar, Login, Register, dan Loading Splash jika ada). Lakukan pencarian teks (`grep`) untuk memastikan tidak ada placeholder lama yang tersisa.

### 2.4 Disiplin Satu Keluarga Icon (Icon Family Lock)

Mencampur dua library icon berbeda dalam satu aplikasi langsung merusak kohesi visual karena ketebalan garis (*stroke width*) dan gaya sudutnya berbeda.

**Aturan Keras:**
1. Cek `docs/00_TECH_STACK.md` atau `AI_RULES.md` untuk mengetahui **satu-satunya icon library resmi** proyek tersebut (contoh: `iconoir-react`, `lucide-react`, atau `@phosphor-icons/react`).
2. **Dilarang keras** meng-import dari icon library lain, meskipun hanya untuk satu icon kecil.
3. Jika sebuah komponen yang diambil dari `ui-libbrary/` memakai icon dari library lain (misalnya template memakai `lucide-react`, sedangkan proyek mewajibkan `iconoir-react`), Anda **wajib mengganti seluruh import icon tersebut** ke padanannya di library resmi proyek.
4. Sebelum memanggil nama icon baru, pastikan nama export tersebut benar-benar ada di library (hindari menebak nama icon seperti `SparkIcon` atau `InfoEmpty` tanpa verifikasi agar tidak gagal saat `typecheck`).
5. Jaga ukuran icon konsisten:
   - Icon di dalam tombol/badge kecil: `w-4 h-4` (`16px`).
   - Icon navigasi sidebar/header: `w-5 h-5` (`20px`).
   - Icon empty state / hero feature card: `w-6 h-6` s/d `w-10 h-10`.

### 2.5 Sistem Warna Semantik & Status

Selain warna brand di `DESIGN.md`, aplikasi membutuhkan warna status untuk berkomunikasi dengan pengguna. Warna status harus **harmonis dengan temperatur palet utama** (misalnya jika palet utama hangat seperti *Warm Amber* & *Stone*, gunakan hijau/merah yang tidak terlalu neon menyilaukan):

| Status | Penggunaan | Pola Styling Aman |
|---|---|---|
| **Success** | Tugas selesai, data tersimpan, status aktif | Latar lembut (`emerald-50`), border halus (`emerald-200`), teks gelap (`emerald-800`). |
| **Warning** | Peringatan non-fatal, kuota hampir habis | Latar lembut (`amber-50`), border halus (`amber-200`), teks gelap (`amber-800`). |
| **Danger / Error** | Gagal memuat, validasi salah, aksi hapus | Latar lembut (`red-50`), border halus (`red-200`), teks gelap (`red-700`). |
| **Info / Neutral** | Tips, metadata, badge kategori | Latar netral (`stone-100` / `zinc-100`), teks muted kontras tinggi. |

**Aturan Kontras WCAG:** Teks kecil (`12px–14px`) di atas badge berwarna tidak boleh memakai warna teks pastel muda (misal `text-amber-300` di atas `bg-amber-50`). Selalu pakai shade gelap (`-700`, `-800`, atau `-900`) di atas latar terang (`-50` atau `-100`).

### 2.6 Hirarki Surface, Radius & Elevasi

Untuk menciptakan kedalaman antarmuka yang bersih tanpa bayangan berlebihan, terapkan 3 lapisan surface:

1. **Lapisan 0 — Canvas / Page Background:** Warna dasar halaman (mis. `#fffbeb` atau `#fafaf9`).
2. **Lapisan 1 — Card / Sidebar / Panel:** Warna kontras bersih (`#ffffff`) dengan `border` tipis (`1px solid var(--color-border)`) dan `rounded-2xl` atau sesuai token `DESIGN.md`.
3. **Lapisan 2 — Popover / Modal / Dropdown / Floating Bar:** Warna `#ffffff` dengan border + shadow halus (`shadow-lg shadow-black/5`) dan backdrop blur/dim saat modal terbuka.

**Aturan Nested Radius:** Jika kartu luar memakai `rounded-2xl` (`16px`) dengan `p-2` (`8px`), maka elemen di dalamnya sebaiknya memakai `rounded-xl` (`12px`) atau `rounded-lg` (`8px`). Jangan menaruh kotak bersudut tajam (`rounded-none`) di dalam kartu yang sangat bulat tanpa alasan desain yang jelas.

---

## 3. Metodologi Templating & Adaptasi dari `ui-libbrary/`

Menulis komponen UI kompleks dari nol sering menghasilkan bug aksesibilitas, animasi kaku, dan inkonsistensi visual. Sebaliknya, menyalin template mentah tanpa sanitasi akan meninggalkan sampah demo yang memalukan. Bab ini menjelaskan alur adaptasi yang benar.

### 3.1 Membaca `HOW TO USE COMPONENT/` Sebelum Coding

Setiap library UI modern memiliki konvensi API tersendiri (misalnya HeroUI v2 vs v3, Radix UI primitives, Spectrum UI, Cult UI).

1. Buka folder `HOW TO USE COMPONENT/` terlebih dahulu.
2. Catat pola wajibnya:
   - Bagaimana cara import komponen? (named export vs default export).
   - Apakah komponen menggunakan pola *compound component* (misalnya `<Card><Card.Header /><Card.Body /></Card>`) atau props datar?
   - Bagaimana cara menggabungkan tombol dengan link navigasi (`asChild` vs `as={Link}`)?
   - Apakah ada Provider khusus yang harus membungkus root layout?

### 3.2 Alur Pencarian & Pemilihan Komponen di `ui-libbrary/`

Saat SRS atau PRD meminta sebuah fitur UI (misal: checklist interaktif, kartu 3D tilt, prompt composer chat, mockup perangkat mobile, atau daftar percakapan):

1. **Cari di `ui-libbrary/`** sebelum berpikir menulis komponen baru.
2. Baca file dokumentasi `.md` dan source `.tsx` komponen tersebut secara menyeluruh.
3. Pahami struktur props, state internal, animasi, dan dependensinya (mis. `framer-motion` / `motion/react`, `canvas-confetti`, dll.).
4. Pindahkan/adaptasi ke lokasi komponen proyek (mis. `components/ui/<nama-komponen>.tsx`) sesuai konvensi `docs/00_CODEBASE.md`.

### 3.3 Sanitasi Template (Zero Template Leftovers)

**INI ADALAH ATURAN KRITIS.** Komponen dari library atau showcase UI hampir selalu berisi data demo bawaan pembuatnya. Meninggalkan sisa demo ini di aplikasi produksi adalah kesalahan fatal.

**Checklist Pembersihan Template:**
1. **Hapus Data & Branding Demo:**
   - *Studi Kasus Nyata:* Jika Anda mengadaptasi komponen mockup smartphone (mis. `apple-iphone-17-pro.tsx`), sering kali di bagian *Dynamic Island* terdapat widget bawaan pembuat template seperti pemutar musik Spotify palsu (`"RY X - Let You Go"` lengkap dengan ikon Spotify dan waveform). Jika aplikasi Anda bukan pemutar musik, **hapus total** seluruh komponen demo tersebut (`DefaultDynamicIslandContent`, ikon Spotify, waveform, dan import icon yang tidak terpakai) sehingga *Dynamic Island* tampil bersih sebagai cutout kamera saja atau menampilkan status domain aplikasi Anda sendiri.
2. **Hapus Teks Placeholder Berbahasa Asing / Lorem Ipsum:**
   - Ganti semua label, placeholder input, tooltip, `aria-label`, dan empty message ke bahasa resmi proyek yang tertera di `docs/00_PROJECT_CONTEXT.md`.
3. **Hapus Warna Hardcoded Bawaan Template:**
   - Banyak template memakai warna default seperti `bg-blue-500`, `text-purple-600`, atau `emerald-500` untuk efek confetti/glare/highlight. Ubah seluruhnya agar selaras dengan palet `DESIGN.md` (mis. mengubah warna confetti dan efek glare ke palet aksen proyek).
4. **Hapus Import & Helper Mati:**
   - Setelah membersihkan bagian demo dari template, bersihkan seluruh unused imports, unused state, dan helper functions agar tidak memicu warning linter atau error TypeScript.

### 3.4 Tabel Keputusan: Pakai Langsung vs Adaptasi vs Komposisi

| Skenario | Tindakan yang Benar | Contoh |
|---|---|---|
| Komponen dasar sudah sesuai (`Button`, `Badge`, `Input`) | Gunakan langsung dari `components/ui/` dengan variant token `DESIGN.md`. | Tombol aksi utama memakai `Button` dengan variant primary proyek. |
| Komponen dari `ui-libbrary/` butuh penyesuaian domain | Adaptasi ke `components/ui/`: bersihkan demo, ganti icon ke icon library resmi, suntikkan token `DESIGN.md`. | `TiltCard`, `TaskCheckbox`, `PromptComposer`, `iPhoneMockup`. |
| Halaman butuh blok fitur baru (mis. kartu ringkasan dashboard) | **Komposisi**: gabungkan komponen library yang ada (`Card` + `Badge` + `Button` + `Icon`) di dalam layout halaman/section. | Kartu statistik atau kartu galeri yang menyusun komponen standar. |
| Komponen kompleks tidak ada sama sekali di `ui-libbrary/` | **Berhenti dan laporkan** ke user sesuai `AI_RULES.md` beserta usulan komposisi alternatif. | Jangan diam-diam menginstal library baru atau mengarang komponen besar dari nol. |

### 3.5 SOP Langkah-demi-Langkah Mengadaptasi Komponen Baru

Gunakan 7 langkah berurutan ini setiap kali mengadaptasi komponen dari `ui-libbrary/`:

1. **Inspeksi Sumber:** Baca file komponen di `ui-libbrary/` dari baris pertama hingga terakhir. Catat seluruh library eksternal yang di-import.
2. **Cek Kompatibilitas Stack:** Pastikan dependensi animasi atau utilitasnya sudah ada di `package.json` (mis. `motion` vs `framer-motion`, `cn` helper di `lib/utils.ts`).
3. **Salin ke Target Proyek:** Buat file di `components/ui/<nama>.tsx` dengan nama ekspor yang konsisten dengan `docs/00_CODEBASE.md`.
4. **Ganti Seluruh Icon:** Ganti semua import icon pihak ketiga (mis. `lucide-react`) ke icon library resmi proyek (`iconoir-react` atau sesuai `00_TECH_STACK.md`).
5. **Suntikkan Token `DESIGN.md`:** Ganti semua warna hardcoded template (`blue-500`, `zinc-900`, dll.) menjadi CSS variables atau kelas Tailwind yang sesuai dengan palet proyek.
6. **Bersihkan Demo & Ketik Ulang Props:** Hapus data dummy, ubah tipe props agar mendukung kebutuhan nyata dari SRS FE (mis. `onSelect`, `isLoading`, `disabled`, `className`).
7. **Verifikasi TypeScript:** Pastikan tidak ada prop `any` liar, missing import, atau error tipe sebelum komponen dipakai di halaman.

```tsx
// SALAH: Mengambil komponen dari ui-libbrary lalu membiarkan icon & warna template asli
import { Check, Sparkles } from "lucide-react"; // <-- Melanggar icon lock!

export function DemoCard() {
  return (
    <div className="bg-blue-600 text-white rounded-lg p-4"> {/* <-- Warna tidak sesuai DESIGN.md */}
      <Sparkles className="w-4 h-4" />
      <span>Try our AI Music Player (RY X)</span> {/* <-- Teks & sisa demo template */}
    </div>
  );
}

// BENAR: Sudah diadaptasi dengan icon resmi, token DESIGN.md, dan domain proyek
import { Sparks } from "iconoir-react"; // <-- Sesuai 00_TECH_STACK.md

interface FeatureHighlightProps {
  title: string;
  description: string;
}

export function FeatureHighlight({ title, description }: FeatureHighlightProps) {
  return (
    <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5">
      <div className="flex items-center gap-2 text-[var(--color-accent)]">
        <Sparks className="h-5 w-5 shrink-0" />
        <h3 className="font-semibold text-[var(--color-primary)]">{title}</h3>
      </div>
      <p className="mt-2 text-sm text-[var(--color-muted)]">{description}</p>
    </div>
  );
}
```

### 3.6 Merging Class & Aturan Kustomisasi Aman

- Selalu sediakan prop `className?: string` pada komponen UI agar parent bisa mengatur margin atau lebar tanpa merusak gaya internal komponen.
- Gunakan utilitas penggabung class (`cn(...)` dari `lib/utils.ts`) agar class dari parent dapat menimpa class default secara bersih.
- Hindari menulis inline `style={{ ... }}` untuk warna statis atau spacing; gunakan inline style hanya untuk nilai dinamis berbasis runtime (seperti koordinat tilt 3D, progress bar persentase, atau dimensi kalkulasi).

---

## 4. Arsitektur Layout, Responsivitas & Anti-Overlap

Tampilan yang rapi di layar desktop lebar sering hancur di layar sempit, modal, atau saat teks bahasa lokal lebih panjang daripada teks bahasa Inggris. Terapkan aturan layout defensif berikut.

### 4.1 Mencegah Tombol & Elemen Saling Menimpa (Anti-Overlap)

**Penyebab umum overlap:** Memaksa dua tombol dengan teks panjang masuk ke `grid-cols-2` di dalam modal atau kartu sempit, atau memakai lebar tetap (`w-32`) tanpa `shrink-0` / `flex-wrap`.

```tsx
// SALAH: Grid 2 kolom kaku di ruang sempit rawan membuat teks tombol bertabrakan/meluap
<div className="grid grid-cols-2 gap-2">
  <Button>Unduh Resolusi Tinggi</Button>
  <Button>Buka di Studio</Button>
</div>

// BENAR: Flex responsif dengan wrap atau stack di mobile, dan ruang bernapas
<div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-2.5">
  <Button className="flex-1 min-w-[140px]">Unduh Resolusi Tinggi</Button>
  <Button variant="outline" className="flex-1 min-w-[140px]">Buka di Studio</Button>
</div>
```

**Aturan Defensif Layout:**
1. Selalu uji secara mental dengan **teks terpanjang** yang mungkin muncul (Bahasa Indonesia umumnya 20–35% lebih panjang daripada Bahasa Inggris).
2. Untuk baris aksi (action bar) berisi 2–3 tombol di modal atau header: utamakan `flex flex-wrap gap-2` atau `flex-col sm:flex-row gap-2.5`.
3. Untuk teks judul atau metadata di samping tombol/badge di dalam baris sempit (mis. daftar percakapan sidebar): beri `min-w-0 flex-1 truncate` pada pembungkus teks, dan `shrink-0` pada icon/tombol di sebelahnya agar tidak tergencet.

### 4.2 Proporsi Kontainer, Spacing & Lebar Baca

- **Landing Page:** Gunakan kontainer terpusat (`max-w-6xl` atau `max-w-7xl mx-auto px-4 sm:px-6 lg:px-8`) dengan jarak antar-section yang lega (`py-16 md:py-24`) agar desain terasa mahal dan tidak sesak.
- **Halaman Dashboard / Workspace:** Jangan membatasi ruang kerja terlalu sempit (mis. `max-w-2xl` untuk chat atau workspace kreatif akan terasa terjepit); gunakan `max-w-5xl` atau full fluid container dengan padding seimbang.
- **Konsistensi Jarak (Spacing Rhythm):** Gunakan kelipatan skala spacing yang teratur (`gap-2`, `gap-3`, `gap-4`, `gap-6`, `p-4`, `p-6`) dan hindari angka ganjil acak (`p-[13px]`, `mt-[7px]`) kecuali untuk menyamakan proporsi aset spesifik.

### 4.3 Mode Preview & Fidelity Aspect Ratio

Ketika aplikasi memiliki fitur preview multi-format (misalnya **Feed 4:5 vs Story 9:16**, Desktop vs Mobile, Card vs List), setiap mode harus merepresentasikan **perilaku asli medium tersebut**, bukan sekadar mengubah rasio kotak sambil membiarkan elemen yang tidak relevan tetap menempel.

*Studi Kasus Nyata (Feed vs Story Mode):*
- **Mode Feed (4:5):** Menampilkan struktur post feed klasik — header akun di atas, gambar utama 4:5 di tengah, baris aksi + **caption teks** + metadata di bawah.
- **Mode Story (9:16):** Pada Instagram/WhatsApp Story asli, **tidak ada blok caption teks di bawah gambar**. Konten mengisi layar penuh *edge-to-edge* (9:16), dengan *progress bar* tipis di atas, pill profil di kiri atas, dan bar balasan/reaksi (*reply input + heart/send*) melayang di bagian bawah.
- **Aturan Umum:** Saat beralih mode preview, selalu evaluasi ulang elemen mana yang seharusnya **hilang**, **berubah posisi**, atau **berubah gaya** agar preview terasa autentik.

### 4.4 Scroll Containment & Custom Scrollbar

- **App Shell (Sidebar + Main Area):** Gunakan `h-screen overflow-hidden flex` pada shell utama, lalu jadikan sidebar list dan area konten utama masing-masing memiliki `overflow-y-auto` secara independen. Jangan biarkan seluruh halaman ikut tergulir saat hanya daftar chat atau tabel yang ingin di-scroll.
- **Auto-Scroll pada Chat / Stream:** Ketika pesan baru masuk atau AI sedang streaming jawaban, gulir container pesan ke bawah secara halus dengan timer/ref yang aman dan dibersihkan saat unmount.
- **Custom Scrollbar:** Scrollbar default OS (terutama Windows) sering terlihat tebal dan abu-abu kaku di dalam komponen modern. Tambahkan utilitas scrollbar tipis dan lembut di `globals.css` agar selaras dengan surface aplikasi.

### 4.5 Blueprint Grid untuk Tipe Halaman Umum

Gunakan pola grid standar ini sebagai titik awal agar setiap tipe halaman memiliki komposisi yang seimbang:

| Tipe Halaman | Blueprint Desktop (`lg:`) | Blueprint Tablet (`md:`) | Blueprint Mobile (default) |
|---|---|---|---|
| **Dashboard Overview** | KPI Bar 4 kolom (`grid-cols-4`) + Konten Utama 2/3 & Aktivitas 1/3 (`lg:grid-cols-3`) | KPI Bar 2 kolom (`grid-cols-2`) + Konten bertumpuk | 1 kolom penuh dengan `gap-4` |
| **Gallery / Katalog Produk** | Grid 3–4 kolom (`grid-cols-3` / `xl:grid-cols-4`) dengan kartu seragam | Grid 2 kolom (`sm:grid-cols-2`) | 1 kolom penuh (`grid-cols-1`) |
| **Chat / AI Workspace** | Sidebar tetap (`w-72 shrink-0`) + Area Chat utama (`flex-1 min-w-0 max-w-5xl mx-auto`) | Sidebar collapsible / drawer + Area Chat penuh | Drawer overlay + Area Chat penuh |
| **Task / Schedule List** | Header + Progress Banner di atas, daftar item terpusat (`max-w-4xl`) | Sama dengan desktop, padding disesuaikan | Stack vertikal, filter chip bisa di-scroll horizontal |
| **Auth (Login / Register)** | Centered card (`max-w-md`) atau Split 50/50 (Form + Visual Brand) | Centered card (`max-w-md`) | Full width card dengan padding `px-4` |

### 4.6 Penanganan Teks Panjang, Overflow & Truncation

Data dari pengguna atau AI sering jauh lebih panjang daripada teks contoh desain. Lindungi layout dari kehancuran dengan aturan berikut:

1. **Judul dalam Kartu / Sidebar:** Gunakan `truncate` (1 baris) atau `line-clamp-2` (maksimal 2 baris) disertai `min-w-0` pada parent flex-nya.
2. **URL, ID, atau Kata Tanpa Spasi:** Tambahkan `break-words` atau `break-all` di dalam bubble chat dan detail modal agar tidak mendorong lebar container keluar layar (*horizontal scroll*).
3. **Badge & Tag:** Jangan memaksa teks panjang masuk ke badge kecil tanpa `max-w-full truncate`.

---

## 5. Semantik HTML, Aksesibilitas & Pencegahan Bug Klasik

Bug UI yang paling sering muncul pada aplikasi React/Next.js modern bukan masalah warna, melainkan **pelanggaran semantik HTML** dan **konflik style bawaan browser**.

### 5.1 Larangan Mutlak Nested Interactive Elements (`<button>` di dalam `<button>`)

Di dalam spesifikasi HTML5, elemen interaktif (`<button>`, `<a>`) **TIDAK BOLEH** berada di dalam elemen interaktif lainnya. Di React/Next.js, pelanggaran ini langsung memicu **Hydration Error** di console dan membuat event klik saling bertabrakan.

```tsx
// SALAH: <button> pin berada di dalam <button> baris percakapan -> HYDRATION ERROR!
<button type="button" onClick={() => onSelect(item.id)} className="flex w-full justify-between">
  <span>{item.title}</span>
  <button type="button" onClick={(e) => togglePin(item.id, e)}>
    <PinIcon />
  </button>
</button>

// BENAR: Jadikan sibling di dalam container <li> atau <div className="relative group">
<li className="relative group">
  <button
    type="button"
    onClick={() => onSelect(item.id)}
    className="flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 pr-9 text-left"
  >
    <span className="truncate flex-1">{item.title}</span>
  </button>

  {/* Tombol sekunder diposisikan absolut sebagai sibling, BUKAN child */}
  <button
    type="button"
    onClick={(e) => {
      e.stopPropagation();
      togglePin(item.id);
    }}
    title="Sematkan"
    className="absolute right-2 top-1/2 -translate-y-1/2 p-1 rounded-md opacity-0 group-hover:opacity-100 focus:opacity-100"
  >
    <PinIcon />
  </button>
</li>
```

**Kasus Serupa Lainnya — `<Button>` + `<Link>`:**
Jangan membungkus `<button>` di dalam `<Link>` atau `<Link>` di dalam `<button>`. Gunakan pola `asChild` (pada Radix/shadcn/HeroUI v3) atau styling class tombol langsung pada `<Link>`:

```tsx
// SALAH
<Link href="/studio">
  <Button>Buka di Studio</Button>
</Link>

// BENAR
<Button asChild>
  <Link href="/studio">Buka di Studio</Link>
</Button>
```

### 5.2 Mengatasi Focus Outline Bawaan Browser yang Mengganggu

Pada komponen komposit modern (seperti *Prompt Composer* chat, *Search Bar* dengan icon/tombol di dalamnya, atau *Tag Input*), `<textarea>` atau `<input>` berada di dalam wrapper bergaya kartu (`rounded-2xl border bg-surface`).

Jika `<textarea>` masih memiliki `outline` fokus bawaan browser (sering muncul sebagai kotak garis oranye/biru tajam di Windows/Chrome), maka akan muncul **kotak fokus ganda yang jelek** di dalam kartu pembungkus.

```css
/* Di globals.css: hilangkan outline bawaan yang menabrak custom wrapper */
textarea:focus,
input:focus {
  outline: none;
}
```

```tsx
// Di komponen PromptComposer: hilangkan ring di textarea, pindahkan indikator fokus ke wrapper luar!
<div className="rounded-2xl border border-[var(--color-border)] bg-white p-3 transition-shadow focus-within:border-[var(--color-accent)] focus-within:ring-2 focus-within:ring-[var(--color-accent)]/20">
  <textarea
    className="w-full resize-none border-0 bg-transparent focus:outline-none focus-visible:ring-0"
    placeholder="..."
  />
  <div className="mt-2 flex items-center justify-between">
    {/* Toolbar aksi */}
  </div>
</div>
```

Dengan pola `focus-within:*` pada container luar, aksesibilitas keyboard tetap terjaga dengan visual yang bersih dan elegan.

### 5.3 Penanganan Gambar, SVG & Aspect Ratio

1. **Foto / Poster / Produk:** Selalu gunakan `object-cover` di dalam container dengan rasio aspek tetap (`aspect-square`, `aspect-[4/5]`, `aspect-video`) agar foto berdimensi berbeda tidak merusak keselarasan grid.
2. **Logo / Ilustrasi / Badge:** Selalu gunakan `object-contain` agar tidak ada bagian logo yang terpotong.
3. **Fallback Gambar:** Jika gambar berasal dari input user atau API dinamis, siapkan state fallback atau placeholder visual yang rapi jika URL gagal dimuat.

### 5.4 Micro-Interactions & Aksesibilitas Dasar

- Setiap elemen yang bisa diklik wajib memiliki `cursor-pointer` dan feedback visual `hover:` / `active:` yang halus (`transition-colors duration-150`).
- Tombol yang hanya berisi icon (tanpa teks terlihat) **wajib** memiliki `aria-label` atau `title` yang deskriptif.
- Tombol dalam kondisi `disabled` atau `isLoading` wajib mencegah klik ganda dan menampilkan indikator loading (spinner atau teks status) yang jelas.

### 5.5 Anti-Pattern CSS & Tailwind yang Wajib Dihindari

| Anti-Pattern | Dampak Buruk | Solusi yang Benar |
|---|---|---|
| `h-screen` pada halaman publik yang kontennya panjang | Konten bawah terpotong atau terjadi double scrollbar | Gunakan `min-h-screen` (atau `min-h-dvh` untuk mobile). |
| `overflow-hidden` pada parent yang berisi dropdown/tooltip | Menu dropdown terpotong di tepi kartu | Gunakan `overflow-visible` pada parent, atau render popover lewat Portal. |
| `z-[99999]` secara acak di mana-mana | Layering modal, toast, dan navbar jadi kacau | Gunakan skala z-index terstruktur (`z-10` sticky, `z-30` header, `z-40` drawer, `z-50` modal/toast). |
| `w-screen` di dalam halaman dengan vertical scrollbar | Menyebabkan horizontal scrollbar tipis di Windows | Gunakan `w-full` alih-alih `w-screen`. |
| Animasi berat tanpa menghormati preferensi OS | Membuat pengguna sensitif motion pusing | Gunakan `motion-safe:` atau cek `prefers-reduced-motion`. |

---

## 6. Kelengkapan State UI & Pola Halaman Aplikasi

Sebuah halaman tidak pernah dianggap selesai jika baru menangani kondisi "data ada dan sukses". Setiap halaman dan widget data **wajib** memiliki 5 state berikut:

| State | Apa yang Harus Ditampilkan | Contoh Penerapan |
|---|---|---|
| **1. Loading** | Skeleton yang bentuknya menyerupai layout asli (bukan sekadar teks `"Loading..."` polos). | Card skeleton berkedip lembut (`animate-pulse`) dengan jumlah baris mendekati data asli. |
| **2. Empty** | Icon relevan + judul singkat + penjelasan ramah + **1 tombol CTA utama** untuk mengisi data pertama. | `"Belum ada poster tersimpan. Buat poster pertamamu bersama AI."` + tombol `"Buat Sekarang"`. |
| **3. Error** | Pesan error yang mudah dipahami user awam (bukan stack trace/kode mentah) + tombol `"Coba Lagi"`. | Banner/card error dengan warna semantik lembut dan aksi retry. |
| **4. Partial / Disabled** | Penjelasan jelas mengapa aksi belum bisa dilakukan (mis. form belum lengkap atau prasyarat belum terpenuhi). | Tombol kirim nonaktif dengan opacity jelas saat input kosong. |
| **5. Success / Active** | Data tampil rapi, feedback instan saat aksi berhasil (toast/badge/animasi centang), dan update UI yang responsif. | Confetti halus saat checklist tugas selesai, atau toast konfirmasi saat data disimpan. |

### 6.1 Konsistensi Navigasi Antar Modul

Ketika aplikasi memiliki banyak modul (misalnya Dashboard, Chat AI, Galeri, Tugas, Momen, Jadwal, Profil):
1. Pastikan **seluruh modul utama dapat diakses dengan mudah** dari navigasi utama (Sidebar App dan/atau Top Navbar), tanpa ada halaman "yatim" yang hanya bisa dibuka lewat URL manual.
2. Tandai rute yang sedang aktif (*active link styling*) menggunakan warna aksen atau latar lembut agar pengguna selalu tahu sedang berada di mana.
3. Untuk halaman detail (mis. `/gallery/[id]` atau `/create/[id]`), selalu sediakan tombol/link **"Kembali"** yang jelas ke halaman induknya.

### 6.2 Konsistensi Formulir & Modal

- **Label & Helper Text:** Setiap field form wajib memiliki `<label>` yang jelas, placeholder contoh pengisian yang realistis sesuai domain, dan pesan validasi tepat di bawah field terkait.
- **Modal / Dialog:**
  - Wajib bisa ditutup dengan tombol `X`, tombol `Batal`, klik backdrop (kecuali proses kritis), dan tombol `Escape`.
  - Batasi tinggi konten modal (`max-h-[85vh] overflow-y-auto`) agar tidak terpotong di layar laptop kecil.
  - Pastikan tombol aksi di footer modal memakai pola flex anti-overlap (Bab 4.1).

---

## 7. Kamus Pola Desain Praktis (Design Pattern Cookbook)

Bagian ini merangkum pola komponen yang paling sering muncul pada aplikasi SaaS, AI workspace, dan dashboard modern agar Anda tidak mengulang kesalahan desain yang sama.

### 7.1 Pola Sidebar + Daftar Percakapan / Item

- **Struktur:** Header sidebar (Logo brand asli + tombol aksi baru seperti *"Obrolan Baru"*), kotak pencarian tipis, daftar item scrollable (`flex-1 overflow-y-auto`), dan footer navigasi modul / profil pengguna.
- **Pengelompokan:** Pisahkan item yang disematkan (*Pinned*) di bagian atas dari daftar reguler.
- **Aksi Baris:** Tombol hapus atau sematkan (*pin*) wajib dibuat sebagai **sibling absolut** (lihat Bab 5.1), tampil saat hover atau ketika aktif, dan tidak menggeser teks judul.
- **Mobile Behavior:** Pada layar `< lg`, sidebar berubah menjadi drawer/sheet yang bisa dibuka dari tombol hamburger di header atas dan otomatis tertutup setelah user memilih item.

### 7.2 Pola Interactive Gallery / Katalog + Detail Modal

- **Kartu Grid:** Gunakan rasio aspek seragam untuk preview gambar, judul maksimal 2 baris (`line-clamp-2`), badge kategori singkat, dan indikator hover halus (mis. `TiltCard` atau subtle scale).
- **Filter & Pencarian:** Letakkan bar filter/tab kategori di atas grid dengan gaya pill yang jelas mana yang aktif.
- **Detail Modal:**
  - Bagi menjadi 2 kolom di desktop (`md:grid-cols-2` — kiri: preview gambar utuh, kanan: judul, caption/deskripsi, metadata, dan action bar).
  - Action bar di kanan **wajib** memakai `flex flex-wrap gap-2.5` (bukan `grid-cols-2`) agar tombol download, edit, dan hapus tidak pernah saling menimpa.
  - Sediakan tombol salin teks (*Copy Caption*) dengan feedback langsung (*"Tersalin!"*).

### 7.3 Pola Prompt Composer & AI Chat Workspace

- **Empty / Welcome State:** Saat belum ada pesan, tampilkan sapaan kontekstual + 3–4 *quick prompt chips* yang bisa diklik untuk langsung mengisi atau mengirim prompt.
- **Parameter URL (`?prompt=`):** Jika halaman lain (mis. Kalender Momen atau Kartu Ide) mengarahkan user ke `/chat?prompt=...`, isi otomatis composer dari query param tersebut agar alur 1-klik terasa mulus.
- **Composer Card:** Wrapper `rounded-2xl` dengan `focus-within`, `<textarea>` tanpa outline bawaan browser, toolbar kiri (tombol lampiran/pilihan konteks/suara), dan tombol kirim kanan yang memiliki state loading/disabled jelas.
- **Bubble Pesan:** Bedakan visual pesan user (rata kanan, latar aksen lembut atau primary) dan pesan AI (rata kiri, latar bersih dengan border halus, mendukung markdown rapi dan tombol salin/CTA hasil).

### 7.4 Pola Task / Checklist Tracker

- **Progress Banner:** Tampilkan ringkasan capaian (`X dari Y selesai`, persentase `tabular-nums`, dan progress bar halus dengan warna aksen proyek).
- **Baris Tugas:** Checkbox interaktif dengan area klik yang nyaman, judul tugas, label kategori/waktu, dan efek strikethrough + penurunan opasitas lembut saat selesai.
- **Feedback Positif:** Animasi mikro (seperti centang pegas atau confetti ringan dengan palet warna proyek) saat tugas dicentang selesai meningkatkan kepuasan pengguna secara signifikan.

### 7.5 Pola Halaman Autentikasi (Login & Register)

- **Identitas Brand:** Pasang logo asli varian terang (`logo-nav.svg`) di bagian atas form dengan ukuran jelas (`object-contain`), **bukan** kotak/lingkaran inisial.
- **Fokus Tunggal:** Hindari navbar penuh tautan yang mengalihkan perhatian di halaman login/register; cukup tombol kembali ke beranda jika diperlukan.
- **Kenyamanan Input:** Wajib sediakan tombol *toggle show/hide password* dengan `aria-label` yang jelas, validasi error per field tepat di bawah input, dan link navigasi bolak-balik (*"Belum punya akun? Daftar"* / *"Sudah punya akun? Masuk"*).

### 7.6 Pola Landing Page (Navbar, Hero, Showcase, Footer)

- **Top Navbar:** Gunakan tinggi yang nyaman (`h-16` s/d `h-20`), logo brand asli di kiri dengan ukuran yang jelas dan terbaca (bukan ikon mungil), menu navigasi terpusat atau rata kanan yang tidak menumpuk, serta 1 tombol CTA utama yang kontras di ujung kanan.
- **Hero Section:** Batasi maksimal 1 headline display utama, 1 subheadline singkat (2–3 baris), dan maksimal 2 tombol aksi (1 Primary CTA + 1 Secondary link/demo). Beri ruang kosong (*whitespace*) yang cukup agar pesan utama langsung tertangkap dalam 3 detik pertama.
- **Product Showcase / Device Mockup:** Jika menampilkan mockup perangkat (HP/Laptop), pastikan layar mockup menampilkan **UI atau konten domain proyek yang sebenarnya**, dan bersihkan seluruh widget demo bawaan template.
- **Footer:** Untuk footer berlatar gelap (`dark-surface`), **wajib** memakai aset logo varian terang (`logo-footer.svg`) agar tidak tenggelam, disertai pengelompokan link yang rapi dalam 2–4 kolom.

### 7.7 Pola Kalender Momen, Jadwal & Quick-Action Routing

- **Kartu Agenda / Momen:** Tampilkan tanggal/rentang waktu dengan jelas di bagian atas menggunakan badge semantik, judul agenda, deskripsi singkat manfaatnya, dan 1 tombol CTA kontekstual.
- **Alur 1-Klik ke Workspace AI:** Jika agenda/momen memiliki aksi *"Buat Konten Sekarang"* atau *"Jadwalkan"*, arahkan langsung ke workspace terkait dengan membawa parameter prompt (mis. `/chat?prompt=...` yang di-encode dengan `encodeURIComponent`) sehingga pengguna tidak perlu mengetik ulang dari nol.
- **Status Waktu:** Bedakan secara visual antara item yang *mendekati tenggat / sedang berlangsung*, *akan datang*, dan *sudah lewat* menggunakan warna badge yang konsisten.

### 7.8 Pola Tabel Data, Filter Bar & Empty Search State

- **Responsive Table Wrapper:** Bungkus `<table>` dengan `<div className="w-full overflow-x-auto rounded-2xl border border-[var(--color-border)]">` agar tabel berkolom banyak tidak merusak lebar halaman di layar mobile.
- **Alignment Kolom:**
  - Teks/nama: rata kiri (`text-left`).
  - Angka/harga/jumlah: rata kanan (`text-right tabular-nums`) agar digit satuan/puluhan sejajar.
  - Status badge: rata kiri atau tengah konsisten.
  - Kolom aksi: rata kanan (`text-right`) dengan `whitespace-nowrap`.
- **Bedakan 2 Jenis Empty State:**
  - *Empty Data (0 total item):* Tampilkan ajakan membuat data pertama + tombol CTA utama.
  - *Empty Search / Filter (ada data, tapi hasil filter 0):* Tampilkan pesan *"Tidak ada hasil yang cocok"* + tombol **"Reset Filter"** agar pengguna tidak mengira datanya hilang.
- **Row Action:** Jika satu baris bisa diklik untuk melihat detail **dan** memiliki tombol aksi (edit/hapus) di kanan, patuhi aturan Bab 5.1 (jangan taruh `<button>` di dalam `<button>` atau `<tr>` yang bertabrakan; hentikan propagasi dengan `e.stopPropagation()` atau pisahkan area klik).

### 7.9 Pola Halaman Pengaturan, Profil & Aksi Destruktif

- **Pengelompokan Section:** Pecah form pengaturan yang panjang menjadi kartu-kartu tematik (*Identitas Brand*, *Preferensi Akun*, *Zona Berbahaya*) daripada satu form raksasa tanpa jeda visual.
- **Preview Upload Media:** Saat user mengunggah logo/foto produk, tampilkan preview instan dengan rasio aspek yang sesuai (`object-contain` untuk logo, `object-cover` untuk foto) beserta tombol ganti/hapus gambar yang jelas.
- **Dirty State & Feedback Simpan:** Nonaktifkan tombol *"Simpan Perubahan"* jika belum ada perubahan atau saat sedang menyimpan (`isPending`), lalu tampilkan toast/banner konfirmasi singkat setelah berhasil.
- **Zona Berbahaya (Destructive Actions):** Pisahkan tombol hapus permanen di bagian paling bawah dengan gaya border/teks merah lembut, dan **wajib** minta konfirmasi modal sebelum mengeksekusi penghapusan data penting.

---

## 8. Referensi Cepat Utilitas CSS Universal (`globals.css`)

Cuplikan di bawah ini adalah pola CSS dasar yang aman dipakai di hampir semua proyek web modern untuk menjaga kerapian scrollbar, fokus form, angka statistik, dan preferensi gerak pengguna:

```css
/* 1. Hilangkan outline fokus bawaan browser pada input/textarea di dalam custom wrapper */
textarea:focus,
input:focus {
  outline: none;
}

/* 2. Custom scrollbar tipis dan elegan agar tidak merusak estetika panel/sidebar */
.custom-scrollbar::-webkit-scrollbar {
  width: 6px;
  height: 6px;
}

.custom-scrollbar::-webkit-scrollbar-track {
  background: transparent;
}

.custom-scrollbar::-webkit-scrollbar-thumb {
  background-color: rgba(120, 113, 108, 0.25);
  border-radius: 9999px;
}

.custom-scrollbar::-webkit-scrollbar-thumb:hover {
  background-color: rgba(120, 113, 108, 0.45);
}

/* 3. Angka sejajar untuk metrik, timer, dan persentase */
.tabular-nums {
  font-variant-numeric: tabular-nums;
}

/* 4. Hormati preferensi pengguna yang sensitif terhadap animasi */
@media (prefers-reduced-motion: reduce) {
  *,
  *::before,
  *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
    scroll-behavior: auto !important;
  }
}
```

**Catatan Penggunaan:**
- Terapkan class `.custom-scrollbar` pada daftar sidebar, area chat, dan isi modal yang panjang (`overflow-y-auto`).
- Pastikan seluruh variabel warna di `globals.css` tetap diturunkan dari `DESIGN.md` proyek aktif.

---

## 9. Protokol Iterasi & Refactor UI Aman (Safe UI Surgery)

Saat memperbaiki bug visual atau memperhalus tampilan pada kode yang sudah berjalan, AI Agent sering kali tidak sengaja merusak logika bisnis, custom hooks, atau state management. Terapkan protokol bedah UI yang aman:

### 9.1 Prinsip Bedah Terarah

1. **Pisahkan Lapisan Logic vs Presentasi:** Saat mengubah layout tombol (misal dari `grid-cols-2` ke `flex`), ubah **hanya** struktur JSX/class pembungkusnya; jangan mengubah handler `onClick`, query key, atau mutation hook yang sudah benar.
2. **Jangan Hapus Prop atau Data-Attribute Penting:** Pastikan `disabled`, `aria-label`, `type="button"`, `type="submit"`, dan `key` tetap terjaga saat memindahkan elemen.
3. **Satu Sumber Perubahan untuk Komponen Bersama:** Jika memperbaiki bug pada komponen shared di `components/ui/`, periksa seluruh pemanggil (*call sites*) komponen tersebut agar tidak menimbulkan regresi di halaman lain.

### 9.2 Audit Grep Wajib Sebelum Verifikasi Akhir

Sebelum menjalankan `typecheck` dan `build`, lakukan pencarian cepat di codebase untuk memastikan 4 hal ini bernilai **nol**:

| Target Audit | Apa yang Dicari | Hasil Ideal |
|---|---|---|
| **Icon Library Terlarang** | Import dari library icon selain yang ditetapkan di `00_TECH_STACK.md` | `0` kemunculan |
| **Placeholder Logo Lama** | Teks/class badge inisial sementara atau path logo yang salah | `0` kemunculan |
| **Sisa Demo Template** | Nama artis/brand fiktif, `"Lorem ipsum"`, URL dummy bawaan template | `0` kemunculan |
| **Nested Interactive** | `<button` di dalam `<button` atau `<Link` di dalam `<button` | `0` kemunculan |

---

## 10. Protokol Komunikasi & Eskalasi Desain

AI Agent dilarang keras mengambil jalan pintas diam-diam saat menemui hambatan desain atau kekurangan aset. Gunakan protokol berikut:

1. **Aset Brand Tidak Ditemukan:** Jika `design-refference/` kosong atau logo tidak tersedia untuk varian gelap/terang, **tanya atau laporkan ke user** sebelum membuat placeholder permanen.
2. **Komponen Tidak Tersedia di `ui-libbrary/`:** Berhenti di bagian tersebut, jelaskan komponen apa yang kurang, sebutkan di halaman mana komponen itu dibutuhkan, dan berikan 1–2 opsi komposisi dari komponen yang sudah ada di `ui-libbrary/`.
3. **Konflik Antar Dokumen:** Jika `DESIGN.md` menyebut warna A, tetapi CSS referensi di `design-refference/` memakai warna B, laporkan konflik tersebut dan minta keputusan user sebelum menerapkannya ke seluruh halaman.
4. **Permintaan Fitur Baru di Luar PRD:** Jika permintaan UI menambah modul/halaman baru yang belum tercatat di `01_PRD.md`, ingatkan user dengan sopan dan sarankan pembaruan PRD/SRS terlebih dahulu sesuai `AI_RULES.md`.

---

## 11. Checklist QA Desain & Serah Terima (Self-Review Gate)

Sebelum melaporkan pekerjaan UI sebagai **Selesai** kepada user atau menulis entri di `docs/EXECUTION_LOG.md`, AI Agent **WAJIB** melakukan audit mandiri menggunakan checklist berikut.

### 11.1 Checklist Audit Visual & Brand
- [ ] Seluruh warna, font, dan radius mengacu pada `DESIGN.md` (tidak ada hex warna acak yang bertabrakan dengan tema).
- [ ] Logo asli dari `design-refference/` sudah terpasang di semua lokasi (Navbar, Footer, Sidebar, Login/Register) dengan varian yang tepat untuk latar terang vs gelap.
- [ ] Tidak ada lagi placeholder logo inisial buatan sendiri di halaman mana pun.
- [ ] Ukuran logo proporsional dan terbaca jelas (`w-auto object-contain`).
- [ ] Seluruh copy UI (judul, tombol, placeholder, empty state, error message) konsisten menggunakan bahasa resmi di `docs/00_PROJECT_CONTEXT.md`.

### 11.2 Checklist Audit Komponen & Sanitasi Template
- [ ] Semua komponen diambil/diadaptasi dari `ui-libbrary/` dan mengikuti panduan di `HOW TO USE COMPONENT/` (tidak ada komponen kompleks buatan dari nol secara liar).
- [ ] Seluruh sisa demo bawaan template (widget palsu, teks demo, branding pihak ketiga, warna hardcoded template) sudah **bersih 100%**.
- [ ] Hanya **1 icon library resmi** (sesuai `docs/00_TECH_STACK.md`) yang di-import di seluruh codebase; hasil pencarian library icon lain = 0.
- [ ] Mode preview / multi-tampilan (mis. Feed vs Story) menampilkan layout dan elemen yang autentik sesuai masing-masing mode.

### 11.3 Checklist Audit Semantik, Layout & Teknis
- [ ] Tidak ada `<button>` di dalam `<button>`, `<Link>` di dalam `<button>`, atau `<button>` di dalam `<a>` (0 Hydration Error).
- [ ] Tidak ada tombol atau badge yang overlap di ukuran layar mobile (`375px`), tablet (`768px`), maupun desktop (`1280px+`).
- [ ] Tidak ada teks panjang yang meluap keluar card/modal (sudah memakai `truncate`, `break-words`, atau `flex-wrap`).
- [ ] Input dan textarea memiliki fokus yang bersih (tidak ada kotak outline browser ganda di dalam custom composer).
- [ ] Semua 5 state UI (Loading, Empty, Error, Disabled/Partial, Success) sudah tertangani.
- [ ] Verifikasi teknis (`typecheck` dan `build`) dijalankan setelah edit terakhir dan lulus tanpa error.
- [ ] Entri baru sudah ditambahkan ke `docs/EXECUTION_LOG.md` dengan jujur sesuai format `AI_RULES.md`.

---

## 12. Template Prompt Handover untuk Agent Berikutnya

Setiap kali Anda memulai proyek baru atau memindahkan pekerjaan desain ke AI Agent lain, gunakan template instruksi di bawah ini agar agent langsung membaca seluruh memori desain dan dokumen proyek secara urut:

```markdown
Sebelum menulis kode UI apa pun, WAJIB baca dokumen berikut secara berurutan:
1. `AI_RULES.md` (aturan kerja, pembuatan SRS, larangan buat komponen dari nol, Execution Log)
2. `UNIVERSAL_DESIGN_PLAYBOOK.md` (memori & standar desain UI universal)
3. `docs/00_PROJECT_CONTEXT.md` dan `docs/00_TECH_STACK.md` (bahasa UI, domain, dan icon library resmi)
4. `DESIGN.md` dan seluruh isi folder `design-refference/` (token warna, tipografi, dan aset logo asli)
5. `HOW TO USE COMPONENT/` dan `ui-libbrary/` (cara pakai dan adaptasi komponen)
6. `docs/00_CODEBASE.md`, `docs/01_PRD.md`, dan `docs/EXECUTION_LOG.md`

Aturan keras yang harus dipatuhi:
- Gunakan HANYA komponen dari `ui-libbrary/` (adaptasi & bersihkan seluruh sisa konten demo template).
- Gunakan HANYA icon library resmi yang tertulis di `docs/00_TECH_STACK.md`.
- Gunakan aset logo asli dari `design-refference/` sesuai kontras latar (light vs dark).
- Pastikan 0 nested `<button>`, 0 button overlap di mobile/desktop, dan semua 5 state UI lengkap.
- Verifikasi dengan `typecheck` dan `build`, lalu catat hasilnya di `docs/EXECUTION_LOG.md`.
```

### 12.1 Ringkasan Paket Dokumen Proyek

| Kategori | File / Folder | Sifat |
|---|---|---|
| **Memori & Aturan** | `AI_RULES.md`, `UNIVERSAL_DESIGN_PLAYBOOK.md` | Universal (copy ke tiap proyek) |
| **Template & Bahan Baku** | `SRS_01_(CONTOH SRS1).md`, `SRS_02_(CONTOH SRS2).md`, `ui-libbrary/`, `HOW TO USE COMPONENT/` | Universal / per stack UI |
| **Identitas Visual** | `DESIGN.md`, `design-refference/` | Custom per proyek |
| **Otak & Spesifikasi** | `docs/00_PROJECT_CONTEXT.md`, `00_TECH_STACK.md`, `00_CODEBASE.md`, `00_SRS_INDEX.md`, `01_PRD.md`, `EXECUTION_LOG.md` | Custom per proyek |

### 12.2 Pre-Demo Sanity Check (Sebelum Presentasi / Penilaian)

Jika aplikasi akan dipresentasikan ke klien atau juri, lakukan pengecekan cepat 2 menit pada alur utama berikut:
1. **Halaman Utama (Landing):** Logo navbar terbaca jelas, hero CTA tidak terpotong di layar laptop (`1280x720`), dan footer memakai logo varian terang.
2. **Halaman Auth (Login / Register):** Form terpusat rapi, logo tidak placeholder, dan tombol demo/masuk langsung mengarahkan ke dashboard tanpa error.
3. **Alur Inti (Workspace / Chat / Studio):** Prompt composer bebas dari outline ganda, preview mode (mis. Feed vs Story) tampil autentik tanpa widget demo asing, dan sidebar bebas dari hydration error.
4. **Halaman Pendukung (Gallery / Tasks / Moments / Schedule):** Semua card responsif, tombol modal tidak bertumpuk, dan interaksi checklist/copy berjalan mulus.

---

> **Catatan Handover:** Dengan menjalankan protokol pada `AI_RULES.md` dan `UNIVERSAL_DESIGN_PLAYBOOK.md`, setiap agent baru akan memiliki standar desain, ketelitian sanitasi template, dan disiplin QA yang konsisten sejak baris kode pertama.
