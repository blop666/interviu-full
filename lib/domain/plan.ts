import { z } from "zod";

import { sanitizeIndonesianText } from "@/lib/llm/sanitize";
import { llmText, llmTextList } from "@/lib/domain/llm-output";
import type {
  DecisionTraceDTO,
  InterviewLevel,
  MatchSummaryDTO,
  PlanTopicDTO,
  SessionMode,
  TargetLang,
} from "@/types/plan";

export const TOPIC_COUNT = 6;

/**
 * Bobot tetap per SLOT POSISI (CC-04, dikonfirmasi 15 Des 2026).
 *
 * Bobot TIDAK mengikuti topik - LLM hanya menentukan URUTAN topik.
 * Slot 1 (pembuka) selalu berbobot rendah, tiga slot tengah berbobot tinggi,
 * dua slot penutup berbobot sedang. Jumlah bobot selalu tepat 1.00.
 */
export const TOPIC_WEIGHTS = [0.1, 0.2, 0.2, 0.2, 0.15, 0.15] as const;

export const TARGET_LANGS = ["en-US", "de-DE", "ja-JP"] as const;
export const INTERVIEW_LEVELS = [
  "beginner",
  "intermediate",
  "advanced",
] as const;
export const SESSION_MODES = ["practice", "simulation"] as const;

export const TOPIC_TITLE_MAX = 120;
/**
 * Batas panjang "focus" per topik.
 *
 * Nilai 180 (bukan 240) dipilih karena latensi: keluaran rencana adalah
 * bagian terbesar dari token keluaran model, dan 6 topik x 240 karakter
 * membuat panggilan model ~2x lebih lama tanpa menambah nilai.
 */
export const TOPIC_FOCUS_MAX = 180;

export const topicTitleSchema = llmText(TOPIC_TITLE_MAX, {
  min: 1,
  message: "Judul topik wajib diisi.",
});

export const topicFocusSchema = llmText(TOPIC_FOCUS_MAX, {
  min: 1,
  message: "Fokus topik wajib diisi.",
});

export const matchSummarySchema = z.object({
  level: llmText(80).default("umum"),
  matchedSkills: llmTextList(8, 80).default([]),
  gaps: llmTextList(8, 120).default([]),
  note: llmText(280).default(""),
});

export const decisionTraceSchema = z.object({
  cvFactsUsed: llmTextList(8, 160).default([]),
  jobRequirementsUsed: llmTextList(8, 160).default([]),
  languageNotesApplied: llmTextList(5, 160).default([]),
  rationaleId: llmText(320).default(""),
});

/**
 * Skema keluaran LLM untuk rencana. Bobot TIDAK termasuk - bobot ditetapkan
 * di kode lewat `TOPIC_WEIGHTS` (BR-PLAN-001).
 *
 * Skema sengaja dibuat TOLERAN: jumlah topik tidak dikunci di 6 dan
 * `matchSummary`/`decisionTrace` boleh kosong. Normalisasi (melengkapi
 * menjadi 6 topik, menetapkan bobot) dikerjakan di kode lewat
 * `buildPlanTopics`, sehingga keluaran model yang sedikit meleset tidak
 * menggagalkan seluruh alur sesi.
 */
export const planGenerationSchema = z.object({
  topics: z
    .array(
      z.object({
        title: topicTitleSchema,
        focus: llmText(TOPIC_FOCUS_MAX).default(""),
      }),
    )
    .min(1, "Rencana harus berisi minimal 1 topik.")
    // Kelebihan jumlah topik dipotong, bukan ditolak (EXEC-018).
    .transform((topics) => topics.slice(0, TOPIC_COUNT * 2)),
  matchSummary: matchSummarySchema.default({
    level: "umum",
    matchedSkills: [],
    gaps: [],
    note: "",
  }),
  decisionTrace: decisionTraceSchema.default({
    cvFactsUsed: [],
    jobRequirementsUsed: [],
    languageNotesApplied: [],
    rationaleId: "",
  }),
});

export type PlanGeneration = z.infer<typeof planGenerationSchema>;

/** Bobot untuk slot 1..6. Di luar rentang -> 0 (dipakai hanya oleh pengaman). */
export function weightForSlot(slot: number): number {
  if (!Number.isInteger(slot) || slot < 1 || slot > TOPIC_COUNT) return 0;
  return TOPIC_WEIGHTS[slot - 1];
}

/** Jumlah bobot yang harus selalu tepat 1.00. */
export const TOTAL_WEIGHT = TOPIC_WEIGHTS.reduce((sum, w) => sum + w, 0);

/**
 * Bangun 6 topik final dari keluaran LLM.
 *
 * LLM menentukan URUTAN topik; kode yang menetapkan SLOT dan BOBOT.
 * Topik dengan judul kosong dibuang; bila kurang dari 6, sisanya diisi judul
 * generik agar rencana selalu punya 6 topik berbobot.
 */
export function buildPlanTopics(
  topics: Array<{ title: string; focus: string }>,
): PlanTopicDTO[] {
  const cleaned = topics
    .map((topic) => ({
      title: topic.title.trim(),
      focus: topic.focus.trim(),
    }))
    .filter((topic) => topic.title.length > 0);

  const result: PlanTopicDTO[] = [];

  for (let index = 0; index < TOPIC_COUNT; index += 1) {
    const topic = cleaned[index];
    result.push({
      index: index + 1,
      title: topic?.title ?? `Topik ${index + 1}`,
      weight: weightForSlot(index + 1),
      focus:
        topic?.focus && topic.focus.length > 0
          ? topic.focus
          : "Persiapan umum terhadap pertanyaan interviewer.",
    });
  }

  return result;
}

/** Normalisasi bobot untuk sesi parsial: weight_i / jumlah bobot yang dijawab. */
export function normalizeWeights(weights: number[]): number[] {
  const total = weights.reduce((sum, weight) => sum + weight, 0);
  if (total <= 0) {
    return weights.map(() => (weights.length > 0 ? 1 / weights.length : 0));
  }
  return weights.map((weight) => weight / total);
}

/** Sanitasi ringkas untuk Jejak Keputusan dari LLM. */
export function sanitizeDecisionTrace(
  trace: DecisionTraceDTO,
): DecisionTraceDTO {
  const clean = (items: string[], max: number) =>
    (items ?? [])
      .map((item) => String(item ?? "").trim())
      .filter((item) => item.length > 0)
      .slice(0, max);

  return {
    cvFactsUsed: clean(trace.cvFactsUsed, 8),
    jobRequirementsUsed: clean(trace.jobRequirementsUsed, 8),
    languageNotesApplied: clean(trace.languageNotesApplied, 5),
    // Jejak keputusan selalu ada. Bila model tidak memberikan alasan,
    // kode memakai alasan deterministik (benar, bukan dikarang).
    rationaleId:
      sanitizeIndonesianText(trace.rationaleId).slice(0, 320) ||
      "Rencana disusun dari profil karier dan lowongan yang dipilih peserta, lalu diurutkan mengikuti bobot slot tetap.",
  };
}

export function sanitizeMatchSummary(
  summary: MatchSummaryDTO,
): MatchSummaryDTO {
  const clean = (items: string[], max: number) =>
    (items ?? [])
      .map((item) => sanitizeIndonesianText(String(item ?? "")))
      .filter((item) => item.length > 0)
      .slice(0, max);

  return {
    level: sanitizeIndonesianText(summary.level).slice(0, 80) || "umum",
    matchedSkills: clean(summary.matchedSkills, 8),
    gaps: clean(summary.gaps, 8),
    note:
      sanitizeIndonesianText(summary.note).slice(0, 280) ||
      "Profil karier dan lowongan sudah dibandingkan; tidak ada catatan tambahan.",
  };
}

export const createSessionSchema = z.object({
  profileId: z.string().uuid("Profil tidak valid."),
  jobPostingId: z.string().uuid("Lowongan tidak valid.").nullable().optional(),
  targetLang: z.enum(TARGET_LANGS).default("en-US"),
  level: z.enum(INTERVIEW_LEVELS).default("intermediate"),
  mode: z.enum(SESSION_MODES).default("practice"),
});

export const generatePlanSchema = z.object({
  // Opsional: bila tidak dikirim, nilai sesi yang sudah tersimpan dipakai.
  targetLang: z.enum(TARGET_LANGS).optional(),
  level: z.enum(INTERVIEW_LEVELS).optional(),
  mode: z.enum(SESSION_MODES).optional(),
});

export type CreateSessionInput = z.infer<typeof createSessionSchema>;
export type GeneratePlanInput = z.infer<typeof generatePlanSchema>;

export function isTargetLang(value: unknown): value is TargetLang {
  return (
    typeof value === "string" &&
    (TARGET_LANGS as readonly string[]).includes(value)
  );
}

export function isInterviewLevel(value: unknown): value is InterviewLevel {
  return (
    typeof value === "string" &&
    (INTERVIEW_LEVELS as readonly string[]).includes(value)
  );
}

export function isSessionMode(value: unknown): value is SessionMode {
  return (
    typeof value === "string" &&
    (SESSION_MODES as readonly string[]).includes(value)
  );
}
