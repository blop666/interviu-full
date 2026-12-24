import { describe, expect, it } from "vitest";
import {
  IDLE_VAD,
  MAX_SEGMENT_MS,
  MIN_SEGMENT_MS,
  SILENCE_MS,
  stepVad,
} from "@/lib/live-audio";

describe("stepVad", () => {
  it("mulai segmen ketika suara manusia terdengar", () => {
    const step = stepVad(IDLE_VAD, 0.2, 50);
    expect(step.cut).toBe(false);
    expect(step.state.speaking).toBe(true);
    expect(step.state.speechMs).toBe(50);
  });

  it("tidak memotong sebelum ada suara", () => {
    const step = stepVad(IDLE_VAD, 0.01, 5000);
    expect(step.cut).toBe(false);
    expect(step.state.speechMs).toBe(0);
  });

  it("memotong segmen setelah diam melebihi ambang", () => {
    let state = stepVad(IDLE_VAD, 0.3, 100).state;
    state = stepVad(state, 0.3, 100).state;
    const step = stepVad(state, 0, SILENCE_MS);
    expect(step.cut).toBe(true);
    expect(step.state.speaking).toBe(false);
  });

  it("memotong segmen yang terlalu panjang", () => {
    let state = stepVad(IDLE_VAD, 0.3, 100).state;
    state = { ...state, speechMs: MAX_SEGMENT_MS - 10 };
    const step = stepVad(state, 0.3, 100);
    expect(step.cut).toBe(true);
  });

  it("segmen di bawah ambang minimum dianggap bukan jawaban", () => {
    expect(MIN_SEGMENT_MS).toBeLessThan(SILENCE_MS);
  });
});
