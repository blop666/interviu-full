import { describe, expect, it } from "vitest";

import {
  BRIEFING_LANGS,
  BRIEFING_LEVELS,
  getBriefingContent,
  getStructureHint,
} from "@/lib/domain/briefing";
import {
  normalizeTone,
  questionGenerationSchema,
  submitAnswerSchema,
  turnNumberSchema,
} from "@/lib/domain/interview";
import {
  buildPlanTopics,
  planGenerationSchema,
  sanitizeDecisionTrace,
  sanitizeMatchSummary,
  TOPIC_COUNT,
  TOPIC_WEIGHTS,
  TOTAL_WEIGHT,
  weightForSlot,
} from "@/lib/domain/plan";

describe("bobot topik tetap per slot", () => {
  it("jumlah bobot selalu tepat 1.00", () => {
    expect(TOPIC_WEIGHTS).toHaveLength(TOPIC_COUNT);
    expect(TOTAL_WEIGHT).toBeCloseTo(1, 10);
  });

  it("slot pembuka dan penutup berbobot lebih rendah", () => {
    expect(weightForSlot(1)).toBeLessThan(weightForSlot(2));
    expect(weightForSlot(6)).toBeLessThan(weightForSlot(3));
  });

  it("mengembalikan 0 untuk slot di luar rentang", () => {
    expect(weightForSlot(0)).toBe(0);
    expect(weightForSlot(7)).toBe(0);
  });
});

describe("pembangun rencana 6 topik", () => {
  it("selalu menghasilkan 6 topik berbobot", () => {
    const topics = buildPlanTopics([
      { title: "Perkenalan", focus: "Latar belakang" },
      { title: "Proyek", focus: "Komponen React" },
    ]);

    expect(topics).toHaveLength(6);
    expect(topics.map((topic) => topic.weight)).toEqual([...TOPIC_WEIGHTS]);
  });

  it("menetapkan bobot dari posisi slot, bukan dari isi topik", () => {
    const topics = buildPlanTopics([
      { title: "Topik berat", focus: "Fokus berat" },
      { title: "Topik ringan", focus: "Fokus ringan" },
    ]);
    // Slot 1 tetap berbobot 0.1 meski judulnya "berat".
    expect(topics[0].weight).toBe(0.1);
  });

  it("mengubah topik kosong menjadi judul generik", () => {
    const topics = buildPlanTopics([{ title: "", focus: "" }]);
    expect(topics[0].title).toBe("Topik 1");
    expect(topics[0].focus.length).toBeGreaterThan(0);
  });
});

describe("skenario keluaran LLM", () => {
  it("menerima keluaran topik yang meleset - kode yang melengkapinya", () => {
    const base = {
      matchSummary: {
        level: "Cukup kuat",
        matchedSkills: ["React"],
        gaps: [],
        note: "Fokus pada React.",
      },
      decisionTrace: {
        cvFactsUsed: ["Proyek dashboard"],
        jobRequirementsUsed: ["Dasar React"],
        languageNotesApplied: [],
        rationaleId: "Alasan singkat.",
      },
    };

    const topics = Array.from({ length: 6 }, (_, index) => ({
      title: `Topik ${index + 1}`,
      focus: `Fokus ${index + 1}`,
    }));

    expect(planGenerationSchema.safeParse({ ...base, topics }).success).toBe(
      true,
    );

    // Skema toleran: 5 topik tetap diterima, kode yang melengkapi jadi 6.
    expect(
      planGenerationSchema.safeParse({ ...base, topics: topics.slice(0, 5) })
        .success,
    ).toBe(true);

    // Tanpa topik sama sekali tetap ditolak (rencana tidak berguna).
    expect(
      planGenerationSchema.safeParse({ ...base, topics: [] }).success,
    ).toBe(false);

    // Bagian yang hilang tidak boleh menggagalkan seluruh rencana.
    const partial = planGenerationSchema.safeParse({ topics });
    expect(partial.success).toBe(true);
    if (partial.success) {
      expect(partial.data.matchSummary.level).toBe("umum");
      expect(partial.data.decisionTrace.rationaleId).toBe("");
    }
  });
});

describe("sanitasi jejak keputusan", () => {
  it("memangkas daftar kosong dan memotong teks panjang", () => {
    const trace = sanitizeDecisionTrace({
      cvFactsUsed: ["  fakta  ", ""],
      jobRequirementsUsed: ["butir"],
      languageNotesApplied: [],
      rationaleId: "x".repeat(1000),
    });

    expect(trace.cvFactsUsed).toEqual(["fakta"]);
    expect(trace.rationaleId).toHaveLength(800);
  });

  it("memberi alasan deterministik bila model tidak memberi alasan", () => {
    const trace = sanitizeDecisionTrace({
      cvFactsUsed: [],
      jobRequirementsUsed: [],
      languageNotesApplied: [],
      rationaleId: "",
    });

    expect(trace.rationaleId.length).toBeGreaterThan(0);
  });

  it("memangkas ringkasan kecocokan", () => {
    const summary = sanitizeMatchSummary({
      level: "Kuat",
      matchedSkills: ["React", "  "],
      gaps: [],
      note: "catatan",
    });

    expect(summary.matchedSkills).toEqual(["React"]);
  });
});

describe("normalisasi nada pertanyaan", () => {
  it("menerima nilai enum yang valid", () => {
    expect(normalizeTone("warm")).toBe("warm");
    expect(normalizeTone("  probing ")).toBe("probing");
  });

  it("memfalls back ke neutral untuk nilai tak dikenal", () => {
    expect(normalizeTone("angry")).toBe("neutral");
    expect(normalizeTone(42)).toBe("neutral");
    expect(normalizeTone(undefined)).toBe("neutral");
  });
});

describe("skema jawaban dan giliran", () => {
  it("menolak jawaban kosong dan terlalu panjang", () => {
    const base = {
      answerText: "Jawaban singkat.",
      idempotencyKey: "550e8400-e29b-41d4-a716-446655440000",
    };

    expect(submitAnswerSchema.safeParse(base).success).toBe(true);
    expect(
      submitAnswerSchema.safeParse({ ...base, answerText: "   " }).success,
    ).toBe(false);
    expect(
      submitAnswerSchema.safeParse({ ...base, answerText: "x".repeat(4001) })
        .success,
    ).toBe(false);
  });

  it("menolak idempotencyKey yang bukan UUID", () => {
    const result = submitAnswerSchema.safeParse({
      answerText: "Jawaban.",
      idempotencyKey: "bukan-uuid",
    });
    expect(result.success).toBe(false);
  });

  it("membatasi nomor giliran 1..6", () => {
    expect(turnNumberSchema.safeParse(1).success).toBe(true);
    expect(turnNumberSchema.safeParse(6).success).toBe(true);
    expect(turnNumberSchema.safeParse(0).success).toBe(false);
    expect(turnNumberSchema.safeParse(7).success).toBe(false);
  });
});

describe("briefing statis 3 bahasa x 3 level", () => {
  it("menyediakan briefing untuk semua kombinasi", () => {
    for (const lang of BRIEFING_LANGS) {
      for (const level of BRIEFING_LEVELS) {
        const content = getBriefingContent(lang, level);
        expect(content.etiquetteTips.length).toBeGreaterThan(0);
        expect(content.openingPhrases.length).toBeGreaterThan(0);
        expect(content.closingPhrases.length).toBeGreaterThan(0);
        expect(content.structure.name.length).toBeGreaterThan(0);
        expect(content.expectedAnswerSeconds.min).toBeGreaterThan(0);
        expect(content.expectedAnswerSeconds.max).toBeGreaterThan(
          content.expectedAnswerSeconds.min,
        );
      }
    }
  });

  it("menyediakan petunjuk struktur per bahasa", () => {
    expect(getStructureHint("en-US").length).toBeGreaterThan(0);
    expect(getStructureHint("de-DE").length).toBeGreaterThan(0);
    expect(getStructureHint("ja-JP").length).toBeGreaterThan(0);
  });

  it("menyukai bahasa target berbeda antar bahasa", () => {
    const en = getBriefingContent("en-US", "intermediate");
    const de = getBriefingContent("de-DE", "intermediate");
    const ja = getBriefingContent("ja-JP", "intermediate");

    expect(en.openingPhrases[0]).not.toBe(de.openingPhrases[0]);
    expect(de.openingPhrases[0]).not.toBe(ja.openingPhrases[0]);
  });
});

describe("skema keluaran pertanyaan", () => {
  it("memberi nilai default pada field opsional", () => {
    const result = questionGenerationSchema.parse({
      questionText: "Tell me about yourself.",
      decisionNote: "Pembuka sesi.",
    });

    expect(result.tone).toBe("neutral");
    expect(result.isFollowUp).toBe(false);
  });
});
