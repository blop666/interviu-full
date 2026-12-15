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
