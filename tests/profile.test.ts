import { describe, expect, it } from "vitest";

import {
  normalizeProfile,
  profileExtractionSchema,
} from "@/lib/domain/profile";

describe("skema ekstraksi profil", () => {
  it("menerima keluaran LLM dengan field kosong", () => {
    const result = profileExtractionSchema.safeParse({
      headline: "Freelance Web Developer",
      summary: "Mahasiswa SMK.",
      skills: ["HTML", "React"],
      experiences: [
        {
          role: "Freelance web developer",
          organization: "",
          period: "2025 - sekarang",
          highlights: ["Membuat landing page"],
        },
      ],
      education: [
        {
          institution: "SMP Negeri 5 Bandung",
          degreeOrMajor: "",
          period: "2020 - 2023",
        },
      ],
      languages: [{ name: "Bahasa Indonesia", selfLevel: "" }],
    });

    expect(result.success).toBe(true);
  });

  it("tetap menolak tipe yang salah", () => {
    const result = profileExtractionSchema.safeParse({
      skills: "bukan array",
    });

    expect(result.success).toBe(false);
  });
});

describe("normalisasi profil", () => {
  it("mengubah string kosong menjadi null", () => {
    const result = normalizeProfile({
      education: [
        { institution: "SMP Negeri 5 Bandung", degreeOrMajor: "", period: "" },
      ],
    });

    expect(result.education).toEqual([
      {
        institution: "SMP Negeri 5 Bandung",
        degreeOrMajor: null,
        period: null,
      },
    ]);
  });

  it("membuang entri tanpa identitas", () => {
    const result = normalizeProfile({
      experiences: [
        { role: "", organization: "PT Contoh", period: "2025" },
        { role: "Developer", organization: "PT Contoh", period: "2025" },
      ],
      education: [{ institution: "", degreeOrMajor: "RPL", period: "2024" }],
      languages: [{ name: "" }],
    });

    expect(result.experiences).toHaveLength(1);
    expect(result.experiences[0]?.role).toBe("Developer");
    expect(result.education).toHaveLength(0);
    expect(result.languages).toHaveLength(0);
  });

  it("menghapus skill duplikat dan skill kosong", () => {
    const result = normalizeProfile({
      skills: ["HTML", "HTML", "  ", "React"],
    });

    expect(result.skills).toEqual(["HTML", "React"]);
  });

  it("membatasi jumlah item sesuai SRS", () => {
    const result = normalizeProfile({
      skills: Array.from({ length: 80 }, (_, i) => `Skill ${i}`),
      experiences: Array.from({ length: 30 }, (_, i) => ({ role: `Role ${i}` })),
      education: Array.from({ length: 20 }, (_, i) => ({
        institution: `Sekolah ${i}`,
      })),
      languages: Array.from({ length: 25 }, (_, i) => ({ name: `Bahasa ${i}` })),
    });

    expect(result.skills).toHaveLength(40);
    expect(result.experiences).toHaveLength(10);
    expect(result.education).toHaveLength(5);
    expect(result.languages).toHaveLength(10);
  });

  it("memangkas highlight kosong dan membatasi 10 butir", () => {
    const result = normalizeProfile({
      experiences: [
        {
          role: "Developer",
          highlights: Array.from({ length: 15 }, (_, i) => (i === 0 ? " " : `H${i}`)),
        },
      ],
    });

    expect(result.experiences[0]?.highlights).toHaveLength(10);
    expect(result.experiences[0]?.highlights[0]).toBe("H1");
  });

  it("mengubah headline kosong menjadi null", () => {
    expect(normalizeProfile({ headline: "   " }).headline).toBeNull();
    expect(normalizeProfile({ summary: "" }).summary).toBeNull();
  });
});
