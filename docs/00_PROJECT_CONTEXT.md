---
inclusion: auto
---

# InterviU — Project Context

**Versi:** 1.1
**Tanggal:** 27 Desember 2026
**Status:** Current implementation snapshot — FE+BE monorepo synchronized through commit `7cac753`; remaining gaps are tracked explicitly in the SRS and proposal.
**Sumber masukan:** `01-product-and-scope-updated.md` (v1.0, 22 Okt 2026), `DESIGNER_GUIDE.md` (belum dibaca saat dokumen ini ditulis), hasil riset referensi desain, maskot, dan speech.

> Tanda `[ISI]` berarti keputusan belum final atau belum diverifikasi. Agent tidak boleh mengarang nilainya; tanyakan ke ketua tim atau catat sebagai asumsi di EXECUTION_LOG.
> Tanda `USULAN` berarti rancangan dari dokumen ini yang belum dikonfirmasi tim.

> **Catatan sinkronisasi:** Bagian awal dokumen ini adalah konteks produk yang
> historis. Untuk status implementasi terbaru, gunakan `docs/03_RUNBOOK.md`,
> `docs/00_SRS_INDEX.md`, dan entri `FE-EXEC-062`.

---

## 1. Latar Belakang

### Masalah
Pelajar SMK dan lulusan baru di Indonesia yang menarget magang atau kerja di perusahaan berbahasa Inggris, Jerman, atau Jepang punya tiga hambatan: tidak punya lawan latihan wawancara, takut salah bicara, dan tidak tahu bagian mana dari jawabannya yang lemah. Latihan sendiri tidak memberi umpan balik. Tutor manusia mahal dan tidak selalu tersedia.

### Solusi
**InterviU** adalah aplikasi web latihan wawancara kerja dalam bahasa asing. Pengguna mengunggah CV (dan boleh menambahkan lowongan), lalu seorang AI Agent menyusun rencana wawancara dan mewawancarai pengguna dalam 6 pertanyaan. Setelah sesi, pengguna menerima umpan balik dalam dua jalur terpisah: **Isi** (apa yang dijawab) dan **Bahasa** (bagaimana jawabannya diucapkan atau ditulis). Agent mengingat kelemahan yang berulang antar sesi, dan "Jejak Keputusan" memperlihatkan bagaimana agent bekerja.

### Konteks Lomba
- **Acara:** Web Design and Development Competition, IDN International Festival 2026.
- **Tema:** Young Innovators, Global Explorers.
- **Peserta:** [ISI — nama tim dan anggota].
- **Syarat penting:** web online dapat diakses juri, bukan sekadar mockup; AI harus berperan nyata; pemakaian AI (di produk dan saat menulis kode) disebut jujur di proposal; karya orisinal.

### Jadwal Lomba (dari dokumen 01 v1.0, perlu diverifikasi ulang)

| Tahap | Tanggal di dokumen 01 |
|---|---|
| Persiapan tanpa kode | 22–25 Okt 2026 |
| Mulai kode | 26 Okt 2026 |
| First Draft | 1 Nov 2026 |
| Final Submission | 9 Nov 2026 |
| Final onsite | 21 Nov 2026 |

> Catatan: dokumen ini ditulis pada 11 Des 2026, sehingga sebagian tanggal di atas tampak sudah lewat. Dokumen 01 juga mencatat dua tanggal di guidebook yang saling bertentangan (batas pendaftaran, serta jadwal penilaian dan pengumuman finalis). `[ISI]` — perbarui tabel ini setelah panitia mengonfirmasi.

### Pre-existing, Pustaka Pihak Ketiga, dan Pemakaian AI
- **Pre-existing code:** `[ISI — tidak ada / sebutkan]`.
- **Pustaka pihak ketiga yang sudah diputuskan:** `robot-heads` (maskot, lisensi MIT) dan `visi-react` (maskot Ruang Wawancara, lisensi MIT). Atribusi wajib dicantumkan di README, halaman Privasi & Cara Kerja, dan proposal.
- **Referensi desain (bukan salinan):** template 8B.com **Pipit** (nuansa) dan **Saylo** (struktur panel bahasa), keduanya gratis berlisensi MIT. Hasil akhir harus orisinal; jangan menyalin markup, copy, atau aset.
- **Pemakaian AI di produk:** LLM **aerolink** (`gpt-6-luna` → fallback `gpt-6.1-terra`), STT **Groq Whisper** (fallback Azure AI Speech), TTS **Azure AI Speech Neural** (fallback Edge TTS), Pronunciation Assessment **Azure AI Speech** (`en-US` saja). ElevenLabs tidak dipakai di MVP.
- **Pemakaian AI saat pengembangan:** agent FE dan BE bekerja dari SRS. Wajib disebut di proposal.

---

## 2. Business Domain

### Industri
EdTech — latihan wawancara kerja dan komunikasi profesional dalam bahasa asing.

### Proses Bisnis Inti

```text
Daftar/Masuk → Unggah CV (+ lowongan, opsional) → Agent memahami profil dan lowongan
→ Rencana wawancara + briefing → Wawancara 6 pertanyaan (teks atau suara)
→ Penilaian dua jalur (Isi, Bahasa) + pengucapan sebagai pendamping
→ Laporan + Review per jawaban → Catatan Bahasa Pribadi → Sesi berikutnya
```

### Tipe Output

| Output | Keterangan |
|---|---|
| Rencana Wawancara | 6 topik berbobot, disusun dari CV dan lowongan |
| Pertanyaan Wawancara | Dalam bahasa target; pertanyaan lanjutan adaptif |
| Laporan Isi | Skor estimasi per aspek + saran, berbahasa Indonesia |
| Laporan Bahasa | Koreksi dengan kutipan terverifikasi + penjelasan Indonesia |
| Kartu Pengucapan | Pendamping; kata prioritas yang perlu dilatih |
| Catatan Bahasa Pribadi | Kelemahan berulang antar sesi |
| Arah Karier | Saran sederhana bila pengguna tidak punya lowongan |

---

## 3. Struktur Tim dan Role

### Tim Pengembang

| Peran | Tanggung jawab |
|---|---|
| Ketua tim / pemilik produk | Keputusan produk, penyerahan lomba, sumber kebenaran PRD |
| Designer | `DESIGNER_GUIDE.md`, token visual, alur halaman |
| FE Agent | Mengerjakan seluruh `SRS_[MOD]_FE.md` |
| BE Agent | Mengerjakan seluruh `SRS_[MOD]_BE.md` |
| Wiring | FE dan BE Agent menyambungkan kontrak lewat SRS Index |

### Role Aplikasi

| Role | Akses |
|---|---|
| `LEARNER` | Hanya data miliknya sendiri |
| `DEMO_JUDGE` | Sandbox demo; tidak menyentuh data pengguna nyata |
| `ADMIN` | Panel admin di luar cakupan MVP; jika dibutuhkan hanya metadata operasional (log AI, kuota) tanpa isi percakapan — tidak ada endpoint admin di MVP |
| `TEACHER` | P2 / di luar MVP; read-only |

### Pihak Ketiga

| Pihak | Peran | Status |
|---|---|---|
| LLM provider | Perencanaan, pertanyaan, evaluasi, laporan | **Diputuskan** — aerolink `https://cgapi.aerolink.lat/v1` (OpenAI-compatible); `gpt-6-luna` → fallback `gpt-6.1-terra` |
| Groq (Whisper) | STT (transkrip jawaban) | **Diputuskan** — primer, free tier 8 jam audio/hari |
| Azure AI Speech | TTS + Pronunciation Assessment + STT fallback | **Diputusan** — free tier 500.000 char TTS/bulan + 5 jam STT/bulan |
| Edge TTS | TTS fallback tanpa kuota | **Diputuskan** — dipakai hanya saat Azure F0 habis |
| ElevenLabs | TTS premium opsional | **Ditunda** — free tier hanya 10.000 karakter (≈ 8 sesi); tidak dipakai di MVP |
| Hosting | Vercel Hobby | **Diputuskan** |
| Database | PostgreSQL (Supabase) | **Diputuskan** |

---

## 4. Persona Target

### Rani — siswi SMK, 17 tahun
Ingin magang di perusahaan berbahasa Inggris atau Jepang. Grogi bicara bahasa asing, takut salah tanpa tahu salahnya di mana. Memakai HP. Butuh suasana aman dan umpan balik berbahasa Indonesia.

### Dika — lulusan baru, 22 tahun
Menarget perusahaan Jerman. Butuh pertanyaan yang relevan dengan CV dan lowongan, serta koreksi register formal (Sie, etiket). Memakai laptop dan HP.

### Sekunder
Guru atau pendamping yang ingin melihat contoh output. Dilayani oleh Sesi Contoh tanpa login.

---

## 5. System Vision dan Core Principles

| ID | Prinsip | Implikasi |
|---|---|---|
| CP-01 | **Bukti di setiap koreksi** | Koreksi dengan kutipan yang tidak terbukti ada di jawaban tidak ditampilkan (BR-09 dok 01). |
| CP-02 | **Skor dihitung di kode** | LLM hanya memberi sub-skor per rubrik; agregasi dan pembobotan di kode (BR-07). |
| CP-03 | **Dua jalur terpisah** | Isi dan Bahasa tidak dicampur; pengucapan hanya pendamping (BR-22). |
| CP-04 | **Agent terlihat bekerja** | Jejak Keputusan tampil di Pahami, Ruang Wawancara, dan Laporan. |
| CP-05 | **Tidak mengarang** | Kerangka jawaban hanya memakai fakta dari CV pengguna (BR-10). |
| CP-06 | **Privasi dan kendali data** | Hanya teks yang disimpan; tidak ada file atau rekaman; hard delete kapan saja (BR-12, BR-13). |
| CP-07 | **Selalu ada jalan keluar** | Mode teks bila mic gagal; Sesi Contoh bila kuota habis atau provider mati. |
| CP-08 | **Estimasi, bukan tes resmi** | Skor adalah estimasi latihan; tidak menyetarakan dengan CEFR atau JLPT (BR-08). |
| CP-09 | **Mobile-first dan aksesibel** | Target utama memakai HP; kontras, fokus, dan reduced motion wajib. |
| CP-10 | **Maskot menampilkan status, bukan menilai** | Ekspresi maskot mewakili status agent; tidak pernah bereaksi negatif terhadap kualitas jawaban. |
| CP-11 | **Provider tertutup di balik adapter** | Komponen UI dan domain tidak tahu nama vendor (BR-23). |
| CP-12 | **Input impor adalah data, bukan instruksi** | Isi CV dan lowongan tidak boleh mengubah perilaku agent (prompt injection). |

---

## 6. Performance and Architecture Guidelines

### Filosofi
Aplikasi monolit Next.js yang sederhana. Tidak ada microservice, message queue, atau object storage (CV tidak disimpan sebagai file). Kompleksitas hanya dibenarkan oleh kebutuhan lomba atau keamanan.

### Arsitektur Aplikasi (USULAN)

> **Keputusan K-MONO-01 (24 Des 2026):** FE dan BE berada dalam **satu repo**
> dan **satu aplikasi Next.js**, lalu dideploy ke **satu project Vercel**.
> request FE ke BE berjalan same-origin (tanpa CORS), cookie sesi
> `interviu_session` tidak perlu `SameSite=None`, dan `types/` adalah satu
> sumber kebenaran DTO untuk kedua sisi. Domain pertama: `*.vercel.app`.

```text
Browser (Next.js client)
  ├─ TanStack Query (server state)
  ├─ Web Audio (AnalyserNode → level suara)
  └─ Maskot (wrapper robot-heads)
        │  HTTPS
Route Handlers (app/api/**)  ← auth, ownership, validasi, rate limit
        │
lib/domain · lib/scoring · lib/verification   ← logika murni, dapat diuji
        │
lib/providers/{llm, stt, pronunciation, tts}  ← adapter + kontrak ternormalisasi
        │
        PostgreSQL (Drizzle) · Azure Speech · Groq Whisper · Edge TTS · LLM gateway (aerolink)
```

### Pipeline Wawancara

```text
CV + lowongan → Ekstraksi profil → Analisis lowongan → Kecocokan
→ Rencana 6 topik (bobot BR-03) → Pertanyaan 1
→ [jawab] → Evaluasi Isi ∥ Evaluasi Bahasa (∥ Pronunciation Assessment bila suara)
→ Verifikasi kutipan (kode) → Hitung skor (kode) → Keputusan pertanyaan lanjutan?
→ ... ulang sampai 6 giliran → Laporan → Pembaruan Catatan Bahasa
```

### Komponen AI (pemetaan ke ID A1–A7 dok 03 belum tersedia — pemetaan internal dipakai)

| Komponen | Tugas | Keluaran |
|---|---|---|
| Ekstraksi Profil | CV → profil terstruktur | JSON tervalidasi skema |
| Analisis Lowongan | Teks/link lowongan → persyaratan | JSON tervalidasi skema |
| Perencana | Profil + lowongan → rencana 6 topik | JSON |
| Pewawancara | Pertanyaan berikutnya + keputusan lanjutan + `delivery` | JSON |
| Evaluator Isi | Sub-skor 4 aspek + saran | JSON |
| Evaluator Bahasa | Sub-skor 4 aspek + koreksi bersertakan kutipan | JSON |
| Penyusun Laporan | Ringkasan dan prioritas | JSON |
| Pembuat Kerangka | Kerangka jawaban dari fakta CV (Latihan) | JSON |

### Guardrail AI
- Semua keluaran model divalidasi skema; bila gagal, **ulang satu kali**, lalu tampilkan status gagal yang jujur.
- Kutipan koreksi diverifikasi di kode terhadap teks jawaban asli.
- Skor, bobot, dan agregasi dihitung di kode.
- Tidak menyimpulkan demografi, kepribadian, atau kemampuan bahasa resmi pengguna.
- Teks CV dan lowongan dibungkus sebagai data; instruksi di dalamnya diabaikan.
- Prompt internal dan nama model tidak dikirim ke client.

### Adapter Provider (BR-23)
Empat interface internal; implementasi vendor hanya hidup di `lib/providers/**`.

| Interface | Implementasi awal | Keluaran ternormalisasi |
|---|---|---|
| `LLMProvider` | aerolink (`gpt-6-luna` → `gpt-6.1-terra`) | teks atau JSON + token + latency |
| `SpeechToTextProvider` | Groq Whisper (primer) → Azure AI Speech (fallback) | transkrip, bahasa, confidence |
| `PronunciationAssessmentProvider` | Azure AI Speech (hanya `en-US`) | skor per kata dan metrik; metrik tak tersedia = `not_available` |
| `TextToSpeechProvider` | Azure AI Speech Neural (primer) → Edge TTS (fallback) | audio + opsional `alignment` |

Fakta provider yang sudah diverifikasi dari dokumentasi resmi:
- Azure Pronunciation Assessment memberi akurasi, fluency, completeness, dan prosody, dengan detail kata, suku kata, dan fonem. **Prosody hanya tersedia untuk en-US**, jadi Deutsch dan 日本語 menampilkan `not_available`.
- Jawaban wawancara adalah ucapan bebas tanpa teks acuan; completeness dan deteksi miscue kemungkinan tidak berlaku. `[ISI]` — uji dengan golden set.
- Kualitas penilaian bergantung pada akurasi STT; kata yang salah dikenali tidak boleh langsung dianggap salah ucap.
- ElevenLabs menyediakan endpoint `with-timestamps` dan `stream-with-timestamps` dengan waktu mulai dan selesai **per karakter**. Tidak ada data viseme.

### Maskot dan Sinkron TTS (keputusan: opsi C — dua pembungkus, `robot-heads` + `visi-react`)
- Pustaka: `robot-heads` (MIT, React ≥ 18, canvas, tanpa dependensi runtime) untuk **seluruh halaman kecuali Ruang Wawancara**, dan `visi-react` (MIT, React 18/19, WebGL, tanpa dependensi runtime) untuk **hanya Ruang Wawancara** — avatar agent yang ekspresif, dipetakan ke palet InterviU lewat opsi `colours` per feeling (`DESIGN.md` §4.2).
- Dibungkus dalam komponen sendiri `components/mascot/Mascot.tsx` dan `components/mascot/VisiMascot.tsx` sehingga bisa diganti tanpa menyentuh halaman. Pencatatan sebagai ADR.
- Kontrak internal: `state` dan `level` (0–1). Komponen tidak tahu soal ElevenLabs.
- **Status teknis** ditentukan kejadian nyata aplikasi, bukan LLM: permintaan menunggu → `thinking`; event `play` audio → `speaking`; `ended` → `listening`; mic aktif atau input fokus → `listening`; kegagalan → `error`; offline → `offline`.
- **Level bicara** dari `AnalyserNode` pada audio yang benar-benar diputar, sehingga sinkron secara alami dan bekerja untuk tiga bahasa tanpa data fonem. `[ISI]` — belum diimplementasikan: BE TTS masih stub sehingga tidak ada elemen audio yang bisa dianalisis. `visi.voice(level)` tersedia untuk disambungkan nanti.
- **Isyarat agent** terbatas: `delivery.tone ∈ {warm, neutral, probing, closing}`; nilai di luar daftar jatuh ke `neutral`.
- Pemetaan ke status robot-heads (idle, thinking, listening, speaking, happy, error, sleeping): `probing → thinking`, `offline → sleeping`. Ke Visi (`activity` + `feeling`): `idle → idle/calm`, `listening → listening/curious`, `thinking → thinking/calm`, `speaking → speaking/warm`, `probing → thinking/curious`, `happy → idle/delighted`, `error → idle/startled`, `offline → idle/calm`.
- Aturan: Mode Simulasi tidak boleh bereaksi berbeda terhadap kualitas jawaban; tidak ada ekspresi sedih, kecewa, atau marah (`error` memakai `startled`, bukan `angry`/`deflated`/`disdainful`); informasi status juga tersedia sebagai teks (`aria-live`); gerak dikurangi saat `prefers-reduced-motion` (Visi menanganinya sendiri lewat `still`).

### Kuota dan Kontrol Biaya (BR-15)
- Per pengguna per hari (zona WIB): maksimal **3 sesi baru** dan **40 pemanggilan AI**; nilai dapat dikonfigurasi lewat environment.
- Batas token global harian: **10.000.000 token** (`QUOTA_GLOBAL_TOKENS_PER_DAY`) ≈ 240 sesi/hari. Batas suara: **28.800 detik/hari** (`QUOTA_GLOBAL_SPEECH_SECONDS_PER_DAY`, selaras free tier Groq) dan **18.000 detik/bulan** (`QUOTA_SPEECH_SECONDS_PER_MONTH`, selaras free tier Azure F0).
- Kuota habis → tawarkan Sesi Contoh, bukan layar kosong.

### Pekerjaan Latar
- Sesi `in_progress` yang tidak aktif ditandai `abandoned` (BR-16) lewat **lazy check** saat `GET /api/sessions` dibaca, dengan ambang **2 jam** sejak `last_activity_at` (TS-10). Evaluasi yang menggantung pada status `evaluating` dipulihkan oleh **reaper** yang dipicu polling `GET /api/answers/[id]/evaluation` bila sudah melewati 2 menit.
- Pembersihan sesi dan data sesuai permintaan hapus pengguna (BR-13).

### Pemantauan
- Tabel `ai_runs` mencatat komponen, model, token, latency, status, dan galat — **tanpa isi** percakapan, CV, atau jawaban.
- Skrip `llm:smoke` dan health check untuk memverifikasi provider (RK-01).
- Tombol darurat `DEMO_ONLY`: bila provider mati saat penjurian, alihkan ke Sesi Contoh.

---

## 7. Tech Stack

Lihat `00_TECH_STACK.md` untuk daftar lengkap, package yang diizinkan, dan rencana TanStack Query. Ringkasnya (`USULAN`, mengikuti standar tim): Next.js App Router, React 19, TypeScript strict, Tailwind CSS 4, TanStack Query, Drizzle ORM + PostgreSQL, adapter untuk LLM, Azure Speech, dan ElevenLabs.

---

## 8. Module Overview

Rute bersifat `USULAN`; kode layar H1–H14 diturunkan dari dokumen 01 dan **harus dicocokkan** dengan `DESIGNER_GUIDE.md`.

| Kode | Modul | Layar | Rute | SRS FE | SRS BE |
|---|---|---|---|---|---|
| AUTH | Akun, masuk, persetujuan privasi | H12 | `/login`, `/register` | `SRS_AUTH_FE` | `SRS_AUTH_BE` |
| DOC | Unggah CV dan dokumen | H2 | `/setup` | `SRS_DOC_FE` | `SRS_DOC_BE` |
| PROF | Profil terstruktur dan memori | H2, H3, H14 | `/understand/[sessionId]` | `SRS_PROF_FE` | `SRS_PROF_BE` |
| JOB | Analisis lowongan | H2, H3 | `/setup`, `/understand/[sessionId]` | `SRS_JOB_FE` | `SRS_JOB_BE` |
| PLAN | Rencana, kecocokan, briefing | H3, H4 | `/understand/[sessionId]`, `/briefing/[sessionId]` | `SRS_PLAN_FE` | `SRS_PLAN_BE` |
| INT | Ruang Wawancara | H5 | `/room/[sessionId]` | `SRS_INT_FE` | `SRS_INT_BE` |
| SPCH | STT, TTS, Pronunciation | H4, H5 | (tertanam) | `SRS_SPCH_FE` | `SRS_SPCH_BE` |
| MASC | Maskot | H1, H5, H6, lainnya | (tertanam) | `SRS_MASC_FE` | `SRS_MASC_BE` |
| EVAL | Penilaian dua jalur | H5, H7 | (tertanam) | `SRS_EVAL_FE` | `SRS_EVAL_BE` |
| REP | Laporan, review, jawab ulang | H6, H7, H11 | `/report/[sessionId]` | `SRS_REP_FE` | `SRS_REP_BE` |
| HOME | Beranda, riwayat, catatan bahasa | H13, H9 | `/home`, `/history` | `SRS_HOME_FE` | `SRS_HOME_BE` |
| CAR | Arah karier | H8 | `/career` | `SRS_CAR_FE` | `SRS_CAR_BE` |
| SET | Privasi, cara kerja, pengaturan | H10, H14 | `/privacy`, `/settings` | `SRS_SET_FE` | `SRS_SET_BE` |
| SYS | Halaman sistem, kuota, offline | — | 404, error, modal | `SRS_SYS_FE` | `SRS_SYS_BE` |
| DEMO | Sesi Contoh dan akun juri | — | `/contoh` | `SRS_DEMO_FE` | `SRS_DEMO_BE` |
| OPS | Log AI, kuota, biaya, health | — | `/api/health`, internal | `SRS_OPS_FE` | `SRS_OPS_BE` |

> `SRS_OPS_FE` dan `SRS_MASC_BE` mungkin tipis atau kosong; catat sebagai `N/A` di SRS Index bila memang tidak ada pekerjaan.

---

## 9. Alur Bisnis End-to-End

1. Pengguna membuka Landing → Daftar atau Masuk → menyetujui privasi dan penggunaan AI.
2. Pengguna mengunggah CV (PDF, DOCX, atau teks) dan, bila ada, link atau teks lowongan.
3. Agent mengekstrak profil dan menganalisis lowongan; pengguna memeriksa dan mengedit profil.
4. Agent menyusun rencana 6 topik dan kecocokan; pengguna memilih bahasa target, level, dan mode (Simulasi atau Latihan).
5. Briefing menampilkan etiket budaya bahasa target dan pengecekan mikrofon (jika gagal, mode teks).
6. Ruang Wawancara: maskot dan TTS membacakan pertanyaan; pengguna menjawab dengan teks atau suara.
7. Setiap jawaban dievaluasi (Isi, Bahasa, dan pengucapan bila suara); mode Latihan menampilkan umpan balik langsung, Simulasi menunda sampai akhir.
8. Setelah 6 giliran, Laporan menampilkan skor estimasi, koreksi terverifikasi, kartu pengucapan, dan Jejak Keputusan.
9. Review per jawaban menampilkan kutipan, koreksi, penjelasan Indonesia, dan kata-kata yang perlu dilatih.
10. Kelemahan berulang masuk Catatan Bahasa Pribadi dan dipakai agent pada sesi berikutnya.

### Cabang dan Kegagalan

| Situasi | Perilaku |
|---|---|
| Tidak punya lowongan | Arah Karier sederhana dari CV |
| Link lowongan gagal dibaca | Tempel teks |
| CV gagal dibaca | Tempel teks |
| Mic tidak tersedia atau ditolak | Mode teks penuh |
| Provider speech gagal | Turun ke teks; sesi tidak batal (BR-25) |
| Sesi terputus | Lanjut lintas perangkat (BR-16) |
| Sesi dihentikan | Laporan parsial bila ≥ 1 jawaban (BR-17) |
| Login kedaluwarsa | Modal masuk ulang tanpa kehilangan jawaban |
| Kuota habis | Tawarkan Sesi Contoh |
| Evaluasi gagal valid dua kali | Status gagal yang jujur + opsi coba lagi |

---

## 10. RBAC Summary

| Aksi | LEARNER | DEMO_JUDGE | ADMIN | TEACHER (P2) |
|---|:---:|:---:|:---:|:---:|
| Kelola CV, profil, sesi sendiri | ✅ | Sandbox | ❌ | ❌ |
| Wawancara dan laporan | ✅ | Sandbox | ❌ | ❌ |
| Hapus data sendiri | ✅ | ❌ | ❌ | ❌ |
| Lihat Sesi Contoh | ✅ | ✅ | ✅ | ✅ |
| Metadata operasional (`ai_runs`, kuota) | ❌ | ❌ | ✅ tanpa isi | ❌ |
| Baca laporan pengguna lain | ❌ | ❌ | ❌ | Read-only (P2) |

Aturan: `userId` dari client hanyalah hint; BE memverifikasi sesi dan kepemilikan. Setiap query memiliki scope `user_id`. RLS (bila dipakai) adalah defense-in-depth.

---

## 11. Glossary

| Istilah | Arti |
|---|---|
| Isi | Jalur penilaian untuk apa yang dijawab (relevansi, kedalaman, dst.) |
| Bahasa | Jalur penilaian untuk tata bahasa, kosakata, kewajaran, dan etiket |
| Pengucapan | Metrik pendamping dari Pronunciation Assessment; bukan jalur utama |
| Jejak Keputusan | Tampilan keputusan agent (apa yang dibaca, dipilih, dan mengapa) |
| Sesi | Satu wawancara 6 giliran |
| Giliran | Satu pasang pertanyaan dan jawaban |
| Mode Simulasi | Umpan balik ditunda sampai laporan akhir |
| Mode Latihan | Umpan balik muncul setelah tiap jawaban; kerangka jawaban tersedia |
| Pertanyaan lanjutan | Pertanyaan tambahan adaptif hasil keputusan agent (BR-02) |
| Koreksi terverifikasi | Koreksi yang kutipannya terbukti ada di jawaban asli |
| Catatan Bahasa Pribadi | Kelemahan berulang pengguna yang diingat agent |
| Sesi Contoh | Sesi statis tanpa login dan tanpa panggilan AI (`/contoh`) |
| `not_available` | Penanda metrik yang tidak didukung bahasa atau provider |
| Maskot | Wajah interaktif agent (robot-heads) yang menampilkan status |
| `delivery` | Isyarat bernada dari agent untuk maskot |
| WIB | Zona waktu reset kuota harian |
| FE/BE SRS | Spesifikasi terpisah untuk sisi tampilan dan sisi server |

---

## 12. Konvensi Dokumen

### ID

| Item | Format | Contoh |
|---|---|---|
| Feature | `F-[MOD]-NN` | `F-INT-03` |
| FR (FE) | `FR-[MOD]-FE-NNN` | `FR-INT-FE-004` |
| FR (BE) | `FR-[MOD]-BE-NNN` | `FR-INT-BE-004` |
| Acceptance | `AC-[MOD]-FE-NNN` atau `AC-[MOD]-BE-NNN` | `AC-EVAL-BE-002` |
| Business rule | `BR-[MOD]-NNN` (didefinisikan di SRS BE) | `BR-EVAL-004` |
| Validation | `VR-[MOD]-NNN` (didefinisikan di SRS BE, dicerminkan di FE) | `VR-DOC-001` |
| API | `API-[MOD]-NNN` (didefinisikan di SRS BE) | `API-INT-002` |
| Workflow | `WF-[MOD]-NNN` | `WF-INT-001` |
| Risiko | `RK-NN` | `RK-01` |
| Keputusan arsitektur | `ADR-NNN` | `ADR-005` |

ID lama dari dokumen 01 (`BR-01…25`, `RK-01…13`, `ADR-001…`) dipetakan di `01_PRD.md`.

### Penulisan
- Bahasa dokumen: Indonesia. Istilah teknis tetap Inggris.
- UI default berbahasa Indonesia (BR-19); copy dikelola lewat key.
- Gunakan istilah **Isi** dan **Bahasa** secara konsisten.

### Status FR

| Status | Arti |
|---|---|
| `Pending` | Belum diverifikasi ada dan berfungsi |
| `Pending — Stub BE` | FE selesai memakai fixture sesuai DTO; menunggu BE |
| `Pending — Menunggu FE` | BE selesai; belum ada konsumen |
| `Partial` | Sebagian berjalan; gap ditulis di heading |
| `Done` | Route, UI/API, authorization, persistence, error handling, dan acceptance test terverifikasi |

Jangan menandai `Done` untuk fitur suara, koreksi pengucapan non-Inggris, atau maskot sebelum diuji end-to-end.

---

## 13. Metodologi Pengembangan dengan AI Agent

### Alur
1. `00_PROJECT_CONTEXT.md`, `01_PRD.md`, `00_TECH_STACK.md`, `00_CODEBASE.md`, dan `00_SRS_INDEX.md` adalah sumber kebenaran.
2. Agent menulis SRS per modul dalam dua berkas: `SRS_[MOD]_FE.md` dan `SRS_[MOD]_BE.md`. FE dan BE tidak boleh bercampur dalam satu berkas.
3. BE memiliki kontrak API (route, DTO, validasi, kode galat). FE memiliki state UI, hook, dan copy.
4. Kunci penyambung: **Feature ID** dan **API ID**. Perubahan kontrak dicatat di EXECUTION_LOG.
5. Setiap agent yang mengeksekusi satu poin SRS menulis entri keputusan di `docs/EXECUTION_LOG.md`. Berkas ini **dibuat oleh agent saat eksekusi pertama**, tidak diinisialisasi di awal.

### Aturan Agent
- Baca `00_CODEBASE.md` sebelum mengerjakan modul; baca hanya SRS modul yang ditugaskan.
- Jangan mengubah berkas di luar sisi (FE/BE) sendiri kecuali permukaan kontrak bersama, dan itu wajib dicatat.
- Jangan menambah dependency di luar daftar di `00_TECH_STACK.md` tanpa mencatat alasan.
- Jangan mengarang nilai `[ISI]`.
- Jangan menandai `Done` tanpa verifikasi; jalankan `npm run lint` dan `npm run build`.
- Logic non-trivial meninggalkan satu pemeriksaan yang dapat dijalankan (test atau skrip).
- Pastikan setiap klaim di UI dan proposal sesuai kondisi `Done` yang sebenarnya.

### Format Entri EXECUTION_LOG

```markdown
## [EXEC-NNN] Judul singkat
**Tanggal:** YYYY-MM-DD
**Agen:** FE | BE
**SRS:** SRS_[MOD]_[FE|BE].md — FR-[MOD]-[FE|BE]-NNN
**Status:** Done | Partial | Blocked

### Latar Belakang
### Keputusan
### Files Changed
### Verification
### Dampak ke Sisi Lain (kontrak/wiring)
```

Penomoran berurutan tanpa duplikat.

---

## 14. Aturan UI dan Frontend

### Arah Visual (USULAN; sumber kebenaran visual: `DESIGNER_GUIDE.md`)
**Ramah di luar, serius di dalam.** Landing dan onboarding hangat; Ruang Wawancara dan Laporan tenang dan fokus.
- Nuansa mengacu pada Pipit: latar gradien periwinkle lembut, tinta indigo tua, heading serif editorial, panel pastel, foto atau ilustrasi membulat. Tambahkan satu aksen hangat (amber atau coral) agar tidak terasa klinis.
- Struktur panel bahasa mengacu pada Saylo, tetapi isi kartu bahasa diganti **pertanyaan pembuka wawancara** dalam bahasa masing-masing, bukan sapaan.
- Lebih dewasa daripada Saylo: warna lebih kalem, sudut kartu kecil (12–16 px), garis tipis, heading tidak terlalu lebar, motion halus.
- Token (palet, font, spacing, radius, motion): `[ISI — dari DESIGNER_GUIDE.md]`.

### Tipografi
- Heading serif dan body sans `[ISI]`.
- Huruf Jepang wajib terbaca: pasangkan dengan Noto Sans JP atau Noto Serif JP. Font template referensi kemungkinan tidak mencakup huruf Jepang; periksa.

### Aksesibilitas (target Lighthouse ≥ 90)
- Kontras teks memenuhi WCAG AA; hati-hati teks pastel di atas latar pastel.
- Target sentuh minimal 44 px; fokus terlihat; label dan ARIA lengkap.
- Status tidak hanya memakai warna (ikon atau teks pendamping).
- `prefers-reduced-motion` dihormati, termasuk maskot dan transisi.
- Status maskot juga dibacakan lewat `aria-live`.

### Wajib di Setiap Layar
Rute dan guard; loading; empty; error dengan retry; success; disabled saat mutation; mobile 360–414 px dan desktop 1280 px; key teks ID (dan EN bila stretch); status asinkron yang jujur (evaluasi p95 ≤ 15 detik).

### Browser
Chrome, Edge, dan Firefox harus lolos. Efek berbasis CSS scroll-driven animation tidak berjalan di Firefox; sediakan fallback statis dan batasi efek pin di landing saja.

### Aturan Komponen
- Gunakan komponen yang sudah ada; buat baru hanya bila belum ada.
- Satu library ikon saja `[ISI]`; dilarang mencampur.
- Komponen tidak mengakses DB, secret, atau nama vendor.

---

## 15. Kepatuhan Lomba (Ringkas)

Daftar lengkap ada di `01_PRD.md` §Constraints. Yang wajib dijaga agent:
- Web online yang bisa diakses juri dan akun demo yang berfungsi.
- Tidak mengklaim fitur sebelum `Done` (suara, pengucapan non-Inggris, dan maskot khususnya).
- Pemakaian AI di produk dan di pengembangan disebut jujur.
- Atribusi `robot-heads` dan referensi desain dicantumkan.
- Karya orisinal; template hanya referensi gaya.
