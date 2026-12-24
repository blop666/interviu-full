import { describe, expect, it } from "vitest";

import { careerSuggestionOutputSchema } from "@/lib/domain/career";
import {
  contentEvaluationSchema,
  languageEvaluationSchema,
  MAX_CORRECTIONS,
} from "@/lib/domain/evaluation";
import { planGenerationSchema } from "@/lib/domain/plan";

/**
 * Skema keluaran LLM harus TOLERAN terhadap kelebihan panjang/jumlah
 * (EXEC-018).
 *
 * Sebelumnya satu kalimat yang sedikit terlalu panjang (mis.
 * `decisionTrace.rationaleId` 812 karakter) membuat SELURUH keluaran
 * ditolak `SCHEMA_MISMATCH`. Gateway lalu mencoba model lagi, sehingga
 * satu permintaan berubah jadi dua panggilan LLM dan latency naik dari
 * ~20 detik ke ~50 detik.
 *
 * Aturan baru: kelebihan panjang dipotong, kelebihan jumlah dipotong.
 * Nilai yang TIDAK bisa dinormalisasi (mis. skor aspek bukan angka) tetap
 * ditolak.
 */
describe("skema keluaran LLM toleran", () => {
  it("memotong rationaleId kepanjangan, bukan menolak rencana", () => {
    const parsed = planGenerationSchema.parse({
      topics: [{ title: "Topik 1", focus: "Fokus 1" }],
      matchSummary: {
        level: "Cukup kuat",
        matchedSkills: [],
        gaps: [],
        note: "",
      },
      decisionTrace: {
        cvFactsUsed: [],
        jobRequirementsUsed: [],
        languageNotesApplied: [],
        rationaleId: "x".repeat(2000),
      },
    });

    expect(parsed.decisionTrace.rationaleId).toHaveLength(800);
  });

  it("memotong topik berlebih, bukan menolak rencana", () => {
    const topics = Array.from({ length: 20 }, (_, index) => ({
      title: `Topik ${index + 1}`,
      focus: "Fokus",
    }));

    const parsed = planGenerationSchema.parse({
      topics,
      matchSummary: {
        level: "umum",
        matchedSkills: [],
        gaps: [],
        note: "",
      },
      decisionTrace: {
        cvFactsUsed: [],
        jobRequirementsUsed: [],
        languageNotesApplied: [],
        rationaleId: "",
      },
    });

    expect(parsed.topics).toHaveLength(12);
  });

  it("memotong judul topik kepanjangan", () => {
    const parsed = planGenerationSchema.parse({
      topics: [{ title: "y".repeat(400), focus: "z".repeat(400) }],
    });

    expect(parsed.topics[0].title).toHaveLength(120);
    expect(parsed.topics[0].focus).toHaveLength(240);
  });

  it("menjepit skor aspek yang di luar 1..5 ke batas terdekat", () => {
    const parsed = languageEvaluationSchema.parse({
      aspects: { grammar: 0, vocabulary: 6, naturalness: "4", etiquette: 3 },
      corrections: [],
    });

    expect(parsed.aspects.grammar).toBe(1);
    expect(parsed.aspects.vocabulary).toBe(5);
    expect(parsed.aspects.naturalness).toBe(4);
    expect(parsed.aspects.etiquette).toBe(3);
  });

  it("tetap menolak skor aspek yang bukan angka", () => {
    const result = languageEvaluationSchema.safeParse({
      aspects: {
        grammar: "baik sekali",
        vocabulary: 3,
        naturalness: 3,
        etiquette: 3,
      },
      corrections: [],
    });

    expect(result.success).toBe(false);
  });

  it("memotong koreksi berlebih dan saran perbaikan kepanjangan", () => {
    const corrections = Array.from({ length: 12 }, (_, index) => ({
      category: "grammar" as const,
      originalQuote: `kutipan ${index}`,
      suggestedFix: "s".repeat(900),
      explanationId: "e".repeat(900),
    }));

    const parsed = languageEvaluationSchema.parse({
      aspects: { grammar: 3, vocabulary: 3, naturalness: 3, etiquette: 3 },
      corrections,
    });

    expect(parsed.corrections).toHaveLength(MAX_CORRECTIONS);
    expect(parsed.corrections[0].suggestedFix).toHaveLength(400);
    expect(parsed.corrections[0].explanationId).toHaveLength(600);
  });

  it("memotong umpan balik isi kepanjangan", () => {
    const parsed = contentEvaluationSchema.parse({
      aspects: { relevance: 4, depth: 4, structure: 4, evidence: 4 },
      feedback: "f".repeat(3000),
    });

    expect(parsed.feedback).toHaveLength(1000);
  });

  it("memotong nama posisi karier kepanjangan", () => {
    const parsed = careerSuggestionOutputSchema.parse({
      roleTitle: "r".repeat(400),
      rationale: "a".repeat(2000),
      matchedFacts: ["React"],
      sampleJobSummary: "s".repeat(600),
    });

    expect(parsed.roleTitle).toHaveLength(120);
    expect(parsed.rationale).toHaveLength(800);
  });
});
