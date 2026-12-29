import { describe, expect, it } from "vitest";

import { pickNextPlanTopic } from "@/lib/sessions/advance";
import { shouldWaitForNextTurn } from "@/hooks/use-interview";
import type { SessionPlanPayload } from "@/lib/db/schema";

describe("shouldWaitForNextTurn", () => {
  it("polls after an idempotent replay that omitted nextTurnPending", () => {
    expect(
      shouldWaitForNextTurn(
        {
          nextTurn: null,
          nextTurnPending: false,
          turnNumber: 2,
        },
        6,
      ),
    ).toBe(true);
  });

  it("does not poll after the final turn", () => {
    expect(
      shouldWaitForNextTurn(
        {
          nextTurn: null,
          nextTurnPending: false,
          turnNumber: 6,
        },
        6,
      ),
    ).toBe(false);
  });

  it("does not poll when the response already includes the next turn", () => {
    expect(
      shouldWaitForNextTurn(
        {
          nextTurn: {
            id: "turn-3",
            turnNumber: 3,
            topicTitle: "Next",
            questionText: "Question?",
            isFollowUp: false,
            delivery: { tone: "neutral" },
            decisionNote: "",
            answer: null,
          },
          nextTurnPending: false,
          turnNumber: 2,
        },
        6,
      ),
    ).toBe(false);
  });
});

describe("pickNextPlanTopic", () => {
  const samplePlan: SessionPlanPayload = {
    targetLang: "en-US",
    level: "intermediate",
    mode: "practice",
    topics: [
      {
        slot: 1,
        title: "Perkenalan & Motivasi",
        weight: 0.1,
        focus: "Latar belakang dan motivasi magang.",
      },
      {
        slot: 2,
        title: "Proyek React & State Management",
        weight: 0.2,
        focus: "Pengalaman teknis dashboard.",
      },
      {
        slot: 3,
        title: "Troubleshooting & Debugging",
        weight: 0.2,
        focus: "Pemecahan masalah frontend.",
      },
      {
        slot: 4,
        title: "Kerja Sama Tim & Komunikasi",
        weight: 0.2,
        focus: "Kolaborasi dengan tim.",
      },
      {
        slot: 5,
        title: "Adaptasi & Pembelajaran Mandiri",
        weight: 0.15,
        focus: "Kecepatan belajar hal baru.",
      },
      {
        slot: 6,
        title: "Pertanyaan Penutup Peserta",
        weight: 0.15,
        focus: "Antusiasme dan pertanyaan balik.",
      },
    ],
    matchSummary: {
      level: "intermediate",
      matchedSkills: ["React"],
      gaps: [],
      note: "Sesuai",
    },
    decisionTrace: {
      cvFactsUsed: [],
      jobRequirementsUsed: [],
      languageNotesApplied: [],
      rationaleId: "test",
    },
  };

  it("memilih topik pertama bila belum ada topik yang dipakai", () => {
    const next = pickNextPlanTopic(samplePlan, []);
    expect(next.title).toBe("Perkenalan & Motivasi");
    expect(next.weight).toBe(0.1);
  });

  it("memilih topik kedua bila topik pertama sudah dipakai", () => {
    const next = pickNextPlanTopic(samplePlan, ["Perkenalan & Motivasi"]);
    expect(next.title).toBe("Proyek React & State Management");
    expect(next.weight).toBe(0.2);
  });

  it("memilih topik ketiga setelah topik 1 dan 2 dipakai", () => {
    const next = pickNextPlanTopic(samplePlan, [
      "Perkenalan & Motivasi",
      "Proyek React & State Management",
    ]);
    expect(next.title).toBe("Troubleshooting & Debugging");
  });

  it("memakai topik penutup bila semua topik dalam rencana sudah dipakai", () => {
    const allTitles = samplePlan.topics.map((t) => t.title);
    const next = pickNextPlanTopic(samplePlan, allTitles);
    expect(next.title).toBe("Pertanyaan Penutup Peserta");
    expect(next.weight).toBe(0.15);
  });

  it("menyediakan fallback aman bila plan tidak memiliki topik", () => {
    const emptyPlan: SessionPlanPayload = {
      targetLang: "en-US",
      level: "intermediate",
      mode: "practice",
      topics: [],
      matchSummary: {
        level: "intermediate",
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
    };
    const fallback = pickNextPlanTopic(emptyPlan, []);
    expect(fallback.title).toBe("Perkenalan dan Kesiapan");
    expect(fallback.weight).toBe(0.1);
  });
});
