/**
 * Aturan bersama untuk pipeline proses AI.
 *
 * Semua komponen yang memakai `AiProcessingPipeline` (upload CV, analisis
 * lowongan, penyusunan rencana, persiapan ruang, laporan, dan penyelesaian
 * sesi) wajib lewat aturan yang sama: tahap demi tahap terlihat, dan
 * "selesai" hanya boleh muncul setelah tahap terakhir tampil.
 */

export type PipelineStepStatus = "pending" | "active" | "done";

export interface PipelineStepState {
  label: string;
  status: PipelineStepStatus;
  detail?: string;
}

/**
 * Status tiap tahap pada pipeline.
 *
 * - Tahap yang sudah lewat: `done`.
 * - Tahap berjalan: `active` (spinner) sampai pekerjaan AI benar-benar selesai.
 * - Tahap berikutnya: `pending`.
 *
 * Dengan begitu pipeline tidak pernah melompat dari tahap 2 langsung menjadi
 * "selesai" - tahap yang belum tampil tetap terlihat sebagai `pending`.
 */
export function resolvePipelineSteps(
  steps: string[],
  activeIndex: number,
  isComplete: boolean,
  detail?: string,
  details?: string[],
): PipelineStepState[] {
  return steps.map((label, index) => ({
    label,
    status:
      index < activeIndex || (isComplete && index === activeIndex)
        ? "done"
        : index === activeIndex
          ? "active"
          : "pending",
    detail: index === activeIndex ? details?.[index] ?? detail : undefined,
  }));
}

/**
 * Pipeline baru dianggap selesai bila tahap terakhir sudah tampil **dan**
 * pekerjaan AI-nya sudah selesai. Inilah gerbang yang mencegah lompatan
 * "tahap 2 -> selesai".
 */
export function isPipelineComplete(
  activeIndex: number,
  stepCount: number,
  isComplete: boolean,
): boolean {
  return isComplete && stepCount > 0 && activeIndex >= stepCount - 1;
}
