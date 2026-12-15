import { describe, expect, it } from "vitest";

import {
  CAREER_DISCLAIMER_ID,
  MAX_CAREER_SUGGESTIONS,
  MIN_CAREER_SUGGESTIONS,
  MIN_SAMPLE_JOB_SUMMARY,
  careerSuggestionsOutputSchema,
  collectProfileFacts,
  matchProfileFact,
  sanitizeCareerSuggestions,
} from "@/lib/domain/career";
import {
  LIST_LIMIT_DEFAULT,
  LIST_LIMIT_MAX,
  decodeCursor,
  encodeCursor,
  normalizeLimit,
} from "@/lib/domain/pagination";
import {
  DELETE_CONFIRMATION_TEXT,
  deleteAccountSchema,
  updateAccountSchema,
} from "@/lib/domain/settings";
import { buildAccountExport } from "@/lib/privacy/export";

describe("cursor pagination (API-HOME-002)", () => {
  const createdAt = new Date("2026-12-15T08:30:00.000Z");
  const id = "3f0d5b8e-6a2e-4a0b-9f1a-2c3d4e5f6a7b";

  it("encode lalu decode mengembalikan nilai yang sama", () => {
    const cursor = encodeCursor(createdAt, id);
    const decoded = decodeCursor(cursor);

    expect(decoded.createdAt.toISOString()).toBe(createdAt.toISOString());
    expect(decoded.id).toBe(id);
  });

  it("cursor memakai base64url sehingga aman di query string", () => {
    const cursor = encodeCursor(createdAt, id);

    expect(cursor).toMatch(/^[A-Za-z0-9_-]+$/);
    expect(cursor).not.toContain("+");
    expect(cursor).not.toContain("/");
    expect(cursor).not.toContain("=");
  });

  it("cursor rusak ditolak dengan VALIDATION_ERROR", () => {
    const cases = ["bukan-base64!!", "", "   ", "x"];

    for (const value of cases) {
      expect(() => decodeCursor(value)).toThrowError(
        expect.objectContaining({ code: "VALIDATION_ERROR" }),
      );
    }
  });

  it("cursor dengan id bukan UUID ditolak", () => {
    const bad = Buffer.from(
      "2026-12-15T08:30:00.000Z|bukan-uuid",
      "utf8",
    ).toString("base64url");

    expect(() => decodeCursor(bad)).toThrowError(
      expect.objectContaining({ code: "VALIDATION_ERROR" }),
    );
  });

  it("limit default 10 dan maksimum 30", () => {
    expect(normalizeLimit(null)).toBe(LIST_LIMIT_DEFAULT);
    expect(normalizeLimit("")).toBe(LIST_LIMIT_DEFAULT);
    expect(normalizeLimit("5")).toBe(5);
    expect(normalizeLimit(String(LIST_LIMIT_MAX))).toBe(LIST_LIMIT_MAX);
  });

  it("limit di luar rentang ditolak", () => {
    for (const value of ["0", "-1", "31", "abc", "1.5"]) {
      expect(() => normalizeLimit(value)).toThrowError(
        expect.objectContaining({ code: "VALIDATION_ERROR" }),
      );
    }
  });
});
describe("pengaturan akun (API-SET-001/002/004)", () => {
  it("konfirmasi hard delete harus persis HAPUS", () => {
    const parsed = deleteAccountSchema.safeParse({
      confirmationText: DELETE_CONFIRMATION_TEXT,
    });
    expect(parsed.success).toBe(true);
  });

  it("konfirmasi yang tidak sama persis ditolak", () => {
    for (const value of ["hapus", "HAPUS ", "Hapus", "hapus", "HAPUS!"]) {
      const parsed = deleteAccountSchema.safeParse({
        confirmationText: value,
      });
      expect(parsed.success).toBe(false);
    }
  });

  it("konfirmasi salah menghasilkan fieldErrors.confirmationText", () => {
    const parsed = deleteAccountSchema.safeParse({ confirmationText: "hapus" });

    expect(parsed.success).toBe(false);
    if (!parsed.success) {
      expect(parsed.error.flatten().fieldErrors.confirmationText).toBeDefined();
    }
  });

  it("patch pengaturan menolak body kosong", () => {
    expect(updateAccountSchema.safeParse({}).success).toBe(false);
    expect(updateAccountSchema.safeParse({ name: "Rani Putri" }).success).toBe(
      true,
    );
  });

  it("patch pengaturan menolak nilai di luar daftar", () => {
    expect(updateAccountSchema.safeParse({ name: "R" }).success).toBe(false);
    expect(
      updateAccountSchema.safeParse({ preferredUiLang: "jp" }).success,
    ).toBe(false);
    expect(
      updateAccountSchema.safeParse({ defaultTargetLang: "fr-FR" }).success,
    ).toBe(false);
    expect(
      updateAccountSchema.safeParse({ defaultMode: "wizard" }).success,
    ).toBe(false);
  });
});

describe("saran karier (API-CAR-001)", () => {
  const profile = {
    headline: "Frontend Developer Intern",
    summary: "Siswa SMK yang ingin belajar frontend.",
    skills: ["React", "TypeScript", "Figma"],
    experiences: [
      {
        role: "Praktikan",
        organization: "PT Contoh Teknologi",
        period: "2025",
        highlights: ["Membangun landing page"],
      },
    ],
    education: [
      { institution: "SMK Negeri 1", degreeOrMajor: "RPL", period: "2024" },
    ],
    languages: [{ name: "Inggris", selfLevel: "menengah" }],
  };

  const facts = collectProfileFacts(profile);

  it("fakta profil unik dan berasal dari profil", () => {
    const displays = facts.map((fact) => fact.display);
    expect(new Set(displays).size).toBe(displays.length);
    expect(displays).toContain("React");
    expect(displays).toContain("SMK Negeri 1");
  });

  it("fakta dicocokkan per token, bukan substring", () => {
    expect(matchProfileFact("react", facts)?.display).toBe("React");
    expect(matchProfileFact("Reactive", facts)).toBeNull();
    expect(matchProfileFact("Kubernetes", facts)).toBeNull();
  });

  it("fakta yang dikarang model dibuang", () => {
    const items = sanitizeCareerSuggestions({
      drafts: [
        {
          roleTitle: "Backend Developer Intern",
          rationale: "Fokus backend.",
          matchedFacts: ["Kubernetes", "Docker"],
          sampleJobSummary:
            "Membantu pengembangan layanan backend internal perusahaan dan menulis pengujian otomatis.",
        },
      ],
      facts,
      fallbackLang: "en-US",
    });

    expect(items).toHaveLength(0);
  });

  it("matchedFacts diganti teks asli profil dan maksimal 3 saran", () => {
    const drafts = Array.from({ length: 5 }, (_, index) => ({
      roleTitle: `Posisi ${index + 1}`,
      rationale: "Alasan.",
      matchedFacts: ["React"],
      sampleJobSummary:
        "Membantu membangun antarmuka web responsif dan memperbaiki bug komponen React.",
    }));

    const items = sanitizeCareerSuggestions({
      drafts,
      facts,
      fallbackLang: "en-US",
    });

    expect(items).toHaveLength(MAX_CAREER_SUGGESTIONS);
    expect(items[0].matchedFacts).toEqual(["React"]);
    expect(items[0].id).toBe("sug_1");
    expect(items[0].suggestedTargetLang).toBe("en-US");
  });

  it("batas saran minimum dan maksimum sesuai kontrak", () => {
    expect(MIN_CAREER_SUGGESTIONS).toBe(2);
    expect(MAX_CAREER_SUGGESTIONS).toBe(3);
  });

  it("skema keluaran menolak ringkasan lowongan terlalu pendek", () => {
    const parsed = careerSuggestionsOutputSchema.safeParse({
      suggestions: [
        {
          roleTitle: "Frontend Intern",
          rationale: "Alasan.",
          matchedFacts: ["React"],
          sampleJobSummary: "pendek",
        },
      ],
    });

    expect(parsed.success).toBe(false);
    expect(MIN_SAMPLE_JOB_SUMMARY).toBe(30);
  });

  it("disclaimer menegaskan bukan tes bakat", () => {
    expect(CAREER_DISCLAIMER_ID.toLowerCase()).toContain("bukan tes bakat");
  });
});

describe("ekspor data (API-SET-005)", () => {
  it("passwordHash tidak pernah ikut ke ekspor", () => {
    const exported = buildAccountExport({
      id: "b0a1c2d3-e4f5-4a6b-8c9d-0e1f2a3b4c5d",
      email: "rani@example.com",
      name: "Rani Putri",
      role: "LEARNER",
      preferredUiLang: "id",
      createdAt: new Date("2026-12-01T00:00:00.000Z"),
      updatedAt: new Date("2026-12-02T00:00:00.000Z"),
    });

    const serialized = JSON.stringify(exported);

    expect(serialized).not.toContain("passwordHash");
    expect(serialized).not.toContain("password_hash");
    expect(serialized).not.toContain("tokenHash");
    expect(Object.keys(exported)).not.toContain("passwordHash");
    expect(exported.email).toBe("rani@example.com");
  });
});
