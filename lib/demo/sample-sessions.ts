import type { SampleSessionDTO } from "@/types/demo";
import type { TargetLang } from "@/types/profile";

export const SAMPLE_SESSIONS: Record<TargetLang, SampleSessionDTO> = {
  "en-US": {
    isStaticSample: true,
    targetLang: "en-US",
    profile: {
      headline: "Siswi SMK Rekayasa Perangkat Lunak",
      summary:
        "Berpengalaman membangun antarmuka web dengan React dan Tailwind CSS selama PKL 4 bulan.",
      skills: ["React", "TypeScript", "HTML & CSS", "Git"],
    },
    jobPosting: {
      roleTitle: "Frontend Engineering Intern",
      companyName: "PT Contoh Global",
      requirements: [
        "Dasar React dan TypeScript",
        "Mampu menjelaskan proyek dalam Bahasa Inggris",
      ],
    },
    plan: {
      sessionId: "sample-en-us",
      targetLang: "en-US",
      level: "intermediate",
      mode: "practice",
      matchSummary: {
        level: "Cocok Cukup Kuat",
        matchedSkills: ["React", "TypeScript"],
        gaps: ["Pengalaman unit testing otomatis"],
        note: "Fokus wawancara menggali proyek PKL React Anda.",
      },
      topics: [
        { index: 1, title: "Perkenalan & Motivasi", weight: 0.1, focus: "Latar belakang SMK" },
        { index: 2, title: "Proyek Teknis Utama", weight: 0.2, focus: "Komponen React" },
        { index: 3, title: "Pemecahan Masalah", weight: 0.2, focus: "Debugging UI" },
        { index: 4, title: "Kolaborasi Tim", weight: 0.2, focus: "Komunikasi saat PKL" },
        { index: 5, title: "Adaptasi & Belajar", weight: 0.15, focus: "Teknologi baru" },
        { index: 6, title: "Penutup", weight: 0.15, focus: "Kesiapan magang" },
      ],
      decisionTrace: {
        cvFactsUsed: ["PKL Frontend di PT Contoh Digital", "Skill React & TypeScript"],
        jobRequirementsUsed: ["Dasar React dan TypeScript"],
        languageNotesApplied: ["Past tense untuk cerita pengalaman selesai"],
        rationaleId: "Topik 2 dan 3 diberi bobot 20% untuk menguji praktik nyata React Anda.",
      },
    },
    report: {
      sessionId: "sample-en-us",
      status: "completed",
      isPartial: false,
      isEstimation: true,
      targetLang: "en-US",
      mode: "practice",
      contentScore: 81,
      languageScore: 76,
      summaryId:
        "Jawaban Anda relevan dan jujur merujuk pengalaman PKL. Perkuat ketepatan past tense dan tambahkan hasil terukur.",
      topPriorities: [
        "Gunakan past tense (worked, built) saat menceritakan proyek yang sudah selesai",
        "Tambahkan satu angka atau dampak nyata di akhir setiap cerita proyek",
      ],
      pronunciationCard: {
        available: true,
        priorityWords: [
          { word: "project", accuracyScore: 64, status: "needs_practice" },
          { word: "component", accuracyScore: 69, status: "needs_practice" },
        ],
        noteId: "Latih penekanan suku kata pada kata 'pro-ject' dan 'com-po-nent'.",
      },
      decisionTrace: {
        turnsEvaluated: 6,
        verifiedCorrectionsCount: 2,
        droppedCorrectionsCount: 0,
        notesUpdatedCount: 1,
      },
      turnsReview: [
        {
          turnNumber: 1,
          topicTitle: "Perkenalan & Motivasi",
          questionText: "Could you briefly introduce yourself and why you applied for this role?",
          answerText: "Hello, I am Rani and I work on React project during my internship last year.",
          inputMode: "voice",
          evaluation: {
            answerId: "sample-ans-en-1",
            status: "ready",
            isEstimation: true,
            contentEval: {
              score: 82,
              aspects: [
                { key: "relevance", label: "Relevansi", score: 85 },
                { key: "depth", label: "Kedalaman", score: 78 },
                { key: "structure", label: "Struktur", score: 82 },
                { key: "evidence", label: "Bukti Nyata", score: 83 },
              ],
              feedbackId: "Perkenalan jelas dan langsung menyebut pengalaman PKL yang relevan.",
            },
            languageEval: {
              score: 76,
              aspects: [
                { key: "grammar", label: "Tata Bahasa", score: 72 },
                { key: "vocabulary", label: "Kosakata", score: 78 },
                { key: "naturalness", label: "Kewajaran", score: 76 },
                { key: "etiquette", label: "Etiket", score: 80 },
              ],
              corrections: [
                {
                  id: "sample-corr-en-1",
                  category: "grammar",
                  originalQuote: "I work on React project during my internship last year",
                  suggestedFix: "I worked on a React project during my internship last year",
                  explanationId:
                    "Karena terjadi tahun lalu (last year), gunakan past tense 'worked' dan artikel 'a' sebelum 'React project'.",
                  status: "verified",
                },
              ],
            },
          },
          pronunciation: {
            available: true,
            prosodyStatus: "available",
            words: [
              { word: "worked", status: "good", accuracyScore: 88 },
              { word: "project", status: "needs_practice", accuracyScore: 64 },
            ],
          },
        },
      ],
      createdAt: "2026-12-11T12:00:00.000Z",
    },
  },
  "de-DE": {
    isStaticSample: true,
    targetLang: "de-DE",
    profile: {
      headline: "Lulusan Baru Teknik Informatika",
      summary: "Menargetkan posisi junior software developer di perusahaan Jerman.",
      skills: ["TypeScript", "Next.js", "PostgreSQL"],
    },
    jobPosting: {
      roleTitle: "Junior Webentwickler (m/w/d)",
      companyName: "Beispiel GmbH",
      requirements: ["Erfahrung mit React/TypeScript", "Sicheres Deutsch (Sie-Form)"],
    },
    plan: {
      sessionId: "sample-de-de",
      targetLang: "de-DE",
      level: "intermediate",
      mode: "simulation",
      matchSummary: {
        level: "Cocok Baik",
        matchedSkills: ["TypeScript", "Next.js"],
        gaps: ["Pengalaman kerja tim berbahasa Jerman"],
        note: "Wawancara menguji register formal 'Sie' dan kejelasan teknis.",
      },
      topics: [
        { index: 1, title: "Vorstellung", weight: 0.1, focus: "Sapaan formal Sie" },
        { index: 2, title: "Tech-Stack", weight: 0.2, focus: "TypeScript & Next.js" },
        { index: 3, title: "Problemlösung", weight: 0.2, focus: "Debugging" },
        { index: 4, title: "Teamarbeit", weight: 0.2, focus: "Kolaborasi" },
        { index: 5, title: "Lernbereitschaft", weight: 0.15, focus: "Adaptasi" },
        { index: 6, title: "Abschluss", weight: 0.15, focus: "Pertanyaan penutup" },
      ],
      decisionTrace: {
        cvFactsUsed: ["Proyek Next.js & PostgreSQL"],
        jobRequirementsUsed: ["Register formal Sie"],
        languageNotesApplied: [],
        rationaleId: "Menjaga konsistensi sapaan formal Sie di seluruh 6 giliran.",
      },
    },
    report: {
      sessionId: "sample-de-de",
      status: "completed",
      isPartial: false,
      isEstimation: true,
      targetLang: "de-DE",
      mode: "simulation",
      contentScore: 79,
      languageScore: 73,
      summaryId:
        "Penjelasan teknis sudah runtut. Jaga konsistensi penggunaan sapaan formal 'Sie' tanpa berpindah ke 'du'.",
      topPriorities: [
        "Gunakan 'Ihnen' / 'Sie' secara konsisten dalam konteks wawancara formal",
      ],
      pronunciationCard: {
        available: true,
        priorityWords: [
          { word: "Entwicklung", accuracyScore: 66, status: "needs_practice" },
        ],
        noteId: "Prosody tidak tersedia untuk Bahasa Jerman (hanya en-US).",
      },
      decisionTrace: {
        turnsEvaluated: 6,
        verifiedCorrectionsCount: 1,
        droppedCorrectionsCount: 0,
        notesUpdatedCount: 1,
      },
      turnsReview: [
        {
          turnNumber: 1,
          topicTitle: "Vorstellung",
          questionText: "Könnten Sie mir etwas über Ihre bisherigen Erfahrungen erzählen?",
          answerText: "Danke für die Frage, ich kann dir über mein Projekt erzählen.",
          inputMode: "text",
          evaluation: {
            answerId: "sample-ans-de-1",
            status: "ready",
            isEstimation: true,
            contentEval: {
              score: 80,
              aspects: [
                { key: "relevance", label: "Relevansi", score: 82 },
                { key: "depth", label: "Kedalaman", score: 78 },
                { key: "structure", label: "Struktur", score: 80 },
                { key: "evidence", label: "Bukti Nyata", score: 80 },
              ],
              feedbackId: "Pembukaan sopan dan langsung menjawab pertanyaan.",
            },
            languageEval: {
              score: 73,
              aspects: [
                { key: "grammar", label: "Tata Bahasa", score: 76 },
                { key: "vocabulary", label: "Kosakata", score: 75 },
                { key: "naturalness", label: "Kewajaran", score: 74 },
                { key: "etiquette", label: "Etiket", score: 66 },
              ],
              corrections: [
                {
                  id: "sample-corr-de-1",
                  category: "etiquette",
                  originalQuote: "ich kann dir über mein Projekt erzählen",
                  suggestedFix: "ich kann Ihnen gerne von meinem Projekt erzählen",
                  explanationId:
                    "Gunakan bentuk formal 'Ihnen' alih-alih 'dir' dalam wawancara kerja berbahasa Jerman.",
                  status: "verified",
                },
              ],
            },
          },
          pronunciation: {
            available: true,
            prosodyStatus: "not_available",
            words: [
              { word: "Entwicklung", status: "needs_practice", accuracyScore: 66 },
            ],
          },
        },
      ],
      createdAt: "2026-12-11T12:00:00.000Z",
    },
  },
  "ja-JP": {
    isStaticSample: true,
    targetLang: "ja-JP",
    profile: {
      headline: "Siswi SMK Teknik Komputer & Jaringan",
      summary: "Mempersiapkan magang bidang IT support dan web di perusahaan Jepang.",
      skills: ["HTML/CSS", "Dasar Jaringan", "Bahasa Jepang"],
    },
    jobPosting: {
      roleTitle: "ITサポートインターン",
      companyName: "サンプル株式会社",
      requirements: ["丁寧な日本語でのコミュニケーション", "基本的なPC・Web知識"],
    },
    plan: {
      sessionId: "sample-ja-jp",
      targetLang: "ja-JP",
      level: "beginner",
      mode: "practice",
      matchSummary: {
        level: "Cocok Cukup Baik",
        matchedSkills: ["HTML/CSS", "Bahasa Jepang"],
        gaps: ["Kosakata keigo bisnis lanjutan"],
        note: "Fokus pada penggunaan bentuk sopan (desu/masu) yang jelas.",
      },
      topics: [
        { index: 1, title: "自己紹介", weight: 0.1, focus: "Perkenalan sopan" },
        { index: 2, title: "得意なこと", weight: 0.2, focus: "Keahlian IT" },
        { index: 3, title: "課題解決", weight: 0.2, focus: "Mengatasi masalah" },
        { index: 4, title: "チームワーク", weight: 0.2, focus: "Kerja sama" },
        { index: 5, title: "志望動機", weight: 0.15, focus: "Motivasi magang" },
        { index: 6, title: "逆質問", weight: 0.15, focus: "Pertanyaan penutup" },
      ],
      decisionTrace: {
        cvFactsUsed: ["Jurusan TKJ", "Dasar HTML/CSS"],
        jobRequirementsUsed: ["Komunikasi bahasa Jepang sopan"],
        languageNotesApplied: [],
        rationaleId: "Level pemula menyesuaikan kecepatan dan kejelasan kalimat.",
      },
    },
    report: {
      sessionId: "sample-ja-jp",
      status: "completed",
      isPartial: false,
      isEstimation: true,
      targetLang: "ja-JP",
      mode: "practice",
      contentScore: 80,
      languageScore: 75,
      summaryId:
        "Sikap jawaban sudah sopan dan terstruktur. Jaga penggunaan bentuk sopan desu/masu secara konsisten.",
      topPriorities: [
        "Gunakan bentuk sopan (〜です / 〜ます) di akhir kalimat saat wawancara",
      ],
      pronunciationCard: {
        available: false,
        priorityWords: [],
        noteId: "Sesi contoh ini menggunakan mode teks; prosody hanya tersedia untuk en-US.",
      },
      decisionTrace: {
        turnsEvaluated: 6,
        verifiedCorrectionsCount: 1,
        droppedCorrectionsCount: 0,
        notesUpdatedCount: 1,
      },
      turnsReview: [
        {
          turnNumber: 1,
          topicTitle: "自己紹介",
          questionText: "これまでの経験について、簡単に教えていただけますか。",
          answerText: "私は高校でウェブ開発を勉強した。",
          inputMode: "text",
          evaluation: {
            answerId: "sample-ans-ja-1",
            status: "ready",
            isEstimation: true,
            contentEval: {
              score: 80,
              aspects: [
                { key: "relevance", label: "Relevansi", score: 82 },
                { key: "depth", label: "Kedalaman", score: 78 },
                { key: "structure", label: "Struktur", score: 80 },
                { key: "evidence", label: "Bukti Nyata", score: 80 },
              ],
              feedbackId: "Menjawab inti pertanyaan tentang latar belakang belajar.",
            },
            languageEval: {
              score: 75,
              aspects: [
                { key: "grammar", label: "Tata Bahasa", score: 78 },
                { key: "vocabulary", label: "Kosakata", score: 76 },
                { key: "naturalness", label: "Kewajaran", score: 74 },
                { key: "etiquette", label: "Etiket", score: 70 },
              ],
              corrections: [
                {
                  id: "sample-corr-ja-1",
                  category: "etiquette",
                  originalQuote: "勉強した。",
                  suggestedFix: "勉強いたしました。",
                  explanationId:
                    "Dalam wawancara kerja Jepang, gunakan bentuk sopan '勉強しました' atau '勉強いたしました' alih-alih bentuk biasa 'した'.",
                  status: "verified",
                },
              ],
            },
          },
        },
      ],
      createdAt: "2026-12-11T12:00:00.000Z",
    },
  },
};
