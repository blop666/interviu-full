import { describe, expect, it } from "vitest";
import {
  buildEmptyStudyDays,
  calculateStudyDays,
  estimateSessionMinutes,
  type SessionActivityItem,
} from "@/lib/study-streak";
import { getWibDateKey } from "@/lib/time";

describe("study-streak", () => {
  it("buildEmptyStudyDays membuat deretan 182 hari unik berakhir hari ini", () => {
    const today = new Date();
    const days = buildEmptyStudyDays(today, 182);

    expect(days).toHaveLength(182);
    expect(days[days.length - 1]?.date).toBe(getWibDateKey(today));

    const uniqueDates = new Set(days.map((d) => d.date));
    expect(uniqueDates.size).toBe(182);
    expect(days.every((d) => d.minutes === 0)).toBe(true);
  });

  it("estimateSessionMinutes mengestimasi durasi yang tepat berdasarkan status & giliran", () => {
    const now = new Date();
    const past20 = new Date(now.getTime() - 20 * 60 * 1000);

    const completedSession: SessionActivityItem = {
      status: "completed",
      currentTurn: 6,
      createdAt: past20,
      lastActivityAt: now,
    };
    expect(estimateSessionMinutes(completedSession)).toBeGreaterThanOrEqual(15);
    expect(estimateSessionMinutes(completedSession)).toBeLessThanOrEqual(45);

    const partialSession: SessionActivityItem = {
      status: "partial",
      currentTurn: 2,
      createdAt: past20,
      lastActivityAt: now,
    };
    expect(estimateSessionMinutes(partialSession)).toBeGreaterThanOrEqual(5);

    const draftSession: SessionActivityItem = {
      status: "draft",
      currentTurn: 0,
      createdAt: now,
      lastActivityAt: now,
    };
    expect(estimateSessionMinutes(draftSession)).toBe(0);
  });

  it("calculateStudyDays mengagregasi sesi ke tanggal WIB yang sesuai secara deterministik", () => {
    const today = new Date();
    const todayKey = getWibDateKey(today);

    const yesterday = new Date(today.getTime() - 24 * 60 * 60 * 1000);
    const yesterdayKey = getWibDateKey(yesterday);

    const mockSessions: SessionActivityItem[] = [
      {
        status: "completed",
        currentTurn: 6,
        createdAt: today,
        lastActivityAt: today,
      },
      {
        status: "partial",
        currentTurn: 2,
        createdAt: today,
        lastActivityAt: today,
      },
      {
        status: "completed",
        currentTurn: 6,
        createdAt: yesterday,
        lastActivityAt: yesterday,
      },
      {
        status: "draft",
        currentTurn: 0,
        createdAt: today,
        lastActivityAt: today,
      },
    ];

    const result = calculateStudyDays(mockSessions, today, 182);
    expect(result).toHaveLength(182);

    const todayEntry = result.find((d) => d.date === todayKey);
    const yesterdayEntry = result.find((d) => d.date === yesterdayKey);

    expect(todayEntry).toBeDefined();
    // completed (20) + partial (currentTurn: 2 * 3 = 6) = 26
    expect(todayEntry!.minutes).toBe(26);

    expect(yesterdayEntry).toBeDefined();
    // completed (20) = 20
    expect(yesterdayEntry!.minutes).toBe(20);

    // Hari lain yang tidak ada sesi harus tetap 0
    const emptyDays = result.filter(
      (d) => d.date !== todayKey && d.date !== yesterdayKey,
    );
    expect(emptyDays.every((d) => d.minutes === 0)).toBe(true);
  });
});
