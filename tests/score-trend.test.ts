import { describe, expect, it } from "vitest";
import { createScoreTrendScale, formatScoreTrendDay } from "@/lib/score-trend";

const PLOT = { left: 32, top: 14, width: 514, height: 170 };

describe("createScoreTrendScale", () => {
  it("maps the first and last point to the plot edges", () => {
    const scale = createScoreTrendScale(3, PLOT);
    expect(scale.x(0)).toBe(32);
    expect(scale.x(2)).toBe(546);
    expect(scale.x(1)).toBe(289);
  });

  it("centers a single point", () => {
    const scale = createScoreTrendScale(1, PLOT);
    expect(scale.x(0)).toBe(289);
  });

  it("maps score 0 to the bottom and 100 to the top of the plot", () => {
    const scale = createScoreTrendScale(2, PLOT);
    expect(scale.y(0)).toBe(184);
    expect(scale.y(100)).toBe(14);
    expect(scale.y(50)).toBe(99);
  });

  it("clamps scores outside the 0-100 domain", () => {
    const scale = createScoreTrendScale(2, PLOT);
    expect(scale.y(-10)).toBe(184);
    expect(scale.y(140)).toBe(14);
  });
});

describe("formatScoreTrendDay", () => {
  it("formats an ISO date in Indonesian short form", () => {
    expect(formatScoreTrendDay("2026-12-11T12:00:00.000Z")).toMatch(/11 Des/);
  });
});
