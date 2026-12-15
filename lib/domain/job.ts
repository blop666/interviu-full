import { z } from "zod";

import { uuidSchema } from "@/lib/domain/document";

export const JOB_TEXT_MIN = 30;
export const JOB_TEXT_MAX = 30_000;
export const JOB_URL_MAX = 2_048;
export const ROLE_TITLE_MAX = 160;
export const COMPANY_NAME_MAX = 120;
export const REQUIREMENT_MAX = 20;
export const REQUIREMENT_LENGTH_MAX = 300;

const SOURCE_REQUIRED_MESSAGE =
  "Isi salah satu saja: url untuk menganalisis link, atau rawText untuk teks lowongan.";

export const DETECTED_LANGUAGES = ["en", "de", "ja", "id", "other"] as const;
export const TARGET_LANGS = ["en-US", "de-DE", "ja-JP"] as const;

export type DetectedLanguage = (typeof DETECTED_LANGUAGES)[number];
export type TargetLang = (typeof TARGET_LANGS)[number];

const DETECTED_LANGUAGE_ALIASES: Record<string, DetectedLanguage> = {
  en: "en",
  english: "en",
  inggris: "en",
  de: "de",
  german: "de",
  deutsch: "de",
  jerman: "de",
  ja: "ja",
  japanese: "ja",
  jepang: "ja",
  id: "id",
  indonesian: "id",
  indonesia: "id",
};

const TARGET_LANG_ALIASES: Record<string, TargetLang> = {
  "en-us": "en-US",
  en: "en-US",
  english: "en-US",
  inggris: "en-US",
  "de-de": "de-DE",
  de: "de-DE",
  german: "de-DE",
  deutsch: "de-DE",
  jerman: "de-DE",
  "ja-jp": "ja-JP",
  ja: "ja-JP",
  japanese: "ja-JP",
  jepang: "ja-JP",
};

/** Kunci normalisasi: lowercase, spasi/garis bawah jadi tanda hubung. */
function normalizeLangKey(value: unknown): string {
  if (typeof value !== "string") return "";
  return value.trim().toLowerCase().replace(/[\s_]+/g, "-");
}

/**
 * Normalisasi bahasa hasil deteksi LLM.
 *
 * Model bahasa kadang menulis "English", "en_US", atau "en-us" alih-alih
 * nilai enum. Pemetaan ke nilai kanonik dilakukan DI KODE, bukan diserahkan
 * ke model (CP-02: keputusan penentuan nilai final bukan wewenang LLM).
 * Nilai yang tidak dikenali -> "other".
 */
export function normalizeDetectedLanguage(value: unknown): DetectedLanguage {
  const key = normalizeLangKey(value);
  if (!key) return "other";
  if (key === "other" || key === "unknown") return "other";
  const direct = DETECTED_LANGUAGE_ALIASES[key];
  if (direct) return direct;
  // Tag locale seperti "en-US" atau "de-AT" dipangkas ke bahasa dasarnya.
  const base = key.split("-")[0] ?? "";
  return DETECTED_LANGUAGE_ALIASES[base] ?? "other";
}

/**
 * Normalisasi bahasa target yang disarankan LLM.
 *
 * Nilai yang tidak dapat dipetakan secara aman -> `null`, yang berarti
 * "tidak ada saran" - jauh lebih aman daripada memaksa salah satu dari tiga
 * bahasa targets (alinea guardrail "nilai di luar enum -> nilai netral").
 */
export function normalizeTargetLang(value: unknown): TargetLang | null {
  const key = normalizeLangKey(value);
  if (!key) return null;
  return TARGET_LANG_ALIASES[key] ?? null;
}

export const detectedLanguageSchema = z.preprocess(
  (value) => normalizeDetectedLanguage(value),
  z.enum(DETECTED_LANGUAGES),
);

export const suggestedTargetLangSchema = z.preprocess(
  (value) => normalizeTargetLang(value),
  z.enum(TARGET_LANGS).nullable().default(null),
);

export const createJobPostingSchema = z
  .object({
    url: z
      .string()
      .trim()
      .max(JOB_URL_MAX, "URL lowongan terlalu panjang.")
      .url("Format URL tidak valid.")
      .nullable()
      .optional(),
    rawText: z
      .string()
      .trim()
      .min(JOB_TEXT_MIN, "Teks lowongan terlalu pendek.")
      .max(JOB_TEXT_MAX, "Teks lowongan terlalu panjang.")
      .nullable()
      .optional(),
    sessionId: uuidSchema.nullable().optional(),
  })
  .refine((value) => Boolean(value.url) !== Boolean(value.rawText), {
    error: SOURCE_REQUIRED_MESSAGE,
  });

export const jobAnalysisSchema = z.object({
  roleTitle: z
    .string()
    .trim()
    .min(1, "Judul posisi wajib diisi.")
    .max(ROLE_TITLE_MAX),
  companyName: z
    .string()
    .trim()
    .max(COMPANY_NAME_MAX)
    .nullable()
    .default(null),
  detectedLanguage: detectedLanguageSchema,
  suggestedTargetLang: suggestedTargetLangSchema,
  requirements: z
    .array(z.string().trim().min(1).max(REQUIREMENT_LENGTH_MAX))
    .max(REQUIREMENT_MAX)
    .default([]),
  niceToHave: z
    .array(z.string().trim().min(1).max(REQUIREMENT_LENGTH_MAX))
    .max(REQUIREMENT_MAX)
    .default([]),
});

export type CreateJobPostingInput = z.infer<typeof createJobPostingSchema>;
export type JobAnalysis = z.infer<typeof jobAnalysisSchema>;
