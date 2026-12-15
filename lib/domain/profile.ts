import { z } from "zod";

import { uuidSchema } from "@/lib/domain/document";

export const HEADLINE_MAX = 140;
export const SUMMARY_MAX = 2_000;
export const SKILL_MAX = 40;
export const SKILL_LENGTH_MAX = 60;
export const MAX_EXPERIENCES = 10;
export const MAX_EDUCATION = 5;
export const MAX_LANGUAGES = 10;
export const NOTE_PATTERN_MAX = 200;
export const NOTE_EXPLANATION_MAX = 2_000;

export const targetLangSchema = z.enum(["en-US", "de-DE", "ja-JP"]);
export const sessionModeSchema = z.enum(["practice", "simulation"]);
export const noteCategorySchema = z.enum([
  "grammar",
  "vocabulary",
  "register",
  "pronunciation",
  "content",
]);

/**
 * Nilai string kosong dari model diubah menjadi `null`.
 *
 * Model sering menulis `""` untuk field yang memang tidak tertulis di CV
 * (mis. jurusan SMP). String kosong bukan "tidak ada data" - memaksanya
 * membuat seluruh ekstraksi gagal dengan SCHEMA_MISMATCH, padahal informasinya
 * yang sebenarnya sudah benar. Penentuan nilai final dilakukan DI KODE
 * (CP-02), bukan diserahkan ke model.
 */
const emptyToNull = (value: unknown): unknown =>
  typeof value === "string" && value.trim() === "" ? null : value;

/** String opsional: `""` menjadi `null`, `null` tetap `null`. */
function optionalTrimmed(max: number) {
  return z.preprocess(emptyToNull, z.string().trim().max(max).nullable());
}

export const experienceSchema = z.object({
  role: optionalTrimmed(120),
  organization: optionalTrimmed(120),
  period: optionalTrimmed(60),
  highlights: z.array(z.string().trim().max(300)).max(10).default([]),
});

export const educationSchema = z.object({
  institution: optionalTrimmed(140),
  degreeOrMajor: optionalTrimmed(120),
  period: optionalTrimmed(60),
});

export const profileLanguageSchema = z.object({
  name: optionalTrimmed(60),
  selfLevel: z.preprocess(emptyToNull, z.string().trim().max(40).nullable()),
});

export const skillsSchema = z
  .array(z.string().trim().max(SKILL_LENGTH_MAX))
  .max(SKILL_MAX)
  .default([]);

export const profileDataSchema = z.object({
  headline: z.preprocess(emptyToNull, z.string().trim().max(HEADLINE_MAX).nullable()).optional(),
  summary: z.preprocess(emptyToNull, z.string().trim().max(SUMMARY_MAX).nullable()).optional(),
  skills: skillsSchema.optional(),
  experiences: z.array(experienceSchema).max(MAX_EXPERIENCES).optional(),
  education: z.array(educationSchema).max(MAX_EDUCATION).optional(),
  languages: z.array(profileLanguageSchema).max(MAX_LANGUAGES).optional(),
  defaultTargetLang: targetLangSchema.optional(),
  defaultMode: sessionModeSchema.optional(),
});

export const updateProfileSchema = profileDataSchema.extend({
  isConfirmed: z.boolean().optional(),
});

export const extractProfileSchema = z.object({
  documentId: uuidSchema,
});

/** Skema keluaran LLM untuk ekstraksi profil (divalidasi sebelum disimpan). */
export const profileExtractionSchema = z.object({
  headline: z.preprocess(emptyToNull, z.string().trim().max(HEADLINE_MAX).nullable()).default(null),
  summary: z.preprocess(emptyToNull, z.string().trim().max(SUMMARY_MAX).nullable()).default(null),
  skills: skillsSchema,
  experiences: z
    .array(
      z.object({
        role: optionalTrimmed(120),
        organization: optionalTrimmed(120),
        period: optionalTrimmed(60),
        highlights: z.array(z.string().trim().max(300)).max(10).default([]),
      }),
    )
    .max(MAX_EXPERIENCES)
    .default([]),
  education: z
    .array(
      z.object({
        institution: optionalTrimmed(140),
        degreeOrMajor: optionalTrimmed(120),
        period: optionalTrimmed(60),
      }),
    )
    .max(MAX_EDUCATION)
    .default([]),
  languages: z
    .array(
      z.object({
        name: optionalTrimmed(60),
        selfLevel: z.preprocess(emptyToNull, z.string().trim().max(40).nullable()).default(null),
      }),
    )
    .max(MAX_LANGUAGES)
    .default([]),
});

export type ProfileExperience = {
  role: string;
  organization: string | null;
  period: string | null;
  highlights: string[];
};

export type ProfileEducation = {
  institution: string;
  degreeOrMajor: string | null;
  period: string | null;
};

export type ProfileLanguage = {
  name: string;
  selfLevel: string | null;
};

export type NormalizedProfile = {
  headline: string | null;
  summary: string | null;
  skills: string[];
  experiences: ProfileExperience[];
  education: ProfileEducation[];
  languages: ProfileLanguage[];
};

/**
 * Rapikan hasil ekstraksi profil menjadi bentuk final yang disimpan.
 *
 * Aturan yang ditegakkan DI KODE (CP-02), bukan lewat prompt:
 * - Entri tanpa identitas (pengalaman tanpa `role`, pendidikan tanpa
 *   `institution`, bahasa tanpa `name`) dibuang, bukan disimpan setengah jadi.
 * - Nilai kosong menjadi `null` ("tidak diketahui"), bukan string kosong.
 * - Skill duplikat dihapus; jumlah item dibatasi sesuai SRS.
 */
export function normalizeProfile(input: {
  headline?: string | null;
  summary?: string | null;
  skills?: string[] | null;
  experiences?: Array<{
    role?: string | null;
    organization?: string | null;
    period?: string | null;
    highlights?: string[] | null;
  }> | null;
  education?: Array<{
    institution?: string | null;
    degreeOrMajor?: string | null;
    period?: string | null;
  }> | null;
  languages?: Array<{
    name?: string | null;
    selfLevel?: string | null;
  }> | null;
}): NormalizedProfile {
  const headline = input.headline?.trim() ? input.headline.trim() : null;
  const summary = input.summary?.trim() ? input.summary.trim() : null;

  const skills = Array.from(
    new Set((input.skills ?? []).map((item) => item.trim()).filter(Boolean)),
  ).slice(0, SKILL_MAX);

  const experiences = (input.experiences ?? [])
    .map((item) => ({
      role: item.role?.trim() ?? "",
      organization: item.organization?.trim() || null,
      period: item.period?.trim() || null,
      highlights: (item.highlights ?? [])
        .map((highlight) => highlight.trim())
        .filter(Boolean)
        .slice(0, 10),
    }))
    .filter((item) => item.role.length > 0)
    .slice(0, MAX_EXPERIENCES);

  const education = (input.education ?? [])
    .map((item) => ({
      institution: item.institution?.trim() ?? "",
      degreeOrMajor: item.degreeOrMajor?.trim() || null,
      period: item.period?.trim() || null,
    }))
    .filter((item) => item.institution.length > 0)
    .slice(0, MAX_EDUCATION);

  const languages = (input.languages ?? [])
    .map((item) => ({
      name: item.name?.trim() ?? "",
      selfLevel: item.selfLevel?.trim() || null,
    }))
    .filter((item) => item.name.length > 0)
    .slice(0, MAX_LANGUAGES);

  return { headline, summary, skills, experiences, education, languages };
}

export const languageNoteInputSchema = z.object({
  targetLang: targetLangSchema,
  category: noteCategorySchema,
  pattern: z
    .string()
    .trim()
    .min(1, "Pola wajib diisi.")
    .max(NOTE_PATTERN_MAX, "Pola terlalu panjang."),
  explanationId: z
    .string()
    .trim()
    .max(NOTE_EXPLANATION_MAX)
    .nullable()
    .optional(),
});

export const updateLanguageNoteSchema = z.object({
  pattern: z
    .string()
    .trim()
    .min(1, "Pola wajib diisi.")
    .max(NOTE_PATTERN_MAX)
    .optional(),
  explanationId: z.string().trim().max(NOTE_EXPLANATION_MAX).nullable().optional(),
  isActive: z.boolean().optional(),
});

export const languageNoteQuerySchema = z.object({
  targetLang: targetLangSchema.optional(),
  activeOnly: z
    .enum(["true", "false"])
    .transform((value) => value === "true")
    .optional(),
  cursor: uuidSchema.optional(),
  limit: z.coerce.number().int().min(1).max(50).default(20),
});

export type ProfileDataInput = z.infer<typeof profileDataSchema>;
export type UpdateProfileInput = z.infer<typeof updateProfileSchema>;
