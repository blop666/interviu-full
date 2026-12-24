import { z } from "zod";

import { sanitizeIndonesianText } from "@/lib/llm/sanitize";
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
export const TOPIC_FOCUS_MAX = 240;

export const topicTitleSchema = z
  .string()
  .trim()
  .min(1, "Judul topik wajib diisi.")
  .max(TOPIC_TITLE_MAX);

export const topicFocusSchema = z
  .string()
  .trim()
  .min(1, "Fokus topik wajib diisi.")
  .max(TOPIC_FOCUS_MAX);

export const matchSummarySchema = z.object({
  level: z.string().trim().max(80).default("umum"),
  matchedSkills: z.array(z.string().trim().min(1).max(80)).max(20).default([]),
  gaps: z.array(z.string().trim().min(1).max(160)).max(20).default([]),
  note: z.string().trim().max(600).default(""),
});

export const decisionTraceSchema = z.object({
  cvFactsUsed: z.array(z.string().trim().min(1).max(200)).max(20).default([]),
  jobRequirementsUsed: z
    .array(z.string().trim().min(1).max(200))
    .max(20)
    .default([]),
  languageNotesApplied: z
    .array(z.string().trim().min(1).max(200))
    .max(10)
    .default([]),
  rationaleId: z.string().trim().max(800).default(""),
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
        focus: z.string().trim().max(TOPIC_FOCUS_MAX).default(""),
      }),
    )
    .min(1, "Rencana harus berisi minimal 1 topik.")
    .max(TOPIC_COUNT * 2, "Rencana terlalu banyak topik."),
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
    items
      .map((item) => item.trim())
      .filter((item) => item.length > 0)
      .slice(0, max);

  return {
    cvFactsUsed: clean(trace.cvFactsUsed, 20),
    jobRequirementsUsed: clean(trace.jobRequirementsUsed, 20),
    languageNotesApplied: clean(trace.languageNotesApplied, 10),
    // Jejak keputusan selalu ada. Bila model tidak memberikan alasan,
    // kode memakai alasan deterministik (benar, bukan dikarang).
    rationaleId:
      sanitizeIndonesianText(trace.rationaleId).slice(0, 800) ||
      "Rencana disusun dari profil karier dan lowongan yang dipilih peserta, lalu diurutkan mengikuti bobot slot tetap.",
  };
}

export function sanitizeMatchSummary(
  summary: MatchSummaryDTO,
): MatchSummaryDTO {
  const clean = (items: string[], max: number) =>
    items
      .map((item) => sanitizeIndonesianText(item))
      .filter((item) => item.length > 0)
      .slice(0, max);

  return {
    level: sanitizeIndonesianText(summary.level).slice(0, 80) || "umum",
    matchedSkills: clean(summary.matchedSkills, 20),
    gaps: clean(summary.gaps, 20),
    note:
      sanitizeIndonesianText(summary.note).slice(0, 600) ||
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
