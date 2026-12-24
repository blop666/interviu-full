import { z } from "zod";

import { uuidSchema } from "@/lib/domain/document";
import { llmText, llmTextList } from "@/lib/domain/llm-output";
import { sanitizeIndonesianText } from "@/lib/llm/sanitize";
import type { CareerSuggestionItem, CareerTargetLang } from "@/types/career";

/**
 * Disclaimer wajib pada setiap hasil saran karier (BR-CAR-001).
 *
 * Saran Arah Karier adalah **perkiraan berdasarkan isi CV**, bukan tes
 * bakat, bukan tes psikologi, dan bukan assessment resmi.
 */
export const CAREER_DISCLAIMER_ID =
  "Saran ini disusun berdasarkan isi CV Anda sebagai inspirasi latihan, bukan tes bakat resmi.";

export const MIN_CAREER_SUGGESTIONS = 2;
export const MAX_CAREER_SUGGESTIONS = 3;
export const MIN_SAMPLE_JOB_SUMMARY = 30;
export const MAX_SAMPLE_JOB_SUMMARY = 500;

export const careerSuggestionsRequestSchema = z.object({
  profileId: uuidSchema,
  preferredLang: z.enum(["en-US", "de-DE", "ja-JP"]).optional(),
});

export const careerSuggestionOutputSchema = z.object({
  roleTitle: llmText(120, {
    min: 2,
    message: "Nama posisi terlalu pendek.",
  }),
  rationale: llmText(800, {
    min: 1,
    message: "Alasan wajib diisi.",
  }),
  matchedFacts: llmTextList(10, 160, {
    min: 1,
    message: "Setiap saran harus merujuk minimal satu fakta CV.",
  }),
  suggestedTargetLang: z.enum(["en-US", "de-DE", "ja-JP"]).optional(),
  sampleJobSummary: llmText(MAX_SAMPLE_JOB_SUMMARY, {
    min: MIN_SAMPLE_JOB_SUMMARY,
    message: `Ringkasan lowongan minimal ${MIN_SAMPLE_JOB_SUMMARY} karakter.`,
  }),
});

export const careerSuggestionsOutputSchema = z.object({
  suggestions: z
    .array(careerSuggestionOutputSchema)
    .min(1, "Minimal satu saran karier.")
    .transform((suggestions) => suggestions.slice(0, MAX_CAREER_SUGGESTIONS * 2)),
});

export type CareerSuggestionDraft = z.infer<
  typeof careerSuggestionOutputSchema
>;

export type CareerSuggestionsOutput = z.infer<
  typeof careerSuggestionsOutputSchema
>;

/* ------------------------------------------------------------------ *
 * Fakta profil                                                        *
 * ------------------------------------------------------------------ */

export type ProfileFact = {
  /** Teks asli dari profil (dipakai di UI). */
  display: string;
  /** Versi lowercase tanpa tanda baca untuk pencocokan. */
  normalized: string;
  tokens: string[];
};

export type ProfileFactSource = {
  headline: string | null;
  summary: string | null;
  skills: string[];
  experiences: Array<{
    role: string;
    organization: string | null;
    period: string | null;
    highlights: string[];
  }>;
  education: Array<{
    institution: string;
    degreeOrMajor: string | null;
    period: string | null;
  }>;
  languages: Array<{ name: string; selfLevel: string | null }>;
};

/** Normalisasi teks: lowercase, huruf/angka saja, spasi rapat. */
export function normalizeFact(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^\p{L}\p{N}+#.]+/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function makeFact(display: string): ProfileFact | null {
  const trimmed = display.trim();
  if (!trimmed) return null;

  const normalized = normalizeFact(trimmed);
  if (!normalized) return null;

  const tokens = normalized.split(" ").filter(Boolean);
  if (tokens.length === 0) return null;

  return { display: trimmed, normalized, tokens };
}

/**
 * Kumpulkan seluruh fakta profil menjadi daftar kanonik.
 *
 * Daftar ini adalah **satu-satunya** sumber kebenaran untuk `matchedFacts`
 * (BR-CAR-001). Model boleh memilih dari daftar ini, tapi tidak boleh
 * menambahkan fakta baru.
 */
export function collectProfileFacts(profile: ProfileFactSource): ProfileFact[] {
  const raw: string[] = [];

  if (profile.headline) raw.push(profile.headline);
  if (profile.summary) raw.push(profile.summary);

  for (const skill of profile.skills) raw.push(skill);

  for (const experience of profile.experiences) {
    raw.push(experience.role);
    if (experience.organization) raw.push(experience.organization);
    if (experience.period) raw.push(experience.period);
    for (const highlight of experience.highlights) raw.push(highlight);
  }

  for (const education of profile.education) {
    raw.push(education.institution);
    if (education.degreeOrMajor) raw.push(education.degreeOrMajor);
    if (education.period) raw.push(education.period);
  }

  for (const language of profile.languages) {
    raw.push(language.name);
    if (language.selfLevel) raw.push(language.selfLevel);
  }

  const facts: ProfileFact[] = [];
  const seen = new Set<string>();

  for (const value of raw) {
    const fact = makeFact(value);
    if (!fact) continue;
    if (seen.has(fact.normalized)) continue;
    seen.add(fact.normalized);
    facts.push(fact);
  }

  return facts;
}

/**
 * Cocokkan kutipan fakta dari model dengan fakta profil.
 *
 * Kecocokan dihitung per token (bukan substring) supaya "React" tidak
 * dianggap sama dengan "Reactive". Arah pencocokan dua-duanya: kandidat
 * boleh lebih spesifik ("React" vs "React dan TypeScript") atau lebih
 * umum ("PKL PT Contoh" vs "PT Contoh").
 */
export function matchProfileFact(
  candidate: string,
  facts: ProfileFact[],
): ProfileFact | null {
  const normalized = normalizeFact(candidate);
  if (normalized.length < 3) return null;

  const candidateTokens = normalized.split(" ").filter(Boolean);
  if (candidateTokens.length === 0) return null;

  for (const fact of facts) {
    const candidateInside = candidateTokens.every((token) =>
      fact.tokens.includes(token),
    );
    const factInside = fact.tokens.every((token) =>
      candidateTokens.includes(token),
    );

    if (candidateInside || factInside) return fact;
  }

  return null;
}

/**
 * Bersihkan keluaran model menjadi DTO final.
 *
 * Aturan:
 * - `matchedFacts` diganti **fakta asli dari profil** (bukan teks model);
 * - saran tanpa fakta yang cocok dibuang;
 * - maksimal `MAX_CAREER_SUGGESTIONS` saran;
 * - `suggestedTargetLang` fallback ke bahasa pilihan pengguna.
 */
export function sanitizeCareerSuggestions(params: {
  drafts: CareerSuggestionDraft[];
  facts: ProfileFact[];
  fallbackLang: CareerTargetLang;
  max?: number;
}): CareerSuggestionItem[] {
  const max = params.max ?? MAX_CAREER_SUGGESTIONS;
  const items: CareerSuggestionItem[] = [];

  for (const draft of params.drafts) {
    if (items.length >= max) break;

    const matchedFacts: string[] = [];
    for (const candidate of draft.matchedFacts) {
      const fact = matchProfileFact(candidate, params.facts);
      if (!fact) continue;
      if (matchedFacts.includes(fact.display)) continue;
      matchedFacts.push(fact.display);
    }

    if (matchedFacts.length === 0) continue;

    items.push({
      id: `sug_${items.length + 1}`,
      roleTitle: sanitizeIndonesianText(draft.roleTitle),
      rationaleId: sanitizeIndonesianText(draft.rationale),
      matchedFacts,
      suggestedTargetLang: draft.suggestedTargetLang ?? params.fallbackLang,
      sampleJobSummary: sanitizeIndonesianText(draft.sampleJobSummary),
    });
  }

  return items;
}
