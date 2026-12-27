# InterviU — Product Requirements Document

**Versi:** 1.1
**Tanggal:** 27 Desember 2026
**Status:** Product requirements and implementation snapshot
**Sumber:** `01-product-and-scope-updated.md` (v1.0), `00_PROJECT_CONTEXT.md`
**Catatan perubahan terhadap dokumen 01:** (1) sistem ID berpindah dari berbasis halaman ke berbasis modul (lihat §9 pemetaan); (2) maskot interaktif ditambahkan (MASC); (3) tampilan koreksi pengucapan dirinci (REP, SPCH); (4) arah desain Pipit-inspired dicatat; (5) SRS dipisah FE dan BE; (6) requirement landing motion dan fallback aksesibel dicatat berdasarkan implementasi commit `7cac753`.

**Last verified:** 27 Desember 2026 · typecheck, lint, dan 35 test files / 291 tests lulus.

> `[ISI]` = belum diputuskan atau belum diverifikasi. `USULAN` = rancangan yang belum dikonfirmasi tim.

---

## 1. Visi Produk

### Pernyataan Visi
InterviU adalah lawan latihan wawancara yang sabar: pelajar dan lulusan baru Indonesia dapat berlatih wawancara kerja dalam bahasa Inggris, Jerman, atau Jepang, lalu memahami dengan jelas apa yang perlu diperbaiki, berbahasa Indonesia, tanpa takut dihakimi.

### Masalah yang Diselesaikan
1. Tidak ada lawan latihan wawancara bahasa asing yang tersedia kapan saja.
2. Takut salah bicara dan tidak tahu letak kesalahan.
3. Latihan mandiri tidak memberi umpan balik; tutor manusia mahal.
4. Umpan balik AI generik sering tidak bisa dipercaya karena tidak menunjukkan bukti.

### Tujuan

| Tujuan | Ukuran |
|---|---|
| Sesi tuntas dalam waktu wajar | 10–15 menit |
| Keluaran AI dapat dipercaya | Kutipan koreksi terverifikasi ≥ 95% |
| Integrasi AI andal | JSON lolos skema ≥ 98% |
| Umpan balik cukup cepat | Evaluasi per jawaban p95 ≤ 15 detik |
| Mudah diakses | Lighthouse aksesibilitas ≥ 90 |
| Bukti agent bekerja | Jejak Keputusan tampil di Pahami, Ruang, dan Laporan |

### Non-Goals
Pencarian lowongan live; tes level resmi (CEFR, JLPT, dsb.) atau klaim kesetaraan; fitur sosial; pembayaran; panel admin; penyimpanan file atau rekaman suara; notifikasi email; penilaian kepribadian atau demografi.

---

## 2. Persona

### Persona 1 — Rani, siswi SMK (17)
Ingin magang di perusahaan berbahasa Inggris atau Jepang. Pakai HP. Grogi dan takut salah.
**Kebutuhan:** suasana aman, umpan balik Indonesia, mode teks bila belum berani bicara, wajah maskot yang ramah.

### Persona 2 — Dika, lulusan baru (22)
Menarget perusahaan Jerman. Pakai laptop dan HP.
**Kebutuhan:** pertanyaan relevan dengan CV dan lowongan, koreksi register formal dan etiket, catatan kelemahan yang berulang.

### Sekunder — Guru pendamping
Ingin melihat contoh keluaran. **Kebutuhan:** Sesi Contoh tanpa login.

---

## 3. Feature Map

**Skala prioritas:**

| Prioritas | Arti | Padanan dokumen 01 |
|---|---|---|
| Very High, High | Wajib untuk MVP (P0) | MVP |
| Medium | Masuk MVP, dikerjakan setelah P0 stabil (P0-lite) | MVP ringan |
| Low | Stretch (P2) | Stretch |

### 3.0 LAND — Landing dan Pengenalan Produk

Landing adalah pintu masuk publik yang menjelaskan manfaat InterviU sebelum
pengguna membuat akun. Motion berfungsi sebagai penguat hierarki visual, bukan
sebagai syarat agar konten dapat dibaca.

| ID | Fitur | Prioritas |
|---|---|---|
| F-LAND-01 | Hero, navigasi, CTA, dan penjelasan produk | Very High |
| F-LAND-02 | Scroll reveal bertahap untuk section, kartu, dan gambar | Medium |
| F-LAND-03 | Variasi motion rise, stagger, scatter, frame reveal, image zoom, contact lift, dan float ringan | Low |
| F-LAND-04 | Fallback visible tanpa JavaScript/observer serta dukungan `prefers-reduced-motion` | High |

**Catatan implementasi:** pada snapshot `7cac753`, `app/(public)/page.tsx`
menandai navbar, hero, collage, kartu latihan, journey, proof, agent, bahasa,
pertanyaan, panel batas pemakaian, dan CTA dengan `data-landing-motion`.
`components/landing/LandingMotion.tsx` memakai `IntersectionObserver` satu kali
untuk menambahkan class `.is-in`; CSS di `app/globals.css` menjalankan animasi
masuk. Elemen tetap visible sebagai default sehingga observer yang terlambat,
browser tanpa observer, atau embedded screenshot runner tidak menghasilkan
landing kosong. Tidak ada GSAP, Lenis, atau loop scroll kontinu.

### 3.1 AUTH — Akun dan Privasi (H12)

| ID | Fitur | Prioritas |
|---|---|---|
| F-AUTH-01 | Daftar dan masuk dengan email dan password | Very High |
| F-AUTH-02 | Masuk dengan Google | High |
| F-AUTH-03 | Persetujuan privasi dan penggunaan AI (dicatat) | Very High |
| F-AUTH-04 | Rute terlindungi dan sesi login | Very High |
| F-AUTH-05 | Isolasi data per pengguna | Very High |
| F-AUTH-06 | Akun demo juri | High |
| F-AUTH-07 | Rate limit dan anti-abuse auth | High |
| F-AUTH-08 | Lupa password | Low |

### 3.2 DOC — Dokumen (H2)

| ID | Fitur | Prioritas |
|---|---|---|
| F-DOC-01 | Unggah CV (PDF, DOCX, teks) | Very High |
| F-DOC-02 | Ekstraksi teks; hanya teks yang disimpan | Very High |
| F-DOC-03 | Tempel teks CV bila ekstraksi gagal | High |
| F-DOC-04 | Dokumen tambahan (maks. 3 per sesi) | Medium |
| F-DOC-05 | Validasi ukuran dan format | High |
| F-DOC-06 | Hapus dokumen | High |

### 3.3 PROF — Profil dan Memori (H2, H3, H14)

| ID | Fitur | Prioritas |
|---|---|---|
| F-PROF-01 | Profil terstruktur hasil ekstraksi agent | Very High |
| F-PROF-02 | Periksa, edit, dan konfirmasi profil | Very High |
| F-PROF-03 | Memori kelemahan berulang lintas sesi | High |
| F-PROF-04 | Konteks ringkas untuk agent (terbatas) | High |
| F-PROF-05 | Lihat, ubah, hapus memori | High |
| F-PROF-06 | Preferensi default (bahasa, level, mode) | Medium |

### 3.4 JOB — Lowongan (H2, H3)

| ID | Fitur | Prioritas |
|---|---|---|
| F-JOB-01 | Analisis lowongan dari teks tempel | Very High |
| F-JOB-02 | Analisis lowongan dari link | High |
| F-JOB-03 | Perlindungan SSRF, robots, dan batas fetch | High |
| F-JOB-04 | Deteksi bahasa lowongan dan saran bahasa target | High |
| F-JOB-05 | Alur tanpa lowongan (diarahkan ke CAR) | Medium |

### 3.5 PLAN — Rencana dan Briefing (H3, H4)

| ID | Fitur | Prioritas |
|---|---|---|
| F-PLAN-01 | Rencana wawancara dari CV dan lowongan | Very High |
| F-PLAN-02 | Susunan 6 topik berbobot | Very High |
| F-PLAN-03 | Kecocokan CV dan lowongan | High |
| F-PLAN-04 | Pilih bahasa, level, dan mode | Very High |
| F-PLAN-05 | Briefing etiket budaya per bahasa | High |
| F-PLAN-06 | Jejak Keputusan tahap perencanaan | High |

### 3.6 INT — Ruang Wawancara (H5)

| ID | Fitur | Prioritas |
|---|---|---|
| F-INT-01 | Wawancara 6 giliran | Very High |
| F-INT-02 | Mode Simulasi dan Latihan | Very High |
| F-INT-03 | Pertanyaan lanjutan adaptif | High |
| F-INT-04 | Jawaban teks dengan validasi panjang | Very High |
| F-INT-05 | Lanjutkan sesi lintas perangkat | High |
| F-INT-06 | Hentikan sesi → laporan parsial | High |
| F-INT-07 | Kerangka jawaban (Latihan; dari fakta CV) | Medium |
| F-INT-08 | Jejak Keputusan di ruang | High |
| F-INT-09 | Tingkat kesulitan adaptif | Low |

### 3.7 SPCH — Suara

| ID | Fitur | Prioritas |
|---|---|---|
| F-SPCH-01 | Cek mikrofon, deteksi dukungan, default ke teks | High |
| F-SPCH-02 | STT per jawaban (en-US, de-DE, ja-JP) | Medium |
| F-SPCH-03 | TTS pertanyaan interviewer | Medium |
| F-SPCH-04 | Pronunciation Assessment | Medium |
| F-SPCH-05 | Adapter provider dan kontrak ternormalisasi | High |
| F-SPCH-06 | Fallback ke teks bila provider gagal | High |
| F-SPCH-07 | Audio tidak disimpan | Very High |
| F-SPCH-08 | Timestamp TTS untuk caption sinkron | Low |

### 3.8 MASC — Maskot

| ID | Fitur | Prioritas |
|---|---|---|
| F-MASC-01 | Komponen Maskot (pembungkus `robot-heads`, dan `visi-react` khusus Ruang Wawancara) | Medium |
| F-MASC-02 | State machine dari kejadian sistem | Medium |
| F-MASC-03 | Sinkron bicara dengan audio TTS (level suara) | Medium |
| F-MASC-04 | Aksesibilitas (teks status, reduced motion) | High |
| F-MASC-05 | Aturan tidak menilai (netral di Simulasi) | Medium |
| F-MASC-06 | Isyarat agent `delivery.tone` | Low |
| F-MASC-07 | Atribusi lisensi pustaka | Medium |

### 3.9 EVAL — Penilaian

| ID | Fitur | Prioritas |
|---|---|---|
| F-EVAL-01 | Evaluasi jalur Isi (4 aspek) | Very High |
| F-EVAL-02 | Evaluasi jalur Bahasa (tata bahasa, kosakata, kewajaran, etiket) | Very High |
| F-EVAL-03 | Koreksi dengan kutipan terverifikasi | Very High |
| F-EVAL-04 | Skor dihitung di kode | Very High |
| F-EVAL-05 | Validasi skema keluaran dan ulang satu kali | Very High |
| F-EVAL-06 | Disclaimer skor estimasi | High |
| F-EVAL-07 | Tombol "Koreksi ini kurang tepat?" | High |
| F-EVAL-08 | Larangan inferensi demografi dan kepribadian | High |

### 3.10 REP — Laporan dan Review (H6, H7, H11)

| ID | Fitur | Prioritas |
|---|---|---|
| F-REP-01 | Laporan sesi (skor Isi, skor Bahasa, ringkasan, prioritas) | Very High |
| F-REP-02 | Review per jawaban (kutipan → koreksi → penjelasan) | Very High |
| F-REP-03 | Kartu Pengucapan di laporan | Medium |
| F-REP-04 | Review pengucapan per kata | Medium |
| F-REP-05 | Laporan parsial | High |
| F-REP-06 | Jejak Keputusan di laporan | High |
| F-REP-07 | Jawab ulang dan latihan target | Low |

### 3.11 HOME — Beranda dan Riwayat (H13, H9)

| ID | Fitur | Prioritas |
|---|---|---|
| F-HOME-01 | Beranda (ringkasan, mulai sesi, kuota) | High |
| F-HOME-02 | Riwayat sesi | High |
| F-HOME-03 | Perkembangan antar sesi | Medium |
| F-HOME-04 | Catatan Bahasa Pribadi | Medium |
| F-HOME-05 | Hapus sesi | High |

### 3.12 CAR — Arah Karier (H8)

| ID | Fitur | Prioritas |
|---|---|---|
| F-CAR-01 | Arah karier sederhana dari CV | Medium |
| F-CAR-02 | Saran berbasis CV tanpa klaim tes bakat | Medium |
| F-CAR-03 | Lanjut membuat sesi dari saran | Medium |

### 3.13 SET — Pengaturan dan Privasi (H10, H14)

| ID | Fitur | Prioritas |
|---|---|---|
| F-SET-01 | Profil dan pengaturan akun | Medium |
| F-SET-02 | Privasi dan Cara Kerja (transparansi AI, atribusi) | Medium |
| F-SET-03 | Hapus data dan akun (hard delete) | High |
| F-SET-04 | Kelola persetujuan | High |
| F-SET-05 | Antarmuka berbahasa Inggris | Low |

### 3.14 SYS — Sistem

| ID | Fitur | Prioritas |
|---|---|---|
| F-SYS-01 | Halaman 404, error, dan offline | High |
| F-SYS-02 | Modal login kedaluwarsa tanpa kehilangan jawaban | High |
| F-SYS-03 | Halaman kuota habis → Sesi Contoh | High |
| F-SYS-04 | Status asinkron yang jujur | High |

### 3.15 DEMO — Demo dan Juri

| ID | Fitur | Prioritas |
|---|---|---|
| F-DEMO-01 | Sesi Contoh statis tanpa login dan tanpa panggilan AI | Very High |
| F-DEMO-02 | Akun demo juri dengan data sandbox | High |
| F-DEMO-03 | Tombol darurat `DEMO_ONLY` | High |
| F-DEMO-04 | Penanda mode demo dan reset | Medium |

### 3.16 OPS — Operasional

| ID | Fitur | Prioritas |
|---|---|---|
| F-OPS-01 | Gerbang satu pintu AI + log `ai_runs` tanpa isi | Very High |
| F-OPS-02 | Kuota per pengguna dan batas global | Very High |
| F-OPS-03 | `llm:smoke` dan health check | High |
| F-OPS-04 | Golden set kualitas tiga bahasa | High |
| F-OPS-05 | Audit event kritis | High |
| F-OPS-06 | Konfigurasi provider lewat environment | High |
| F-OPS-07 | Pemantauan biaya speech | Medium |

---

## 4. Spesifikasi Koreksi Pengucapan

Pengucapan adalah **pendamping**, bukan jalur ketiga (BR-REP-001). Tampil di tiga lapis:

1. **Laporan:** kartu kecil "Pengucapan" berisi 3–5 kata prioritas. Skor angka bukan fokus.
2. **Review per jawaban:** transkrip dengan tiap kata diberi tanda (baik atau perlu dilatih); sentuh kata untuk detail.
3. **Pola antar sesi:** kata atau bunyi berulang masuk Catatan Bahasa Pribadi.

Contoh tampilan (ilustrasi, bukan hasil nyata):

```text
Jawaban 3 · Pengucapan (pendamping)
"I worked on a web project using React."
 worked (baik)  web (baik)  project (perlu dilatih)  React (perlu dilatih)
 [Dengar contoh]   [Simpan ke Catatan Bahasa]
```

Batasan:
- Metrik yang tidak didukung ditampilkan sebagai tidak tersedia, bukan angka karangan. Prosody hanya en-US.
- Rekaman jawaban dibatasi **4 MB** dan wajib dikompresi di browser menjadi WebM/Opus sebelum dikirim (batas body request Vercel 4,5 MB).
- Ucapan bebas tidak punya teks acuan, sehingga completeness dan deteksi kata terlewat kemungkinan tidak berlaku `[ISI — uji dengan golden set]`.
- Kata yang salah dikenali STT tidak otomatis dianggap salah ucap.
- Rekaman tidak disimpan, sehingga pengguna tidak dapat memutar ulang suaranya; "Dengar contoh" memutar suara model TTS dan memakai kuota, jadi dibatasi atau di-cache.
- Penjelasan selalu berbahasa Indonesia dan bernada netral, bukan menghakimi.

---

## 5. Spesifikasi Maskot

**Tujuan:** memberi agent kehadiran, menurunkan rasa tegang, dan memperlihatkan status agent. Maskot bukan penilai.

| Status | Pemicu (kejadian nyata) | Muncul di |
|---|---|---|
| `idle` | Tidak ada aktivitas | Landing, Beranda |
| `listening` | Mic aktif, input fokus, atau audio selesai | Ruang |
| `thinking` | Permintaan menunggu respons | Pahami, Ruang |
| `speaking` | Audio TTS diputar (level dari analyser) | Ruang |
| `probing` | Isyarat `delivery.tone = probing` → tampil `thinking` | Ruang |
| `happy` | Giliran 1 dan 6, laporan selesai | Ruang, Laporan |
| `error` | Mic, TTS, atau provider gagal | Ruang |
| `offline` | Tanpa jaringan atau kuota habis | Sesi Contoh, SYS |

Aturan: ekspresi ditahan minimal sekitar 400 ms; status error menimpa isyarat agent; mode Simulasi netral untuk semua kualitas jawaban; tidak ada ekspresi negatif; informasi status juga tersedia sebagai teks. Maskot tidak pernah menjadi satu-satunya penyampai informasi.

Keputusan: memakai **dua** pustaka maskot MIT dalam pembungkus masing-masing. `robot-heads` (keputusan awal) tetap dipakai di seluruh halaman **kecuali** Ruang Wawancara; `visi-react` (WebGL agent avatar) dipakai **hanya** di Ruang Wawancara agar percakapan punya wajah yang ekspresif dan sesuai palet InterviU. Konsekuensi: stack harus React ≥ 18; `visi-react` butuh WebGL (fallback: canvas kosong, teks status tetap terbaca); palet Visi diselaraskan lewat opsi `colours` per feeling; atribusi lisensi wajib untuk keduanya.

---

## 6. User Flow

```text
Landing → Daftar/Masuk (+ persetujuan) → Beranda
→ Setup (CV, lowongan) → Pahami (profil, kecocokan, rencana, Jejak Keputusan)
→ Briefing (etiket, cek mic) → Ruang Wawancara (6 giliran)
→ Laporan → Review per jawaban → Riwayat / Sesi baru
```

Cabang: tanpa lowongan → Arah Karier; mic gagal → mode teks; provider gagal → teks; kuota habis → Sesi Contoh; sesi terputus → lanjut; stop dini → laporan parsial; login habis → modal. Rincian ada di `00_PROJECT_CONTEXT.md` §9.

---

## 7. Priority Matrix

| Batch | Modul | Isi |
|---|---|---|
| 1 Fondasi | OPS (inti), AUTH, DOC, PROF, JOB | Env, klien LLM, `llm:smoke`, login, ekstraksi |
| 2 Alur demo utama | PLAN, INT, EVAL, REP, DEMO | Wawancara teks sampai laporan; Sesi Contoh sebagai pengaman dini |
| 3 Suara dan maskot | SPCH, MASC | STT, TTS, pengucapan, maskot |
| 4 Retensi dan polesan | HOME, SYS, SET, CAR | Beranda, riwayat, privasi, halaman sistem |
| 5 Stretch | Jawab ulang, kesulitan adaptif, UI Inggris, lupa password, caption sinkron | — |

Prinsip: alur teks end-to-end dan Sesi Contoh harus berfungsi sebelum suara dan maskot.

---

## 8. Metrik Keberhasilan

| Metrik | Target |
|---|---|
| Durasi satu sesi | 10–15 menit |
| JSON lolos skema | ≥ 98% |
| Kutipan koreksi terverifikasi | ≥ 95% |
| Evaluasi per jawaban (p95) | ≤ 15 detik |
| Lighthouse aksesibilitas | ≥ 90 |
| Sesi yang diselesaikan hingga laporan | `[ISI — target]` |
| Skor kualitas golden set per bahasa | `[ISI — metode dan ambang]` |

---

## 9. Pemetaan ID Dokumen 01 → ID Modul

ID bersifat rencana; angka final ditetapkan di SRS BE modul terkait.

| ID lama | Isi | ID baru (rencana) |
|---|---|---|
| BR-01 | 6 pertanyaan per sesi | BR-INT-001 |
| BR-02 | Pertanyaan lanjutan adaptif | BR-INT-002 |
| BR-03 | 6 topik dan bobot | BR-PLAN-001 |
| BR-04 | Mode Simulasi dan Latihan | BR-INT-003 |
| BR-05 | Bahasa target dan deteksi | BR-PLAN-002 |
| BR-06 | Bahasa koreksi dan penjelasan | BR-EVAL-001 |
| BR-07 | Skor dihitung di kode | BR-EVAL-002 |
| BR-08 | Disclaimer estimasi | BR-EVAL-003 |
| BR-09 | Kutipan koreksi terverifikasi | BR-EVAL-004 |
| BR-10 | Kerangka tanpa mengarang | BR-INT-004 |
| BR-11 | Arah karier hanya dari CV | BR-CAR-001 |
| BR-12 | Hanya teks yang disimpan | BR-DOC-001 |
| BR-13 | Hard delete | BR-SET-001 |
| BR-14 | Batas input | BR-DOC-002 |
| BR-15 | Kuota harian | BR-OPS-001 |
| BR-16 | Sesi `abandoned` dan lanjut lintas perangkat | BR-INT-005 |
| BR-17 | Laporan parsial | BR-INT-006 |
| BR-18 | Sesi Contoh statis | BR-DEMO-001 |
| BR-19 | UI berbahasa Indonesia | BR-SYS-001 |
| BR-20 | STT primer Groq Whisper + Azure Pronunciation Assessment | BR-SPCH-001 |
| BR-21 | TTS primer Azure Neural (fallback Edge TTS) | BR-SPCH-002 |
| BR-22 | Pengucapan sebagai pendamping | BR-REP-001 |
| BR-23 | Kontrak provider ternormalisasi | BR-SPCH-003 |
| BR-24 | Kredensial hanya di server | BR-OPS-002 |
| BR-25 | Audio tidak disimpan; fallback ke teks | BR-SPCH-004 |

**Batas input (BR-14, dari dokumen 01):** berkas ≤ 4 MB; teks dokumen ≤ 60.000 karakter; teks lowongan ≤ 30.000 karakter; jawaban ≤ 4.000 karakter (peringatan di bawah 80); dokumen tambahan maks. 3 per sesi.
**Kuota (BR-15):** 3 sesi baru dan 40 pemanggilan AI per pengguna per hari (WIB); batas token global **10.000.000 token/hari** (`QUOTA_GLOBAL_TOKENS_PER_DAY`) dan batas suara **28.800 detik/hari** + **18.000 detik/bulan**.
**Bobot 6 topik (BR-03) — Dikonfirmasi 15 Des 2026:** 0,10 / 0,20 / 0,20 / 0,20 / 0,15 / 0,15 (jumlah 1,00); **urutan topik adaptif** — LLM menentukan urutan, kode menetapkan bobot per **slot posisi** (bukan urutan statis, bukan bobot per topik).

ID risiko dan ADR lama dipertahankan apa adanya (`RK-01…13`, `ADR-…`) dan dirujuk dari dokumen 01.

---

## 10. Out of Scope

Pencarian lowongan live; tes level resmi; fitur sosial; pembayaran; panel admin; penyimpanan rekaman atau file; notifikasi email; peran guru (P2); analisis kepribadian atau demografi; sinkronisasi bibir per fonem untuk maskot.

---

## 11. Dependencies dan Constraints

### Dependencies

| Dependensi | Keterangan | Status |
|---|---|---|
| LLM gateway | Endpoint dan model | **Diputuskan** — aerolink `https://cgapi.aerolink.lat/v1`; `gpt-6-luna` → fallback `gpt-6.1-terra` (RK-01 tertutup) |
| Groq (Whisper) | STT | **Diputuskan** — primer, free tier 8 jam audio/hari |
| Azure AI Speech | TTS + Pronunciation + STT fallback | **Diputuskan** — free tier 500.000 char TTS/bulan + 5 jam STT/bulan |
| Edge TTS | TTS fallback | **Diputuskan** — tanpa kuota |
| ElevenLabs | TTS premium opsional | **Ditunda** — free tier hanya ≈ 8 sesi; tidak dipakai di MVP |
| Library autentikasi | Session cookie custom (`lib/auth/session.ts`) | **Diputuskan** — tanpa library pihak ketiga |
| Hosting dan database | Vercel Hobby + Supabase | **Diputuskan** |
| `robot-heads` | Maskot | Diputuskan |
| `visi-react` | Maskot Ruang Wawancara (avatar WebGL) | Diputuskan (`EXEC-036`) |
| `DESIGNER_GUIDE.md` | Alur dan token visual | Sumber kebenaran visual |

### Constraints
- Waktu pengerjaan sangat ketat (RK-03); jadwal di `00_PROJECT_CONTEXT.md` §1 perlu diverifikasi ulang.
- Kualitas koreksi Jerman dan Jepang belum teruji (RK-02); perlu golden set.
- Risiko produk dianggap "chatbot interview biasa" (RK-10); pembeda: Jejak Keputusan, koreksi terverifikasi, memori, dan maskot.
- Prosody hanya en-US.
- Karya orisinal; template hanya referensi.

### Daftar Periksa Lomba
- [ ] Web online dapat diakses juri
- [ ] Akun demo berfungsi
- [ ] AI berperan nyata di produk
- [ ] Pemakaian AI di produk dan pengembangan disebut di proposal
- [ ] Atribusi `robot-heads` dan referensi desain
- [ ] Chrome, Edge, Firefox lolos
- [ ] Tidak ada klaim fitur yang belum `Done`
- [ ] Jawaban untuk pertanyaan juri (biaya, privasi, keakuratan, orisinalitas) disiapkan

---

## 12. Risiko Ringkas (dari dokumen 01 dan temuan baru)

| ID | Risiko | Mitigasi |
|---|---|---|
| RK-01 | Endpoint LLM belum terverifikasi | `llm:smoke` dini; adapter; `DEMO_ONLY` |
| RK-02 | Kualitas koreksi Jerman/Jepang | Golden set; verifikasi kutipan; tandai keterbatasan |
| RK-03 | Waktu ketat | Prioritas batch; alur teks dulu |
| RK-10 | Dianggap chatbot biasa | Jejak Keputusan, memori, maskot, koreksi terverifikasi |
| RK-NEW-01 | Gaya robot-heads kurang selaras dengan arah dewasa | Warna lewat props; pembungkus agar dapat diganti |
| RK-NEW-02 | Efek scroll atau observer tidak berjalan di browser tertentu | Konten landing tetap visible sebagai fallback; motion hanya enhancement dan hanya dipakai di landing |
| RK-NEW-03 | Font tidak mencakup huruf Jepang | Pasangkan Noto Sans/Serif JP |
| RK-NEW-04 | Biaya speech dan TTS melonjak | Kuota; cache "Dengar contoh"; pemantauan |

> Penomoran `RK-NEW-xx` sementara; gabungkan ke daftar risiko resmi setelah dokumen 01 dirapikan (penomoran RK-09–RK-13 di dokumen 01 tidak berurutan).
