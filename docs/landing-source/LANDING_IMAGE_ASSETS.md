# Landing Page InterviU — Konteks Penggantian Placeholder Gambar

**Untuk:** agent FE
**Berkas yang diedit:** `index.html` atau `index_gsap.html` (versi landing yang sudah dikirim), atau komponen landing di repo
**Status:** siap dikerjakan

---

## 1. Tujuan

Landing page berasal dari template Pipit (8B, MIT) yang teksnya sudah diganti menjadi InterviU. Ada **21 slot gambar**. Saat ini slot-slot itu memuat foto Unsplash lewat hotlink (`https://images.unsplash.com/photo-…`). 

Yang **tidak** boleh berubah: layout, CSS, animasi, jumlah slot, urutan slot, class, `id`, dan atribut `data-8b-*`.

---

## 2. Aturan Wajib

1. **Hanya ganti `src`** (dan `alt` bila diminta). Jangan sentuh wadah (arch, lingkaran, stadion). Bentuk jendela dibuat CSS pada pembungkus, bukan pada `<img>`; jangan beri `border-radius` pada `<img>`.
2. **Pertahankan** atribut `width`, `height`, `loading`, dan `style` (`object-position`) yang sudah ada. Atribut `width`/`height` menjaga rasio, jadi nilainya jangan diubah.
3. **Penamaan baku:** `NN-section-slot.jpg` (huruf kecil, kebab-case, tanpa spasi, tanpa huruf non-ASCII). Nama pada §3 sudah final; jangan diubah.
4. **Folder:** `public/images/landing/` (di Next.js) atau `images/landing/` (di samping `index.html` bila HTML statis).
5. **Format:** simpan `.jpg`. Jangan menyimpan data WebP dengan ekstensi `.jpg`. Perintah unduh di §5 sudah memaksa JPEG (`fm=jpg`). Konversi ke WebP/AVIF diserahkan ke `next/image` atau build.
6. **Lisensi dulu (§6).** Jangan unduh foto yang halamannya tidak menyatakan "Free to use under the Unsplash License".
7. **Dilarang** memakai URL `plus.unsplash.com`, foto berlabel "For Unsplash+", atau foto dari sumber lain tanpa verifikasi lisensi.
8. **Jangan menambah gambar** di luar 21 slot ini dan jangan mengganti foto dengan pilihan sendiri. Kalau satu foto tidak bisa diunduh (404/dihapus), **berhenti pada slot itu dan laporkan**; jangan substitusi diam-diam.
9. **Teks alternatif** berbahasa Indonesia sudah tercantum di §4. Pakai persis.

---

## 3. Daftar Berkas dan Penamaan

Rasio dan bentuk jendela diambil dari CSS template (perkiraan; periksa di browser). Ukuran unduh: lebar 1600 px, tinggi mengikuti rasio atribut `width`/`height`.

| No | Nama berkas | Section | Slot | Bentuk jendela | Atribut HTML (w×h) | Unduh (w×h) |
|---|---|---|---|---|---|---|
| 01 | `01-help-pilihan-kata.jpg` | help | Pilihan kata | setengah stadion (sisi kiri membulat), potret | 4000×6016 | 1600×2406 |
| 02 | `02-help-isi-jawaban.jpg` | help | Isi jawaban | persegi panjang membulat, lanskap 3:2 | 6192×4128 | 1600×1067 |
| 03 | `03-visit-1-unggah.jpg` | visit | Unggah | persegi panjang membulat 18 px, 16:9 | 3840×2160 | 1600×900 |
| 04 | `04-visit-2-pahami.jpg` | visit | Pahami | persegi panjang membulat 18 px, 16:9 | 3481×2320 | 1600×1066 |
| 05 | `05-visit-3-latih.jpg` | visit | Latih | persegi panjang membulat 18 px, 16:9 | 5701×3801 | 1600×1067 |
| 06 | `06-visit-4-tinjau.jpg` | visit | Tinjau | persegi panjang membulat 18 px, 16:9 | 3481×2320 | 1600×1066 |
| 07 | `07-play-1-kutipan-nyata.jpg` | play | Kutipan nyata | persegi panjang membulat, ±16:9 | 6502×4336 | 1600×1067 |
| 08 | `08-play-2-skor-program.jpg` | play | Skor dari program | LINGKARAN, 1:1 | 4445×2959 | 1600×1065 |
| 09 | `09-play-3-penjelasan-indonesia.jpg` | play | Penjelasan Indonesia | LENGKUNG ATAS (arch), potret 4:5 | 5152×7728 | 1600×2400 |
| 10 | `10-play-4-pengucapan.jpg` | play | Pengucapan | persegi panjang membulat, 3:2 | 6000×4000 | 1600×1067 |
| 11 | `11-team-1-perencana.jpg` | team | Perencana | LENGKUNG ATAS (arch), potret 4:5 | 4000×6000 | 1600×2400 |
| 12 | `12-team-2-pewawancara.jpg` | team | Pewawancara | LENGKUNG ATAS (arch), potret 4:5 | 3648×5472 | 1600×2400 |
| 13 | `13-team-3-penilai-isi.jpg` | team | Penilai Isi | LENGKUNG ATAS (arch), potret 4:5 | 5304×6630 | 1600×2000 |
| 14 | `14-team-4-penilai-bahasa.jpg` | team | Penilai Bahasa | LENGKUNG ATAS (arch), potret 4:5 | 3254×4326 | 1600×2127 |
| 15 | `15-places-1-inggris.jpg` | places | Inggris | lengkung atas, ±0,9 | 6240×4160 | 1600×1067 |
| 16 | `16-places-2-deutsch.jpg` | places | Deutsch | LINGKARAN, 1:1 | 3840×2160 | 1600×900 |
| 17 | `17-places-3-nihongo.jpg` | places | 日本語 | persegi panjang membulat | 5492×3452 | 1600×1006 |
| 18 | `18-places-4-sesi-contoh.jpg` | places | Sesi Contoh | persegi panjang membulat | 3840×2160 | 1600×900 |
| 19 | `19-stories-1-laptop-ponsel.jpg` | stories | Stories 1 | persegi panjang membulat 26–32 px | 5184×3456 | 1600×1067 |
| 20 | `20-stories-2-kamera-tripod.jpg` | stories | Stories 2 | persegi panjang membulat 26–32 px | 5472×3648 | 1600×1067 |
| 21 | `21-stories-3-mikrofon.jpg` | stories | Stories 3 | persegi panjang membulat 26–32 px | 3840×2160 | 1600×900 |

---
## 7. Langkah Penggantian

### A. HTML statis (`index.html` / `index_gsap.html`)
Ganti `src` tiap `<img>` sesuai urutan kemunculan di halaman (urutan = nomor 01–21). Contoh slot 05:

```html
<!-- sebelum -->
<img src="https://images.unsplash.com/photo-1758876203819-4cb3eec8e1aa?auto=format&fit=crop&w=1600&h=…&q=75" width="…" height="…" alt="…">
<!-- sesudah -->
<img src="images/landing/05-visit-3-latih.jpg" width="…" height="…" alt="Seorang perempuan tersenyum saat panggilan video lewat laptop">
```

Pemetaan urutan → berkas = kolom "No" dan "Nama berkas" di §3.

### B. Komponen React/Next.js
Pakai `next/image` hanya untuk `src`; jangan ubah pembungkus.

```tsx
<Image src="/images/landing/05-visit-3-latih.jpg" width={W} height={H} alt="…" sizes="(max-width: 899px) 100vw, 50vw" />
```

`W` dan `H` dari kolom "Atribut HTML" di §3. Jangan memakai `priority`; semua slot berada di bawah lipatan.

---

## 8. Setelah Penggantian

- [ ] 21 berkas ada dengan nama persis seperti §3.
- [ ] Tidak ada `images.unsplash.com` di `src` (kecuali sengaja dibiarkan hotlink).
- [ ] Tampilan 375 px dan 1440 px: tidak ada gambar pecah, terpotong aneh (terutama slot arch dan lingkaran: 08, 09, 11–14, 16), atau melompat tata letaknya.
- [ ] Animasi bukaan jendela dan gambar masih berjalan.
- [ ] Chrome, Edge, dan Firefox lolos.
- [ ] `npm run lint` dan `npm run build` lulus (bila di repo).
- [ ] Lighthouse aksesibilitas ≥ 90.
- [ ] `CREDITS.md` tetap menyertakan ke-21 foto (fotografer dan tautan halaman).
- [ ] Tulis satu entri di `docs/EXECUTION_LOG.md`: slot yang selesai, slot yang tertahan, dan hasil verifikasi lisensi.

---

## 9. Bila Ingin Mengganti Satu Foto

Jangan mengubah nama berkas. Ganti isinya, lalu: verifikasi lisensi (§6), perbarui baris di §4 dan di `CREDITS.md`, dan pastikan rasio potongan sama.
