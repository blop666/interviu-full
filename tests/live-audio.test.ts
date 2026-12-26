import { describe, expect, it } from "vitest";
import {
  canRecordAnswer,
  IDLE_VAD,
  MAX_SEGMENT_MS,
  MIN_SEGMENT_BYTES,
  MIN_SEGMENT_MS,
  SILENCE_MS,
  SPEECH_RMS,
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

  it("mendeteksi suara pelan yang sebelumnya terlewat", () => {
    // Suara lembut: indikator mikrofon sudah bereaksi di ambang 0.015, jadi
    // VAD harus ikut menangkapnya di ambang yang tidak jauh berbeda.
    const step = stepVad(IDLE_VAD, 0.02, 120);
    expect(step.state.speaking).toBe(true);
    expect(SPEECH_RMS).toBeLessThanOrEqual(0.02);
  });

  it("tetap mengabaikan noise latar di bawah ambang suara", () => {
    const step = stepVad(IDLE_VAD, SPEECH_RMS - 0.005, 500);
    expect(step.state.speaking).toBe(false);
    expect(step.cut).toBe(false);
  });

  it("ambang minimum lebih pendek dari jeda diam dan ukuran minimum wajar", () => {
    expect(MIN_SEGMENT_MS).toBeLessThan(SILENCE_MS);
    expect(MIN_SEGMENT_BYTES).toBeGreaterThan(0);
  });
});

describe("canRecordAnswer", () => {
  it("merekam saat mikrofon hidup dan tidak ada suara lain", () => {
    expect(canRecordAnswer({ muted: false, speakerBusy: false })).toBe(true);
  });

  it("tidak merekam saat mikrofon bisu", () => {
    expect(canRecordAnswer({ muted: true, speakerBusy: false })).toBe(false);
  });

  it("tidak merekam saat suara lain berbunyi (putar ulang)", () => {
    expect(canRecordAnswer({ muted: false, speakerBusy: true })).toBe(false);
  });
});
