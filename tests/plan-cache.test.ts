import { beforeEach, describe, expect, it, vi } from "vitest";

/**
 * Cache rencana wawancara (EXEC-018).
 *
 * Rencana yang sama (profil + lowongan + bahasa + level + mode yang sama)
 * TIDAK perlu dihitung ulang oleh LLM. Ini yang membuat sesi kedua dan
 * seterusnya langsung masuk ke ruang wawancara tanpa menunggu ~13 detik.
 *
 * Dua jebakan yang harus dijaga:
 * 1. Sesi yang SEDANG dibuat (rencana masih null) tidak boleh dipakai ulang
 *    - kalau tidak, cache selalu miss karena baris terbaru memang null.
 * 2. Profil yang diubah SETELAH rencana dibuat membuat rencana lama basi.
 */

const mocks = vi.hoisted(() => ({
  limitResults: [] as unknown[],
  limitCalls: 0,
  runStructuredJson: vi.fn(),
}));

vi.mock("@/lib/db", () => {
  const builder: Record<string, unknown> = {};
  builder.from = () => builder;
  builder.innerJoin = () => builder;
  builder.leftJoin = () => builder;
  builder.where = () => builder;
  builder.orderBy = () => builder;
  builder.limit = () => {
    const value = mocks.limitResults[mocks.limitCalls];
    mocks.limitCalls += 1;
    return Promise.resolve(value);
  };
  return {
    db: { select: () => builder },
    sql: { unsafe: vi.fn() },
  };
});

vi.mock("@/lib/providers/llm/gateway", () => ({
  runStructuredJson: mocks.runStructuredJson,
}));

import { generateSessionPlan } from "@/lib/sessions/plan-service";

const HOUR = 60 * 60 * 1000;

function planPayload(overrides: Record<string, unknown> = {}) {
  return {
    topics: [
      { slot: 1, title: "Perkenalan", weight: 0.1, focus: "Perkenalan diri." },
      { slot: 2, title: "Proyek Utama", weight: 0.2, focus: "Proyek utama." },
      { slot: 3, title: "Skill Teknis", weight: 0.2, focus: "Skill teknis." },
      { slot: 4, title: "Problem Solving", weight: 0.2, focus: "Masalah nyata." },
      { slot: 5, title: "Kerja Sama Tim", weight: 0.15, focus: "Kolaborasi." },
      { slot: 6, title: "Penutup", weight: 0.15, focus: "Pertanyaan balik." },
    ],
    matchSummary: {
      level: "umum",
      matchedSkills: [],
      gaps: [],
      note: "Ringkasan kecocokan.",
    },
    decisionTrace: {
      cvFactsUsed: ["Fakta dari profil"],
      jobRequirementsUsed: [],
      languageNotesApplied: [],
      rationaleId: "Alasan urutan topik.",
    },
    targetLang: "en-US",
    level: "intermediate",
    mode: "practice",
    planSource: "llm",
    ...overrides,
  };
}

function profileRow(updatedAt: Date) {
  return {
    id: "profile-1",
    userId: "user-1",
    headline: "Frontend Developer",
    summary: "Ringkasan.",
    skills: ["React"],
    experiences: [],
    education: [],
    languages: [],
    updatedAt,
  };
}

const params = {
  userId: "user-1",
  profileId: "profile-1",
  jobPostingId: null,
  targetLang: "en-US" as const,
  level: "intermediate" as const,
  mode: "practice" as const,
};

describe("cache rencana", () => {
  beforeEach(() => {
    mocks.limitResults = [];
    mocks.limitCalls = 0;
    mocks.runStructuredJson.mockReset();
    vi.spyOn(console, "info").mockImplementation(() => undefined);
  });

  it("memakai ulang rencana yang masih segar tanpa memanggil LLM", async () => {
    const now = Date.now();
    mocks.limitResults = [
      [
        {
          plan: planPayload({ generatedAt: new Date(now - HOUR).toISOString() }),
          sessionUpdatedAt: new Date(now - HOUR),
          profileUpdatedAt: new Date(now - 2 * HOUR),
        },
      ],
    ];

    const plan = await generateSessionPlan(params);

    expect(mocks.runStructuredJson).not.toHaveBeenCalled();
    expect(plan.topics).toHaveLength(6);
    expect(plan.decisionTrace.rationaleId).toBe("Alasan urutan topik.");
    expect(plan.reusedAt).toBeTruthy();
  });

  it("baris tanpa rencana (sesi yang sedang dibuat) tidak dipakai ulang", async () => {
    mocks.limitResults = [
      [
        {
          plan: null,
          sessionUpdatedAt: new Date(),
          profileUpdatedAt: new Date(Date.now() - 2 * HOUR),
        },
      ],
    ];
    mocks.runStructuredJson.mockResolvedValue({
      topics: [{ title: "Perkenalan", focus: "Perkenalan diri." }],
      matchSummary: {},
      decisionTrace: {},
    });
    mocks.limitResults.push([profileRow(new Date(Date.now() - 2 * HOUR))]);
    mocks.limitResults.push([]);

    const plan = await generateSessionPlan(params);

    expect(mocks.runStructuredJson).toHaveBeenCalledTimes(1);
    expect(plan.planSource).toBe("llm");
    expect(plan.generatedAt).toBeTruthy();
  });

  it("rencana yang lebih tua dari 24 jam tidak dipakai ulang", async () => {
    const old = new Date(Date.now() - 25 * HOUR);
    mocks.limitResults = [
      [
        {
          plan: planPayload({ generatedAt: old.toISOString() }),
          sessionUpdatedAt: old,
          profileUpdatedAt: new Date(Date.now() - 26 * HOUR),
        },
      ],
    ];
    mocks.runStructuredJson.mockResolvedValue({
      topics: [{ title: "Perkenalan", focus: "Perkenalan diri." }],
      matchSummary: {},
      decisionTrace: {},
    });
    mocks.limitResults.push([profileRow(new Date(Date.now() - 26 * HOUR))]);
    mocks.limitResults.push([]);

    await generateSessionPlan(params);

    expect(mocks.runStructuredJson).toHaveBeenCalledTimes(1);
  });

  it("profil yang diubah setelah rencana dibuat membuat rencana lama basi", async () => {
    const generatedAt = new Date(Date.now() - 2 * HOUR);
    mocks.limitResults = [
      [
        {
          plan: planPayload({ generatedAt: generatedAt.toISOString() }),
          sessionUpdatedAt: generatedAt,
          profileUpdatedAt: new Date(Date.now() - HOUR),
        },
      ],
    ];
    mocks.runStructuredJson.mockResolvedValue({
      topics: [{ title: "Perkenalan", focus: "Perkenalan diri." }],
      matchSummary: {},
      decisionTrace: {},
    });
    mocks.limitResults.push([profileRow(new Date(Date.now() - HOUR))]);
    mocks.limitResults.push([]);

    await generateSessionPlan(params);

    expect(mocks.runStructuredJson).toHaveBeenCalledTimes(1);
  });

  it("rencana dengan kurang dari 6 topik dianggap tidak valid", async () => {
    mocks.limitResults = [[]];
    mocks.runStructuredJson.mockResolvedValue({
      topics: [{ title: "Perkenalan", focus: "Perkenalan diri." }],
      matchSummary: {},
      decisionTrace: {},
    });
    mocks.limitResults.push([profileRow(new Date(Date.now() - 2 * HOUR))]);
    mocks.limitResults.push([]);

    await generateSessionPlan(params);

    const options = mocks.runStructuredJson.mock.calls[0][0] as {
      isMeaningful: (data: { topics: unknown[] }) => boolean;
    };
    expect(options.isMeaningful({ topics: [{ title: "a" }] })).toBe(false);
    expect(
      options.isMeaningful({
        topics: Array.from({ length: 6 }, () => ({ title: "a" })),
      }),
    ).toBe(true);
  });

  it("lowongan yang diubah setelah rencana dibuat membuat rencana basi", async () => {
    const generatedAt = new Date(Date.now() - 2 * HOUR);
    mocks.limitResults = [
      [
        {
          plan: planPayload({ generatedAt: generatedAt.toISOString() }),
          sessionUpdatedAt: generatedAt,
          profileUpdatedAt: new Date(Date.now() - 3 * HOUR),
          jobPostingUpdatedAt: new Date(Date.now() - HOUR),
        },
      ],
    ];
    mocks.runStructuredJson.mockResolvedValue({
      topics: [{ title: "Perkenalan", focus: "Perkenalan diri." }],
      matchSummary: {},
      decisionTrace: {},
    });
    mocks.limitResults.push([profileRow(new Date(Date.now() - 3 * HOUR))]);
    mocks.limitResults.push([]);

    await generateSessionPlan(params);

    expect(mocks.runStructuredJson).toHaveBeenCalledTimes(1);
  });

  it("sesi tanpa profil tidak membuat-plan karena barisnya tidak ada", async () => {
    // `leftJoin` ke tabel profil: sesi tanpa profil tetap boleh jadi
    // kandidat, dan `profileUpdatedAt` yang null tidak boleh membuat
    // kode meledek (crash) saat membandingkan waktu.
    const generatedAt = new Date(Date.now() - 2 * HOUR);
    mocks.limitResults = [
      [
        {
          plan: planPayload({ generatedAt: generatedAt.toISOString() }),
          sessionUpdatedAt: generatedAt,
          profileUpdatedAt: null,
          jobPostingUpdatedAt: null,
        },
      ],
    ];
    mocks.runStructuredJson.mockResolvedValue({
      topics: [{ title: "Perkenalan", focus: "Perkenalan diri." }],
      matchSummary: {},
      decisionTrace: {},
    });
    mocks.limitResults.push([profileRow(new Date(Date.now() - 2 * HOUR))]);
    mocks.limitResults.push([]);

    const plan = await generateSessionPlan(params);

    // Rencana tanpa profil tetap boleh dipakai ulang (profil tidak ada,
    // jadi tidak bisa basi karena diedit).
    expect(mocks.runStructuredJson).not.toHaveBeenCalled();
    expect(plan.planSource).toBe("llm");
    expect(plan.reusedAt).toBeTruthy();
  });
});
