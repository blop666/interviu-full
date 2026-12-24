# Prompt Template Rapor InterviU (3 Varian)

## 1. Tugas
Buat template rapor latihan wawancara InterviU sebagai **satu file HTML + CSS print** (A4 portrait) yang bisa di-export ke PDF. Data dibaca dari satu objek JavaScript `report`, dan varian dipilih lewat `VARIANT = "ringkasan" | "padat" | "lengkap"`.

Pembaca utama: siswa SMK (harus paham apa yang perlu diperbaiki). Pembaca kedua: juri lomba (harus percaya skor dan koreksinya).

## 2. Konsep: rapor tes bahasa dengan koreksi guru
- **Struktur** seperti rapor skor tes bahasa: banner, nama besar, panel nilai, lalu ulasan per pertanyaan. Desain harus orisinal, jangan meniru logo atau tampilan lembaga tes mana pun.
- **Koreksi** seperti diperiksa guru: coretan, perbaikan, dan nomor koreksi. Warna pena hanya untuk koreksi dan catatan guru.
- **Kejelasan** lebih penting daripada hemat halaman: tiap pertanyaan harus langsung terlihat terpisah.

## 3. Warna (ISI BAGIAN INI)
Semua warna wajib lewat variabel. Nilai di bawah hanya sementara.

```css
:root {
  --brand:      #0F2942; /* ISI: warna utama web (kop, garis, judul) */
  --brand-soft: #EEF1F5; /* ISI: versi sangat muda dari warna utama */
  --pen:        #C62828; /* pena koreksi */
  --fix:        #1B6B45; /* kata perbaikan */
  --ink:        #1F1F1F; /* teks utama */
  --muted:      #5F5F5F; /* label dan keterangan */
  --paper:      #FFFFFF;
}
```

Jika warna utama web berwarna merah, ganti `--pen` menjadi biru tua agar koreksi tetap menonjol.

## 4. Tipografi
| Peran | Font | Ukuran |
|---|---|---|
| Teks cetak dan penjelasan | Source Sans 3 | 10,5 pt |
| Transkrip jawaban | Courier Prime | 10,5 pt |
| Perbaikan pendek dan nilai | Kalam (perbaikan) | 11 pt; nilai pakai Source Sans 3 tebal 30 pt |
| Bahasa Jepang (semua peran) | Noto Sans JP | menyesuaikan |

Ukuran terkecil 8,5 pt. Angka memakai `tabular-nums`.

## 5. Penjelasan bahasa (bagian terpenting)
Tulis dalam Bahasa Indonesia sehari-hari yang sopan. Setiap istilah grammar langsung diberi arti, contoh: "past tense (bentuk untuk kejadian yang sudah lewat)".

Setiap koreksi berisi:
1. **Kamu bilang:** kutipan asli, bagian yang salah dicoret.
2. **Lebih tepat:** kalimat perbaikan, bagian yang berubah ditebalkan.
3. **Jenis:** Tata bahasa, Pilihan kata, atau Kesopanan.
4. **Kenapa:** 1–3 kalimat, sebab dan akibatnya pada makna.
5. **Rumus:** pola singkat, contoh `Subjek + kata kerja bentuk ke-2`.
6. **Contoh lain:** satu kalimat baru dalam konteks wawancara, beserta artinya.

Di akhir bagian bahasa, tampilkan **Pola yang sering muncul**: kesalahan dikelompokkan per jenis, jumlahnya, dan satu cara latihan untuk masing-masing.

Koreksi kategori Kesopanan ditandai lingkaran dan ditulis sebagai "saran", bukan "salah".

## 6. Data
Field dari backend: `sessionId`, `createdAt`, `targetLang`, `mode`, `isPartial`, `isEstimation`, `contentScore`, `languageScore`, `summaryId`, `topPriorities`, `pronunciationCard`, `decisionTrace`, `turnsReview[]` (`turnNumber`, `topicTitle`, `questionText`, `answerText`, `inputMode`, `evaluation.contentEval`, `evaluation.languageEval`).

Field yang **perlu ditambahkan** di backend:
- `overallScore`, `candidateName`, `schoolName`, `roleTitle`, `companyName`
- `turnsReview[].topicWeight`
- di setiap koreksi: `rulePattern`, `exampleSentence`, `exampleMeaning`

Aturan:
- Template tidak boleh menghitung atau mengarang skor.
- Field kosong disembunyikan beserta labelnya, tanpa tulisan "undefined" atau isian palsu.
- Koreksi hanya ditampilkan jika `status` = `verified`.

## 7. Susunan tiap varian
| Blok | Ringkasan | Padat | Lengkap |
|---|---|---|---|
| Kop, identitas, nilai (total, isi, bahasa) | ya | ya | ya |
| Catatan evaluator dan 3 prioritas | ya | ya | ya |
| Pola kesalahan bahasa | 3 teratas | semua | semua + cara latihan |
| Jawaban per giliran | tidak | potongan yang dikoreksi | transkrip penuh |
| Isi koreksi (nomor di bagian 5) | tidak | 1–4 | 1–6 |
| Komentar isi dan nilai per aspek | tidak | komentar singkat | lengkap |
| Pengucapan | tidak | kata prioritas | kata + catatan |
| Jejak keputusan dan privasi | 1 baris | 1 baris | bagian tersendiri |

Target estimasi: Ringkasan ±1 halaman, Padat ±2–3 halaman, Lengkap ±4–6 halaman. 
Catatan: Angka di atas adalah patokan perkiraan, bukan batas kaku. Jumlah halaman sebenarnya bersifat dinamis dan alami (fluid), menyesuaikan dengan jumlah pertanyaan terjawab (sesi penuh 6 giliran vs parsial), panjang transkrip ucapan siswa, serta banyaknya temuan koreksi. Jangan memotong atau mengecilkan font demi mengejar jumlah halaman tertentu.

## 8. Layout
Margin 16 mm. Urutan dari atas:

1. **Banner** warna `--brand`, sudut 8 px, dua kolom rata tengah vertikal. Kiri: "InterviU" (22 pt) dan "Rapor latihan wawancara kerja". Kanan, dipisah garis tipis, rata kanan: "Estimasi Latihan" dan mode sesi (atau "Wawancara belum selesai").
2. **Nama siswa** besar (21 pt), lalu identitas dalam tabel bergaris dua pasang kolom.
3. **Panel nilai** berbingkai `--brand` berisi tiga kotak sejajar: Nilai total (isian penuh `--brand`, teks putih), Isi jawaban, Bahasa (isian `--brand-soft`). Angka 30 pt dengan keterangan di bawahnya.
4. **Catatan evaluator**, PR, dan tabel pola kesalahan.
5. **Ulasan per pertanyaan.** Satu pertanyaan satu blok berbingkai, jarak antar blok 30 px.
   - Kepala blok berlatar `--brand-soft`: kotak angka besar 46 px, "Pertanyaan N: topik", lalu nilai isi, nilai bahasa, dan bobot.
   - Isi blok berurutan: Yang ditanyakan, Jawaban kamu (varian Lengkap), Komentar isi, Koreksi bahasa. Tiap koreksi punya bingkai sendiri.

Aturan cetak:
- Jawaban: transkrip 68%, catatan pinggir 32%. Coret hanya kata yang berubah.
- Jawaban suara diberi keterangan "Transkrip otomatis, bisa salah dengar".
- Kepala blok tidak boleh terpisah dari isinya, dan satu koreksi tidak boleh terpotong.
- Footer: nama siswa, ID sesi, nomor halaman.
- Tampilan awal: varian Padat.

## 9. Dilarang
Bayangan, gradasi, ikon dekoratif, emoji, grafik donat, gauge, atau radar, label huruf kapital semua, accordion, foto siswa, dan klaim "100% bebas halusinasi". Sudut membulat hanya untuk banner, panel nilai, dan blok.

## 10. Data contoh
Pakai data fiktif: 6 giliran, bahasa Inggris, minimal 8 koreksi dari ketiga jenis, dan 2 kata pengucapan. Beri tanda "data contoh" di banner.

## 11. Cek sebelum selesai
- Ketiga varian tampil benar di Print Preview A4.
- Tidak ada teks terpotong atau menabrak catatan pinggir.
- Tetap terbaca kalau dicetak hitam putih (coretan dan garis bawah, bukan hanya warna).
- Mengganti `--brand` cukup untuk mengubah warna seluruh struktur.

## 12. Kecocokan dengan lowongan (sama penting dengan bahasa)
Letakkan setelah panel nilai, sebelum catatan evaluator dan analisis bahasa.

- Tabel: kebutuhan posisi, status (Terbukti, Sebagian, Belum terlihat), bukti kutipan beserta nomor pertanyaan, dan saran. Varian Ringkasan tanpa kolom saran.
- Di tiap pertanyaan, sebelum koreksi bahasa: "Penilaian isi jawaban", "Yang perlu ditambah", dan "Contoh jawaban lebih kuat".
- Field baru: `jobFit { source, summaryId, requirements[] { name, status, turn, quote, advice } }` serta `contentEval.missing` dan `contentEval.better`.
- Kutipan bukti harus ada persis di jawaban. Jika tidak, buang buktinya.
- Contoh jawaban tidak boleh mengarang pengalaman. Bagian yang tidak diketahui ditulis dalam [kurung siku].
- Tidak ada persentase kecocokan buatan LLM.
- Tanpa lowongan, gunakan posisi target dan tulis di `source` bahwa acuannya kebutuhan umum posisi tersebut.
