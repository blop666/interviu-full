import type {
  LLMCallOptions,
  LLMCallResult,
  LLMProvider,
} from "@/lib/providers/llm/types";

const STUB_FIXTURES: Record<string, unknown> = {
  "extract-profile": {
    headline: "Siswi SMK Rekayasa Perangkat Lunak",
    summary:
      "Berpengalaman membangun proyek web sederhana dengan React dan HTML/CSS.",
    skills: ["HTML/CSS", "JavaScript", "React"],
    experiences: [
      {
        role: "Praktik Kerja Lapangan",
        organization: "PT Contoh Digital",
        period: "2026",
        highlights: ["Membuat halaman profil sederhana"],
      },
    ],
    education: [
      {
        institution: "SMK Negeri 1",
        degreeOrMajor: "Rekayasa Perangkat Lunak",
        period: "2024-2027",
      },
    ],
    languages: [{ name: "Inggris", selfLevel: "Menengah" }],
  },
  "analyze-job": {
    roleTitle: "Frontend Engineering Intern",
    companyName: "PT Contoh Global",
    detectedLanguage: "en",
    suggestedTargetLang: "en-US",
    requirements: [
      "Dasar React dan JavaScript",
      "Komunikasi bahasa Inggris tertulis",
    ],
    niceToHave: ["Git"],
  },
  "generate-plan": {
    topics: [
      { title: "Perkenalan & Motivasi", focus: "Latar belakang SMK dan alasan melamar" },
      { title: "Proyek Teknis Utama", focus: "Komponen React pada dashboard PKL" },
      { title: "Pemecahan Masalah", focus: "Debugging tampilan di layar kecil" },
      { title: "Kolaborasi Tim", focus: "Kerja tim dan proses review kode" },
      { title: "Adaptasi & Belajar Cepat", focus: "Teknologi baru dan cara belajar" },
      { title: "Pertanyaan Balik & Penutup", focus: "Kesiapan magang dan pertanyaan untuk tim" },
    ],
    matchSummary: {
      level: "Cukup Kuat",
      matchedSkills: ["React", "JavaScript"],
      gaps: ["Pengalaman testing otomatis"],
      note: "Fokus wawancara menggali proyek React dan kerja tim.",
    },
    decisionTrace: {
      cvFactsUsed: ["Proyek dashboard React saat PKL"],
      jobRequirementsUsed: ["Dasar React dan JavaScript modern"],
      languageNotesApplied: [],
      rationaleId:
        "Topik 2 sampai 4 berbobot lebih tinggi karena lowongan menekankan praktik React.",
    },
  },
  interviewer: {
    questionText:
      "Could you briefly introduce yourself and tell me why you're interested in this role?",
    tone: "warm",
    decisionNote: "Memulai dengan perkenalan ringan sesuai bobot topik 1 (10%).",
    isFollowUp: false,
  },
  "eval-content": {
    aspects: { relevance: 4, depth: 3, structure: 4, evidence: 3 },
    feedback:
      "Jawaban relevan dengan pertanyaan dan menyebut pengalaman PKL. Tambahkan hasil terukur pada setiap contoh.",
  },
  "eval-language": {
    aspects: { grammar: 3, vocabulary: 4, naturalness: 3, etiquette: 4 },
    corrections: [
      {
        category: "grammar",
        originalQuote: "I work on React project last year",
        suggestedFix: "I worked on a React project last year",
        explanationId:
          "Karena kejadiannya tahun lalu, gunakan past tense (worked) dan artikel 'a'.",
      },
    ],
  },
  hint: {
    bulletPoints: [
      "Sebutkan proyek dashboard React yang kamu buat saat PKL.",
      "Jelaskan satu fitur yang paling menantang dan cara kamu menyelesaikannya.",
    ],
    basedOnFacts: ["Proyek dashboard React saat PKL"],
  },
  "generate-report": {
    summaryId:
      "Anda menjawab relevan dengan pengalaman PKL, namun perlu memperkaya bukti metrik dan ketepatan past tense.",
    topPriorities: [
      "Gunakan past tense saat recount project selesai",
      "Sebutkan hasil terukur (angka/dampak) di setiap jawaban",
    ],
  },
};

const GENERIC_FIXTURE = {
  ok: true,
  summary: "Stub offline. Isi data nyata saat LLM_PROVIDER_MODE=live.",
};

/**
 * Stub offline untuk development dan test.
 * Menghasilkan keluaran deterministik sehingga alur bisa diuji tanpa API key.
 */
export const stubProvider: LLMProvider = {
  name: "stub",
  async complete(
    model: string,
    options: LLMCallOptions,
  ): Promise<LLMCallResult> {
    const fixture = STUB_FIXTURES[options.component] ?? GENERIC_FIXTURE;

    return {
      provider: "stub",
      model,
      rawContent: JSON.stringify(fixture),
      tokensIn: 0,
      tokensOut: 0,
      latencyMs: 0,
    };
  },
};
