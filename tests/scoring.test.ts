import { describe, expect, it } from "vitest";

import {
  combineScores,
  computeAspectScore,
  computeWeightedSessionScore,
  scaleRawScore,
} from "@/lib/scoring/calculator";

describe("skala skor mentah 1..5 ke 0..100", () => {
  it("memetakan 5 menjadi 100 dan 1 menjadi 20", () => {
    expect(scaleRawScore(5)).toBe(100);
    expect(scaleRawScore(1)).toBe(20);
    expect(scaleRawScore(3)).toBe(60);
  });

  it("memotong nilai di luar rentang", () => {
    expect(scaleRawScore(9)).toBe(100);
    expect(scaleRawScore(-3)).toBe(20);
  });

  it("mengembalikan 0 untuk nilai bukan angka", () => {
    expect(scaleRawScore(Number.NaN)).toBe(0);
    expect(scaleRawScore(Number.POSITIVE_INFINITY)).toBe(0);
  });
});

describe("skor akhir per jalur evaluasi", () => {
  it("menghitung rata-rata aspek yang sudah diskalakan", () => {
    // 4 -> 80, 5 -> 100, 3 -> 60, 4 -> 80 ; rata-rata = 80
    expect(
      computeAspectScore({
        relevance: 4,
        depth: 5,
        structure: 3,
        evidence: 4,
      }),
    ).toBe(80);
  });

  it("mengabaikan aspek yang bukan angka", () => {
    const aspects = { relevance: 5, depth: 3, structure: 4 } as Record<
      string,
      number
    >;
    aspects.structure = Number.NaN;
    // 5 -> 100, 3 -> 60 ; rata-rata = 80
    expect(computeAspectScore(aspects)).toBe(80);
  });

  it("mengembalikan 0 bila tidak ada aspek valid", () => {
    expect(computeAspectScore({})).toBe(0);
  });

  it("selalu berada di rentang 0..100", () => {
    const score = computeAspectScore({
      a: 5,
      b: 5,
      c: 5,
      d: 5,
    });
    expect(score).toBe(100);
    expect(score).toBeGreaterThanOrEqual(0);
    expect(score).toBeLessThanOrEqual(100);
  });
});

describe("skor sesi berbobot topik", () => {
  const full = [
    { score: 100, weight: 0.1 },
    { score: 80, weight: 0.2 },
    { score: 80, weight: 0.2 },
    { score: 80, weight: 0.2 },
    { score: 60, weight: 0.15 },
    { score: 60, weight: 0.15 },
  ];

  it("menghitung rata-rata berbobot dari 6 giliran", () => {
    // (10 + 16 + 16 + 16 + 9 + 9) / 1.0 = 76
    expect(computeWeightedSessionScore(full)).toBe(76);
  });

  it("menormalisasi bobot untuk sesi parsial", () => {
    // Hanya dua giliran pertama yang dijawab:
    // (100*0.1 + 80*0.2) / (0.1 + 0.2) = 26 / 0.3 = 86.67 -> 87
    const partial = full.slice(0, 2);
    expect(computeWeightedSessionScore(partial)).toBe(87);
  });

  it("mengabaikan entri dengan bobot nol atau tidak valid", () => {
    const entries = [
      { score: 100, weight: 0 },
      { score: 80, weight: 0.5 },
      { score: Number.NaN, weight: 0.5 },
    ];
    expect(computeWeightedSessionScore(entries)).toBe(80);
  });

  it("mengembalikan 0 bila tidak ada entri sah", () => {
    expect(computeWeightedSessionScore([])).toBe(0);
    expect(computeWeightedSessionScore([{ score: 50, weight: 0 }])).toBe(0);
  });
});

describe("gabungan skor isi dan bahasa", () => {
  it("menghitung rata-rata dua jalur", () => {
    expect(combineScores(78, 74)).toBe(76);
  });

  it("menjaga hasil tetap di rentang 0..100", () => {
    expect(combineScores(100, 100)).toBe(100);
    expect(combineScores(0, 0)).toBe(0);
  });
});
