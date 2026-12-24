# InterviU — Ringkasan Proyek & Spesifikasi Anatomi Rapor

> **Tujuan Dokumen:**  
> Memberikan gambaran garis besar arsitektur proyek InterviU serta rincian lengkap anatomi data rapor evaluasi. Dokumen ini dirancang sebagai panduan bagi desainer/developer untuk membuat template desain rapor (Figma, HTML/CSS, Canva, PDF) yang profesional, terstruktur, berbobot untuk juri kompetisi, dan bebas dari kesan generik (*anti-AI slop*).

---

## BAGIAN 1: Rangkuman Garis Besar Proyek InterviU

### 1.1 Latar Belakang & Masalah
Pelajar SMK dan lulusan baru (*fresh graduate*) di Indonesia yang ingin magang atau bekerja di perusahaan global menghadapi tiga kendala utama saat wawancara kerja berbahasa asing (**Inggris, Jerman, Jepang**):
1. **Tidak punya lawan latihan** yang memahami etiket wawancara profesional.
2. **Kecemasan bahasa (*speech anxiety*)** — takut salah bicara atau salah tata bahasa.
3. **Umpan balik kabur** — jika berlatih sendiri, siswa tidak tahu bagian mana dari jawaban yang lemah: apakah isi jawabannya yang kurang berbobot, atau tata bahasanya yang keliru. Tutor privat manusia mahal dan sulit diakses siswa SMK di daerah.

### 1.2 Solusi Produk: InterviU
InterviU adalah web app latihan wawancara kerja berbasis AI yang dirancang khusus untuk siswa SMK dan pencari kerja pemula Indonesia:
- **Unggah Profil / CV:** Siswa mengunggah CV atau mengisi profil keahlian SMK (disertai lowongan target, opsional).
- **Rencana Wawancara 6 Topik:** AI menyusun 6 topik wawancara terstruktur dan berbobot (Perkenalan, Proyek Teknis PKL, Pemecahan Masalah, Kolaborasi Tim, Adaptasi & Belajar Cepat, Pertanyaan Balik).
- **Simulasi Interaktif (Suara / Teks):** Pewawancara AI mengajukan pertanyaan dalam bahasa target dengan suara realistis (TTS). Siswa menjawab langsung menggunakan mikrofon (STT) atau teks.
- **Rapor Evaluasi Dua Jalur:** Setelah simulasi, sistem menghasilkan rapor terperinci yang membedah jawaban siswa dalam dua jalur mandiri: **Jalur Isi** dan **Jalur Bahasa**.

### 1.3 Nilai Jual Unik & Keunggulan Kompetisi (IDN International Festival 2026)
Sebagai produk untuk kompetisi Web Design & Development, InterviU memiliki pilar arsitektur yang kuat dan beretika:

| Pilar | Mengapa Ini Berbeda & Tidak "Slop"? | Implementasi Teknis |
|---|---|---|
| **Penilaian Dua Jalur Terpisah** | Evaluasi tidak mencampuradukkan kemampuan teknis dan kemampuan bahasa. Jawaban dengan bahasa sederhana tapi solusi teknisnya brilian tetap dihargai tinggi di Jalur Isi. | Jalur Isi menilai relevansi dan metode STAR; Jalur Bahasa menilai tenses, kosakata, dan etiket. |
| **Skor Dihitung di Kode (Bukan LLM)** | Angka skor 0–100 **TIDAK PERNAH** berasal dari halusinasi prompt LLM. Kode menghitungnya secara matematis dan deterministik dari rubrik aspek. | Algoritma di `lib/scoring/calculator.ts` menggunakan bobot topik dan rata-rata aspek. |
| **Koreksi Kutipan Anti-Halusinasi** | AI dilarang mengoreksi kata yang tidak pernah diucapkan user. Setiap saran perbaikan wajib lolos verifikasi pencocokan teks asli (*verbatim quote check*). | Mesin verifikasi di `lib/verification/quote.ts`; koreksi yang tidak ada di transkrip otomatis dibuang (*dropped*). |
| **Transparansi Jejak Keputusan** | Juri dan siswa dapat melihat bagaimana rapor dirakit (berapa giliran dinilai, berapa koreksi valid vs dibuang, pembaruan profil). | Disediakan melalui blok `decisionTrace` di setiap rapor. |
| **Privasi & Keamanan Ketat** | Rekaman suara **tidak pernah disimpan** di server atau database. Suara hanya diproses di memori RAM untuk STT lalu langsung dibuang. | Zero audio storage policy; database hanya mencatat teks transkrip dan metadata. |
| **Retensi Antar Sesi** | Sistem mencatat pola kesalahan tata bahasa yang berulang ke profil siswa (*Personal Language Notes*) untuk diingatkan pada sesi latihan berikutnya. | Modul `language_notes` menyinkronkan kelemahan berulang antar sesi. |

---

## BAGIAN 2: Anatomi Lengkap Rapor Evaluasi (Report Anatomy)

Rapor evaluasi terdiri dari 5 blok informasi utama. Setiap blok memiliki fungsi psikologis dan edukatif bagi siswa.

```text
┌────────────────────────────────────────────────────────────────────────┐
│ 1. HEADER & KARTU SKOR UTAMA                                           │
│    • Identitas Siswa, Posisi Target, Bahasa, Mode, Tanggal             │
│    • Skor Keseluruhan (Overall) + Estimasi Badge                       │
│    • Skor Jalur Isi (Content) vs Skor Jalur Bahasa (Language)          │
├────────────────────────────────────────────────────────────────────────┤
│ 2. KESIMPULAN EVALUATOR & REKOMENDASI PRIORITAS                       │
│    • Rangkuman Naratif (Kekuatan & Kelemahan Utama)                    │
│    • 2 - 3 Poin Prioritas Latihan Berikutnya (Actionable Next Steps)  │
├────────────────────────────────────────────────────────────────────────┤
│ 3. KARTU PENGUCAPAN PENDAMPING (PRONUNCIATION CARD)                    │
│    • 3 - 5 Kata Prioritas yang Perlu Dilatih (Akurasi & Status)        │
│    • Catatan Fonetik / Artikulasi                                      │
├────────────────────────────────────────────────────────────────────────┤
│ 4. ULASAN MENDALAM PER GILIRAN (TURNS REVIEW 1 - 6)                    │
│    Per Pertanyaan:                                                     │
│    • Nomor Giliran, Judul Topik, Bobot Topik (%)                       │
│    • Teks Pertanyaan Pewawancara                                       │
│    • Transkripsi Jawaban Suara Asli Siswa                              │
│    • Ulasan Kualitas Isi (Feedback Relevansi & Solusi)                 │
│    • Kotak Koreksi Tata Bahasa (Kutipan Asli → Saran → Penjelasan ID)  │
├────────────────────────────────────────────────────────────────────────┤
│ 5. JEJAK KEPUTUSAN & TRANSPARANSI SISTEM                               │
│    • Metrik Audit: Total Giliran, Koreksi Lolos vs Ditolak             │
│    • Catatan Metodologi & Legalitas Privasi (Tanpa Penyimpanan Audio)  │
└────────────────────────────────────────────────────────────────────────┘
```

---

## BAGIAN 3: Rincian Data Per Komponen Rapor

Berikut adalah rincian setiap elemen data, tipe data, sumber nilai, dan panduan visualnya:

### 3.1 Blok 1: Profil Sesi & Kartu Skor Utama

| Field Data | Tipe Data | Contoh Nilai | Fungsi & Penjelasan Desain |
|---|---|---|---|
| `candidateName` | String | `"Budi Lastiastono"` | Nama siswa yang diuji. |
| `schoolName` | String | `"SMKN 1 Cibinong (SIJA)"` | Latar belakang sekolah / jurusan kejuruan. |
| `roleTitle` | String | `"Frontend Developer Intern"` | Posisi pekerjaan yang dilamar dalam simulasi. |
| `companyName` | String | `"PT Contoh Global"` | Nama perusahaan target. |
| `targetLang` | Enum | `"en-US"`, `"de-DE"`, `"ja-JP"` | Bahasa wawancara yang digunakan. |
| `mode` | Enum | `"practice"` / `"simulation"` | Mode latihan (dengan tips) atau simulasi murni. |
| `isPartial` | Boolean | `false` | Menandai apakah wawancara selesai 6 giliran atau berhenti di tengah jalan. |
| `overallScore` | Number (0–100) | `75` | Rata-rata terbobot sesi (gabungan Isi & Bahasa). Tampilkan besar dengan label *"Estimasi Latihan"*. |
| `contentScore` | Number (0–100) | `78` | Skor kemampuan teknis dan relevansi jawaban terhadap pertanyaan. |
| `languageScore` | Number (0–100) | `71` | Skor penguasaan tata bahasa, kosakata, dan etiket kesopanan. |

> **Panduan Anti-Slop Visual:**  
> Hindari membuat satu angka bulat raksasa tanpa konteks. Tampilkan **3 kartu skor berdampingan**: Total (Primer), Isi (Aksen Biru/Hijau), dan Bahasa (Aksen Oranye/Kuning), lengkap dengan label keterangan di bawah angka.

---

### 3.2 Blok 2: Ulasan Naratif & Prioritas Tindakan

| Field Data | Tipe Data | Contoh Nilai | Fungsi & Penjelasan Desain |
|---|---|---|---|
| `summaryId` | String (ID) | *"Jawabanmu sudah memuat perkenalan dan minat teknis yang baik. Namun alasan melamar posisi ini belum disebutkan..."* | Paragraf evaluasi ramah dalam Bahasa Indonesia yang merangkum keseluruhan performa siswa. |
| `topPriorities` | Array of String (2–3 poin) | `["Jelaskan alasan memilih peran ini dengan menghubungkan minat koding.", "Gunakan past tense saat menceritakan pengalaman lampau."]` | Rekomendasi aksi nyata berpoin nomor. Siswa langsung tahu apa yang harus diubah di latihan berikutnya. |

> **Prinsip Pedagogis:**  
> Ulasan selalu mengedepankan kalimat apresiasi terlebih dahulu sebelum menyebutkan kelemahan, agar siswa SMK termotivasi dan tidak patah semangat.

---

### 3.3 Blok 3: Kartu Pengucapan Pendamping (*Pronunciation Card*)

| Field Data | Tipe Data | Contoh Nilai | Fungsi & Penjelasan Desain |
|---|---|---|---|
| `available` | Boolean | `true` (jika input suara) | Status apakah fitur analisis suara aktif. |
| `priorityWords` | Array of Object | `[ { word: "project", accuracyScore: 62, status: "needs_practice" } ]` | Maksimal 3–5 kata dengan nilai artikulasi terendah yang sering keliru diucapkan. |
| `noteId` | String (ID) | *"Perhatikan penekanan suku kata pertama pada kata 'project'."* | Panduan artikulasi singkat berbahasa Indonesia. |

> **Prinsip Kejujuran Produk:**  
> Pengucapan bersifat **pendamping** (tidak mengurangi skor kelulusan utama). Ini membuktikan pada juri bahwa sistem menghargai substansi jawaban di atas aksen penutur asli (*accent inclusivity*).

---

### 3.4 Blok 4: Ulasan Mendalam per Giliran (*Turn Reviews*)

Setiap pertanyaan wawancara (giliran 1 sampai 6) memiliki kartu detail:

| Field Data | Tipe Data | Contoh Nilai | Penjelasan |
|---|---|---|---|
| `turnNumber` | Number | `1` sampai `6` | Urutan pertanyaan. |
| `topicTitle` | String | `"Proyek Teknis Utama"` | Kategori pertanyaan (Perkenalan, Proyek, Problem Solving, dll). |
| `topicWeight` | Number | `0.20` (20%) | Bobot pengaruh giliran ini terhadap nilai akhir rapor. |
| `questionText` | String | *"Tell me about the dashboard you built..."* | Pertanyaan pewawancara dalam bahasa asing target. |
| `answerText` | String | *"During my internship, I work on dashboard..."* | Transkripsi suara asli atau teks yang dimasukkan siswa. |
| `contentFeedback` | String (ID) | *"Komponen teknis disebut dengan jelas. Tambahkan tantangan dan metrik hasil."* | Umpan balik spesifik untuk substansi jawaban ini. |
| `verifiedCorrections` | Array of Object | *(Lihat tabel koreksi di bawah)* | Koreksi tata bahasa yang terbukti ada di ucapan siswa. |

#### Sub-komponen: Kartu Koreksi Tata Bahasa (*Grammar Correction Item*)
Setiap koreksi memiliki struktur 3 baris:
1. **Kutipan Asli (`originalQuote`):** Kalimat persis yang dikatakan siswa (diberi garis coret atau warna merah pudar).  
   *Contoh:* `"I work on an internal dashboard"`
2. **Saran Perbaikan (`suggestedFix`):** Kalimat yang seharusnya digunakan (diberi warna hijau segar atau cetak tebal).  
   *Contoh:* `"I worked on an internal dashboard"`
3. **Penjelasan Edukatif (`explanationId`):** Penjelasan tata bahasa dalam Bahasa Indonesia yang mudah dipahami anak SMK.  
   *Contoh:* `"Karena proyek PKL tersebut sudah selesai di masa lampau, gunakan bentuk past tense 'worked'."`

---

### 3.5 Blok 5: Jejak Keputusan (*Decision Trace*) & Transparansi Sistem

Blok ini adalah senjata utama untuk memikat juri kompetisi (membuktikan transparansi dan ketiadaan halusinasi AI):

| Field Metrik | Nilai | Arti untuk Juri & Pengguna |
|---|---|---|
| `turnsEvaluated` | `6` | Jumlah giliran wawancara yang berhasil dianalisis penuh. |
| `verifiedCorrectionsCount` | `6` | Jumlah saran perbaikan yang 100% cocok dengan rekaman kata siswa. |
| `droppedCorrectionsCount` | `0` | Jumlah koreksi halusinasi AI yang otomatis dibuang oleh kode sebelum sampai ke siswa. |
| `notesUpdatedCount` | `3` | Jumlah catatan kelemahan bahasa yang otomatis disimpan ke profil siswa untuk sesi berikutnya. |

---

## BAGIAN 4: Panduan Desain & Tata Letak Template (Anti-Slop Guidelines)

Agar template yang kamu buat (baik versi web maupun dokumen PDF yang dapat diunduh) tampil berkelas dunia:

### 4.1 Hierarki Visual & Layout
1. **Header Bersih & Bernapas:**
   - Gunakan logo InterviU di kiri atas, status dokumen di kanan atas (*"Rapor Simulasi Resmi"* / *"Mode Latihan"*).
   - Tampilkan kartu identitas siswa dalam *subtle container* (border tipis, background netral lembut `#F8FAFC`).
2. **Bento Grid / 3-Card Layout untuk Skor:**
   - **Skor Total:** Container biru navy (`#0F172A` atau `#1E40AF`) dengan angka putih tebal.
   - **Skor Isi:** Container hijau mint lembut (`#F0FDF4` border `#86EFAC`) dengan aksen hijau gelap (`#166534`).
   - **Skor Bahasa:** Container amber lembut (`#FFFBEB` border `#FDE68A`) dengan aksen cokelat keemasan (`#92400E`).
3. **Callout Box untuk Ulasan Evaluator:**
   - Gunakan kartu lebar dengan aksen garis vertikal di sebelah kiri (*left border highlight* 4px) untuk kesimpulan naratif.
   - Poin prioritas perbaikan menggunakan badge nomor bulat (`[1]`, `[2]`, `[3]`).
4. **Accordion / Split-Panel untuk Giliran Pertanyaan:**
   - Bagian atas kartu pertanyaan: Tampilkan pertanyaan pewawancara dalam *bubble* abu-abu terang, dan transkrip suara siswa dalam *bubble* putih berbingkai rapi.
   - Bagian bawah: Bagi dua kolom (*split view*): Kolom Kiri = Evaluasi Isi; Kolom Kanan = Koreksi Tata Bahasa.

### 4.2 Palet Warna Rekomendasi

| Token Warna | Hex Code | Peruntukan di Rapor |
|---|---|---|
| **Primary Navy** | `#0F2942` | Judul utama, border formal, kartu skor total. |
| **Accent Electric** | `#2563EB` | Tautan, nomor giliran, badge mode latihan. |
| **Success Emerald** | `#059669` | Saran perbaikan benar, status skor bagus, ikon centang. |
| **Warning Amber** | `#D97706` | Poin latihan prioritas, kata yang perlu dilatih ulang. |
| **Critical Rose** | `#DC2626` | Kutipan asli yang salah, badge kesalahan tata bahasa. |
| **Neutral Canvas** | `#F8FAFC` | Latar belakang kartu dan container sekunder. |
| **Text Primary** | `#1E293B` | Teks bacaan utama (kontras tinggi, mudah dibaca). |
| **Text Muted** | `#64748B` | Label metrik, keterangan tanggal, disclaimer catatan. |

### 4.4 Fleksibilitas Panjang Halaman (Fluid & Content-Driven Pagination)
- **Halaman Bukan Batasan Kaku:**  
  Patokan jumlah halaman (misalnya Ringkasan ~1 halaman, Padat ~2–3 halaman, Lengkap ~4–5 halaman) adalah **estimasi acuan semata**, bukan batas kaku.
- **Panjang Halaman Dinamis:**  
  Jumlah halaman nyata akan menyesuaikan secara alami (*fluid*) tergantung pada:
  1. Jumlah giliran yang terjawab (sesi penuh 6 giliran vs sesi parsial 1–3 giliran).
  2. Panjang kalimat jawaban kandidat dan durasi rekaman suara.
  3. Banyaknya temuan koreksi tata bahasa dan kedalaman ulasan evaluator.
- **Aturan Pembagian Halaman Otomatis (CSS Print):**  
  Setiap blok pertanyaan (`.turn-block`) dan kartu koreksi (`.correction-card`) wajib memakai properti `page-break-inside: avoid;` dan `break-inside: avoid;`. Dengan demikian, browser/PDF generator akan memotong halaman hanya di antara blok-blok pertanyaan, tanpa membelah satu pertanyaan atau kartu koreksi di tengah jalan.

---

## BAGIAN 5: Contoh Skema Data JSON Asli (`ReportDTO`)

Jika kamu ingin mendesain template berbasis data dinamis atau membuat generator HTML/PDF, ini adalah bentuk struktur data JSON yang disediakan oleh endpoint backend InterviU (`GET /api/sessions/:id/report`):

```json
{
  "sessionId": "4a71383b-9e45-4df7-805c-59bc388f8d9b",
  "status": "completed",
  "isPartial": false,
  "isEstimation": true,
  "targetLang": "en-US",
  "mode": "practice",
  "contentScore": 75,
  "languageScore": 68,
  "summaryId": "Kamu telah memperkenalkan diri dan menyebut latar belakang kejuruan dengan baik. Tingkatkan penjelasan dampak hasil proyek dan ketepatan past tense pada pengalaman lampau.",
  "topPriorities": [
    "Sebutkan alasan spesifik melamar posisi ini dengan menghubungkan keterampilan SIJA.",
    "Gunakan tenses lampau yang konsisten saat menceritakan pengalaman PKL di masa lalu.",
    "Perbaiki pilihan kata teknis agar tidak tertukar antara 'major' dan 'majority'."
  ],
  "pronunciationCard": {
    "available": true,
    "priorityWords": [
      { "word": "networking", "accuracyScore": 65, "status": "needs_practice" },
      { "word": "application", "accuracyScore": 70, "status": "needs_practice" }
    ],
    "noteId": "Latihlah penekanan suku kata pada istilah-istilah jaringan dan aplikasi komputer."
  },
  "decisionTrace": {
    "turnsEvaluated": 6,
    "verifiedCorrectionsCount": 6,
    "droppedCorrectionsCount": 0,
    "notesUpdatedCount": 3
  },
  "turnsReview": [
    {
      "turnNumber": 1,
      "topicTitle": "Perkenalan & Motivasi",
      "questionText": "Could you briefly introduce yourself and tell me why you're interested in this role?",
      "answerText": "okay my name is Budilastia Stono I recently graduated from SMKG to Chibinong my majority is system information networking and application...",
      "inputMode": "voice",
      "evaluation": {
        "contentEval": {
          "score": 70,
          "feedbackId": "Penyebutan nama dan jurusan sudah jelas. Tambahkan alasan ketertarikan pada perusahaan.",
          "aspects": [
            { "key": "relevance", "label": "Relevansi", "score": 75 },
            { "key": "depth", "label": "Kedalaman Fakta", "score": 65 }
          ]
        },
        "languageEval": {
          "score": 65,
          "aspects": [
            { "key": "grammar", "label": "Tata Bahasa", "score": 60 },
            { "key": "vocabulary", "label": "Kosakata", "score": 70 }
          ],
          "corrections": [
            {
              "id": "c1",
              "category": "etiquette",
              "originalQuote": "okay",
              "suggestedFix": "Hello,",
              "explanationId": "Gunakan sapaan resmi seperti 'Hello' untuk situasi wawancara kerja.",
              "status": "verified"
            },
            {
              "id": "c2",
              "category": "vocabulary",
              "originalQuote": "my majority is system information networking and application",
              "suggestedFix": "My major is in Information Systems, Networking, and Applications",
              "explanationId": "Gunakan kata 'major' untuk merujuk pada bidang studi/jurusan.",
              "status": "verified"
            }
          ]
        }
      }
    }
  ],
  "createdAt": "2026-12-17T07:30:00.000Z"
}
```

---

## BAGIAN 6: Kesimpulan & Langkah Eksekusi

Dengan dokumen spesifikasi ini, kamu sekarang memiliki:
1. **Gambaran utuh proyek** untuk proposal lomba maupun panduan desain.
2. **Struktur data rapor yang baku** sehingga template yang kamu rancang di tempat lain (Figma, Canva, atau template HTML) dijamin presisi dan cocok 100% dengan backend.
3. **Standar anti-slop** yang membedakan proyek ini dari sekadar demo pembungkus (*wrapper*) AI biasa.

Saat kamu sudah selesai merancang layout atau template barunya, kita bisa langsung pasangkan struktur tersebut ke generator PDF dan halaman web Next.js!
