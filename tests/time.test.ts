import { describe, expect, it } from "vitest";

import {
  getWibDateKey,
  getWibMonthKey,
  secondsUntilNextWibDay,
  startOfWibDay,
} from "@/lib/time";

describe("batas kuota WIB", () => {
  it("menghitung tanggal WIB dari UTC", () => {
    expect(getWibDateKey(new Date("2026-12-15T16:59:00Z"))).toBe(
      "2026-12-15",
    );
    expect(getWibDateKey(new Date("2026-12-15T17:00:00Z"))).toBe(
      "2026-12-16",
    );
  });

  it("menghitung bulan WIB", () => {
    expect(getWibMonthKey(new Date("2026-12-31T20:00:00Z"))).toBe(
      "2027-01",
    );
  });

  it("menemukan awal hari WIB", () => {
    const start = startOfWibDay(new Date("2026-12-15T16:59:00Z"));
    expect(start.toISOString()).toBe("2026-12-14T17:00:00.000Z");
  });

  it("menghitung sisa detik menuju pergantian hari", () => {
    const seconds = secondsUntilNextWibDay(
      new Date("2026-12-15T16:59:00Z"),
    );
    expect(seconds).toBe(60);
  });
});
