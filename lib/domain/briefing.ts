import type { InterviewLevel, TargetLang } from "@/types/plan";

export type EtiquetteTip = {
  id: string;
  title: string;
  body: string;
  example?: string;
  avoid?: string;
};

export type PhraseItem = {
  id: string;
  text: string;
  note?: string;
};

export type CommonMistake = {
  id: string;
  text: string;
  fix: string;
};

export type PronunciationFocus = {
  id: string;
  focus: string;
  example: string;
  note: string;
};

export type AnswerStructureId = "STAR" | "STAR-L" | "SPI" | "KWL" | "JPDC";

export type BriefingContent = {
  lang: TargetLang;
  level: InterviewLevel;
  interviewerTone: string;
  structure: {
    id: AnswerStructureId;
    name: string;
    hint: string;
    steps: string[];
  };
  etiquetteTips: EtiquetteTip[];
  doSay: PhraseItem[];
  avoidSay: PhraseItem[];
  commonMistakes: CommonMistake[];
  openingPhrases: string[];
  closingPhrases: string[];
  pronunciationFocus: PronunciationFocus[];
  pronunciationScorable: boolean;
  expectedAnswerSeconds: { min: number; max: number };
  timeLimitSeconds: number;
  interviewerPrompts: string[];
};

type LanguageBase = Omit<
  BriefingContent,
  | "lang"
  | "level"
  | "openingPhrases"
  | "interviewerPrompts"
  | "expectedAnswerSeconds"
>;

type LevelBase = {
  openingPhrase: string;
  interviewerPrompt: string;
  expectedAnswerSeconds: { min: number; max: number };
};

const EN_US: LanguageBase = {
  interviewerTone:
    "Warm, direct, dan suportif. Memakai contractions, memberi pengakuan positif singkat sebelum pertanyaan berikutnya, dan memberi jeda nyata setelah pertanyaan.",
  structure: {
    id: "STAR",
    name: "STAR",
    hint: "Situasi, Tugas, Aksi, Hasil - empat langkah untuk jawaban yang bisa dipercaya.",
    steps: [
      "Ceritakan situasinya dalam satu kalimat.",
      "Jelaskan tugasmu dan batasannya.",
      "Uraikan tindakan konkret yang kamu lakukan.",
      "Tutup dengan hasil - pakai angka bila ada.",
    ],
  },
  etiquetteTips: [
    {
      id: "en-US.greeting",
      title: "Sapaan pembuka yang hangat",
      body: "Mulai dengan sapaan singkat dan terima kasih atas waktu mereka. Di AS, perkenalan singkat pembuka diharapkan, bukan dilewati.",
      example:
        "Good morning, thank you for joining today. My name is Alex and I lead the frontend team.",
      avoid: "Hi, so... let's start. Tell me about yourself.",
    },
    {
      id: "en-US.small-talk",
      title: "Obrolan kecil 10-20 detik",
      body: "Sepakati obrolan kecil singkat sebelum pertanyaan: kabar, perjalanan, atau hal ringan. Maksimal 30 detik, lalu masuk inti.",
      example: "How has your week been so far?",
      avoid: "Cuaca yang berputar 2 menit.",
    },
    {
      id: "en-US.answer-first",
      title: "Jawaban dimulai dari hasil",
      body: "Wawancara AS menghargai pola result first: sebutkan hasil atau konsekuensi dulu, baru cerita prosesnya.",
      example:
        "Yes, I did - I cut the page load time from 4 seconds to under 1.",
      avoid:
        "So, what happened was... first we... then we... and after that...",
    },
    {
      id: "en-US.concise",
      title: "Singkat dan terukur",
      body: "Target 60-90 detik per jawaban. Satu contoh per momen penting, gunakan angka, dan jangan mengulang poin yang sudah sempat disebut.",
      example:
        "Three things I'd improve: caching, code splitting, and the empty state.",
      avoid: "Oke jadi... jadi... terus... terus...",
    },
    {
      id: "en-US.quantify",
      title: "Pakai angka",
      body: "Jawab seberapa dengan angka: jumlah pengguna, waktu yang dihemat, jumlah orang, persentase. Pelamar tanpa angka terlihat tidak terukur.",
      example: "It cut average load time by 75%, from 4.1s to 1.0s.",
      avoid: "It became much faster.",
    },
    {
      id: "en-US.star",
      title: "Gunakan struktur STAR",
      body: "Untuk pertanyaan perilaku, pakai empat langkah STAR. Persiapan: siapkan lima contoh yang bisa dipakai ulang.",
      example:
        "In my final-year project, I rebuilt our school's attendance page in React. I was the only developer on it, and I made it load under a second.",
      avoid: "I was responsible for the website of my school.",
    },
    {
      id: "en-US.resume-walkthrough",
      title: "Siapkan walk-through CV",
      body: "Walk me through your resume sangat umum di AS. Siapkan 5-8 momen kunci dan satu kalimat untuk tiap baris penting.",
      example:
        "This line - that's my final-year project. This one - that's my internship at ...",
      avoid: "Membaca CV kata per kata dari atas.",
    },
    {
      id: "en-US.preparation",
      title: "Tunjukkan persiapan, bukan sekadar minat",
      body: "Nyatakan alasan spesifik: produk, peran, atau stack yang benar-benar kamu kenal. Kalimat umum terlalu lemah.",
      example:
        "I used your product for a class project and noticed the onboarding flow broke on mobile, which is what I'm interested in fixing.",
      avoid: "I just want to learn and grow.",
    },
    {
      id: "en-US.questions",
      title: "Siapkan dua pertanyaan untuk mereka",
      body: "Pertanyaan yang bagus: tentang tim, proses kerja, atau ekspektasi 6 bulan pertama. Jangan tanyakan hal yang sudah tertulis di halaman karier.",
      example:
        "What would success look like in this role after the first six months?",
      avoid: "Do you have any desk with a window?",
    },
    {
      id: "en-US.energy",
      title: "Spontan, jangan menghafal",
      body: "Latihan dengan cara menjelaskan, bukan menghafal kalimat. Wawancara AS menghargai spontaneitas yang tetap terarah.",
      example:
        "Jawab dengan versi yang sedikit berbeda tiap kali, tapi dengan poin yang sama.",
      avoid: "Mengulang kalimat yang sama persis seperti di latihan.",
    },
  ],
  doSay: [
    {
      id: "en-US.do.1",
      text: "I don't have direct experience with that yet, but the closest I've done is ...",
    },
    {
      id: "en-US.do.2",
      text: "In my internship at ..., I was responsible for ...",
    },
    { id: "en-US.do.3", text: "That's a fair point - let me rephrase." },
    { id: "en-US.do.4", text: "The result was that we reduced ..." },
    {
      id: "en-US.do.5",
      text: "Could you tell me more about how the team works?",
    },
    {
      id: "en-US.do.6",
      text: "I did that during my internship, but I didn't lead it.",
    },
  ],
  avoidSay: [
    { id: "en-US.avoid.1", text: "I have no experience." },
    {
      id: "en-US.avoid.2",
      text: "My previous company was bad because the manager ...",
    },
    {
      id: "en-US.avoid.3",
      text: "I'm a hard worker, team player, and quick learner.",
    },
    { id: "en-US.avoid.4", text: "I can do anything." },
    { id: "en-US.avoid.5", text: "Can I know the salary range first?" },
    { id: "en-US.avoid.6", text: "I don't want to answer." },
  ],
  commonMistakes: [
    {
      id: "en-US.mistake.too-long",
      text: "Jawaban lebih dari 3 menit",
      fix: "Batas 90 detik. Setelah dua contoh, tutup dengan ringkasan satu kalimat.",
    },
    {
      id: "en-US.mistake.no-story",
      text: "Daftar tanggung jawab tanpa cerita",
      fix: "Ambil satu contoh konkret dengan angka dan satu hasil.",
    },
    {
      id: "en-US.mistake.blame",
      text: "Menyalahkan orang lain",
      fix: "Bicara hanya tentang apa yang bisa kamu kendalikan dan apa yang kamu pelajari.",
    },
    {
      id: "en-US.mistake.silence",
      text: "Jeda terlalu lama saat berpikir",
      fix: "Latih jeda 2 detik, lalu mulai dengan kalimat pembuka yang sudah disiapkan.",
    },
    {
      id: "en-US.mistake.literal",
      text: "Bahasa Inggris terasa seperti terjemahan",
      fix: "Pakai kalimat pendek. Hindari susunan balik yang tidak natural.",
    },
    {
      id: "en-US.mistake.same-answer",
      text: "Satu jawaban yang sama untuk semua pertanyaan",
      fix: "Siapkan 8 contoh; kombinasikan ulang.",
    },
  ],
  closingPhrases: [
    "Thank you for your time today. We'll get back to you within a week. It was great speaking with you.",
    "That's a good place to wrap up. Thanks for walking us through your work - we really appreciate it.",
  ],
  pronunciationFocus: [
    {
      id: "en-US.pronoun.ed",
      focus: "Akhiran -ed",
      example: "asked, worked, needed",
      note: "Diambil /t/ setelah voiceless (asked, worked) dan /d/ setelah vokal atau voiced (needed, played).",
    },
    {
      id: "en-US.pronoun.th",
      focus: "Bunyi th",
      example: "think, this, the",
      note: "/theta/ di think, /delta/ di this. Vokal di depan th biasanya panjang.",
    },
    {
      id: "en-US.pronoun.r-l",
      focus: "r vs l",
      example: "right, light, really",
      note: "Jangan tertukar di akhir kata: work dan school.",
    },
    {
      id: "en-US.pronoun.tense",
      focus: "Vokal pendek vs panjang",
      example: "ship / sheep, fill / feel",
      note: "Perbedaan ini sering menjadi penanda belum fasih paling cepat terdengar.",
    },
    {
      id: "en-US.pronoun.stress",
      focus: "Tekanan kata",
      example: "development, photography",
      note: "Salah tekanan membuat kata terdengar salah.",
    },
    {
      id: "en-US.pronoun.tion",
      focus: "Akhiran -tion",
      example: "introduction, question",
      note: "Dilafalkan seperti satu bunyi s, bukan ti-on.",
    },
    {
      id: "en-US.pronoun.silent",
      focus: "Huruf yang tidak diucapkan",
      example: "knowledge, listen",
      note: "knowledge menjadi nolidyj, listen menjadi lisen.",
    },
    {
      id: "en-US.pronoun.liaison",
      focus: "Kata bersambung",
      example: "an idea",
      note: "Kata kecil sering menempel ke kata berikutnya.",
    },
  ],
  pronunciationScorable: true,
  timeLimitSeconds: 120,
};

const DE_DE: LanguageBase = {
  interviewerTone:
    "Formal, presisi, dan ringkas. Menggunakan Sie sampai ada ajakan eksplisit untuk memakai du. Obrolan kecil sangat pendek, lalu langsung masuk inti.",
  structure: {
    id: "SPI",
    name: "SPI",
    hint: "Situation, Problem, Implementation - di mana, masalah apa, lalu apa yang kamu lakukan.",
    steps: [
      "Situasi: di mana dan dalam konteks apa ini terjadi.",
      "Problem: apa masalah spesifiknya?",
      "Implementation: apa yang kamu kerjakan secara konkret.",
      "Tutup dengan hasil singkat - angka bila ada.",
    ],
  },
  etiquetteTips: [
    {
      id: "de-DE.greeting",
      title: "Sapaan formal",
      body: "Gunakan nama keluarga. Tetap Sie sampai diundang berganti du.",
      example:
        "Guten Tag, Frau Schneider. Vielen Dank, dass Sie heute Zeit haben.",
      avoid: "Hi, ich bin Alex.",
    },
    {
      id: "de-DE.sie-vs-du",
      title: "Sie sampai diminta",
      body: "Sie selalu aman dan netral. Beralih ke du hanya bila interviewer yang menawarkan. Mencampur dua bentuk adalah kesalahan besar.",
      example: "Darf ich Sie weiterhin mit Sie ansprechen?",
      avoid: "Ich du das machen.",
    },
    {
      id: "de-DE.punctuality",
      title: "Tepat waktu = penghormatan",
      body: "Onsite: datang 10 menit lebih awal. Online: masuk 5 menit lebih awal dan cek perangkat 10 menit sebelumnya.",
      example:
        "Ich bin fuenf Minuten zu frueh da, damit wir ohne Stress starten koennen.",
      avoid: "Datang tepat saat interview dimulai.",
    },
    {
      id: "de-DE.directness",
      title: "Jawaban langsung",
      body: "Alman menghargai kejelasan. Jawab pertanyaannya lebih dulu, baru beri detail. Jangan meminta maaf berulang kali atau membuat jawaban melebar.",
      example: "Ja, das habe ich umgesetzt. Konkret: Ich habe zuerst ...",
      avoid: "Also... aehm... vielleicht... das kommt darauf an...",
    },
    {
      id: "de-DE.structure",
      title: "Poin yang diberi penanda",
      body: "Sampaikan 2-3 poin, dengan penanda. Setiap poin 20-30 detik.",
      example: "Erstens ..., zweitens ..., drittens ...",
      avoid: "Menceritakan satu contoh panjang tanpa penanda.",
    },
    {
      id: "de-DE.small-talk",
      title: "Obrolan kecil singkat",
      body: "Wie geht es Ihnen dijawab singkat dan sopan, lalu lanjut. Jangan terlalu memanjang.",
      example: "Danke, mir geht es gut. Und Ihnen?",
      avoid: "3 menit obrolan santai sebelum topik.",
    },
    {
      id: "de-DE.no-blabber",
      title: "Boleh diinterupsi",
      body: "Di Jerman, interviewer yang memotong adalah sinyal untuk meringkas. Sadari ini dan berhenti.",
      example: "ja, genau, das war der Kern.",
      avoid: "Melanjutkan isi kalimat yang sama setelah dipotong.",
    },
    {
      id: "de-DE.register",
      title: "Register tetap profesional",
      body: "Hindari bahasa gaul, singkatan, dan emoji. Kalimat dalam bahasa Jerman lebih tepat daripada campuran Inggris.",
      example: "Ich habe an dem Projekt mitgearbeitet.",
      avoid: "Ich hab das Projekt gemacht.",
    },
    {
      id: "de-DE.no-exaggeration",
      title: "Klaim secukupnya",
      body: "Klaim yang berlebihan menimbulkan skeptisisme. Lebih baik satu contoh konkret daripada lima daftar kemampuan.",
      example: "Ich habe die Ladezeit von 4 auf 1 Sekunde reduziert.",
      avoid: "Ich bin der beste Entwickler, den Sie je getroffen haben.",
    },
    {
      id: "de-DE.thanks",
      title: "Berterima kasih di akhir",
      body: "Ucapan terima kasih di akhir interview itu nyata dan berkesan.",
      example: "Vielen Dank fuer das Gespraech und Ihre Zeit.",
      avoid: "Bpamitan tanpa terima kasih.",
    },
  ],
  doSay: [
    { id: "de-DE.do.1", text: "Ja, gerne." },
    {
      id: "de-DE.do.2",
      text: "In meinem Praktikum bei ... habe ich ... umgesetzt. Das Ergebnis war ...",
    },
    {
      id: "de-DE.do.3",
      text: "Dazu habe ich keine direkte Erfahrung, aber ein aehnliches Projekt bei ...",
    },
    {
      id: "de-DE.do.4",
      text: "Aus meiner Erfahrung wuerde ich vorschlagen, dass ...",
    },
    {
      id: "de-DE.do.5",
      text: "Koennten Sie mir mehr dazu sagen, wie die Zusammenarbeit im Team aussieht?",
    },
    {
      id: "de-DE.do.6",
      text: "Da bin ich mir nicht sicher - mein Ansatz waere, zunaechst ... zu ...",
    },
  ],
  avoidSay: [
    { id: "de-DE.avoid.1", text: "Das geht klar." },
    {
      id: "de-DE.avoid.2",
      text: "Ich bin teamfaehig, belastbar und flexibel.",
    },
    { id: "de-DE.avoid.3", text: "Ich arbeite gern." },
    { id: "de-DE.avoid.4", text: "Ich hasse die alte Firma, weil ..." },
    { id: "de-DE.avoid.5", text: "Ich mache Meeting." },
    { id: "de-DE.avoid.6", text: "Ich bin sehr gut." },
  ],
  commonMistakes: [
    {
      id: "de-DE.mistake.sie-du",
      text: "Mencampur Sie dan du",
      fix: "Tempel satu bentuk saja sepanjang interview. Kalau tidak yakin, Sie.",
    },
    {
      id: "de-DE.mistake.du-formal",
      text: "Memakai du untuk orang yang lebih senior",
      fix: "Default Sie. Tunggu ajakan.",
    },
    {
      id: "de-DE.mistake.false-friend",
      text: "Salah paham kata Jerman",
      fix: "eigentlich = sebenarnya, behalten = menyimpan, sympathisch = menarik, vorstellen = memperkenalkan.",
    },
    {
      id: "de-DE.mistake.no-structure",
      text: "Jawaban berantakan tanpa penanda",
      fix: "Pakai Erstens / Zweitens / Drittens atau Zuerst / Dann / Zum Schluss.",
    },
    {
      id: "de-DE.mistake.no-thanks",
      text: "Tidak berterima kasih di akhir",
      fix: "Tambahkan satu kalimat penutup.",
    },
    {
      id: "de-DE.mistake.anglish",
      text: "Kalimat Inggris yang tidak ada di Jerman",
      fix: "Ich nehme an Meetings teil, bukan Ich mache Meeting.",
    },
  ],
  closingPhrases: [
    "Vielen Dank fuer Ihre Zeit heute. Wir melden uns innerhalb einer Woche. Es war nett, mit Ihnen zu sprechen.",
    "Damit waeren wir durch. Vielen Dank, dass Sie uns Einblick in Ihre Arbeit gegeben haben.",
  ],
  pronunciationFocus: [
    {
      id: "de-DE.pronoun.ch",
      focus: "ch dua jenis",
      example: "ich, Buch, Milch",
      note: "Setelah i atau e jadi bunyi ch lembut, setelah konsonan lain bunyi ch keras.",
    },
    {
      id: "de-DE.pronoun.er",
      focus: "Vokal akhir -er",
      example: "Computer, besser",
      note: "Dilafalkan bundar dan ringan, bukan seperti dalam bahasa Inggris.",
    },
    {
      id: "de-DE.pronoun.z",
      focus: "z = ts",
      example: "Zeit, zwei",
      note: "Bukan z seperti dalam bahasa Inggris.",
    },
    {
      id: "de-DE.pronoun.w-v",
      focus: "w dan v",
      example: "Wir, vier",
      note: "w dibaca seperti v, v dibaca seperti f.",
    },
    {
      id: "de-DE.pronoun.s",
      focus: "s sebelum vokal",
      example: "Sie, sagen",
      note: "Di awal kata sebelum vokal menjadi z.",
    },
    {
      id: "de-DE.pronoun.eszett",
      focus: "Eszett",
      example: "Strasse, gross",
      note: "Huruf khusus; tidak boleh diganti ss di konteks yang mewajibkannya.",
    },
    {
      id: "de-DE.pronoun.umlaut",
      focus: "Umlaut",
      example: "koennen, schoen, ueber",
      note: "Vokal panjang, mulut membulat.",
    },
    {
      id: "de-DE.pronoun.compound",
      focus: "Kata majemuk",
      example: "Bewerbungsgespraech, Arbeitszeit",
      note: "Tekanan jatuh di suku kata utama.",
    },
  ],
  pronunciationScorable: false,
  timeLimitSeconds: 120,
};

const JA_JP: LanguageBase = {
  interviewerTone:
    "Sopan, formal, tenang. Sepanjang interview memakai desu-masu. Kecepatan bicara lebih lambat, dengan jeda jelas antar kalimat.",
  structure: {
    id: "JPDC",
    name: "JPDC",
    hint: "Kesimpulan, alasan, lalu contoh konkret.",
    steps: [
      "Kesimpulan: sebutkan kesimpulan di kalimat pertama.",
      "Alasan: jelaskan alasan dalam 1-2 kalimat.",
      "Contoh: berikan satu contoh nyata dengan angka.",
      "Tutup dengan satu kalimat ringkas.",
    ],
  },
  etiquetteTips: [
    {
      id: "ja-JP.keigo",
      title: "Gunakan keigo",
      body: "Untuk kalimat umum pakai desu-masu. Untuk interviewer pakai keigo hormat, untuk diri sendiri pakai keigo merendah diri.",
      example: "本日はお時間いただき、ありがとうございます。",
      avoid: "今日は来てくれてありがとう。",
    },
    {
      id: "ja-JP.self-intro",
      title: "Urutan perkenalan diri",
      body: "Template: nama, latar belakang pendidikan, skill, alasan ingin bekerja. Singkat, 60-90 detik, tanpa cerita panjang.",
      example:
        "〇〇という名前で、〇〇専門学校に通っています。現在ReactとTypeScriptを勉強しています。",
      avoid: "Memulai dari masa kecil atau hobi.",
    },
    {
      id: "ja-JP.surname-only",
      title: "Nama keluarga saja",
      body: "Jangan sebut nama depan. Sapaan menggunakan sebutan hormat. Penutup:_stockholmicht.",
      example: "田中と申します。",
      avoid: "田中太郎です。",
    },
    {
      id: "ja-JP.answer-structure",
      title: "Kesimpulan lebih dulu",
      body: "Sebutkan kesimpulan di kalimat pertama, baru alasan, baru contoh.",
      example:
        "はい、実現できました。原因は〇〇だったためです。具体的には、〇〇を導入しました。",
      avoid: "いつから냐면...それは...えっと...",
    },
    {
      id: "ja-JP.punctuality",
      title: "Datang jauh lebih awal",
      body: "Onsite 15-30 menit lebih awal; online 10 menit lebih awal dengan perangkat sudah diuji. Keterlambatan sangat merusak kesan.",
      example: "念のため五分前に入りました。",
      avoid: "Masuk tepat waktu.",
    },
    {
      id: "ja-JP.soft-no",
      title: "Menolak dengan halus",
      body: "Hindari menolak secara langsung. Gunakan bentuk yang mengakui kesulitan sambil menawarkan jalan keluar.",
      example:
        "その部分はまだ経験がありませんが、〇〇の方法を学びたいと考えています。",
      avoid: "それはできません。",
    },
    {
      id: "ja-JP.humble-self",
      title: "Rendah hati soal kemampuan",
      body: "HindariMORE Absolute. Rendahkan diri pada cara, bukan pada fakta yang sudah dicapai.",
      example: "成功するとは限りませんですが、〜よう努めます。",
      avoid: "絶対大丈夫です。",
    },
    {
      id: "ja-JP.clean-desk",
      title: "Meja bersih",
      body: "Tidak ada HP, tas, makanan, atau benda yang bergoyang. Letakkan drinking cup jauh dari laptop dan kamera.",
      avoid: "Meja penuh dan tidak rapi.",
    },
    {
      id: "ja-JP.keep-polite",
      title: "Jangan turun ke gaya kasual",
      body: "Tetap desu-masu sampai diminta. Gaya da-de-aru dianggap tidak sopan di interview.",
      example: "経験があります。",
      avoid: "経験がある。",
    },
    {
      id: "ja-JP.thank-you",
      title: "Ucapan terima kasih",
      body: "Tutup dengan ungkapan terima kasih - kalimat ini hampir wajib.",
      example: "本日はありがとうございました。",
      avoid: "Bpamitan tanpa terima kasih.",
    },
  ],
  doSay: [
    {
      id: "ja-JP.do.1",
      text: "本日はお時間いただき、ありがとうございます。",
    },
    { id: "ja-JP.do.2", text: "現在〇〇での実務経験があります。" },
    {
      id: "ja-JP.do.3",
      text: "原因は〇〇だったためです。〇〇を導入しました。",
    },
    {
      id: "ja-JP.do.4",
      text: "経験はまだ少ないですが、前職で〇〇を担当しました。",
    },
    {
      id: "ja-JP.do.5",
      text: "ご不明な点がございましたら、遠慮なくお聞きください。",
    },
    { id: "ja-JP.do.6", text: "〜よう努力いたします。" },
  ],
  avoidSay: [
    { id: "ja-JP.avoid.1", text: "できません。" },
    { id: "ja-JP.avoid.2", text: "絶対大丈夫です。" },
    { id: "ja-JP.avoid.3", text: "趣味です。" },
    { id: "ja-JP.avoid.4", text: "うわ、まじ？" },
    { id: "ja-JP.avoid.5", text: "私生活のこと..." },
    { id: "ja-JP.avoid.6", text: "だ・である" },
  ],
  commonMistakes: [
    {
      id: "ja-JP.mistake.casual",
      text: "Menggunakan gaya da-de-aru atau bahasa gaul",
      fix: "Tempel desu-masu sepanjang interview.",
    },
    {
      id: "ja-JP.mistake.no-conclusion",
      text: "Jawaban tanpa kesimpulan di depan",
      fix: "Pindahkan kesimpulan ke kalimat pertama, baru urai.",
    },
    {
      id: "ja-JP.mistake.too-humble",
      text: "Terlalu merendahkan diri sampai tidak menjawab",
      fix: "Tetap sebut hasil yang sudah dicapai; rendahkan diri pada cara, bukan pada fakta.",
    },
    {
      id: "ja-JP.mistake.literal",
      text: "Terjemahan literal dari Inggris",
      fix: "Gunakan pola alami, bukan terjemahan kata per kata.",
    },
    {
      id: "ja-JP.mistake.pitch",
      text: "Aksen nada salah",
      fix: "Perhatikan aksen kata yang sering dipakai dalam interview.",
    },
    {
      id: "ja-JP.mistake.no-thanks",
      text: "Tidak berterima kasih di akhir",
      fix: "Tutup dengan kalimat terima kasih dalam bahasa Jepang.",
    },
  ],
  closingPhrases: [
    "本日はありがとうございました。追ってご連絡いたします。どうぞご健勝ください。",
    "ありがとうございました。良い機会をいただき、本当にありがとうございました。",
  ],
  pronunciationFocus: [
    {
      id: "ja-JP.pronoun.voiced",
      focus: "清音 vs 濁音",
      example: "き / ぎ, か / が",
      note: "Perubahan bunyi di awal kata terdengar sangat jelas oleh penilai.",
    },
    {
      id: "ja-JP.pronoun.long",
      focus: "Vokal panjang vs pendek",
      example: "こうこう / こうこ, はな / はんな",
      note: "Vokal panjang membuat kata terdengar berat.",
    },
    {
      id: "ja-JP.pronoun.geminate",
      focus: "Konsonan ganda",
      example: "きって, いった",
      note: "Konsonan kecil sering hilang saat berbahasa cepat.",
    },
    {
      id: "ja-JP.pronoun.pitch",
      focus: "Aksen nada",
      example: "ねこ, はし",
      note: "Aksen bisa mengubah arti kata.",
    },
    {
      id: "ja-JP.pronoun.mora",
      focus: "Tempo per mora",
      example: "こうこうし",
      note: "Setiap mora punya durasi sama; jangan menggabungkan.",
    },
    {
      id: "ja-JP.pronoun.wa-ga",
      focus: "Partikel wa dan ga",
      example: "私は学生です / 学生です",
      note: "Gunakan wa untuk topik, ga untuk subjek baru.",
    },
    {
      id: "ja-JP.pronoun.n",
      focus: "Huruf n",
      example: "にほん, せんせい",
      note: "n sebelum vokal; konsonan lain sebelum n menjadi m.",
    },
    {
      id: "ja-JP.pronoun.vowel",
      focus: "Vokal pendek",
      example: "そこ / そら",
      note: "Kesalahan vokal pendek atau panjang mengubah arti.",
    },
  ],
  pronunciationScorable: false,
  timeLimitSeconds: 120,
};

const LANGUAGES: Record<TargetLang, LanguageBase> = {
  "en-US": EN_US,
  "de-DE": DE_DE,
  "ja-JP": JA_JP,
};

const LEVELS: Record<TargetLang, Record<InterviewLevel, LevelBase>> = {
  "en-US": {
    beginner: {
      openingPhrase:
        "Good morning, thank you for joining. My name is Alex. Today we will do a short practice - about 15 minutes. I will ask you six questions, one at a time. Please take your time and speak naturally. Ready to begin?",
      interviewerPrompt: "Please introduce yourself in one or two sentences.",
      expectedAnswerSeconds: { min: 30, max: 60 },
    },
    intermediate: {
      openingPhrase:
        "Good morning, thanks for joining. I am Alex, and I will be interviewing you today for the frontend intern position. We will spend about 15 minutes - your projects, your experience, and why this role interests you. Feel free to ask me questions at the end. Shall we start with your introduction?",
      interviewerPrompt:
        "Tell me about a project you built recently - what was your role, and what happened?",
      expectedAnswerSeconds: { min: 60, max: 90 },
    },
    advanced: {
      openingPhrase:
        "Good morning, and thank you for your time. I am Alex. I will focus on how you reason through ambiguous problems and how you handle feedback - I will go a little deeper on the decisions you made in your projects. About six questions, roughly 15 minutes. Feel free to ask me anything at the end. Ready?",
      interviewerPrompt:
        "Tell me about a time you had to make a technical decision with incomplete information. What did you do?",
      expectedAnswerSeconds: { min: 90, max: 120 },
    },
  },
  "de-DE": {
    beginner: {
      openingPhrase:
        "Guten Tag, mein Name ist [Name]. Vielen Dank, dass Sie heute Zeit haben. Wir ueben ein kurzes Gespraech - ungefaehr fuenfzehn Minuten. Ich stelle Ihnen sechs Fragen, eine nach der anderen. Bitte antworten Sie so, wie Sie auch sprechen wuerden. Fangen wir an?",
      interviewerPrompt: "Koennen Sie sich bitte kurz vorstellen?",
      expectedAnswerSeconds: { min: 30, max: 60 },
    },
    intermediate: {
      openingPhrase:
        "Guten Tag, mein Name ist [Name] und ich leite das Frontend-Team. Vielen Dank fuer Ihre Zeit. Wir sprechen heute ueber Ihre Projekte, Ihre Erfahrung und warum Sie sich fuer diese Stelle interessieren. Am Ende koennen Sie mir gerne Fragen stellen. Moechten Sie mit einer kurzen Vorstellung beginnen?",
      interviewerPrompt:
        "Erzaehlen Sie von einem Projekt, an dem Sie gearbeitet haben. Was war Ihre Aufgabe?",
      expectedAnswerSeconds: { min: 60, max: 90 },
    },
    advanced: {
      openingPhrase:
        "Guten Tag, mein Name ist [Name]. Ich fuehre heute das Gespraech und moechte insbesondere verstehen, wie Sie mit unklaren Aufgaben umgehen und wie Sie mit Feedback umspringen - dazu gehe ich etwas tiefer in Ihre Projektentscheidungen. Es sind etwa sechs Fragen in ungefaehr fuenfzehn Minuten. Am Ende haben Sie Zeit fuer Ihre Fragen. Bereit?",
      interviewerPrompt:
        "Beschreiben Sie eine Situation, in der Sie unter Zeitdruck eine technische Entscheidung treffen mussten. Was haben Sie getan?",
      expectedAnswerSeconds: { min: 90, max: 120 },
    },
  },
  "ja-JP": {
    beginner: {
      openingPhrase:
        "本日はお忙しい中、ご参加いただきありがとうございます。私の名前は〇〇です。本日は短い練習で、全部で六問、十五分ほどかかります。一問ずつ聞いてまいりますので、ゆっくり答えてください。それでは始めましょう。",
      interviewerPrompt: "自己紹介をお願いします。",
      expectedAnswerSeconds: { min: 30, max: 60 },
    },
    intermediate: {
      openingPhrase:
        "本日はお時間いただき、ありがとうございます。〇という名前で、フロントエンドチームを担当しております。本日は、プロジェクトのご経験、実務で学んだこと、そしてこの求人に惹かれた理由をお聞きします。最後に質問の機会がございますので、遠慮なくお聞きください。",
      interviewerPrompt:
        "最近、做ったプロジェクトについて教えてください。",
      expectedAnswerSeconds: { min: 60, max: 90 },
    },
    advanced: {
      openingPhrase:
        "本日はお時間いただき、ありがとうございます。〇〇と申します。本日は特に、曖昧な課題への対応やフィードバックを受け入れる姿勢について伺いたいと考えております。プロジェクト上の判断の根拠も、少し掘り下げさせてください。質問は六問、所要時間はおよそ十五分です。それでは始めましょう。",
      interviewerPrompt:
        "十分な情報がない中で技術的な判断を迫られた時、どう対応しましたか。",
      expectedAnswerSeconds: { min: 90, max: 120 },
    },
  },
};

/**
 * Briefing statis per bahasa target + level.
 *
 * Konten ini TIDAK pernah dihasilkan LLM (BR-PLAN-004) - nol biaya token dan
 * konsisten antar sesi. Sumber teks: `docs/content/briefing-content.md`.
 */
export function getBriefingContent(
  lang: TargetLang,
  level: InterviewLevel,
): BriefingContent {
  const base = LANGUAGES[lang];
  const levelBase = LEVELS[lang][level];

  return {
    ...base,
    lang,
    level,
    openingPhrases: [levelBase.openingPhrase],
    interviewerPrompts: [levelBase.interviewerPrompt],
    expectedAnswerSeconds: levelBase.expectedAnswerSeconds,
  };
}

/** Nama struktur jawaban yang dipakai sebagai "structureHint" di briefing. */
export function getStructureHint(lang: TargetLang): string {
  return LANGUAGES[lang].structure.name;
}

export const BRIEFING_LANGS = Object.keys(LANGUAGES) as TargetLang[];
export const BRIEFING_LEVELS = Object.keys(
  LEVELS["en-US"],
) as InterviewLevel[];
