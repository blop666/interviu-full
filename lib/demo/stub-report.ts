import type { CorrectionDTO } from "@/types/evaluation";
import type { SessionListItemDTO } from "@/types/home";
import type { TargetLang } from "@/types/profile";
import type { PronunciationWordDTO, ReportDTO, TurnReviewDTO } from "@/types/report";

interface StubTurnSeed {
  topicTitle: string;
  questionText: string;
  answerText: string;
  /** Selisih skor giliran terhadap rata-rata sesi. */
  contentOffset: number;
  languageOffset: number;
  feedback: string;
  corrections: CorrectionDTO[];
  words: PronunciationWordDTO[];
}

const EN_SEEDS: StubTurnSeed[] = [
  {
    topicTitle: "Perkenalan & Motivasi",
    questionText:
      "Could you briefly introduce yourself and tell us why you applied for this role?",
    answerText:
      "Hello, I am Rani and I work on React project during my internship last year.",
    contentOffset: 6,
    languageOffset: 4,
    feedback:
      "Perkenalan jelas dan langsung menyebut pengalaman PKL yang relevan.",
    corrections: [
      {
        id: "en-1",
        category: "grammar",
        originalQuote: "I work on React project during my internship last year",
        suggestedFix: "I worked on a React project during my internship last year",
        explanationId:
          "Karena terjadi tahun lalu (last year), gunakan past tense 'worked' dan artikel 'a' sebelum 'React project'.",
        status: "verified",
      },
    ],
    words: [
      { word: "worked", accuracyScore: 88, status: "good" },
      { word: "project", accuracyScore: 64, status: "needs_practice" },
    ],
  },
  {
    topicTitle: "Proyek Teknis Utama",
    questionText:
      "Tell me about the React dashboard project you built during your internship.",
    answerText:
      "I build a dashboard for the sales team using React and TypeScript, and it reduce the time to make monthly report.",
    contentOffset: 2,
    languageOffset: 0,
    feedback:
      "Detail proyek dan dampaknya jelas, tetapi belum menyebut angka hasil.",
    corrections: [
      {
        id: "en-2",
        category: "grammar",
        originalQuote: "I build a dashboard",
        suggestedFix: "I built a dashboard",
        explanationId:
          "Proyek sudah selesai pada tahun lalu, gunakan past tense 'built'.",
        status: "verified",
      },
    ],
    words: [
      { word: "dashboard", accuracyScore: 90, status: "good" },
      { word: "TypeScript", accuracyScore: 78, status: "good" },
    ],
  },
  {
    topicTitle: "Pemecarian Masalah",
    questionText:
      "What was a difficult UI bug you encountered and how did you solve it?",
    answerText:
      "Once the list was slow because we render all row at once. I fix it by add pagination and memo.",
    contentOffset: -4,
    languageOffset: -6,
    feedback:
      "Masalah dan solusinya berurutan; tambahkan cara memverifikasi perbaikannya.",
    corrections: [
      {
        id: "en-3",
        category: "grammar",
        originalQuote: "I fix it by add pagination",
        suggestedFix: "I fixed it by adding pagination",
        explanationId:
          "Perbaikan sudah selesai, gunakan past tense 'fixed' dan gerund 'by adding'.",
        status: "verified",
      },
    ],
    words: [{ word: "pagination", accuracyScore: 72, status: "needs_practice" }],
  },
  {
    topicTitle: "Kolaborasi Tim",
    questionText:
      "How did you coordinate with designers or teammates during your project?",
    answerText:
      "We use Figma and daily stand up, so designer and me can discuss the component together.",
    contentOffset: 1,
    languageOffset: 2,
    feedback: "Alur kolaborasi tertera jelas dari desain sampai coding.",
    corrections: [
      {
        id: "en-4",
        category: "naturalness",
        originalQuote: "daily stand up",
        suggestedFix: "daily stand-up meeting",
        explanationId:
          "Frasa 'stand-up meeting' lebih natural dalam konteks kerja tim.",
        status: "verified",
      },
    ],
    words: [{ word: "Figma", accuracyScore: 86, status: "good" }],
  },
  {
    topicTitle: "Adaptasi & Belajar",
    questionText: "How do you usually learn a new tool or library quickly?",
    answerText:
      "I read the documentation first, then build a small demo project to understand the main concept.",
    contentOffset: 7,
    languageOffset: 6,
    feedback: "Metode belajar runtut dan menunjukkan kemandirian.",
    corrections: [],
    words: [],
  },
  {
    topicTitle: "Pertanyaan Penutup",
    questionText: "Before we wrap up, do you have any questions for our team?",
    answerText:
      "Yes, I want to know how the intern can join the frontend team and what the learning process is like.",
    contentOffset: 3,
    languageOffset: 1,
    feedback:
      "Penutup menunjukkan ketertarikan pada tim dan proses belajar.",
    corrections: [],
    words: [],
  },
];

const DE_SEEDS: StubTurnSeed[] = [
  {
    topicTitle: "Vorstellung",
    questionText:
      "Könnten Sie mir etwas über Ihre bisherigen Erfahrungen erzählen?",
    answerText:
      "Danke für die Frage, ich kann dir über mein Projekt erzählen.",
    contentOffset: 5,
    languageOffset: 4,
    feedback: "Pembukaan sopan dan langsung menjawab pertanyaan.",
    corrections: [
      {
        id: "de-1",
        category: "etiquette",
        originalQuote: "ich kann dir über mein Projekt erzählen",
        suggestedFix: "ich kann Ihnen gerne von meinem Projekt erzählen",
        explanationId:
          "Gunakan bentuk formal 'Ihnen' alih-alih 'dir' dalam wawancara kerja berbahasa Jerman.",
        status: "verified",
      },
    ],
    words: [{ word: "Projekt", accuracyScore: 82, status: "good" }],
  },
  {
    topicTitle: "Tech-Stack",
    questionText: "Welche Technologien haben Sie in Ihrem Projekt verwendet?",
    answerText:
      "Ich benutze React und TypeScript für das Dashboard, es ist sehr schnell.",
    contentOffset: 0,
    languageOffset: -3,
    feedback: "Teknologi yang dipakai jelas, mancaknya belum.",
    corrections: [
      {
        id: "de-2",
        category: "grammar",
        originalQuote: "Ich benutze React und TypeScript",
        suggestedFix: "Ich habe React und TypeScript verwendet",
        explanationId:
          "Proyek sudah selesai, gunakan perfect tense 'habe ... verwendet'.",
        status: "verified",
      },
    ],
    words: [{ word: "TypeScript", accuracyScore: 74, status: "needs_practice" }],
  },
  {
    topicTitle: "Problemlösung",
    questionText: "Wie haben Sie einen schwierigen Fehler behoben?",
    answerText:
      "Wir haben die Daten mit memo optimiert, das macht die Performance besser.",
    contentOffset: -5,
    languageOffset: -6,
    feedback: "Solusi dijelaskan dengan alasan, urutan langkah belum detail.",
    corrections: [
      {
        id: "de-3",
        category: "grammar",
        originalQuote: "Wir haben die Daten mit memo optimiert",
        suggestedFix: "Wir haben die Daten mit memo optimiert und danach getestet",
        explanationId:
          "Tambahkan langkah verifikasi agar alur debugging terlihat lengkap.",
        status: "verified",
      },
    ],
    words: [{ word: "Performance", accuracyScore: 68, status: "needs_practice" }],
  },
];

const SEEDS: Record<TargetLang, StubTurnSeed[]> = {
  "en-US": EN_SEEDS,
  "de-DE": DE_SEEDS,
  "ja-JP": [],
};

const PRIORITIES: Record<TargetLang, string[]> = {
  "en-US": [
    "Gunakan past tense (worked, built) saat menceritakan proyek yang sudah selesai",
    "Tambahkan satu angka atau dampak nyata di akhir setiap cerita proyek",
  ],
  "de-DE": [
    "Gunakan sapaan formal 'Sie'/'Ihnen' secara konsisten dalam wawancara kerja",
    "Tambahkan langkah verifikasi teknis agar solusi tampak lengkap",
  ],
  "ja-JP": [
    "Gunakan bentuk sopan (〜です / 〜ます) di akhir kalimat saat wawancara",
  ],
};

const contentAspects = (base: number) => [
  { key: "relevance", label: "Relevansi", score: base + 3 },
  { key: "depth", label: "Kedalaman", score: base - 2 },
  { key: "structure", label: "Struktur", score: base },
  { key: "evidence", label: "Bukti Nyata", score: base + 1 },
];

const languageAspects = (base: number) => [
  { key: "grammar", label: "Tata Bahasa", score: base - 3 },
  { key: "vocabulary", label: "Kosakata", score: base + 2 },
  { key: "naturalness", label: "Kewajaran", score: base },
  { key: "etiquette", label: "Etiket", score: base + 4 },
];

const clamp = (n: number) => Math.max(0, Math.min(100, Math.round(n)));

/**
 * Laporan stub untuk satu sesi: skor sesi jadi patokan, tiap giliran punya
 * variasi sendiri sehingga rata-rata giliran kembali ke skor sesi.
 */
export function buildStubReport(session: SessionListItemDTO): ReportDTO {
  const seeds = SEEDS[session.targetLang]?.length
    ? SEEDS[session.targetLang]
    : EN_SEEDS;
  const active = seeds.slice(
    0,
    Math.max(1, Math.min(seeds.length, session.currentTurn)),
  );

  const contentBase = session.contentScore ?? 70;
  const languageBase = session.languageScore ?? 70;

  const avgContentOffset =
    active.reduce((sum, t) => sum + t.contentOffset, 0) / active.length;
  const avgLanguageOffset =
    active.reduce((sum, t) => sum + t.languageOffset, 0) / active.length;

  const turnsReview: TurnReviewDTO[] = active.map((seed, index) => {
    const contentScore = clamp(contentBase + seed.contentOffset - avgContentOffset);
    const languageScore = clamp(
      languageBase + seed.languageOffset - avgLanguageOffset,
    );
    return {
      turnNumber: index + 1,
      topicTitle: seed.topicTitle,
      questionText: seed.questionText,
      answerText: seed.answerText,
      inputMode: index % 2 === 0 ? "voice" : "text",
      evaluation: {
        answerId: `stub-ans-${session.id}-${index + 1}`,
        status: "ready",
        isEstimation: true,
        contentEval: {
          score: contentScore,
          aspects: contentAspects(contentScore),
          feedbackId: seed.feedback,
        },
        languageEval: {
          score: languageScore,
          aspects: languageAspects(languageScore),
          corrections: seed.corrections.map((c, cIdx) => ({
            ...c,
            id: `${session.id}-corr-${index + 1}-${cIdx + 1}`,
          })),
        },
      },
      pronunciation: {
        available: seed.words.length > 0,
        prosodyStatus:
          session.targetLang === "en-US" ? "available" : "not_available",
        words: seed.words,
      },
    };
  });

  const correctionsCount = turnsReview.reduce(
    (sum, t) => sum + (t.evaluation?.languageEval?.corrections.length ?? 0),
    0,
  );

  return {
    sessionId: session.id,
    status: session.status === "completed" ? "completed" : "partial",
    isPartial: session.status !== "completed",
    isEstimation: true,
    targetLang: session.targetLang,
    mode: session.mode,
    level: session.level,
    contentScore: contentBase,
    languageScore: languageBase,
    overallScore: Math.round((contentBase + languageBase) / 2),
    summaryId: `Jawaban Anda sudah relevan dengan topik (Isi ${contentBase}) dan tersampaikan cukup rapi (Bahasa ${languageBase}). Fokus berikutnya: perbaiki ketepatan tense dan tambahkan bukti angka pada setiap cerita proyek.`,
    topPriorities: PRIORITIES[session.targetLang] ?? PRIORITIES["en-US"],
    pronunciationCard: {
      available: turnsReview.some((t) => t.pronunciation?.available),
      priorityWords: turnsReview
        .flatMap((t) => t.pronunciation?.words ?? [])
        .filter((w) => w.status === "needs_practice")
        .slice(0, 4),
      noteId:
        "Latih penekanan suku kata pada kata yang ditandai, lalu ulangi jawabannya.",
    },
    decisionTrace: {
      turnsEvaluated: turnsReview.length,
      verifiedCorrectionsCount: correctionsCount,
      droppedCorrectionsCount: 0,
      notesUpdatedCount: 1,
    },
    turnsReview,
    createdAt: session.createdAt,
  };
}
