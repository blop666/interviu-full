import { describe, expect, it } from "vitest";

import {
  classifySegment,
  createSpokenTurnRegistry,
  findRunningTurn,
  planResumeTurn,
} from "@/lib/interview/turn-flow";
import { fallbackQuestion } from "@/lib/sessions/advance";
import type { TurnDTO } from "@/types/interview";

/**
 * Alur giliran Room.
 *
 * Yang dijaga test ini:
 * - mikrofon harus terikat ke giliran yang BELUM dijawab (bukan giliran
 *   terakhir, yang bisa saja sudah terjawab);
 * - satu giliran hanya boleh dibacakan satu kali, jadi pertanyaan tidak
 *   berulang setelah pembatalan revisi;
 * - pertanyaan cadangan (LLM gagal) tidak boleh identik di setiap giliran.
 */

function turn(turnNumber: number, answered: boolean): TurnDTO {
  return {
    id: `turn-${turnNumber}`,
    turnNumber,
    topicTitle: `Topik ${turnNumber}`,
    questionText: `Pertanyaan ${turnNumber}?`,
    isFollowUp: false,
    delivery: { tone: "neutral" },
    decisionNote: "",
    answer: answered
      ? {
          id: `ans-${turnNumber}`,
          answerText: "Jawaban",
          inputMode: "voice",
          charCount: 7,
          evaluationStatus: "ready",
        }
      : null,
  };
}

describe("findRunningTurn", () => {
  it("menunjuk giliran terbaru yang belum dijawab", () => {
    const running = findRunningTurn([turn(1, true), turn(2, false)]);
    expect(running?.turnNumber).toBe(2);
  });

  it("tidak menunjuk giliran yang sudah dijawab", () => {
    const running = findRunningTurn([turn(1, true), turn(2, true)]);
    expect(running).toBeNull();
  });

  it("menangani sesi tanpa giliran", () => {
    expect(findRunningTurn([])).toBeNull();
    expect(findRunningTurn(undefined)).toBeNull();
  });

  it("mengabaikan giliran lama yang belum dijawab saat giliran baru ada", () => {
    // Giliran 1 belum dijawab, giliran 2 sudah dijawab. Giliran berjalan
    // tetap giliran 1 karena itu yang belum terjawab.
    const running = findRunningTurn([turn(1, false), turn(2, true)]);
    expect(running?.turnNumber).toBe(1);
  });
});

describe("createSpokenTurnRegistry", () => {
  it("menandai giliran sebagai sudah dibacakan", () => {
    const registry = createSpokenTurnRegistry();
    expect(registry.has(2)).toBe(false);
    registry.mark(2);
    expect(registry.has(2)).toBe(true);
    expect(registry.has(3)).toBe(false);
  });

  it("tidak membacakan giliran yang sama dua kali", () => {
    const registry = createSpokenTurnRegistry();
    registry.mark(1);
    registry.mark(1);
    expect(registry.has(1)).toBe(true);
  });

  it("bisa dilupakan saat sesi dimulai ulang", () => {
    const registry = createSpokenTurnRegistry();
    registry.mark(1);
    registry.clear();
    expect(registry.has(1)).toBe(false);
  });
});

describe("fallbackQuestion", () => {
  it("memakai varian berbeda untuk giliran berbeda", () => {
    const first = fallbackQuestion("en-US", 1).questionText;
    const second = fallbackQuestion("en-US", 2).questionText;
    expect(first).not.toBe(second);
  });

  it("memakai varian berbeda untuk tiga bahasa latihan", () => {
    for (const lang of ["en-US", "de-DE", "ja-JP"] as const) {
      const first = fallbackQuestion(lang, 1).questionText;
      const second = fallbackQuestion(lang, 2).questionText;
      expect(first).not.toBe(second);
      expect(first.length).toBeGreaterThan(0);
    }
  });
});

describe("classifySegment", () => {
  it("mengirim segmen yang cocok dengan giliran berjalan", () => {
    expect(
      classifySegment({
        segmentTurnNo: 2,
        runningTurnNo: 2,
        revisionTurnNo: null,
      }),
    ).toBe("submit");
  });

  it("mengenali segmen revisi", () => {
    expect(
      classifySegment({
        segmentTurnNo: 1,
        runningTurnNo: 3,
        revisionTurnNo: 1,
      }),
    ).toBe("revise");
  });

  it("membuang segmen giliran lain saat revisi aktif", () => {
    expect(
      classifySegment({
        segmentTurnNo: 2,
        runningTurnNo: 3,
        revisionTurnNo: 1,
      }),
    ).toBe("discard");
  });

  it("memprioritaskan revisi dan tidak mengirim segmen giliran berjalan", () => {
    expect(
      classifySegment({
        segmentTurnNo: 3,
        runningTurnNo: 3,
        revisionTurnNo: 1,
      }),
    ).toBe("discard");
  });

  it("membuang segmen dari giliran lama", () => {
    expect(
      classifySegment({
        segmentTurnNo: 1,
        runningTurnNo: 3,
        revisionTurnNo: null,
      }),
    ).toBe("discard");
  });

  it("menunggu bila belum ada giliran berjalan", () => {
    expect(
      classifySegment({
        segmentTurnNo: 1,
        runningTurnNo: null,
        revisionTurnNo: null,
      }),
    ).toBe("wait");
  });

  it("tidak pernah mengirim ulang segmen ke giliran terjawab", () => {
    // Giliran 1 sudah dijawab, giliran 2 yang menunggu: segmen giliran 1
    // harus dibuang, bukan dikirim ulang sebagai jawaban.
    expect(
      classifySegment({
        segmentTurnNo: 1,
        runningTurnNo: 2,
        revisionTurnNo: null,
      }),
    ).toBe("discard");
  });
});

describe("planResumeTurn", () => {
  it("menahan pembukaan pertanyaan selama audio giliran baru masih diputar/disiapkan", () => {
    // Skenario bug pergantian pertanyaan:
    // 1. handleSegmentStop memanggil speakTurn(2, ...) -> speakPromiseRef aktif untuk turn 2
    // 2. Efek runningTurnNo memanggil resumeTurn(2, ...) sebelum audio turn 2 dimulai
    // Pembukaan pertanyaan harus menunggu onPlaybackStart, bukan langsung terbuka!
    expect(
      planResumeTurn({
        targetTurnNo: 2,
        alreadySpoken: true,
        hasPendingPlayback: true,
        speakingTurnNo: 2,
        recorderActive: false,
        recorderTurnNo: 2,
        pinnedTurnNo: null,
      }),
    ).toEqual({ kind: "wait_playback", revealNow: false });
  });

  it("tidak membuka pertanyaan lebih dulu walau recorder masih aktif di giliran sama saat audio masih berjalan", () => {
    expect(
      planResumeTurn({
        targetTurnNo: 2,
        alreadySpoken: true,
        hasPendingPlayback: true,
        speakingTurnNo: 2,
        recorderActive: true,
        recorderTurnNo: 2,
        pinnedTurnNo: null,
      }),
    ).toEqual({ kind: "already_listening", revealNow: false });
  });

  it("membuka pertanyaan saat kembali dari revisi dan giliran berjalan sudah selesai dibacakan", () => {
    expect(
      planResumeTurn({
        targetTurnNo: 2,
        alreadySpoken: true,
        hasPendingPlayback: false,
        speakingTurnNo: null,
        recorderActive: false,
        recorderTurnNo: 1,
        pinnedTurnNo: 1,
      }),
    ).toEqual({ kind: "listen_now", revealNow: true });
  });

  it("memulai speakTurn jika giliran baru belum pernah dibacakan", () => {
    expect(
      planResumeTurn({
        targetTurnNo: 3,
        alreadySpoken: false,
        hasPendingPlayback: false,
        speakingTurnNo: null,
        recorderActive: false,
        recorderTurnNo: 2,
        pinnedTurnNo: null,
      }),
    ).toEqual({ kind: "speak" });
  });
});
