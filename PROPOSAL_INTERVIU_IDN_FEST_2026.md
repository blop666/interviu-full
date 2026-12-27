# Proposal Karya — InterviU

> **Kompetisi:** Web Design and Development Competition — IDN International Festival 2026  
> **Tema:** *Young Innovators, Global Explorers*  
> **Fokus subtema:** Language  
> **Status:** Draf bahan proposal Final Submission  
> **Versi:** 2.4 — 27 Desember 2026
> **Pembaruan terakhir:** sinkronisasi dokumentasi setelah commit `7cac753` —
> motion seluruh section landing, fallback visible, requirement PRD, feedback proses
> CV, dan perapian status analisis di Ruang Wawancara dicatat.

---

## Catatan Penggunaan Dokumen

Dokumen ini adalah bahan isi proposal dalam format Markdown. Isinya dapat dipindahkan
ke layout proposal PDF dan dilengkapi dengan screenshot aktual, identitas tim, URL,
serta data pengujian final.

Proposal ini mengajukan **InterviU**, bukan Explorer Passport. Berdasarkan klarifikasi
tim kepada panitia, peserta boleh mengajukan karya yang berbeda dari contoh atau brief
Explorer Passport dan fitur-fitur di brief tersebut tidak wajib diimplementasikan.
Explorer Passport tetap dicantumkan sebagai konteks brief yang tersedia di berkas
lomba, bukan sebagai nama produk atau requirement yang harus ditiru.

Semua placeholder berikut harus diisi sebelum PDF final dibuat:

- `[ISI]` — data belum tersedia;
- `[VERIFIKASI]` — perlu dicek pada deployment atau dokumen final;
- `[TAMBAHKAN SCREENSHOT]` — perlu diganti dengan gambar aktual.

---

# 1. Cover dan Ringkasan

## 1.1 Identitas Karya

| Item | Isi |
|---|---|
| Nama produk | **InterviU** |
| Tagline | **Berlatih wawancara global, memahami langkah perbaikannya.** |
| Nama tim | **[ISI — nama tim resmi]** |
| Ketua tim | **[ISI — nama lengkap ketua]** |
| Anggota tim | **[ISI — nama lengkap seluruh anggota]** |
| Asal sekolah | **[ISI — nama sekolah]** |
| Guru pendamping | **[ISI — nama guru / Tidak ada]** |
| Subtema | **Language** |
| Repository | **https://github.com/blop666/interviu-full** |
| Live URL | **[ISI — URL website yang sudah di-deploy]** |
| Video pitching | **[ISI — URL YouTube publik, maksimal 5 menit]** |

## 1.2 Ringkasan Eksekutif

InterviU adalah aplikasi web latihan wawancara kerja dalam bahasa Inggris, Jerman,
dan Jepang untuk siswa SMK serta lulusan baru Indonesia. Pengguna memasukkan CV dan,
bila tersedia, informasi lowongan yang dituju. InterviU kemudian membantu memahami
profil pengguna, menyusun rencana wawancara, memberikan enam pertanyaan, dan
menyajikan laporan perbaikan setelah sesi selesai.

Fokus utama InterviU adalah membantu pengguna berkomunikasi dalam bahasa asing dengan
lebih percaya diri. Umpan balik dibagi menjadi dua jalur: **Isi**, yaitu kualitas
substansi jawaban, dan **Bahasa**, yaitu tata bahasa, kosakata, kewajaran ungkapan,
serta etiket profesional. Koreksi bahasa dilengkapi kutipan dari jawaban asli dan
hanya ditampilkan setelah kutipan tersebut diverifikasi oleh kode.

InterviU memanfaatkan AI secara nyata untuk mengekstrak profil CV, menganalisis
lowongan, menyusun pertanyaan, serta menghasilkan umpan balik terstruktur. Namun,
skor akhir tidak diserahkan begitu saja kepada AI. Agregasi skor, bobot, dan verifikasi
koreksi dilakukan oleh kode agar hasil latihan lebih transparan dan dapat diperiksa.

Produk ini menggabungkan subtema **Language** melalui latihan tiga bahasa, penjelasan
Bahasa Indonesia, briefing etiket lintas budaya, dan catatan kelemahan bahasa lintas
sesi. Teknologi web, desain responsif, fallback teks, serta pengelolaan privasi
mendukung pengalaman pengguna yang dapat diakses oleh pelajar dengan perangkat dan
kesiapan belajar yang berbeda.

Pengalaman asinkron juga dibuat eksplisit. Saat CV sedang dibaca dan disusun menjadi
profil, pengguna melihat spinner, progress indicator, dan pesan status bahwa profil
sedang diproses serta disimpan. Saat jawaban dianalisis di Ruang Wawancara, indikator
status berada di area subtitle pertanyaan agar tidak menutupi panggung atau bertumpuk
dengan komponen Visi.

---

# 2. Deskripsi Karya dan Latar Belakang

## 2.1 Latar Belakang

Pelajar SMK dan lulusan baru Indonesia semakin sering berhadapan dengan lingkungan
belajar, magang, dan kerja yang menggunakan bahasa asing. Mereka dapat menargetkan
perusahaan multinasional, program magang internasional, atau posisi yang membutuhkan
komunikasi dengan kolega dari negara lain.

Dalam proses persiapan wawancara, terdapat tiga masalah utama:

1. **Tidak memiliki lawan latihan yang tersedia kapan saja.** Latihan bersama guru,
   teman, atau tutor tidak selalu mudah dijadwalkan.
2. **Takut melakukan kesalahan saat menggunakan bahasa asing.** Pengguna sering tahu
   bahwa jawabannya belum optimal, tetapi tidak tahu bagian yang perlu diperbaiki.
3. **Umpan balik yang terlalu umum sulit dipercaya.** Saran tanpa bukti kutipan,
   alasan, atau konteks tidak cukup membantu pengguna belajar secara mandiri.

InterviU dirancang sebagai lawan latihan yang sabar. Aplikasi tidak hanya memberikan
pertanyaan, tetapi juga menghubungkan pertanyaan dengan CV dan lowongan, memberi
umpan balik Isi dan Bahasa secara terpisah, serta menyimpan pola kelemahan bahasa yang
berulang agar latihan selanjutnya lebih relevan.

## 2.2 Konteks Tema dan Subtema

### Tema: Young Innovators, Global Explorers

InterviU mewujudkan tema tersebut dengan membantu generasi muda mengeksplorasi
kesempatan belajar dan kerja lintas bahasa serta budaya. Pengguna tidak hanya
menghafal jawaban, tetapi berlatih menjelaskan pengalaman, keahlian, dan tujuan
profesional dalam konteks global.

### Subtema: Language

InterviU memilih subtema **Language** karena inti masalah dan solusi berada pada
komunikasi lintas bahasa. Implementasinya terlihat melalui:

- latihan wawancara dalam Bahasa Inggris, Jerman, dan Jepang;
- evaluasi bahasa yang terpisah dari evaluasi isi;
- koreksi tata bahasa, kosakata, kewajaran, dan etiket;
- penjelasan umpan balik dalam Bahasa Indonesia;
- briefing mengenai etiket budaya bahasa target;
- catatan bahasa pribadi untuk kelemahan berulang;
- mode teks bagi pengguna yang belum siap atau tidak dapat memakai mikrofon.

### Hubungan dengan Technology

Technology menjadi fondasi implementasi, bukan fokus subtema utama. InterviU memakai
Next.js, React, TypeScript, API terstruktur, database PostgreSQL, adapter provider AI,
validasi schema, dan pengujian otomatis untuk membuat layanan latihan yang fungsional.

### Hubungan dengan Leadership

InterviU tidak mengklaim sebagai platform komunitas atau leaderboard. Kontribusinya
terhadap Leadership berada pada pengembangan kepercayaan diri, komunikasi profesional,
dan kesiapan pengguna untuk mengambil peluang global.

## 2.3 Posisi terhadap Explorer Passport

Explorer Passport adalah brief/studi kasus yang tercantum pada berkas lomba dan
menggambarkan platform misi untuk Young Explorers Network. Brief tersebut menjadi
salah satu konteks yang dapat dipelajari peserta. Berdasarkan klarifikasi panitia,
peserta boleh mengembangkan solusi berbeda dan tidak diwajibkan menyalin produk,
nama, atau fitur Explorer Passport.

InterviU memilih masalah lain yang masih relevan dengan tema besar dan subtema
Language: kesiapan komunikasi profesional lintas bahasa bagi siswa SMK dan lulusan
baru. Karena itu, InterviU tidak perlu memiliki misi, paspor digital, stempel, atau
papan peringkat Explorer Passport.

---

# 3. Tujuan dan Manfaat

## 3.1 Tujuan Produk

1. Menyediakan lawan latihan wawancara yang dapat digunakan secara mandiri.
2. Membantu pengguna berlatih dalam bahasa Inggris, Jerman, atau Jepang.
3. Menghubungkan latihan dengan fakta pada CV dan kebutuhan lowongan.
4. Memberikan umpan balik yang terpisah antara Isi dan Bahasa.
5. Menyediakan koreksi yang memiliki bukti kutipan dari jawaban asli.
6. Membantu pengguna memahami etiket komunikasi profesional lintas budaya.
7. Menyediakan fallback teks ketika suara, mikrofon, jaringan, atau provider tidak
   tersedia.
8. Menjaga privasi dan memberi kendali pengguna atas data pribadi.

## 3.2 Manfaat bagi Pengguna

| Pengguna | Manfaat |
|---|---|
| Siswa SMK | Dapat berlatih wawancara mandiri tanpa selalu membutuhkan tutor |
| Lulusan baru | Mendapat pertanyaan yang terkait dengan CV dan lowongan |
| Pembelajar bahasa | Mengetahui perbedaan kelemahan Isi dan Bahasa |
| Pengguna pemula | Mendapat penjelasan dalam Bahasa Indonesia dan mode teks |
| Pengguna multibahasa | Berlatih dalam tiga bahasa dengan konteks budaya |
| Guru/pendamping | Dapat melihat Sesi Contoh tanpa login |
| Juri lomba | Dapat mencoba demo statis tanpa bergantung pada kuota AI |

## 3.3 Batasan Produk

InterviU adalah alat latihan, bukan tes resmi kemampuan bahasa. Skor tidak menyatakan
kesetaraan dengan CEFR, JLPT, atau sertifikasi lain. Produk tidak menilai kepribadian,
usia, gender, suku, aksen, atau demografi. Saran arah karier juga merupakan saran
sederhana berbasis CV, bukan tes bakat atau jaminan pekerjaan.

---

# 4. Target Pengguna dan User Journey

## 4.1 Persona Utama

### Rani — Siswi SMK

Rani berusia 17 tahun dan ingin mengikuti magang di perusahaan yang menggunakan
Bahasa Inggris atau Jepang. Ia memakai ponsel, belum percaya diri berbicara, dan
membutuhkan suasana latihan yang aman, umpan balik Bahasa Indonesia, serta mode teks
ketika belum siap mengaktifkan mikrofon.

### Dika — Lulusan Baru

Dika berusia 22 tahun dan menargetkan perusahaan berbahasa Jerman. Ia membutuhkan
pertanyaan relevan dengan CV, latihan register formal, briefing etiket, dan catatan
kelemahan bahasa yang dapat dilihat kembali pada sesi berikutnya.

### Guru atau Pendamping

Guru dapat menggunakan Sesi Contoh untuk melihat bentuk keluaran InterviU tanpa login,
tanpa memasukkan data pribadi, dan tanpa memanggil provider AI.

## 4.2 Perjalanan Pengguna Utama

```text
Landing
  → Daftar / Masuk
  → Persetujuan privasi dan penggunaan AI
  → Beranda
  → Setup: unggah CV atau tempel teks
  → Tambahkan lowongan melalui teks atau link (opsional)
  → Pahami: periksa profil, lowongan, kecocokan, dan rencana
  → Briefing: pilih bahasa, level, mode, dan lihat etiket budaya
  → Ruang Wawancara: enam giliran teks atau suara
  → Evaluasi: jalur Isi dan Bahasa
  → Laporan: skor, koreksi, prioritas, dan Jejak Keputusan
  → Review per jawaban / Riwayat / Catatan Bahasa
```

Pada titik yang membutuhkan waktu tunggu, UI memberi umpan balik yang terlihat:
ekstraksi CV menampilkan spinner dan progress bar; generasi rekomendasi menampilkan
trace tahapan AI; sedangkan analisis jawaban menampilkan status ringkas di kartu
pertanyaan tanpa membuat indikator ganda di bawah maskot.

## 4.3 Cabang dan Fallback

| Kondisi | Perilaku InterviU |
|---|---|
| Tidak ada lowongan | Pengguna dapat memakai Arah Karier berbasis CV |
| Link lowongan gagal dibaca | Pengguna dapat menempelkan teks lowongan |
| CV gagal diekstrak | Pengguna dapat menempelkan teks CV |
| Mikrofon ditolak | Pengguna tetap dapat melanjutkan dengan mode teks |
| STT/TTS gagal | Sesi tidak dibatalkan; sistem memberi jalur teks |
| Evaluasi gagal | Status ditampilkan jujur dan tersedia opsi retry |
| Sesi terputus | State sesi dapat dilanjutkan sesuai status |
| Sesi dihentikan setelah ada jawaban | Sistem dapat membuat laporan parsial |
| Kuota/provider tidak tersedia | Sesi Contoh menjadi jalur demo alternatif |

---

# 5. Fitur Utama

## 5.1 Persiapan Profil dan Konteks

### Unggah dan Ekstraksi CV

Pengguna dapat mengunggah CV PDF, DOCX, atau teks. Sistem mengekstrak teks yang
diperlukan dan menyusun profil terstruktur. Jika ekstraksi gagal, pengguna dapat
menempelkan teks CV secara manual.

### Analisis Lowongan

Pengguna dapat menempelkan deskripsi lowongan atau memasukkan link lowongan publik.
Sistem membantu mengambil judul peran, nama perusahaan jika tersedia, persyaratan,
dan bahasa yang terdeteksi. Link diproses melalui batas fetch dan perlindungan SSRF.
Karena hasil fetch bergantung pada halaman sumber dan konfigurasi deployment, tempel
teks lowongan tetap menjadi fallback yang direkomendasikan.

### Review Profil

Pengguna dapat memeriksa, mengedit, dan mengonfirmasi profil hasil ekstraksi sebelum
profil tersebut dipakai untuk menyusun rencana wawancara.

Saat profil belum tersedia tetapi CV sudah tersimpan, halaman Arah Karier otomatis
memulai ekstraksi profil. Kartu proses menjelaskan bahwa CV sedang dibaca, dirapikan,
dan disimpan; spinner, titik aktif, serta progress bar memberi tanda bahwa aplikasi
tidak sedang diam. Maskot pada panel cara kerja ikut berpindah ke state `thinking`.

## 5.2 Rencana dan Briefing

InterviU menyusun rencana wawancara dengan enam topik berbobot berdasarkan profil,
lowongan, bahasa target, dan catatan bahasa. Pengguna dapat melihat kecocokan CV dan
lowongan serta Jejak Keputusan yang menjelaskan fakta dan alasan yang digunakan agent.

Briefing sebelum sesi berisi etiket budaya, contoh frasa pembuka/penutup, dan pilihan
mode. Bahasa target yang tersedia di kontrak produk adalah:

- Bahasa Inggris (`en-US`);
- Bahasa Jerman (`de-DE`);
- Bahasa Jepang (`ja-JP`).

## 5.3 Ruang Wawancara

Pengguna menjalani enam giliran wawancara. Pertanyaan dapat menyesuaikan konteks
profil dan jawaban sebelumnya. Tersedia dua mode:

- **Simulasi:** umpan balik utama ditampilkan setelah sesi selesai;
- **Latihan:** pengguna dapat menerima bantuan/umpan balik lebih dekat dengan proses
  latihan.

Di panggung Ruang Wawancara, pertanyaan tampil sebagai kartu subtitle utama di bawah
Visi. Kartu yang sama menampilkan status pembacaan pertanyaan, giliran pengguna, atau
analisis jawaban dengan spinner kecil. Indikator analisis tidak diduplikasi sebagai
badge terpisah di bawah maskot, sehingga tetap terbaca pada layar sempit tanpa
menimpa kartu pertanyaan.

Jawaban teks merupakan jalur utama yang dapat dipakai di semua kondisi. Jalur suara
tersedia bila browser, provider, konfigurasi, dan kuota mendukungnya.

## 5.4 Evaluasi Dua Jalur

### Jalur Isi

Mengevaluasi kualitas substansi jawaban, seperti relevansi, kedalaman, struktur, dan
bukti sesuai rubrik produk.

### Jalur Bahasa

Mengevaluasi tata bahasa, kosakata, kewajaran ungkapan, dan etiket komunikasi.
Penjelasan diberikan dalam Bahasa Indonesia agar mudah dipahami.

### Skor di Kode

LLM menghasilkan keluaran terstruktur sesuai schema, tetapi agregasi skor, pembobotan,
dan normalisasi dilakukan oleh fungsi scoring di kode. Skor selalu diberi konteks
sebagai estimasi latihan.

### Koreksi Terverifikasi

Setiap koreksi berisi kutipan asli, saran perbaikan, dan penjelasan. Kode melakukan
verifikasi bahwa kutipan benar-benar terdapat pada jawaban pengguna. Koreksi yang
tidak terbukti tidak ditampilkan sebagai koreksi valid.

## 5.5 Laporan dan Memori Bahasa

Laporan akhir berisi skor Isi dan Bahasa, ringkasan, prioritas perbaikan, Jejak
Keputusan, serta review per jawaban. Sesi yang dihentikan setelah minimal satu
jawaban dapat menghasilkan laporan parsial.

Kelemahan bahasa yang berulang dapat masuk ke Catatan Bahasa Pribadi. Catatan ini
digunakan untuk membuat sesi berikutnya lebih relevan tanpa mengklaim diagnosis atau
sertifikasi kemampuan bahasa.

## 5.6 Fitur Suara

| Fitur | Penjelasan status |
|---|---|
| STT | Rantai provider Groq Whisper dan Azure fallback bila terkonfigurasi |
| TTS | Rantai Azure Neural dan Edge TTS fallback bila terkonfigurasi |
| Audio pengguna | Diproses di memori dan tidak disimpan sebagai file/rekaman |
| Pronunciation Assessment | Kondisional dan hanya `en-US`; `de-DE`/`ja-JP` serta konfigurasi yang tidak aktif ditampilkan sebagai `not_available` |
| Fallback | Mode teks tetap tersedia jika speech gagal |
| Sinkron level suara maskot | Belum diklaim sebagai fitur selesai tanpa verifikasi end-to-end |

InterviU tidak mengklaim bahwa pronunciation tersedia penuh untuk semua bahasa, audio
pengguna dapat diputar ulang, atau maskot melakukan sinkronisasi fonem/sinkron bibir.
Pada konfigurasi saat ini, pronunciation assessment bergantung pada Azure Speech dan
tidak boleh dipresentasikan sebagai skor untuk bahasa Jerman atau Jepang.

## 5.7 Sesi Contoh untuk Juri

Sesi Contoh tersedia tanpa login dan tanpa panggilan AI. Isinya menampilkan contoh
profil, rencana enam topik, Jejak Keputusan, evaluasi dua jalur, koreksi terverifikasi,
dan variasi bahasa. Fitur ini membantu juri memahami produk walaupun provider atau
kuota AI sedang tidak tersedia.

## 5.8 Status Export PDF

Export PDF server-side belum diaktifkan pada build ini. Template HTML rapor tetap
disimpan sebagai referensi desain, tetapi fitur export ditahan agar tidak menambah
dependency browser headless dan beban rendering pada deployment. Laporan yang
ditampilkan di aplikasi tetap menjadi sumber pengalaman report yang aktif.

---

# 6. Keunikan dan Inovasi

## 6.1 Bukan Sekadar Chatbot Wawancara

InterviU tidak berhenti pada percakapan tanya jawab. Produk menghubungkan CV,
lowongan, rencana enam topik, wawancara, evaluasi dua jalur, laporan, dan memori
bahasa menjadi satu alur latihan.

## 6.2 Evaluasi Isi dan Bahasa Tidak Dicampur

Pengguna dapat mengetahui apakah masalahnya ada pada substansi jawaban atau cara
menyampaikan jawaban. Pemisahan ini membuat umpan balik lebih dapat ditindaklanjuti.

## 6.3 Bukti pada Setiap Koreksi

Koreksi ditampilkan bersama kutipan jawaban asli. Mekanisme ini mengurangi risiko
umpan balik yang terdengar meyakinkan tetapi tidak benar-benar merujuk pada jawaban
pengguna.

## 6.4 Transparansi Cara Kerja Agent

Jejak Keputusan memperlihatkan fakta CV, persyaratan lowongan, catatan bahasa, dan
alasan yang dipakai saat menyusun rencana. Pengguna mendapat gambaran cara kerja
agent tanpa membocorkan prompt internal atau rahasia provider.

## 6.5 Privasi dan Fallback sebagai Fitur Produk

Audio tidak disimpan, data diisolasi per pengguna, dan mode teks selalu menjadi jalan
keluar. Hal ini membuat pengalaman lebih aman bagi pengguna pemula dan lebih tahan
terhadap kegagalan layanan eksternal.

---

# 7. Sitemap dan Arsitektur Sistem

## 7.1 Sitemap

```text
Halaman publik
├── /                 Landing
├── /login            Masuk
├── /register         Daftar
├── /contoh          Sesi Contoh
└── /privacy          Privasi dan Cara Kerja

Area pengguna
├── /home                         Beranda
├── /practice                     Hub latihan dan ringkasan riwayat
├── /setup                        CV dan lowongan
├── /understand/[sessionId]       Profil, kecocokan, rencana
├── /briefing/[sessionId]         Briefing dan persiapan
├── /room/[sessionId]             Ruang Wawancara
├── /report/[sessionId]           Laporan dan review
├── /career                       Arah Karier
├── /history                      Riwayat dan tren
└── /settings                     Pengaturan dan penghapusan data

API same-origin
└── /api/**                       Auth, dokumen, profil, sesi, evaluasi,
                                  laporan, speech, catatan bahasa, demo, health
```

## 7.2 Diagram Arsitektur

```text
Browser
├── Next.js client pages
├── TanStack Query untuk server state
├── Web Audio / MediaRecorder jika mode suara aktif
└── Mascot robot-heads / visi-react
          │ HTTPS, same-origin, cookie session
          ▼
Next.js App Router Route Handlers
├── Auth, consent, rate limit, ownership
├── Validasi boundary dengan Zod
├── Orkestrasi dokumen, sesi, evaluasi, laporan, speech
└── Error response terstruktur
          │
          ├── lib/domain       Aturan domain dan business rules
          ├── lib/scoring      Agregasi skor deterministik
          ├── lib/verification Verifikasi kutipan koreksi
          ├── lib/providers    Adapter LLM/STT/TTS/pronunciation
          └── PostgreSQL       Drizzle ORM dan migrasi
```

## 7.3 Tech Stack dan Alasan Pemilihan

| Lapisan | Teknologi | Alasan |
|---|---|---|
| Framework | Next.js 16 App Router | Menggabungkan halaman dan API dalam satu aplikasi |
| UI | React 19 + TypeScript strict | Komponen reusable dan kontrak typed |
| Styling | Tailwind CSS 4 | Responsif dan konsisten dengan token visual |
| Server state | TanStack Query 5 | Cache, mutation, polling evaluasi, dan invalidasi |
| Database | PostgreSQL/Supabase | Penyimpanan data terstruktur dan ownership |
| ORM | Drizzle ORM | Query typed dan migrasi terkontrol |
| Validasi | Zod | Validasi request dan keluaran AI |
| LLM | Adapter OpenAI-compatible via aerolink; `gpt-6.1-terra` + fallback `gpt-5.6-luna` | Perencanaan, pertanyaan, dan evaluasi |
| STT | Groq Whisper → Azure fallback | Transkripsi suara bila provider aktif |
| TTS | Azure Neural → Edge TTS fallback | Membacakan pertanyaan bila tersedia |
| Maskot | `robot-heads` + `visi-react` | Menampilkan status agent secara visual |
| Hosting target | Vercel | Sesuai arsitektur Next.js satu project |

---

# 8. Implementasi AI dan Transparansi

## 8.1 AI di Dalam Produk

| Komponen AI | Fungsi |
|---|---|
| Ekstraksi profil | Mengubah CV menjadi profil terstruktur |
| Analisis lowongan | Mengambil peran, persyaratan, dan bahasa dari teks/link |
| Perencana | Menyusun rencana enam topik |
| Pewawancara | Menghasilkan pertanyaan berikutnya dan keputusan lanjutan |
| Evaluator Isi | Menghasilkan sub-skor dan umpan balik Isi |
| Evaluator Bahasa | Menghasilkan sub-skor dan koreksi bahasa |
| Penyusun laporan | Membantu membuat ringkasan dan prioritas |
| STT | Mengubah audio jawaban menjadi transkrip bila aktif |
| TTS | Membacakan pertanyaan atau contoh kata bila aktif |
| Pronunciation | Memberi metrik kata bila provider dan bahasa mendukung |

## 8.2 Guardrail AI

- Semua keluaran terstruktur divalidasi schema.
- Keluaran yang gagal validasi dapat dicoba ulang sekali sebelum status gagal.
- Skor akhir dihitung di kode, bukan langsung dari angka LLM.
- Kutipan koreksi diverifikasi terhadap jawaban asli.
- CV dan lowongan diperlakukan sebagai data, bukan instruksi agent.
- Prompt internal, secret, dan nama kredensial tidak dikirim ke client.
- Agent tidak menilai atribut demografis, kepribadian, atau aksen.
- Kerangka jawaban tidak boleh mengarang fakta yang tidak ada di CV.

## 8.3 Penggunaan AI Saat Pengembangan

Pengembangan InterviU menggunakan bantuan agent AI FE/BE berdasarkan PRD, SRS,
kontrak API, execution log, dan aturan codebase. Bantuan AI digunakan untuk membantu
menyusun kode, test, dokumentasi, dan pemeriksaan kontrak. Tim tetap memeriksa hasil,
menjalankan quality gate, memeriksa lisensi, dan menjaga agar secret tidak masuk ke
prompt atau repository.

**[ISI sebelum PDF final]:** tambahkan nama tool/agent AI yang benar-benar digunakan,
peran tool tersebut, periode penggunaan, dan bagian yang diperiksa manual oleh tim.

---

# 9. Tampilan Antarmuka, UI/UX, Privasi, dan Aksesibilitas

## 9.1 Arah Pengalaman

InterviU memakai prinsip **ramah di luar, serius di dalam**. Landing dan onboarding
dibuat hangat agar pengguna tidak takut memulai. Ruang Wawancara dan Laporan dibuat
lebih tenang agar pengguna dapat berkonsentrasi pada latihan dan refleksi.

Pengalaman dirancang mobile-first karena persona utama menggunakan ponsel, tetapi
tetap mendukung desktop untuk pengguna yang ingin membaca CV dan laporan lebih luas.

Landing page menggunakan motion berbasis CSS dan `IntersectionObserver` untuk
seluruh marker landing: navbar, hero, collage, kartu latihan, journey, proof,
agent, bahasa, pertanyaan, panel batas pemakaian, dan CTA. Variasinya meliputi
rise, stagger, scatter, frame reveal, image zoom, contact lift, dan float halus.
Elemen tetap terlihat sebagai default; `.is-in` hanya menambahkan animasi masuk.
Dengan begitu motion menjadi progressive enhancement dan tidak membuat landing
kosong jika observer terlambat atau tidak tersedia. Implementasi ini tidak memakai
GSAP, Lenis, atau loop scroll kontinu. Pengguna dengan `prefers-reduced-motion`
menerima tampilan tanpa animasi.

## 9.2 Privasi

- Persetujuan privasi dan penggunaan AI dicatat.
- CV diproses menjadi teks; file biner tidak disimpan sebagai data produk.
- Audio diproses di memori dan tidak ditulis ke disk/object storage/database.
- `ai_runs` hanya menyimpan metadata operasional, seperti komponen, model, token,
  latency, status, dan error code.
- Query selalu dibatasi oleh `user_id`.
- Resource milik pengguna lain tidak dibocorkan dan dipetakan sebagai 404.
- Pengguna memiliki jalur hard delete sesuai implementasi.
- API key provider hanya berada di server.

## 9.3 Aksesibilitas

Target UX meliputi:

- target layar mobile sekitar 360–414 px dan desktop 1280 px;
- fokus keyboard yang terlihat;
- target sentuh minimal 44 px;
- teks dan status tidak hanya menggunakan warna;
- `aria-live` untuk status agent dan proses asinkron;
- dukungan `prefers-reduced-motion`;
- animasi landing yang berhenti/diturunkan untuk `prefers-reduced-motion`;
- fallback jika canvas/WebGL atau efek browser tidak tersedia;
- font fallback yang terbaca untuk Bahasa Jepang.

**[VERIFIKASI]:** hasil Lighthouse, browser matrix, dan uji screen reader harus
ditambahkan setelah pengujian final dijalankan.

## 9.4 Daftar Screenshot yang Dimasukkan ke PDF

| No. | Screenshot | Isi caption |
|---|---|---|
| 1 | Landing | Masalah, tagline, CTA latihan, dan motion saat scroll |
| 2 | Setup | Unggah CV dan input lowongan |
| 3 | Pahami | Profil hasil ekstraksi dan Jejak Keputusan |
| 4 | Rencana | Enam topik dan kecocokan |
| 5 | Briefing | Pilihan bahasa dan etiket budaya |
| 6 | Room | Pertanyaan, progres, maskot, dan jawaban |
| 7 | Report | Skor Isi dan Bahasa terpisah |
| 8 | Correction | Kutipan, koreksi, dan penjelasan |
| 9 | History | Riwayat dan perkembangan skor |
| 10 | Sample | Sesi Contoh tiga bahasa tanpa login |

**[TAMBAHKAN SCREENSHOT]:** screenshot harus diambil dari build yang sama dengan
live URL dan tidak boleh memuat data pribadi tanpa anonimisasi.

---

# 10. Pengujian dan Deployment

## 10.1 Pengujian yang Tercatat

Dokumentasi proyek mencatat quality gate berikut:

| Pemeriksaan | Bukti di dokumentasi |
|---|---|
| Batch 1 — fondasi | Gate 26/26, `EXEC-007` |
| Batch 2 — alur demo utama | Gate 28/28, `EXEC-008` |
| Batch 3 — suara dan maskot sisi backend | Gate 23/23, `EXEC-010` |
| Batch 4 — retensi dan polesan sisi backend | Gate 26/26, `EXEC-011` |
| Merge FE + BE | Typecheck/lint/test/build tercatat hijau, `EXEC-015` |
| Test proyek terbaru | 35 berkas test, 291/291 lulus, commit `7cac753` |
| Typecheck dan lint terbaru | Lulus tanpa error pada commit `7cac753` |
| Speech smoke terbaru | 6/6 langkah lulus pada validasi sebelumnya; jalankan ulang sebelum submission |

Angka tersebut adalah bukti dari log proyek pada saat dicatat. Proposal final perlu
menambahkan tanggal, commit, dan output terbaru dari build yang dikirim.

## 10.2 Quality Gate Sebelum Submission

```bash
npm run typecheck
npm run lint
npm run test
npm run build
npm run speech:smoke
```

Jika staging/live URL sudah tersedia, jalankan gate integrasi:

```bash
GATE_BASE=<LIVE_OR_STAGING_URL> npm run gate:batch1
GATE_BASE=<LIVE_OR_STAGING_URL> npm run gate:batch2
GATE_BASE=<LIVE_OR_STAGING_URL> npm run gate:batch3
GATE_BASE=<LIVE_OR_STAGING_URL> npm run gate:batch4
```

Catat commit, waktu/WIB, URL, browser/perangkat, hasil command, konfigurasi provider
tanpa secret, dan perbaikan dari setiap temuan.

## 10.3 Deployment

Arsitektur proyek menargetkan satu project Vercel dengan PostgreSQL/Supabase. Website
submission harus bisa dibuka publik melalui live URL dan repository harus dapat dibaca
juri.

| Item | Status |
|---|---|
| Repository publik | **https://github.com/blop666/interviu-full** |
| Live URL | **[ISI — URL deployment]** |
| Akun demo juri | Endpoint dan sandbox tersedia di codebase; aktivasi akun pada deployment **[VERIFIKASI]** |
| Sesi Contoh tanpa login | Tersedia di codebase; verifikasi pada live URL |
| Database production | Migrasi dan koneksi Supabase production **[VERIFIKASI]** |
| Environment provider production | Variabel provider Vercel **[VERIFIKASI]** |
| Cadangan demo offline/lokal | **[SIAPKAN]** |

Deployment Vercel belum boleh dinyatakan selesai. Log proyek mencatat bahwa project
Vercel, migrasi database production, dan smoke test end-to-end pada domain publik
masih perlu dijalankan. Karena itu, live URL, status database production, dan
availability provider tetap menjadi placeholder sampai benar-benar diuji.

---

# 11. Rencana Pengerjaan dan Catatan Perbaikan

## 11.1 Enam Tahap Pengembangan

| Tahap | Penerapan pada InterviU | Bukti |
|---|---|---|
| Memahami | Memetakan masalah latihan wawancara, komunikasi lintas bahasa, dan persona | Project context, PRD |
| Merumuskan | Menentukan problem statement, feature map, risiko, dan batas produk | `docs/01_PRD.md` |
| Merancang | Menyusun sitemap, desain layar, SRS FE/BE, dan kontrak API | SRS, desain, code structure |
| Membangun | Mengembangkan monorepo Next.js, API, komponen, database, dan adapter AI | Repository |
| Menguji | Menjalankan typecheck, lint, test, build, batch gate, dan speech smoke | Execution log/output terbaru |
| Meluncurkan | Deploy website dan menyiapkan repository/live URL untuk juri | Live URL dan submission |

## 11.2 Catatan Perbaikan

| Temuan | Perbaikan | Dampak |
|---|---|---|
| Kontrak FE/BE berisiko tidak sinkron | `types/` menjadi sumber kontrak bersama | Mismatch terdeteksi lebih awal oleh TypeScript |
| Koreksi AI bisa tidak merujuk jawaban | Verifikasi kutipan sebelum serialisasi | Koreksi yang tidak terbukti tidak ditampilkan |
| Skor LLM sulit diaudit | Agregasi dan bobot dipindah ke `lib/scoring` | Skor lebih konsisten dan dapat diuji |
| Provider speech dapat gagal | Adapter, fallback provider, dan fallback teks | Sesi tidak langsung batal |
| Evaluasi tidak instan | Status asinkron, polling, retry, dan laporan parsial | UX lebih jujur terhadap waktu proses |
| Data pengguna berisiko tercampur | Ownership query berbasis `user_id` | Isolasi data lebih kuat |
| Juri dapat terhambat kuota AI | Sesi Contoh statis tanpa login | Demo tetap dapat dilakukan |
| Landing terasa statis setelah integrasi | Motion ringan per section dengan observer sekali pakai | Scroll reveal lebih hidup tanpa dependency runtime berat |
| CV/proses analisis terlihat diam | Spinner, progress bar, state thinking, dan status subtitle terpusat | Pengguna memahami aplikasi sedang bekerja |
| Status analisis Visi sempat bertumpuk | Menghapus indikator duplikat di bawah Visi dan mempertahankan status di kartu pertanyaan | Subtitle tetap terbaca tanpa overlap |

## 11.3 Keterbatasan Saat Ini

- Kualitas koreksi Bahasa Jerman dan Jepang perlu terus diperluas dengan golden set.
- Pronunciation Assessment bergantung pada provider, bahasa, dan konfigurasi.
- Sinkronisasi level suara maskot belum diklaim sebagai fitur final tanpa uji
  end-to-end.
- Google OAuth, lupa password, UI Inggris penuh, dan beberapa stretch feature tidak
  termasuk MVP.
- Provider eksternal dipengaruhi jaringan, kuota, dan availability.
- Export PDF langsung belum menjadi fitur aktif; template rapor dipertahankan sebagai
  referensi visual sampai renderer ringan yang sesuai dipilih.

---

# 12. Rencana Pengembangan

## 12.1 Prioritas Jangka Pendek

1. Memverifikasi live deployment dan akses repository dari jaringan eksternal.
2. Menyiapkan akun demo atau memastikan Sesi Contoh cukup untuk penilaian.
3. Menjalankan ulang seluruh quality gate pada commit submission.
4. Memperluas golden set untuk Inggris, Jerman, dan Jepang.
5. Menguji browser Chrome, Edge, dan Firefox pada desktop/mobile.
6. Menyelesaikan atau menurunkan klaim terkait level suara maskot berdasarkan hasil
   uji end-to-end.

## 12.2 Pengembangan Menengah

- UI Inggris penuh untuk pengguna lintas negara.
- Pengelolaan catatan bahasa yang lebih kaya.
- Perbaikan analitik perkembangan tanpa mengorbankan privasi.
- Caption atau informasi tambahan untuk pengalaman audio.
- Fitur latihan target dari koreksi yang berulang.

## 12.3 Pengembangan Jangka Panjang

- Integrasi dengan pendamping/guru secara read-only dengan persetujuan pengguna.
- Modul latihan komunikasi profesional selain wawancara.
- Koleksi situasi kerja lintas budaya.
- Evaluasi kualitas provider berbasis golden set yang lebih luas.

---

# 13. Rencana Demo dan Video Pitching

## 13.1 Demo Website

1. Buka landing page dan jelaskan masalah dalam 20–30 detik.
2. Buka Sesi Contoh tanpa login untuk menunjukkan tiga bahasa.
3. Tunjukkan profil contoh, konteks lowongan, rencana enam topik, dan Jejak Keputusan.
4. Tunjukkan Ruang Wawancara dan pilihan mode teks/suara.
5. Tunjukkan laporan Isi dan Bahasa yang terpisah.
6. Buka satu koreksi terverifikasi dan jelaskan kutipannya.
7. Tunjukkan Catatan Bahasa atau riwayat perkembangan.
8. Jelaskan arsitektur AI, scoring di kode, privasi, dan fallback teks.
9. Tunjukkan feedback spinner saat CV sedang disusun dan status analisis Visi di kartu
   pertanyaan.
10. Jika akun demo tersedia, tunjukkan satu bagian alur nyata.

## 13.2 Hal yang Tidak Boleh Diklaim Saat Demo

- Fitur yang belum ada di live build.
- Pronunciation score untuk bahasa atau provider yang tidak mendukungnya.
- Sinkronisasi fonem/sinkron bibir jika belum diuji.
- Penyimpanan atau pemutaran ulang rekaman pengguna.
- Hasil skor sebagai sertifikasi bahasa resmi.
- Data fixture sebagai hasil AI nyata.
- Export PDF otomatis, karena fitur tersebut masih ditahan pada build ini.

## 13.3 Struktur Video Maksimal 5 Menit

| Waktu | Materi |
|---|---|
| 0:00–0:20 | Perkenalan anggota, nama tim, dan asal sekolah |
| 0:20–0:55 | Latar belakang dan masalah pengguna |
| 0:55–1:25 | Tujuan dan solusi InterviU |
| 1:25–2:45 | Demo alur CV → rencana → wawancara → laporan |
| 2:45–3:35 | Inovasi: dua jalur, kutipan, Jejak Keputusan |
| 3:35–4:10 | Teknologi, AI, privasi, dan fallback |
| 4:10–4:40 | Dampak dan rencana pengembangan |
| 4:40–5:00 | Kesimpulan dan kaitan dengan tema Language |

---

# 14. Jawaban Singkat untuk Pertanyaan Juri

## Mengapa memilih subtema Language?

Karena masalah utama InterviU adalah kesiapan komunikasi lintas bahasa dan budaya.
Pengguna berlatih wawancara dalam Inggris, Jerman, dan Jepang, lalu menerima koreksi
Bahasa dalam Bahasa Indonesia. Produk membantu pelajar mempersiapkan komunikasi
profesional, bukan hanya menghafal terjemahan.

## Mengapa memakai AI?

AI digunakan untuk memahami CV dan lowongan, menyusun pertanyaan yang relevan, serta
memberikan umpan balik terstruktur. AI tidak diberi kendali penuh atas skor akhir dan
tidak digunakan untuk menilai atribut sensitif.

## Bagaimana memastikan koreksi tidak mengarang?

Setiap koreksi membawa kutipan dari jawaban asli. Kode memverifikasi kutipan tersebut
sebelum koreksi ditampilkan. Kutipan yang tidak terbukti tidak dikirim sebagai koreksi
valid kepada pengguna.

## Apakah skor berasal dari LLM?

Tidak secara langsung. LLM memberikan keluaran terstruktur sesuai rubrik, sedangkan
agregasi, bobot, dan skor sesi dihitung oleh fungsi scoring di kode.

## Apakah audio disimpan?

Tidak. Audio diproses di memori dan tidak disimpan sebagai file, object storage, atau
isi database. Metadata pengucapan dapat disimpan bila hasilnya tersedia.

## Apa yang terjadi jika provider AI gagal?

Sistem menampilkan status yang jujur, menyediakan retry, dan menurunkan alur suara ke
mode teks. Juri juga dapat memakai Sesi Contoh tanpa login dan tanpa panggilan AI.

## Apakah InterviU harus menjadi Explorer Passport?

Tidak. Explorer Passport adalah brief/studi kasus yang tersedia di materi lomba,
sedangkan berdasarkan klarifikasi panitia peserta boleh mengajukan karya berbeda.
InterviU memilih fokus Language dan mengembangkan solusi latihan wawancara kerja
multibahasa.

## Apa yang orisinal dan apa yang pihak ketiga?

Konsep InterviU, alur produk, domain logic, scoring, verification, dan integrasi
aplikasi dikembangkan untuk karya ini. `robot-heads` dan `visi-react` digunakan sebagai
pustaka maskot berlisensi MIT dan akan dicantumkan dalam atribusi. Referensi visual
hanya digunakan untuk mempelajari arah desain, bukan menyalin aset atau markup.

---

# 15. Orisinalitas, Atribusi, dan Penggunaan AI

## 15.1 Pernyataan Orisinalitas

Sebelum ditandatangani, tim harus memastikan bahwa pernyataan berikut benar:

- karya dibuat oleh tim yang mendaftar;
- karya tidak menjiplak atau menyalin karya pihak lain;
- karya belum pernah dipublikasikan atau diikutsertakan pada kompetisi lain, bila
  itu merupakan ketentuan yang berlaku dan faktanya benar;
- seluruh pustaka pihak ketiga dan bantuan AI dicantumkan;
- data anggota, kode, dan dokumen submission akurat.

**[ISI]:** status pre-existing code, publikasi sebelumnya, kompetisi sebelumnya,
serta nama penanda tangan surat orisinalitas.

## 15.2 Atribusi Pustaka

Cantumkan minimal:

- `robot-heads` — pustaka maskot, lisensi MIT;
- `visi-react` — avatar untuk Ruang Wawancara, lisensi MIT;
- `thinking-orbs` — komponen visual status agent yang diadaptasi ke repository,
  lisensi MIT;
- HeroUI v3 dan `iconoir-react` — komponen UI serta ikon, dengan lisensi sesuai
  dependency yang digunakan;
- seluruh dependency yang dikirim pada `package.json` sesuai lisensi masing-masing.

## 15.3 Referensi Desain

Dokumentasi proyek mencatat Pipit dan Saylo sebagai referensi arah visual/struktur.
Referensi digunakan untuk mempelajari nuansa, bukan menyalin markup, copywriting,
aset, atau identitas visual. Screenshot final harus menunjukkan hasil pengembangan
tim sendiri.

## 15.4 Sumber yang Dianalisis

1. `Guidebook_WebDev_IDN_International_Festival_2026_Timeline_v2_ID.pdf`
2. `Brief-Studi-Kasus-WebDev-IDN-IT-Fest-2026.pdf`
3. `README.md`
4. `docs/00_PROJECT_CONTEXT.md`
5. `docs/01_PRD.md`
6. `docs/03_RUNBOOK.md`
7. `docs/EXECUTION_LOG.md`
8. `docs/EXECUTION_LOG_FE.md`
9. `docs/00_SRS_INDEX.md`
10. `docs/00_CODEBASE.md`
11. `docs/00_TECH_STACK.md`
12. `docs/02_BATCH_ROADMAP.md`
13. `docs/content/briefing-content.md`
14. **Klarifikasi panitia bahwa karya boleh berbeda dan fitur pada brief tidak wajib**
15. `https://github.com/gloomsgluyy/landing-interviu` — referensi motion dan struktur
    landing; implementasi final ditulis ulang sebagai komponen Next.js native.

---

# 16. Checklist Final Submission

Menurut Guidebook, Final Submission dikumpulkan melalui website resmi dalam satu
tautan Google Drive dengan akses publik. Batas waktu yang tertulis adalah **30
Desember 2026 pukul 23.59 WIB**. Perubahan resmi dari panitia harus diutamakan.

## 16.1 Isi Folder Final Submission

- [ ] Proposal PDF maksimal 30 halaman.
- [ ] Nama file: `IDNFEST_WEBDEV_FinalSubmission_NamaTim.pdf`.
- [ ] Surat pernyataan orisinalitas yang sudah ditandatangani.
- [ ] Meterai Rp10.000 untuk peserta Indonesia sesuai ketentuan.
- [ ] Link repository publik GitHub/GitLab berisi source code dan README.
- [ ] Live URL website yang sudah di-deploy.
- [ ] Link video pitching YouTube publik maksimal 5 menit.
- [ ] Folder Google Drive disetel dapat diakses publik dan diuji dari akun lain.

## 16.2 Berkas Pendaftaran

- [ ] Bukti pembayaran.
- [ ] Formulir Data Diri dan Informasi Peserta.
- [ ] Bukti status pelajar aktif sesuai format yang diterima panitia.

## 16.3 Persyaratan Teknis

- [ ] Website dibuat dengan kode, bukan no-code/website builder.
- [ ] Repository dapat dibuka oleh juri.
- [ ] Website dapat dibuka online sejak Final Submission sampai periode yang ditentukan.
- [ ] Website responsif pada desktop dan mobile.
- [ ] Website diuji pada Chrome, Edge, dan Firefox.
- [ ] README menjelaskan cara menjalankan, stack, environment, demo, dan batasan.
- [ ] Penggunaan AI di produk dan saat pengembangan disebut jujur.
- [ ] Pustaka pihak ketiga dan referensi desain diatribusikan.
- [ ] Tidak ada secret, credential, atau data pribadi di repository.

## 16.4 Pemeriksaan PDF

- [ ] Identitas tim sudah diisi lengkap.
- [ ] Live URL dan repository sudah diuji dari perangkat/jaringan lain.
- [ ] Screenshot berasal dari build final dan dianonimkan.
- [ ] Status fitur di proposal sama dengan live build.
- [ ] Hasil pengujian terbaru sudah dicantumkan.
- [ ] Proposal tidak lebih dari 30 halaman setelah diekspor.
- [ ] Nama file sesuai format guidebook.

---

# 17. Penutup

InterviU adalah platform latihan wawancara kerja multibahasa yang membantu siswa SMK
dan lulusan baru Indonesia mempersiapkan komunikasi profesional dalam Bahasa Inggris,
Jerman, dan Jepang. Produk ini menjawab masalah nyata: sulitnya mendapatkan lawan
latihan, rasa takut melakukan kesalahan, dan umpan balik bahasa yang terlalu umum.

Dengan evaluasi Isi dan Bahasa yang terpisah, koreksi berbasis kutipan terverifikasi,
skor yang dihitung di kode, Jejak Keputusan, Catatan Bahasa Pribadi, fallback teks,
dan prinsip privasi, InterviU menawarkan pengalaman latihan yang lebih transparan dan
dapat ditindaklanjuti daripada percakapan chatbot biasa.

InterviU memilih subtema **Language** karena produk berfokus pada komunikasi lintas
bahasa dan budaya. Explorer Passport yang tercantum dalam materi lomba dipahami sebagai
brief/studi kasus referensi, bukan identitas atau fitur wajib karya ini, sesuai
klarifikasi panitia. Oleh karena itu, InterviU dapat berdiri sebagai solusi mandiri
dengan masalah, pengguna, dan inovasinya sendiri.

Proposal final harus melengkapi identitas tim, screenshot, URL, hasil pengujian,
penggunaan AI yang aktual, dan dokumen submission lainnya. Semua klaim harus sesuai
dengan fitur yang benar-benar dapat diperiksa melalui repository, website, atau demo.

---

# 18. Lampiran

## Lampiran A — Peta Bukti Implementasi

| Area | Lokasi bukti |
|---|---|
| Kontrak API dan status wiring | `docs/00_SRS_INDEX.md` §5 |
| Status batch dan cara menjalankan gate | `docs/03_RUNBOOK.md` §0–§4 |
| Keputusan teknis dan perubahan kontrak | `docs/EXECUTION_LOG.md` dan commit terbaru |
| Log implementasi antarmuka | `docs/EXECUTION_LOG_FE.md` entri `FE-EXEC-*`, termasuk `FE-EXEC-060` dan `FE-EXEC-061` |
| Aturan arsitektur dan ownership | `docs/00_CODEBASE.md` §2–§5 |
| Stack dan environment | `docs/00_TECH_STACK.md` §1–§4 |
| Profil, wawancara, evaluasi, dan laporan | `app/`, `components/`, `hooks/`, `lib/`, `types/` |
| Sesi Contoh tiga bahasa | `app/(public)/contoh/` dan `lib/demo/sample.ts` |
| Pengujian otomatis | `tests/` dan script pada `package.json` |

## Lampiran B — Batas Klaim untuk Presentasi

- InterviU adalah alat latihan, bukan sertifikasi bahasa atau penentu kelulusan kerja.
- Pronunciation Assessment hanya diklaim untuk `en-US` bila Azure Speech aktif;
  `de-DE` dan `ja-JP` ditampilkan sebagai `not_available`.
- Speech smoke test tidak sama dengan deployment production; hasilnya harus
  dijalankan ulang pada konfigurasi submission.
- Sesi Contoh adalah fixture terkurasi tanpa panggilan AI, bukan bukti bahwa setiap
  keluaran fixture dihasilkan live oleh provider.
- Live URL, browser matrix, Lighthouse, dan screenshot final hanya boleh disebut
  selesai setelah verifikasi dilakukan pada build submission.

## Lampiran C — Data yang Harus Diisi Tim

- Nama tim, ketua, anggota, sekolah, dan guru pendamping.
- Live URL dan status migrasi database production.
- Akun demo atau keputusan final bahwa Sesi Contoh cukup untuk juri.
- Nama tool/agent AI yang benar-benar dipakai saat pengembangan.
- Screenshot final dari build yang sama dengan live URL.
- Hasil browser matrix, Lighthouse/screen reader bila dijalankan, commit submission,
  tanggal verifikasi, dan URL video pitching.
- Hasil verifikasi deployment setelah commit `7cac753` dan screenshot feedback loading
  CV serta analisis Visi.
