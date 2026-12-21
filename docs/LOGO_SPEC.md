# Panduan Warna Logo InterviU

**Versi:** 1.0 · **Tanggal:** 2026-12-21
**Sumber warna:** `app/globals.css` (`:root`) = `DESIGN.md` §1
**Untuk:** desainer yang membuat logo / mark / favicon / avatar brand InterviU

> Logo **boleh** memakai warna dari palet di bawah saja. Tidak ada warna baru,
> tidak ada gradien di luar token, tidak ada warna status (hijau/amber/merah).

---

## 1. Ringkas: palet logo

| Peran | Token | Hex | RGB | boleh di terang? | boleh di gelap? |
|---|---|---|---|---|---|
| Warna utama logo | `--color-primary` | `#3930b8` | 57, 48, 184 | ✅ 9.2:1 | ❌ 1.6:1 |
| Warna teks logo | `--color-on-surface` | `#26225e` | 38, 34, 94 | ✅ 14.3:1 | ❌ 1.0:1 |
| Aksen terang | `--color-tertiary` | `#c9d0ff` | 201, 208, 255 | ❌ 1.5:1 | ✅ 9.5:1 |
| Aksen data (opsional, maks 1 elemen) | `--color-chart-secondary` | `#2563eb` | 37, 99, 235 | ✅ 5.2:1 | ❌ 2.8:1 |
| Isian solid (kota/oval) | `--color-primary` | `#3930b8` | 57, 48, 184 | ✅ | dengan logo putih |
| Isian solid (kota/oval) | `--color-on-surface` | `#26225e` | 38, 34, 94 | ✅ | dengan logo putih |

Warna **terlarang** untuk logo: `--color-surface-tint` `#efedff`, `--color-surface-mist` `#f2f1fa`,
`--color-cream` `#f7f1ea` (semua terlalu pucat di atas putih), `--color-secondary` `#5b5f87`
hanya boleh sebagai teks kecil pendukung, bukan elemen logo utama.

---

## 2. Batasan keras

1. **Maksimal 2 warna** dalam logo utama (wordmark + symbol).
   Warna ke-3 hanya boleh berupa `--color-chart-secondary` dan hanya di **satu elemen kecil**.
2. **Tidak boleh ada warna baru.** Semua warna logo harus hex di tabel §1.
3. **Tidak boleh warna status** (emerald/amber/red) — itu milik badge status, bukan brand.
4. **Tanpa gradien bebas.** Kalau perlu gradien, gunakan hanya warna dari
   `--color-primary` → `--color-on-surface` (atau `--color-primary` → `--color-tertiary` pada
   bidang gelap). Jangan campur warna di luar daftar.
5. **Tanpa warna semi-transparan** di atas latar putih — transparansi membuatnya "melorot" saat di-render.
   Kalau butuh transparansi (mis. di atas foto), pakai putih solid.
6. **Kontras minimum 4.5:1** antara warna logo dan latar (WCAG AA, non-teks tetap 3:1 sebagai batas bawah
   untuk detail kecil). Semua kombinasi yang lolos ada di tabel §3.
7. **Logo harus tetap terbaca di 16px** (favicon). Kalau detail hilang di 16px, disederhanakan.
8. **Satu bentuk, satu makna.** Jangan menggabungkan bentuk maskot `robot-heads` atau `visi-react`
   ke dalam logo — maskot adalah elemen produk tersendiri, bukan brand mark.

---

## 3. Kombinasi yang diizinkan (rasio kontras terukur)

### 3.1 Di atas latar TERANG (putih, lavender, mist, cream)

| Warna logo | di putih | di tint `#efedff` | di mist `#f2f1fa` | di cream `#f7f1ea` |
|---|---|---|---|---|
| `#3930b8` primary | **9.2:1** ✅ | 8.0:1 ✅ | 8.2:1 ✅ | 8.2:1 ✅ |
| `#26225e` on-surface | **14.3:1** ✅ | 12.4:1 ✅ | 12.7:1 ✅ | 12.7:1 ✅ |
| `#4f46e5` indigo-3 | 6.3:1 ✅ | 5.5:1 ✅ | 5.6:1 ✅ | 5.6:1 ✅ |
| `#2563eb` chart-secondary | 5.2:1 ✅ | 4.5:1 ✅ | 4.6:1 ✅ | 4.6:1 ✅ |
| `#c9d0ff` tertiary | 1.5:1 ❌ | 1.3:1 ❌ | 1.3:1 ❌ | 1.3:1 ❌ |

→ Di latar terang, **warna logo terkuat adalah `#3930b8`**. Tertiary hanya boleh jadi
isi bentuk, bukan garis tipis atau teks.

### 3.2 Di atas latar GELAP (`#26225e` tile indigo, sidebar `#322d95` → `#26225e`)

| Warna logo | di `#26225e` | di `#322d95` |
|---|---|---|
| `#ffffff` putih | **14.3:1** ✅ | 10.8:1 ✅ |
| `#c9d0ff` tertiary | **9.5:1** ✅ | 7.2:1 ✅ |
| `#3930b8` primary | 1.6:1 ❌ | 1.2:1 ❌ |
| `#26225e` on-surface | 1.0:1 ❌ | 1.3:1 ❌ |

→ Di sidebar (yang warnanya `--color-on-surface`), logo harus **putih** atau **tertiary**.

### 3.3 Latar yang dipakai di produk saat ini

| Lokasi | Latar | Logo harus |
|---|---|---|
| Navbar Landing / Auth | putih | `#3930b8` + `#26225e` |
| Sidebar aplikasi | gradien `#322d95`→`#26225e` | putih / `#c9d0ff` |
| Hero Landing | gradien tint/mist | `#3930b8` + `#26225e` |
| Halaman dalam aplikasi | putih | `#3930b8` + `#26225e` |
| Tile indigo (`card-indigo`) | `#26225e` | putih / `#c9d0ff` |
| Panggung `/room` | radial lavender | `#3930b8` + `#26225e` |

---

## 4. Lockup yang harus dipertahankan

Wordmark saat ini (`components/layout/Wordmark.tsx`):

```
Intervi  →  #26225e  (--color-on-surface)
U        →  #3930b8  (--color-primary)
font     →  Platypi, weight 600, tracking -0.02em
```

Aturan:
- Huruf **U** selalu accent — itu pembeda merek, tidak boleh diubah warna.
- Di sidebar (latar gelap) `U` memakai `#c9d0ff`, sisa teks putih.
- Pemisahan visual pakai **ketebalan/weight**, bukan warna tambahan.

Mark ringkas yang sudah dipakai di sidebar: kotak `28px` (`size-7`) radius `rounded-lg`
isi `rgba(255,255,255,0.15)` dengan teks putih `iU`. Kalau designing mark baru,
ikuti geometri yang sama: **28px, radius 8px, inisial 2 huruf, sans-serif weight 600**.

---

## 5. Ukuran minimum & area aman

| Varian | Ukuran | Batasan |
|---|---|---|
| Favicon / app icon | 16px (dibuat dari 512px) | Maksimal 2 elemen; tanpa teks panjang |
| Mark di sidebar | 28px | 1–2 huruf, tanpa detail tipis |
| Wordmark penuh | ≥ 120px lebar | Teks boleh tampil penuh |
| Favicon 512px | 512px | Boleh ada warna aksen ke-3 |

Area aman: sisakan **≥ 12%** tinggi logo di setiap sisi sebagai ruang kosong.

---

## 6. Deliverable yang diharapkan

- Logo utama (horizontal) — SVG, warna token di atas.
- Mark/symbol — SVG, monogram 28px minimum.
- Favicon 512×512 + 32×32 + 16×16.
- Versi mono: putih solid + versi `#26225e` solid (untuk cetak 1 warna).
- Semua dalam RGB (untuk web) — Pantone/CMYK bisa diturunkan nanti bila diminta.

**Yang perlu dikembalikan ke FE:** file SVG (bukan PNG) supaya warnanya bisa memakai
`var(--color-*)` dan otomatis mengikuti mode terang/gelap.

---

## 7. Daftar periksa sebelum kirim

- [ ] Semua warna ada di tabel §1 (tidak ada hex baru).
- [ ] Maksimal 2 warna + maks 1 aksen biru.
- [ ] Kontras ≥ 4.5:1 di latar putih **dan** ≥ 4.5:1 di sidebar gelap (versi putih).
- [ ] Tidak ada warna status (hijau/amber/merah).
- [ ] Huruf "U" tetap accent di wordmark.
- [ ] Terbaca jelas di 16px.
- [ ] File SVG, bukan PNG.

---

## 8. Referensi cepat

```css
/* Salin ke Figma / CSS */
--logo-primary:      #3930b8;  /* rgb(57, 48, 184)  */
--logo-ink:          #26225e;  /* rgb(38, 34, 94)   */
--logo-accent-light: #c9d0ff;  /* rgb(201, 208, 255) */
--logo-accent-data:  #2563eb;  /* rgb(37, 99, 235)  */
--logo-white:        #ffffff;
```

---

## 9. Implementasi (EXEC-047)

Logo resmi dari desain user (`O (810 x 1032 px) (9).svg`) sudah dipasang. File sumber itu
SVG 7,5 MB berisi raster 5016px, jadi dirender ulang menjadi aset web ringan:

| Aset | Ukuran | Isi | Dipakai di |
|---|---|---|---|
| `public/interviu-logo.png` | 256px, 22 KB | Tile indigo `#3930b8` radius 8/28 + maskot | Navbar terang (Landing, Privacy, Contoh, Auth, mobile header) |
| `public/interviu-mark.png` | 256px, 25 KB | Maskot transparan (periwinkle `#c8cefe`, wajah `#29265b`, antena/senyum `#ffab52`) | Sidebar gelap, mobile drawer, footer Landing |
| `app/icon.png` | 512px, 73 KB | Crop area wajah di atas putih | Favicon browser |
| `app/apple-icon.png` | 180px, 10 KB | Crop area wajah | Apple touch icon |
| `docs/brand/interviu-logo-source.svg` | 7,5 MB | File sumber asli | Referensi / regenerate |

**Kenapa dua varian:** wajah maskot gelap `#29265b` butuh latar terang (13,8:1 di putih),
sedangkan tubuh periwinkle `#c8cefe` butuh latar gelap (9,3:1 di `#26225e`).
Satu file tidak bisa menang di dua latar.

**Catatan palet:** warna logo asli (`#c8cefe`, `#29265b`, `#ffab52`) **tidak identik** dengan
token palet (`--color-tertiary` `#c9d0ff`, `--color-on-surface` `#26225e`), dan oranye `#ffab52`
di luar palet. File desain dipakai apa adanya sesuai permintaan; kalau mau diselaraskan,
oranye bisa diganti `--color-cream` `#f7f1ea` (kontras 1,1:1 — tidak akan terbaca) atau
dipertahankan sebagai warna khas maskot.
