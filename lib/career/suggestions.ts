import {
  CAREER_DISCLAIMER_ID,
  MIN_CAREER_SUGGESTIONS,
  careerSuggestionsOutputSchema,
  collectProfileFacts,
  sanitizeCareerSuggestions,
  type ProfileFactSource,
} from "@/lib/domain/career";
import { HttpError } from "@/lib/http";
import { runStructuredJson } from "@/lib/providers/llm/gateway";
import {
  CAREER_SUGGESTIONS_SYSTEM,
  buildCareerSuggestionsUser,
} from "@/lib/prompts/career-suggestions";
import type { CareerSuggestionsDTO, CareerTargetLang } from "@/types/career";

export type CareerProfile = ProfileFactSource;

/**
 * Render profil menjadi teks terstruktur.
 *
 * Hanya fakta profil yang dipakai - tidak ada berkas, tidak ada HTML,
 * tidak ada data pengguna lain (CP-12).
 */
export function renderProfileText(profile: CareerProfile): string {
  const lines: string[] = [];

  if (profile.headline) lines.push(`Judul: ${profile.headline}`);
  if (profile.summary) lines.push(`Ringkasan: ${profile.summary}`);

  if (profile.skills.length > 0) {
    lines.push(`Keahlian: ${profile.skills.join(", ")}`);
  }

  if (profile.experiences.length > 0) {
    lines.push("Pengalaman:");
    for (const experience of profile.experiences) {
      const parts = [experience.role];
      if (experience.organization) parts.push(experience.organization);
      if (experience.period) parts.push(experience.period);
      lines.push(`- ${parts.join(" | ")}`);
      for (const highlight of experience.highlights) {
        lines.push(`  * ${highlight}`);
      }
    }
  }

  if (profile.education.length > 0) {
    lines.push("Pendidikan:");
    for (const education of profile.education) {
      const parts = [education.institution];
      if (education.degreeOrMajor) parts.push(education.degreeOrMajor);
      if (education.period) parts.push(education.period);
      lines.push(`- ${parts.join(" | ")}`);
    }
  }

  if (profile.languages.length > 0) {
    lines.push("Bahasa:");
    for (const language of profile.languages) {
      lines.push(
        `- ${language.name}${language.selfLevel ? ` (${language.selfLevel})` : ""}`,
      );
    }
  }

  return lines.join("\n");
}

/**
 * API-CAR-001 - susun saran arah karier dari fakta CV.
 *
 * Aturan penting (BR-CAR-001):
 * - hanya fakta profil yang boleh muncul sebagai `matchedFacts`;
 * - minimal 2 saran, maksimal 3;
 * - disclaimer "bukan tes bakat" selalu ikut.
 */
export async function buildCareerSuggestions(params: {
  userId: string;
  profile: CareerProfile;
  preferredLang?: CareerTargetLang | null;
}): Promise<CareerSuggestionsDTO> {
  const facts = collectProfileFacts(params.profile);
  const fallbackLang: CareerTargetLang = params.preferredLang ?? "en-US";

  const output = await runStructuredJson({
    component: "career-suggestions",
    system: CAREER_SUGGESTIONS_SYSTEM,
    user: buildCareerSuggestionsUser({
      profileText: renderProfileText(params.profile),
      factList: facts.map((fact) => fact.display),
      preferredLang: params.preferredLang ?? null,
    }),
    schema: careerSuggestionsOutputSchema,
    userId: params.userId,
    maxOutputTokens: 1200,
    isMeaningful: (data) =>
      sanitizeCareerSuggestions({
        drafts: data.suggestions,
        facts,
        fallbackLang,
      }).length >= MIN_CAREER_SUGGESTIONS,
  });

  const suggestions = sanitizeCareerSuggestions({
    drafts: output.suggestions,
    facts,
    fallbackLang,
  });

  if (suggestions.length < MIN_CAREER_SUGGESTIONS) {
    throw new HttpError(
      "EVALUATION_INVALID_OUTPUT",
      "Belum bisa menyusun saran arah karier dari CV ini. Coba lagi setelah CV diperbarui.",
    );
  }

  return {
    isEstimation: true,
    disclaimerId: CAREER_DISCLAIMER_ID,
    suggestions,
  };
}
