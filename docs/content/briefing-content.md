# InterviU — Konten Briefing, Etiket Wawancara & Arah Visual

**Status:** Konten v1 — dokumen sumber untuk implementasi `lib/domain/briefing.ts`
**Tanggal:** 14 Desember 2026
**Cakupan:** 3 bahasa target (`en-US`, `de-DE`, `ja-JP`) × 3 level (`beginner`, `intermediate`, `advanced`)
**Di luar cakupan:** token warna, tipografi, spacing, komponen UI, animasi teknis — seluruhnya milik tim FE/designer (`DESIGN.md`, `design-refference/`) yang **belum** ada di repo.

> Dokumen ini **hanya berisi teks dan deskripsi**. Tidak ada satu pun nilai warna, ukuran font, atau nama komponen library di sini. Kalau sebuah baris terasa seperti spesifikasi visual, itu bug dokumen ini — pindahkan ke `DESIGN.md`.

---

## 0. Cara Pakai Dokumen Ini

### 0.1 Untuk Backend

Isi dokumen ini adalah **data statis**, bukan output LLM. Backend mengimplementasikannya di `lib/domain/briefing.ts` dan menyajikannya lewat `GET /api/sessions/[sessionId]/briefing` (`API-PLAN-003`).

Satu bahasa target + satu level menghasilkan satu bundel briefing. Bundel itu **dipilih server** saat `POST /api/sessions/[sessionId]/plan` dipanggil, lalu disimpan sebagai bagian dari `sessions.plan_json` sehingga briefing yang tampil konsisten sepanjang sesi — tidak berubah-ubah tiap kali layar direfresh.

### 0.2 Untuk Frontend

FE **tidak** mengimplementasikan ulang isi ini. FE hanya merender:

| Data dari API | Ditampilkan sebagai |
|---|---|
| `etiquetteTips[]` | Daftar tips etiket di layar Briefing (H4) |
| `openingPhrases[]` | Contoh kalimat pembuka (satu dipilih/di-TTS) |
| `closingPhrases[]` | Contoh kalimat penutup |
| `structure.name` + `structure.hint` | Nama struktur jawaban (mis. "STAR") dan satu kalimat penjelasannya |
| `interviewerTone` | Nada yang ditampilkan di Briefing sebagai "gambaran interviewer" |
| `expectedAnswerSeconds` | Durasi jawaban yang ditampilkan ke pengguna sebagai acuan |

Copy Bahasa Indonesia untuk lapisan aplikasi (label, error, disclosure) ada di **§5** — itu bagian FE, tapi ditulis di sini supaya satu sumber bahasa.

### 0.3 Aturan Penulisan Isi

1. Semua `body`, `title`, `hint` ditulis **Bahasa Indonesia**. Semua `example`, `avoid`, `phrase` ditulis dalam **bahasa target**.
2. Bahasa Indonesia yang dipakai adalah bahasa kerja: lugas, tanpa jargon, tanpa nada menggurui.
3. Setiap tips punya **id stabil** (format `<lang>.<kategori>.<nama>`). Id tidak boleh berubah tanpa alasan yang dicatat di `docs/EXECUTION_LOG.md`.
4. **Tidak boleh** ada nomor telepon, alamat, nama orang nyata, atau klaim statistik yang tidak bisa diverifikasi.
5. Pronunciation Assessment hanya ada untuk `en-US`. Untuk `de-DE` dan `ja-JP`, daftar fokus pengucapan tetap ada — tapi hanya sebagai **coaching**, bukan skor otomatis. Aturan ini konsisten dengan `SRS_SPCH_BE.md` BR-SPCH-001.

---

## 1. Struktur Data yang Diharapkan (`lib/domain/briefing.ts`)

```ts
export type TargetLang = "en-US" | "de-DE" | "ja-JP";
export type InterviewLevel = "beginner" | "intermediate" | "advanced";
export type AnswerStructureId = "STAR" | "STAR-L" | "SPI" | "KWL" | "JPDC";

export interface EtiquetteTip {
  id: string;            // stabil, contoh: "en-US.structure"
  title: string;         // Bahasa Indonesia, label pendek (maks ~45 karakter)
  body: string;          // Bahasa Indonesia, 1-3 kalimat
  example?: string;      // frasa/struktur benar, dalam bahasa target
  avoid?: string;        // kesalahan khas, dalam bahasa target
}

export interface PhraseItem {
  id: string;
  text: string;          // dalam bahasa target
  note?: string;         // Bahasa Indonesia, kapan frasa ini dipakai
}

export interface BriefingContent {
  lang: TargetLang;
  level: InterviewLevel;
  interviewerTone: string;               // Bahasa Indonesia, 1-2 kalimat
  structure: {
    id: AnswerStructureId;
    name: string;                        // nama singkatan, mis. "STAR"
    hint: string;                        // Bahasa Indonesia, 1 kalimat
    steps: string[];                     // Bahasa Indonesia, 3-4 langkah
  };
  etiquetteTips: EtiquetteTip[];
  doSay: PhraseItem[];
  avoidSay: PhraseItem[];
  commonMistakes: { id: string; text: string; fix: string }[]; // semua Bahasa Indonesia
  openingPhrases: string[];             // 1 frasa per level (lihat §2.6 / §3.6 / §4.6)
  closingPhrases: string[];
  pronunciationFocus: { id: string; focus: string; example: string; note: string }[];
  pronunciationScorable: boolean;        // true hanya untuk en-US
  expectedAnswerSeconds: { min: number; max: number };
  timeLimitSeconds: number;             // 120
  interviewerPrompts: string[];          // contoh pertanyaan pembuka per level, bahasa target
}
```

| Field | Sumber di dokumen ini | Wajib ada |
|---|---|---|
| `interviewerTone` | §2.1 / §3.1 / §4.1 | Ya |
| `structure` | §2.2 / §3.2 / §4.2 | Ya |
| `etiquetteTips` | §2.3 / §3.3 / §4.3 | Ya |
| `doSay` / `avoidSay` | §2.4 / §3.4 / §4.4 | Ya |
| `commonMistakes` | §2.5 / §3.5 / §4.5 | Ya |
| `openingPhrases` / `closingPhrases` | §2.6 / §3.6 / §4.6 | Ya |
| `pronunciationFocus` | §2.7 / §3.7 / §4.7 | Ya |
| `expectedAnswerSeconds` | §2.8 / §3.8 / §4.8 | Ya |
| `interviewerPrompts` | §2.8 / §3.8 / §4.8 | Ya |

---

## 2. Bahasa Inggris (`en-US`)

### 2.1 Nada Pewawancara

> Warm, direct, encouraging. Menggunakan contractions ("I'm", "we're", "I'll"). Ada jeda nyata setelah pertanyaan. Sering memberi pengakuan positif singkat ("That's a good example", "Great") sebelum pertanyaan berikutnya. Bukan menggurui, bukan kaku.

Enam giliran, ± 15 menit. Pertanyaan dibuat **satu per satu** dan mengikuti jawaban sebelumnya (follow-up). Pewawancara virtual: kamera menyala, senyum pada sapaan, dan **tidak** melakukan hal yang mengganggu konsentrasi (tidak menulis, tidak minum).

### 2.2 Struktur Jawaban

| Field | Isi |
|---|---|
| `id` | `STAR` |
| `name` | `STAR` |
| `hint` | "Situasi, Tugas, Aksi, Hasil — empat langkah untuk jawaban yang bisa dipercaya." |
| `steps` | "Ceritakan situasinya dalam satu kalimat.", "Jelaskan tugasmu dan batasannya.", "Uraikan tindakan konkret yang kamu lakukan.", "Tutup dengan hasil — pakai angka bila ada." |

Varian `STAR-L` (tambahan *Learning*) dipakai sebagai **follow-up** setelah jawaban `STAR` yang sudah lengkap: "What did you learn from that?" — jawaban: "What would you do differently?"

### 2.3 Tips Etiket

| id | Title (ID) | Body (ID) | Example (en-US) | Avoid (en-US) |
|---|---|---|---|---|
| `en-US.greeting` | Sapaan pembuka yang hangat | Mulai dengan sapaan singkat dan terima kasih atas waktu mereka. Di AS, perkenalan singkat pembuka **diharapkan**, bukan dilewati. | "Good morning, thank you for joining today. My name is Alex and I lead the frontend team." | "Hi, so... let's start. Tell me about yourself." |
| `en-US.small-talk` | Obrolan kecil 10–20 detik | Sepakati obrolan kecil singkat sebelum pertanyaan: kabar, perjalanan, atau hal ringan. Maksimal 30 detik, lalu masuk inti. | "How has your week been so far?" | Cuaca yang berputar 2 menit. |
| `en-US.answer-first` | Jawaban dimulai dari hasil | Wawancara AS menghargai pola "result first": sebutkan hasil/konsekuensi dulu, baru cerita prosesnya. | "Yes, I did — I cut the page load time from 4 seconds to under 1." | "So, what happened was... first we... then we... and after that..." |
| `en-US.concise` | Singkat dan terukur | Target 60–90 detik per jawaban. Satu contoh per momen penting, gunakan angka, dan jangan mengulang poin yang sudah sempat disebut. | "Three things I'd improve: caching, code splitting, and the empty state." | "Oke jadi... jadi... terus... terus..." |
| `en-US.quantify` | Pakai angka | Jawab "seberapa" dengan angka: jumlah pengguna, waktu yang dihemat, jumlah orang, persentase. Pelamar tanpa angka terlihat tidak terukur. | "It cut average load time by 75%, from 4.1s to 1.0s." | "It became much faster." |
| `en-US.star` | Gunakan struktur STAR | Untuk pertanyaan perilaku ("Tell me about a time when..."), pakai empat langkah STAR. Persiapan: siapkan lima contoh yang bisa dipakai ulang. | "In my final-year project, I rebuilt our school's attendance page in React. I was the only developer on it, and I made it load under a second." | "I was responsible for the website of my school." |
| `en-US.resume-walkthrough` | Siapkan walk-through CV | "Walk me through your resume" sangat umum di AS. Siapkan 5–8 momen kunci dan satu kalimat untuk tiap baris penting. | "This line — that's my final-year project. This one — that's my internship at ..." | Membaca CV kata per kata dari atas. |
| `en-US.preparation` | Tunjukkan persiapan, bukan sekadar minat | Nyatakan alasan spesifik: produk, peran, atau Stack yang benar-benar kamu kenal. "I like working with users" terlalu umum. | "I used your product for a class project and noticed the onboarding flow broke on mobile, which is what I'm interested in fixing." | "I just want to learn and grow." |
| `en-US.questions` | Siapkan dua pertanyaan untuk mereka | Pertanyaan yang bagus: tentang tim, proses kerja, atau ekspektasi 6 bulan pertama. Jangan tanyakan hal yang sudah tertulis di halaman karier. | "What would success look like in this role after the first six months?" | "Do you have any desk with a window?" |
| `en-US.energy` | Spontan, jangan menghafal | Latihan dengan cara menjelaskan, bukan menghafal kalimat. Wawancara AS sangat menghargai spontaneitas yang tetap terarah. | Jawab dengan versi yang sedikit berbeda tiap kali, tapi dengan poin yang sama. | Mengulang kalimat yang sama persis seperti di latihan. |

### 2.4 Do Say / Avoid Say

| Do Say | Avoid Say |
|---|---|
| "I don't have direct experience with that yet, but the closest I've done is ..." | "I have no experience." (diam setelahnya) |
| "In my internship at ... , I was responsible for ..." | "My previous company was bad because the manager ..." |
| "That's a fair point — let me rephrase." | Diam 10 detik setelah pertanyaan. |
| "The result was that we reduced ..." | "I'm a hard worker, team player, and quick learner." |
| "Could you tell me more about how the team works?" | "I can do anything." |
| "I did that during my internship, but I didn't lead it." | "Can I know the salary range first?" |

### 2.5 Kesalahan Umum

| id | Kesalahan | Perbaikan |
|---|---|---|
| `en-US.mistake.too-long` | Jawaban lebih dari 3 menit | Batas 90 detik. Setelah dua contoh, tutup dengan ringkasan satu kalimat. |
| `en-US.mistake.no-story` | Daftar tanggung jawab tanpa cerita | Ambil satu contoh konkret dengan angka dan satu hasil. |
| `en-US.mistake.blame` | Menyalahkan orang lain | Bicara hanya tentang apa yang bisa kamu kendalikan dan apa yang kamu pelajari. |
| `en-US.mistake.silence` | Jeda terlalu lama saat berpikir | Latih jeda 2 detik, lalu mulai dengan kalimat pembuka yang sudah disiapkan. |
| `en-US.mistake.literal` | Bahasa Inggris terasa seperti terjemahan | Pakai kalimat pendek. Hindari susunan balik yang tidak natural ("the thing that I did was that I ..."). |
| `en-US.mistake.same-answer` | Satu jawaban yang sama untuk semua pertanyaan | Siapkan 8 contoh; kombinasikan ulang. |

### 2.6 Kalimat Pembuka & Penutup

**Pembuka — `beginner`:**
"Good morning, thank you for joining. My name is Alex. Today we'll do a short practice — about 15 minutes. I'll ask you six questions, one at a time. Please take your time and speak naturally. Ready to begin?"

**Pembuka — `intermediate`:**
"Good morning, thanks for joining. I'm Alex, and I'll be interviewing you today for the frontend intern position. We'll spend about 15 minutes — your projects, your experience, and why this role interests you. Feel free to ask me questions at the end. Shall we start with your introduction?"

**Pembuka — `advanced`:**
"Good morning, and thank you for your time. I'm Alex. I'll focus on how you reason through ambiguous problems and how you handle feedback — I'll go a little deeper on the decisions you made in your projects. About six questions, roughly 15 minutes. Feel free to ask me anything at the end. Ready?"

**Penutup:**
"Thank you for your time today. We'll get back to you within a week. It was great speaking with you."

"That's a good place to wrap up. Thanks for walking us through your work — we really appreciate it."

### 2.7 Fokus Pengucapan (`en-US` — **dapat dinilai Otomatis**)

| id | Fokus | Contoh | Catatan (ID) |
|---|---|---|---|
| `en-US.pronoun.ed` | Akhiran `-ed` | asked, worked, needed | Diambil /t/ setelah voiceless (asked, worked) dan /d/ setelah vokal atau voiced (needed, played). |
| `en-US.pronoun.th` | Bunyi `th` | think, this, the | `/θ/` di think, `/ð/` di this. Vokal di depan `th` biasanya panjang. |
| `en-US.pronoun.r-l` | `r` vs `l` | right, light, really | Jangan tertukar di akhir kata: "work" /wɜːrk/, "school" /skuːl/. |
| `en-US.pronoun.tense` | Vokal pendek vs panjang | ship / sheep, fill / feel | Perbedaan ini sering menjadi penanda "belum fasih" paling cepat terdengar. |
| `en-US.pronoun.stress` | Tekanan kata | development, photography | Tekanan jatuh di suku kata tertentu; salah tekanan membuat kata terdengar salah. |
| `en-US.pronoun.tion` | Akhiran `-tion` | introduction, question | Diucapkan /ʃən/, bukan "ti-on". |
| `en-US.pronoun.silent` | Huruf yang tidak diucapkan | knowledge, listen | "knowledge" -> /ˈnɒlɪdʒ/, "listen" -> /ˈlɪsən/. |
| `en-US.pronoun.liaison` | Kata bersambung | "an idea" -> /ənaɪˈdɪə/ | Kata kecil sering menempel ke kata berikutnya. |

### 2.8 Panduan Level (`en-US`)

| Level | Durasi jawaban | Bentuk jawaban | Perilaku pewawancara yang diharapkan |
|---|---|---|---|
| `beginner` | 30–60 detik | 2–3 kalimat sederhana, present + past tense | Satu pertanyaan per giliran, tidak ada follow-up agresif. Diberi waktu berpikir 3 detik. Pertanyaan konkret & familiar. |
| `intermediate` | 60–90 detik | STAR utuh, 1 contoh per jawaban | Follow-up ringan ("Can you give me an example?"). Sesekali meminta angka. |
| `advanced` | 90–120 detik | STAR + tradeoff + refleksi | Menanyakan tradeoff: "What would you have done differently?" Minta alasan, bukan cuma hasil. |

**Contoh pertanyaan pembuka per level (digunakan `interviewerPrompts`):**

- `beginner`: "Please introduce yourself in one or two sentences."
- `intermediate`: "Tell me about a project you built recently — what was your role, and what happened?"
- `advanced`: "Tell me about a time you had to make a technical decision with incomplete information. What did you do?"

---

## 3. Bahasa Jerman (`de-DE`)

### 3.1 Nada Pewawancara

> Formal, presisi, dan ringkas. Menggunakan "Sie" sampai ada ajakan eksplisit untuk memakai "du". Obrolan kecil **sangat pendek** — 15–30 detik, lalu langsung masuk. Menghargai kejelasan dan efisiensi; dianggap tidak sopan jika memenuhi waktu dengan hal yang tidak relevan. Nada suara datar, tidak banyak ekspresi.

Enam giliran, ± 15 menit. Pewawancara memberi instruksi dengan jelas di awal, lalu memberi ruang berpikir yang **lebih panjang** daripada AS (4–5 detik jeda).

### 3.2 Struktur Jawaban

| Field | Isi |
|---|---|
| `id` | `SPI` |
| `name` | `SPI` |
| `hint` | "Situation, Problem, Implementation — empat langkah: di mana, masalah apa, lalu apa yang kamu lakukan." |
| `steps` | "Situasi: di mana dan dalam konteks apa ini terjadi (nama perusahaan/sekolah boleh disamarkan).", "Problem: apa masalah spesifiknya?", "Implementation: apa yang kamu kerjakan secara konkret.", "Tutup dengan hasil singkat — angka bila ada." |

Untuk pertanyaan tentang **proses belajar**, gunakan `KWL` (Was / Warum / Learn). Untuk pertanyaan tentang **keputusan**, `SPI` sudah cukup.

### 3.3 Tips Etiket

| id | Title (ID) | Body (ID) | Example (de-DE) | Avoid (de-DE) |
|---|---|---|---|---|
| `de-DE.greeting` | Sapaan formal | Gunakan nama keluarga. "Guten Tag, Frau Nachname." Tetap "Sie" sampai diundang berganti "du". | "Guten Tag, Frau Schneider. Vielen Dank, dass Sie heute Zeit haben." | "Hi, ich bin Alex." |
| `de-DE.sie-vs-du` | "Sie" sampai diminta | "Sie" selalu aman dan netral. Beralih ke "du" **hanya** bila interviewer yang menawarkan. Mencampur dua bentuk dalam satu interview adalah kesalahan besar. | "Darf ich Sie weiterhin mit 'Sie' ansprechen?" | "Ich du das machen." (menggampur "Ich" + "du" + "das") |
| `de-DE.punctuality` | Tepat waktu = penghormatan | Onsite: datang 10 menit lebih awal. Online: masuk 5 menit lebih awal dan cek perangkat 10 menit sebelumnya. | "Ich bin fünf Minuten zu früh da, damit wir ohne Stress starten können." | Datang tepat saat interview dimulai. |
| `de-DE.directness` | Jawaban langsung | Alman menghargai kejelasan. Jawab pertanyaannya lebih dulu, baru Beri detail. Jangan meminta maaf berulang kali atau membuat jawaban melebar. | "Ja, das habe ich umgesetzt. Konkret: Ich habe zuerst ... " | "Also... ähm... vielleicht... das kommt darauf an..." |
| `de-DE.structure` | Poin yang diberi penanda | Sampaikan 2–3 poin, dengan penanda. Setiap poin 20–30 detik. | "Erstens ... , zweitens ... , drittens ... ." | Menceritakan satu contoh panjang tanpa penanda. |
| `de-DE.small-talk` | Obrolan kecil singkat | "Wie geht es Ihnen?" dijawab singkat dan sopan ("Danke, gut!"), lalu lanjut. Jangan meng elongate. | "Wie geht es Ihnen?" — "Danke, mir geht es gut. Und Ihnen?" | 3 menit obrolan santai sebelum topic. |
| `de-DE.no-blabber` | Boleh diinterupsi | Di Jerman, interviewer yang memotong adalah sinyal untuk meringkas. Sadari ini dan berhenti, jangan menyelesaikan kalimat. | (dihentikan) "— ja, genau, das war der Kern." | Melanjutkan isi kalimat yang sama setelah dipotong. |
| `de-DE.register` | Register tetap profesional | Hindari bahasa gaul, singkatan, dan emoji. "Ich habe daran gearbeitet" lebih tepat daripada "I worked on it". | "Ich habe an dem Projekt mitgearbeitet." | "Ich hab das Projekt gemacht." |
| `de-DE.no-exaggeration` | Klaim secukupnya | Klaim yang berlebihan Invite skepticism. Lebih baik satu contoh konkret daripada lima daftar kemampuan. | "Ich habe die Ladezeit von 4 auf 1 Sekunde reduziert." | "Ich bin der beste Entwickler, den Sie je getroffen haben." |
| `de-DE.thanks` | Berterima kasih di akhir | Ucapan terima kasih di akhir interview itu nyata dan berkesan. | "Vielen Dank für das Gespräch und Ihre Zeit." | Berpamitan tanpa terima kasih. |

### 3.4 Do Say / Avoid Say

| Do Say | Avoid Say |
|---|---|
| "Ja, gerne." | "Das geht klar." (terlalu santai untuk interview) |
| "In meinem Praktikum bei ... habe ich ... umgesetzt. Das Ergebnis war ..." | "Ich bin teamfähig, belastbar und flexibel." (kata sifat kosong) |
| "Dazu habe ich keine direkte Erfahrung, aber ein ähnliches Projekt bei ... " | "Ich arbeite gern." (tanpa objek yang jelas) |
| "Aus meiner Erfahrung würde ich vorschlagen, dass ..." | "Ich hasse die alte Firma, weil ..." |
| "Könnten Sie mir mehr dazu sagen, wie die Zusammenarbeit im Team aussieht?" | "Ich mache Meeting." (campur Inggris) |
| "Da bin ich mir nicht sicher — mein Ansatz wäre, zunächst ... zu ..." | "Ich bin sehr gut." (tanpa bukti) |

### 3.5 Kesalahan Umum

| id | Kesalahan | Perbaikan |
|---|---|---|
| `de-DE.mistake.sie-du` | Mencampur "Sie" dan "du" | Tempel satu bentuk saja sepanjang interview. Kalau tidak yakin, "Sie". |
| `de-DE.mistake.du-formal` | Memakai "du" untuk orang yang lebih senior | Default "Sie". Tunggu ajakan. |
| `de-DE.mistake.false-friend` | Salah paham kata jerman | "eigentlich" = sebenarnya, "behalten" = menyimpan/mempertahankan, "sympathisch" = menarik, "vorstellen" = memperkenalkan (bukan = memahami). |
| `de-DE.mistake.no-structure` | Jawaban berantakan tanpa penanda | Pakai "Erstens / Zweitens / Drittens" atau "Zuerst / Dann / Zum Schluss". |
| `de-DE.mistake.no-thanks` | Tidak berterima kasih di akhir | Tambahkan satu kalimat penutup. |
| `de-DE.mistake.anglish` | Kalimat Inggris yang tidak ada di Jerman | "Ich nehme an Meetings teil", bukan "Ich mache Meeting". |

### 3.6 Kalimat Pembuka & Penutup

**Pembuka — `beginner`:**
"Guten Tag, mein Name ist [Name]. Vielen Dank, dass Sie heute Zeit haben. Wir üben ein kurzes Gespräch — ungefähr fünfzehn Minuten. Ich stelle Ihnen sechs Fragen, eine nach der anderen. Bitte antworten Sie so, wie Sie auch sprechen würden. Fangen wir an?"

**Pembuka — `intermediate`:**
"Guten Tag, mein Name ist [Name] und ich leite das Frontend-Team. Vielen Dank für Ihre Zeit. Wir sprechen heute über Ihre Projekte, Ihre Erfahrung und warum Sie sich für diese Stelle interessieren. Am Ende können Sie mir gerne Fragen stellen. Möchten Sie mit einer kurzen Vorstellung beginnen?"

**Pembuka — `advanced`:**
"Guten Tag, mein Name ist [Name]. Ich führe heute das Gespräch und möchte insbesondere verstehen, wie Sie mit unklaren Aufgaben umgehen und wie Sie mit Feedback umspringen — dazu gehe ich etwas tiefer in Ihre Projektentscheidungen. Es sind etwa sechs Fragen in ungefähr fünfzehn Minuten. Am Ende haben Sie Zeit für Ihre Fragen. Bereit?"

**Penutup:**
"Vielen Dank für Ihre Zeit heute. Wir melden uns innerhalb einer Woche. Es war nett, mit Ihnen zu sprechen."

"Damit wären wir durch. Vielen Dank, dass Sie uns Einblick in Ihre Arbeit gegeben haben."

### 3.7 Fokus Pengucapan (`de-DE` — **coaching saja, tanpa skor otomatis**)

| id | Fokus | Contoh | Catatan (ID) |
|---|---|---|---|
| `de-DE.pronoun.ch` | `ch` dua jenis | ich, Buch, Milch | Setelah i/e = /ç/ ("ich"), setelah konsonan lain atau di akhir = /x/ ("Buch"). |
| `de-DE.pronoun.er` | Vokal akhir `-er` | Computer, besser | Diucapkan /ɐ/ — bundar dan ringan, bukan "er" seperti dalam "worker". |
| `de-DE.pronoun.z` | `z` = /ts/ | Zeit, zwei | Bukan "z" seperti dalam bahasa Inggris. |
| `de-DE.pronoun.w-v` | `w` dan `v` | Wir, vier | `w` = /v/, `v` = /f/. |
| `de-DE.pronoun.s` | `s` sebelum vokal | Sie, sagen | Di awal kata sebelum vokal = /z/. |
| `de-DE.pronoun.eszett` | `ß` | Straße, groß | Huruf khusus; tidak boleh diganti "ss" di contexts di mana `ß` wajib. |
| `de-DE.pronoun.umlaut` | `ä`, `ö`, `ü` | können, schön, über | Vokal panjang, mulut membulat. |
| `de-DE.pronoun.compound` | Kata majemuk | Bewerbungsgespräch, Arbeitszeit | Tekanan jatuh di suku kata utama; kata majemuk sering dipecah saat diucapkan. |

### 3.8 Panduan Level (`de-DE`)

| Level | Durasi jawaban | Bentuk jawaban | Perilaku pewawancara yang diharapkan |
|---|---|---|---|
| `beginner` | 30–60 detik | 2–3 kalimat sederhana, "ich habe ... gemacht" (perfect, bukan progressive) | Satu pertanyaan per giliran. Instruksi jelas dan singkat. Jeda berpikir 5 detik. |
| `intermediate` | 60–90 detik | SPI dengan penanda "Erstens / Zweitens / Drittens" | Follow-up: "Können Sie das genauer beschreiben?" |
| `advanced` | 90–120 detik | SPI + trade-off + refleksi ("Was würden Sie anders machen?") | Menanyakan alasan dan batas, bukan hanya hasil. |

**Contoh pertanyaan pembuka per level (`interviewerPrompts`):**

- `beginner`: "Können Sie sich bitte kurz vorstellen?"
- `intermediate`: "Erzählen Sie von einem Projekt, an dem Sie gearbeitet haben. Was war Ihre Aufgabe?"
- `advanced`: "Beschreiben Sie eine Situation, in der Sie unter Zeitdruck eine technische Entscheidung treffen mussten. Was haben Sie getan?"

---

## 4. Bahasa Jepang (`ja-JP`)

### 4.1 Nada Pewawancara

> Sopan, formal, tenang. Sepanjang interview memakai 丁寧語 ("です・ます"). Kecepatan bicara lebih lambat daripada bahasa Indonesia, dengan jeda jelas antar kalimat. Jeda 5–7 detik sebelum pertanyaan pertama dan antar giliran. Nada suara naik sedikit di akhir kalimat pertanyaan (bukan seperti bahasa Indonesia yang sering berakhir mendatar).

Enam giliran, ± 15 menit. Pewawancara tidak pernah memberi umpan balik di tengah — pengakuan positif ("はい、なるほど") muncul sangat jarang. Kehangatan ditunjukkan lewat formalitas dan kecepatan, bukan lewat komentar.

### 4.2 Struktur Jawaban

| Field | Isi |
|---|---|
| `id` | `JPDC` |
| `name` | `JPDC` |
| `hint` | "結論 → 理由 → 具体例: kesimpulan, alasan, lalu contoh konkret." |
| `steps` | "結論: sebutkan kesimpulan di kalimat pertama.", "理由: jelaskan alasan dalam 1–2 kalimat.", "具体例: berikan satu contoh nyata dengan angka.", "補足: tutup dengan satu kalimat ringkas." |

Urutan **kesimpulan lebih dulu** adalah aturan paling penting di Jepang. Jawaban yang "membangun cerita" dari awal cenderung dianggap berputar-putar.

### 4.3 Tips Etiket

| id | Title (ID) | Body (ID) | Example (ja-JP) | Avoid (ja-JP) |
|---|---|---|---|---|
| `ja-JP.keigo` | Gunakan 敬語 (keigo) | Untuk kalimat umum pakai 丁寧語. Untuk interviewer gunakan 尊敬語 (menghormati lawan bicara), untuk diri sendiri gunakan 謙譲語 (merendah diri). | 「本日はお時間いただき、ありがとうございます。」 | 「今日は来てくれてありがとう。」 (kasar) |
| `ja-JP.self-intro` | Urutan 自己紹介 | Template: nama →学年/経歴 → skill →志望動機. Singkat, 60–90 detik, tanpa cerita panjang. | 「〇〇という名前で、〇〇専門学校に通っています。現在ReactとTypeScriptを勉強しています。」 | Memulai dari masa kecil atau hobbi. |
| `ja-JP.surname-only` | Nama keluarga saja | Jangan sebut nama depan. Sapaan: 「〇〇様」. Penutup: 「よろしくお願いいたします。」 | 「田中と申します。」 | 「田中太郎です。」 |
| `ja-JP.answer-structure` | Kesimpulan lebih dulu | Sebutkan kesimpulan di kalimat pertama, baru alasan, baru contoh. | 「はい、実現できました。原因は〇〇だったためです。具体的には、〇〇を導入しました。」 | 「いつから냐면…それは…えっと…」 |
| `ja-JP.punctuality` | Datang jauh lebih awal | Onsite 15–30 menit lebih awal; online 10 menit lebih awal dengan perangkat sudah diuji. Keterlambatan sangat merusak kesan — lebih baik datang terlalu cepat. | 「念のため五分前に入りました。」 | Masuk tepat waktu. |
| `ja-JP.soft-no` | Menolak dengan halus | Hindari 「できません」 langsung. Gunakan 「難しいですが、〇〇で対応できます」 atau 「まだ経験がありませんが、〇〇を考えています」. | 「その部分はまだ経験がありませんが、〇〇の方法を学びたいと考えています。」 | 「それはできません。」 |
| `ja-JP.humble-self` | Rendah hati soal kemampuan | Hindari 「絶対できます」. Gunakan 「努めて〇〇いたします」 atau 「〜よう努めます」. | 「成功するとは限りませんですが、〜よう努めます。」 | 「絶対大丈夫です。」 |
| `ja-JP.clean-desk` | Meja bersih | Tidak ada HP, tas, makanan, atau benda yang bergoyang. Letakkan drinking cup jauh dari laptop dan kamera. | (tanpa contoh — ini perilaku, bukan kalimat) | Meja penuh dan tidak rapi. |
| `ja-JP.keep-polite` | Jangan turun ke gaya kasual | Tetap 「です・ます」 sampai diminta. 「だ・である」 dianggap tidak sopan di interview. | 「経験があります。」 | 「経験がある。」 |
| `ja-JP.thank-you` | Ucapan terima kasih | Tutup dengan 「ありがとうございました」 — kalimat ini hampir wajib. | 「本日はありがとうございました。」 | Berpamitan tanpa terima kasih. |

### 4.4 Do Say / Avoid Say

| Do Say | Avoid Say |
|---|---|
| 「本日はお時間いただき、ありがとうございます。」 | 「できません。」 |
| 「現在〇〇での実務経験があります。」 | 「絶対大丈夫です。」 |
| 「原因は〇〇だったためです。〇〇を導入しました。」 | 「趣味です。」 (sebagai jawaban) |
| 「経験はまだ少ないですが、前職で〇〇を担当しました。」 | 「うわ、まじ？」（bahasa gaul） |
| 「〜ためです。」 | 「彼氏との結婚について…」（privasi personal） |
| 「ご不明な点がございましたら、遠慮なくお聞きください。」 | 「だ・である」 (bentuk kasual) |
| 「〜よう努力いたします。」 | Mengeluh tentang atasan di tempat kerja. |

### 4.5 Kesalahan Umum

| id | Kesalahan | Perbaikan |
|---|---|---|
| `ja-JP.mistake.casual` | Memakai 「だ・である」 atau bahasa gaul | Tempel 「です・ます」 sepanjang interview. |
| `ja-JP.mistake.no-conclusion` | Jawaban tanpa kesimpulan di depan | Pindahkan kesimpulan ke kalimat pertama, baru urai. |
| `ja-JP.mistake.too-humble` | Terlalu merendahkan diri sampai tidak menjawab | Tetap sebut hasil yang sudah dicapai; rendahkan diri pada cara, bukan pada fakta. |
| `ja-JP.mistake.literal` | Terjemahan literal dari Inggris | Gunakan pola alami: 「〜了一遍」, 「〜了起来」, bukan terjemahan kata per kata. |
| `ja-JP.mistake.pitch` | Aksen nada salah (pitch accent) | Perhatikan aksen: 「先生」 = sensei (flat), 「時間」 = jikan (dari tinggi ke rendah di suku kata kedua). |
| `ja-JP.mistake.no-thanks` | Tidak berterima kasih di akhir | Tutup dengan 「ありがとうございました」. |

### 4.6 Kalimat Pembuka & Penutup

**Pembuka — `beginner`:**
"本日はお忙しい中、ご参加いただきありがとうございます。私の名前は〇〇です。本日は短い練習で、全部で六問、十五分ほどかかります。一問ずつ聞いてまいりますので、ゆっくり答えてください。それでは始めましょう。"

**Pembuka — `intermediate`:**
"本日はお時間いただき、ありがとうございます。〇〇という名前で、フロントエンドチームを担当しております。本日は、プロジェクトのご経験、実務で学んだこと、そしてこの求人に惹かれた理由をお聞きします。最後に質問の機会がございますので、遠慮なくお聞きください。"

**Pembuka — `advanced`:**
"本日はお時間いただき、ありがとうございます。〇〇と申します。本日は特に、曖昧な課題への対応やフィードバックを受け入れる姿勢について伺いたいと考えております。プロジェクト上の判断の根拠も、少し掘り下げさせてください。質問は六問、所要時間はおよそ十五分です。それでは始めましょう。"

**Penutup:**
"本日はありがとうございました。追ってご連絡いたします。どうぞご健勝ください。"

"ありがとうございました。良い機会をいただき、本当にありがとうございました。"

### 4.7 Fokus Pengucapan (`ja-JP` — **coaching saja, tanpa skor otomatis**)

| id | Fokus | Contoh | Catatan (ID) |
|---|---|---|---|
| `ja-JP.pronoun.voiced` | 清音 vs 濁音 | き (ki) / ぎ (gi), か (ka) / が (ga) | Perubahan bunyi di awal kata didengar sangat jelas oleh penilai. |
| `ja-JP.pronoun.long` | Vokal panjang vs pendek | こうこう (kōkō) / こうこ (kōko), はな (hana) / はんな (hanna) | Vokal panjang membuat kata terdengar "berat"; salah sering menjadi kebingungan. |
| `ja-JP.pronoun.geminate` | Konsonan ganda | きって (kitte), いった (itta) | Huruf kecil yang diucapkan dua kali — sering hilang saat berbahasa cepat. |
| `ja-JP.pronoun.pitch` | Aksen nada | ねこ (neko), はし (hashi) | Aksen bisa mengubah arti kata (橋 vs 箸). |
| `ja-JP.pronoun.mora` | Tempo per mora | こうこうし (kōkōshi) | Setiap mora punya durasi sama; jangan menggabungkan. |
| `ja-JP.pronoun.wa-ga` | Partikel は / が | 私は学生です / 学生です | Gunakan は untuk topik, が untuk subjek baru. |
| `ja-JP.pronoun.n` | 撥音 | にほん (nihon), せんせい (sensei) | 「ん」 sebelum vokal; konsonan lain sebelum 「ん」 menjadi /m/. |
| `ja-JP.pronoun.vowel` | Vokal pendek | そこ (soko) / そら (sora) | Kesalahan vokal pendek/panjang mengubah arti. |

### 4.8 Panduan Level (`ja-JP`)

| Level | Durasi jawaban | Bentuk jawaban | Perilaku pewawancara yang diharapkan |
|---|---|---|---|
| `beginner` | 30–60 detik | 「〜ました」「〜です」, 2–3 kalimat, pola tetap | Satu pertanyaan per giliran, diucapkan sangat lambat dengan jeda panjang. Gunakan template jawaban. |
| `intermediate` | 60–90 detik | 結論 → 理由 → 具体例, 丁寧語 | Follow-up pendek: 「それで、結論は？」. Jeda 5 detik. |
| `advanced` | 90–120 detik | 結論 → 理由 → 具体例 → 補足 (termasuk trade-off dan refleksi) | Menanyakan alasan di balik keputusan dan bagaimana menghadapi kritik. |

**Contoh pertanyaan pembuka per level (`interviewerPrompts`):**

- `beginner`: 「自己紹介をお願いします。」(Silakan perkenalkan diri.)
- `intermediate`: 「最近、做ったプロジェクトについて教えてください。」(Tolong ceritakan proyek terakhir yang Anda kerjakan.)
- `advanced`: 「十分な情報がない中で技術的な判断を迫られた時、どう対応しましたか。」(Apa yang Anda lakukan saat harus mengambil keputusan teknis tanpa informasi yang cukup?)

---

## 5. Copy Bahasa Indonesia (Lapisan Aplikasi)

Bagian ini dipakai FE. Copy ditulis dalam **Bahasa Indonesia**, nada netral-lembut, tanpa kata menghakimi.

### 5.1 Mode Teks & Fallback Suara

| id | Konteks | Copy |
|---|---|---|
| `id.copy.mode-text` | Label mode | "Mode Teks" |
| `id.copy.mode-voice` | Label mode | "Mode Suara" |
| `id.copy.privacy-mic` | Penjelasan privasi (Briefing) | "Rekaman suara tidak pernah disimpan. Yang tersimpan hanya teksnya." |
| `id.copy.mic-denied` | Izin mikrofon ditolak | "Mikrofon tidak diizinkan. Mode Teks diaktifkan otomatis — sesi tetap jalan." |
| `id.copy.mic-unsupported` | Browser tidak mendukung | "Browser ini tidak mendukung perekaman. Mode Teks diaktifkan otomatis." |
| `id.copy.tts-failed` | TTS gagal | "Gagal memuat suara. Pertanyaan tetap tampil di bawah — jawab lewat teks ya." |
| `id.copy.stt-failed` | STT gagal | "Suara belum berhasil jadi teks. Coba ulangi, atau ketik manual di bawah." |
| `id.copy.stt-ready` | Transkrip siap | "Transkrip siap. Edit dulu kalau ada yang mau dirapikan." |
| `id.copy.recording` | Status rekaman | "Merekam…" |
| `id.copy.recording-limit` | Batas rekaman | "Batas 2 menit. Tekan berhenti kapan saja." |
| `id.copy.text-mode-hint` | Petunjuk singkat | "Jawaban juga bisa diketik. Tidak ada yang hilang." |

### 5.2 Error Umum

| id | Kode | Copy |
|---|---|---|
| `id.error.payload-too-large` | `413` | "Rekaman terlalu besar (maksimal 4 MB). Silakan kirim jawaban lewat teks." |
| `id.error.quota` | `429` | "Batas pemakaian suara tercapai. Lanjutkan wawancara dengan mode teks — tidak ada yang hilang." |
| `id.error.provider` | `502` | "Layanan suara sedang tidak tersedia. Mode teks siap digunakan." |
| `id.error.validation` | `400` | "Format audio tidak didukung. Silakan gunakan input teks." |
| `id.error.rate-limited` | `429` | "Terlalu banyak permintaan. Tunggu sebentar lalu coba lagi." |
| `id.error.eval-failed` | `502` | "Penilaian belum berhasil diproses. Silakan klik 'Coba Nilai Ulang'." |
| `id.error.consent` | `403` | "Kamu perlu menyetujui kebijakan privasi dulu sebelum lanjut." |

### 5.3 Disclosure Wajib (Aturan Lomba & Privasi)

Teks ini **wajib** tampil dan tidak boleh disembunyikan di balik menu. Penempatan final ditentukan FE, tetapi teksnya dikunci di sini.

| id | Copy | Tempat |
|---|---|---|
| `id.disclosure.ai-scoring` | "Jawaban dinilai oleh AI. Hasil ini adalah estimasi latihan — bukan nilai resmi." | Tombol/bawah setiap tampilan skor |
| `id.disclosure.ai-questions` | "Pertanyaan dibuat oleh AI berdasarkan CV dan lowongan kerjamu. Periksa sekali lagi sebelum dikirim." | Awal ruang wawancara |
| `id.disclosure.audio` | "Rekaman diproses untuk diubah jadi teks, lalu langsung dihapus. Yang disimpan hanya teksnya." | Briefing (H4) & catatan privasi |
| `id.disclosure.data` | "Kamu bisa menghapus CV, lowongan, dan semua hasil latihan kapan saja." | Halaman profil / pengaturan |

### 5.4 Istilah yang Wajib Konsisten

| Istilah | Bentuk | Jangan pakai |
|---|---|---|
| Sesi | "sesi" (konsisten di semua layar) | "sesi Praktik" |
| Mode | "Mode Latihan" (`practice`), "Mode Simulasi" (`simulation`) | "Mode Belajar", "Mode Uji" |
| Briefing | "Briefing" | "Tampilan Etiket", "Halaman Tips" |
| Jawaban | "jawaban" | "respons", "reply" |
| Penilaian | "penilaian" (bukan "nilai" untuk yang berupa angka) | "nilai Bahasa" |
| Maskot | "maskot" | "robot" (di dalam teks UI) |
| Kuota | "batas pemakaian" | "limit", "quota" |

---

## 6. Arah Visual (Deskripsi — Bukan Spesifikasi)

> Bagian ini **deskriptif**. Tidak ada token, warna, ukuran, atau nama komponen di sini. Gunanya: BE dan tim FE punya gambaran yang sama tentang **perasaan** produk ini, sehingga keputusan FE tidak melenceng dari niat produk.

### 6.1 Prinsip Feeling

Tiga kata yang harus benar-benar terasa di seluruh aplikasi:

1. **Tenang.** Ini adalah ruang latihan, bukan ujian. Tidak ada hitung mundur yang menekan, tidak ada suara alarm, tidak ada warna yang menuding.
2. **Jujur.** Skor adalah estimasi dan aplikasi mengatakannya. Tidak ada pujian palsu, tidak ada animasi euforia berlebihan, tidak ada klaim yang tidak bisa dibuktikan.
3. **Aman.** Orang tua bisa membaca teks privasi dan langsung paham: rekaman tidak disimpan, data bisa dihapus, AI adalah alat bantu bukan penguji.

Kata ganti dari nuansa yang harus dihindari: "serius", "formal", "profesional kaku", "kuis", "ujian", "skor akhir".

### 6.2 Adegan per Layar

**H0 — Landing.** Satu layar, satu keputusan. Di sisi kiri ada headline singkat yang menyebut apa yang dijamin: latihan wawancara, suara atau teks, data aman. Di sisi kanan maskot menghadap pengguna dalam keadaan tenang. Satu tombol utama, satu tombol sekunder yang mengarah ke mode contoh. Tidak ada carousel, tidak ada testimoni palsu, tidak ada logo klien yang belum ada.

**H1 — Masuk / Daftar.** Satu kartu di tengah layar, ruang kosong di sekitarnya. Pertanyaan atau ajakan yang sangat singkat di atas. Field email dan password, dan tautan "Daftar" yang tidak menyulitkan. Tidak ada penjelasan panjang tentang fitur di halaman ini.

**H2 — Persetujuan (Consent).** Dua kolom: kiri menjelaskan apa yang dikumpulkan dan disimpan (teks saja, tanpa audio, bisa dihapus), kanan merangkum poin yang disetujui. Tiap poin punya penanda jelas yang bisa dicek. Tombol utama menyebut persetujuannya secara eksplisit, bukan "Lanjut". Ada satu kalimat kecil bahwa persetujuan bisa ditarik kapan saja, dan di mana.

**H3 — Unggah CV.** Area drop yang terasa seperti "taruh berkas di sini", dengan dua pilihan berdampingan: CV utama dan dokumen tambahan. Di bawahnya satu kalimat privasi. Status ekstraksi ditampilkan sebagai proses yang berjalan, bukan spinner tanpa konteks ("Membaca dokumen…", "Mengekstrak 3 halaman…"). Setelah selesai, yang tampil adalah cuplikan teks yang bisa dibaca dan diperiksa — bukan sekadar nama file.

**H4 — Briefing.** Ini layar "bersiap". Tertata dalam tiga blok: (1) apa yang akan ditanyakan — ringkasan 6 topik; (2) etiket bahasa target — hasil `etiquetteTips`; (3) kesiapan — cek mikrofon, pakaian, lingkungan. Maskot ada di sini sebagai penyambut, bukan sebagai penjaga. Ada satu tombol besar "Mulai", dan satu tombol kecil "Lewati" yang tetap aman (mode teks).

**H5 — Ruang Wawancara.** Ini layar inti dan harus terasa seperti **percakapan**, bukan formulir. Susunan dua kolom: kolom kiri lebar berisi pertanyaan dan jawaban yang sudah dibacakan (dengan penanda giliran 1 dari 6), kolom kanan sempit berisi maskot, level suara, dan timer. Maskot berada di sudut, bukan di tengah — supaya tidak menghalangi teks. Di bawah, ada area jawaban yang luas. Kalau jawaban sedang dinilai, muncul panel kecil di bawah jawaban terakhir, bukan memenuhi layar. Ada indikator posisi yang jelas ("Pertanyaan 3 dari 6"), dan progres yang terasa understated.

**H6 — Laporan.** Satu angka besar di atas (skor keseluruhan), lalu dua jalur terpisah: Isi dan Bahasa. Masing-masing punya 4 aspek dengan angka dan satu kalimat alasan. Di bawah, daftar per giliran sebagai daftar yang bisa dibuka-tutup, masing-masing berisi transkrip, koreksi, dan (untuk `en-US`) hasil pengucapan per kata.

**H7 — Review per Jawaban.** Versi fokus dari satu giliran. Jawaban asli di kiri, koreksi di kanan dengan kutipan yang ditunjuk ke teks aslinya. Ada tombol salin per koreksi, dan tombol "Koreksi ini kurang tepat?" yang terlihat jelas tapi tidak mencolok.

**H8 — Profil & Catatan.** Data pribadi, catatan bahasa pribadi, riwayat sesi. Tidak ada grafik yang memuji. Catatan bahasa pribadi lahir dari pola kesalahan yang berulang — itu bagian produk yang paling berharga dan paling sering dikubur, jadi di sini ia diberi ruang.

### 6.3 State Maskot

Maskot adalah satu-satunya elemen yang boleh bereaksi. Daftar state (dipakai FE sebagai sumber state, bukan sebagai spesifikasi visual):

| State | Kapan | Perilaku yang diinginkan |
|---|---|---|
| `idle` | Menunggu, sebelum sesi dimulai | Diam, napas pelan. Tidak menuntut perhatian. |
| `greeting` | Sapaan pembuka | Satu isyarat kecil, singkat. |
| `listening` | Pengguna sedang bicara atau mikrofon aktif | Mouth bergerak mengikuti level audio; kepala mengikuti mic. |
| `thinking` | Menunggu jawaban / menunggu penilaian | Pose berpikir, satu isyarat "hmm" visual, tapi **tidak** berputar-putar terus-menerus. |
| `speaking` | TTS membacakan pertanyaan | Mouth mengikuti amplitude TTS, bukan animasi tetap. |
| `encouraging` | Jawaban cukup baik | Gestur kecil (anggukan atau isyarat persetujuan). Tidak pernah melontarkan konfeti. |
| `celebrating` | Skor akhir tinggi | Satu isyarat kecil. Tidak lebih dari ~1 detik. |
| `neutral` | Netral / tidak ada input | Kembali ke `idle`. |
| `concerned` | Ada yang perlu diperbaiki (bukan kesalahan fatal) | Wajah serius singkat, tanpa dramatisasi. |
| `error` | Provider gagal | Ekspresi singkat lalu **kembali ke `idle`**. Tidak boleh looping error. |
| `sleepy` | Sesi idle > 2 menit | Isyarat ringan: kepala miring. Ini adalah affordance "sesi masih hidup" yang lembut. |

Aturan tambahan: maskot **tidak pernah** menampilkan ekspresi menghakimi, tidak pernah menutupi teks, dan tidak pernah menjadi satu-satunya sumber status (status selalu juga ditulis dengan teks).

**Pemetaan ke state pustaka `robot-heads`** (dari `00_TECH_STACK.md` §2): pustaka menyediakan `idle`, `thinking`, `listening`, `speaking`, `happy`, `error`, `sleeping`. State produk di atas dipetakan ke state pustaka sebagai berikut — pemetaan ini **milik FE** dan wajib diverifikasi di playground `robot-heads` (sudah dicatat sebagai open issue di `00_TECH_STACK.md`):

| State produk | State pustaka | Catatan |
|---|---|---|
| `idle`, `neutral` | `idle` | — |
| `greeting` | `happy` + `idle` | Maybe disimulasikan dengan `speed` rendah |
| `listening` | `listening` | Mouth mengikuti level audio (`AnalyserNode`) |
| `thinking` | `thinking` | — |
| `speaking` | `speaking` | Mouth mengikuti amplitude TTS |
| `encouraging`, `celebrating` | `happy` | Durasi pendek; tanpa konfeti |
| `concerned` | `error` (tapi tanpa gaya error) | Perlu diverifikasi: mungkin lebih baik `idle` + teks badge |
| `error` | `error` | Kembali ke `idle` setelah satu siklus |
| `sleepy` | `sleeping` | — |

### 6.4 Gerak dan Ritme

- Transisi antar state maskot: halus dan pendek. Kalau satu animasi lebih dari ~300 ms perkenal, terasa lambat.
- Pergantian giliran terasa lewat **perpindahan fokus dan posisi penanda**, bukan lewat transisi dramatis.
- Skor yang muncul terasa seperti "dibuka", bukan "meledak". Angka boleh menghitung naik, tapi tidak boleh accompanied by suara.
- Audio (TTS, suara maskot) **tidak pernah** autoplay. Semua dimulai dari klik pengguna.
- Tidak ada confetti, tidak ada fireworks, tidak ada emoji besar yang melompat.

### 6.5 Yang Dilarang (biar arah visual tidak bocor ke arah yang salah)

1. Foto stok orang berjas di ruang rapat. Orang yang sedang diwawancara **adalah** penggunanya.
2. Testimoni palsu atau statistik yang tidak bisa diverifikasi.
3. Leaderboard, badge competitive, atau streak yang menekan.
4. Emoji sebagai ikon utama antarmuka (ikon library saja).
5. Merah untuk hal yang bukan error. Error di aplikasi ini terasa **informatif**, bukan menegur.
6. Modal yang memaksa sebelum pengguna bisa melihat apapun.
7. Animasi yang membuat pengguna menunggu lebih lama dari waktu proses sebenarnya.
8. Menampilkan skor sebagai nilai mutlak ("Nilai kamu: 72") tanpa label estimasi.

---

## 7. Istilah yang Wajib Konsisten (Glosarium)

| Istilah | Definisi | Jangan pakai |
|---|---|---|
| Sesi | Satu rangkaian wawancara 6 giliran | "pertemuan", "ses Praktik" |
| Giliran | Satu pasang pertanyaan + jawaban (1..6) | "soal", "nomor" |
| Mode Latihan | Mode dengan umpan balik per jawaban (`practice`) | "mode belajar", "mode review" |
| Mode Simulasi | Mode tanpa umpan balik per jawaban (`simulation`) | "mode ujian" |
| Briefing | Layar persiapan sebelum wawancara | "tips", "tutorial" |
| Topik | Satu dari 6 unit bahasan dalam rencana | "bagian", "chapter" |
| Skor Isi | Skor 4 aspek isi (relevansi, kedalaman, struktur, bukti) | "skor konten", "nilai jawaban" |
| Skor Bahasa | Skor 4 aspek bahasa (tata bahasa, kosakata, kewajaran, etiket) | "skor grammar" |
| Koreksi | Saran perbaikan beserta kutipan dari jawaban asli | "salah", "error bahasa" |
| Maskot | Karakter robot yang merespons | "robot" (di teks UI) |
| Etiket |-norma bahasa & budaya per target | "tips bahasa" |
| Penilaian | Proses menilai jawaban | "analisis AI" |

---

## 8. Open Items

1. **`[ISI]`Nama tim & logo.** `00_PROJECT_CONTEXT.md` masih punya placeholder nama tim. Nama maskot juga belum ditetapkan — dokumen ini memakai "maskot" generik. Setelah nama maskot ditetapkan, seluruh copy di §6.3 dan §6.5 bisa disempurnakan.
2. **`[ISI]` Nama fitur "Dengar contoh".** Nama tombol di §5 belum dikunci (saat ini "Dengar contoh" dari `01_PRD.md`).**
3. **`[ISI]` Jumlah tips etiket yang ditampilkan.** Di §4.3 ada 10 tips per bahasa. FE mungkin hanya menampilkan 4–5 di layar briefing (tipis + sisanya di "Lihat semua"). Perlu keputusan: apakah FE mengambil 5 pertama, atau backend menyediakan endpoint terpisah? **Rekomendasi: backend kirim semua, FE potong** — supaya tidak ada kontrak baru.
4. **`[ISI]` Bahasa Inggris untuk `openingPhrases`.** Kalimat pembuka memuat nama pewawancara ("My name is Alex"). Perlu diputuskan apakah nama itu tetap generik, atau diambil dari profil pengguna.
5. **`[ISI]` Verifikasi frasa `de-DE` dan `ja-JP`.** Seluruh frasa di §3 dan §4 disusun manual oleh AI tanpa pemeriksa native speaker. **Sebelum rilis**, wajib diperiksa oleh native speaker. Ini risiko kualitas tertinggi di dokumen ini.
6. **`[ISI]` `interviewerPrompts` per level.** Contoh di §2.8/§3.8/§4.8 dipakai sebagai contoh pembuka. Perlu disepakati apakah LLM boleh memakai prompt ini sebagai seed, atau cukup sebagai referensi tone.
7. **Di luar cakupan dokumen ini:** warna, tipografi, ilustrasi maskot, animasi, layout detail, dan komponen UI. Semua milik `DESIGN.md` / `design-refference/` yang belum ada di repo.




