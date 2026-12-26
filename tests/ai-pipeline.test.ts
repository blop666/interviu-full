import { describe, expect, it } from "vitest";
import { isPipelineComplete, resolvePipelineSteps } from "@/lib/ai-pipeline";

const STEPS = [
  "Menyimpan jawaban terakhir",
  "Menganalisis isi dan bahasa",
  "Memverifikasi koreksi",
  "Menyusun laporan hasil",
];

describe("resolvePipelineSteps", () => {
  it("tahap pertama aktif dan sisanya masih pending", () => {
    const states = resolvePipelineSteps(STEPS, 0, false);
    expect(states.map((s) => s.status)).toEqual([
      "active",
      "pending",
      "pending",
      "pending",
    ]);
  });

  it("tahap yang sudah lewat ditandai selesai", () => {
    const states = resolvePipelineSteps(STEPS, 2, false);
    expect(states.map((s) => s.status)).toEqual([
      "done",
      "done",
      "active",
      "pending",
    ]);
  });

  it("tidak melompat ke selesai: tahap yang belum tampil tetap pending", () => {
    const states = resolvePipelineSteps(STEPS, 1, true);
    expect(states.map((s) => s.status)).toEqual([
      "done",
      "done",
      "pending",
      "pending",
    ]);
  });

  it("semua tahap selesai setelah tahap terakhir tampil dan AI selesai", () => {
    const states = resolvePipelineSteps(STEPS, STEPS.length - 1, true);
    expect(states.every((s) => s.status === "done")).toBe(true);
  });

  it("detail hanya menempel pada tahap berjalan", () => {
    const states = resolvePipelineSteps(STEPS, 1, false, "Menganalisis...");
    expect(states[1]?.detail).toBe("Menganalisis...");
    expect(states[0]?.detail).toBeUndefined();
    expect(states[2]?.detail).toBeUndefined();
  });
});

describe("isPipelineComplete", () => {
  it("belum selesai walau AI selesai tapi tahap terakhir belum tampil", () => {
    expect(isPipelineComplete(1, STEPS.length, true)).toBe(false);
    expect(isPipelineComplete(2, STEPS.length, true)).toBe(false);
  });

  it("belum selesai walau tahap terakhir tampil tapi AI masih jalan", () => {
    expect(isPipelineComplete(STEPS.length - 1, STEPS.length, false)).toBe(false);
  });

  it("selesai hanya bila tahap terakhir tampil dan AI selesai", () => {
    expect(isPipelineComplete(STEPS.length - 1, STEPS.length, true)).toBe(true);
  });

  it("pipeline tanpa tahap tidak pernah selesai", () => {
    expect(isPipelineComplete(0, 0, true)).toBe(false);
  });
});
