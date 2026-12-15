import { and, eq } from "drizzle-orm";

import { db } from "@/lib/db";
import { profiles } from "@/lib/db/schema";
import {
  hintGenerationSchema,
  type HintGeneration,
} from "@/lib/domain/interview";
import { buildHintUser, HINT_SYSTEM } from "@/lib/prompts/hint";
import { runStructuredJson } from "@/lib/providers/llm/gateway";
import type { HintDTO } from "@/types/interview";

/**
 * Fakta profil yang boleh dipakai untuk menyusun kerangka jawaban.
 *
 * Daftar ini adalah SATU-SATUNYA sumber kebenaran. Fakta yang tidak ada di
 * sini TIDAK BOLEH muncul di kerangka jawaban (BR-INT-004).
 */
export function buildFactsList(profile: {
  headline: string | null;
  skills: string[];
  experiences: Array<{
    role: string;
    organization: string | null;
    period: string | null;
    highlights: string[];
  }>;
}): string[] {
  const facts: string[] = [];

  if (profile.headline) facts.push(profile.headline.trim());

  for (const skill of profile.skills) {
    facts.push(`Skill: ${skill.trim()}`);
  }

  for (const experience of profile.experiences) {
    const parts = [experience.role];
    if (experience.organization) parts.push(experience.organization);
    if (experience.period) parts.push(experience.period);
    facts.push(`Pengalaman: ${parts.join(" - ")}`);
    for (const highlight of experience.highlights) {
      facts.push(`Pencapaian: ${highlight.trim()}`);
    }
  }

  return facts.filter((fact) => fact.trim().length > 0);
}

function normalize(text: string): string {
  return text.toLowerCase().replace(/\s+/g, " ").trim();
}

/** Hanya fakta yang benar-benar ada di daftar resmi yang boleh lolos. */
export function filterKnownFacts(
  facts: string[],
  known: string[],
): string[] {
  const knownNormalized = known.map(normalize);
  const seen = new Set<string>();
  const result: string[] = [];

  for (const fact of facts) {
    const normalized = normalize(fact);
    if (normalized.length === 0) continue;
    const matches = knownNormalized.some(
      (item) => item === normalized || item.includes(normalized),
    );
    if (!matches) continue;
    if (seen.has(normalized)) continue;
    seen.add(normalized);
    result.push(fact.trim());
  }

  return result;
}

export async function buildHint(params: {
  userId: string;
  profileId: string | null;
  topicTitle: string;
  topicFocus: string;
  questionText: string;
  targetLang: "en-US" | "de-DE" | "ja-JP";
}): Promise<HintDTO> {
  const profileRows = params.profileId
    ? await db
        .select()
        .from(profiles)
        .where(
          and(
            eq(profiles.id, params.profileId),
            eq(profiles.userId, params.userId),
          ),
        )
        .limit(1)
    : await db
        .select()
        .from(profiles)
        .where(eq(profiles.userId, params.userId))
        .limit(1);

  const profile = profileRows[0];
  const facts = profile
    ? buildFactsList({
        headline: profile.headline,
        skills: profile.skills ?? [],
        experiences: profile.experiences ?? [],
      })
    : [];

  try {
    const generation: HintGeneration = await runStructuredJson({
      component: "hint",
      system: HINT_SYSTEM,
      user: buildHintUser({
        targetLang: params.targetLang,
        topicTitle: params.topicTitle,
        topicFocus: params.topicFocus,
        questionText: params.questionText,
        facts,
      }),
      schema: hintGenerationSchema,
      userId: params.userId,
      isMeaningful: (data) => data.bulletPoints.length > 0,
    });

    const basedOnFacts = filterKnownFacts(generation.basedOnFacts, facts);
    const bullets = generation.bulletPoints
      .map((bullet) => bullet.trim())
      .filter((bullet) => bullet.length > 0)
      .slice(0, 6);

    return {
      bulletPoints:
        bullets.length > 0
          ? bullets
          : facts.slice(0, 3).map((fact) => `Sebutkan ${fact} secara singkat.`),
      basedOnFacts,
    };
  } catch (error) {
    console.error("[interviu] gagal menyusun kerangka jawaban", {
      reason: error instanceof Error ? error.message : "unknown",
    });

    return {
      bulletPoints: facts
        .slice(0, 3)
        .map((fact) => `Sebutkan ${fact} secara singkat.`),
      basedOnFacts: facts.slice(0, 3),
    };
  }
}
