import { and, desc, eq } from "drizzle-orm";

import { db } from "@/lib/db";
import {
  jobPostings,
  languageNotes,
  profiles,
} from "@/lib/db/schema";
import {
  buildPlanTopics,
  planGenerationSchema,
  sanitizeDecisionTrace,
  sanitizeMatchSummary,
  type PlanGeneration,
} from "@/lib/domain/plan";
import { getBriefingContent } from "@/lib/domain/briefing";
import { HttpError } from "@/lib/http";
import {
  buildGeneratePlanUser,
  GENERATE_PLAN_SYSTEM,
} from "@/lib/prompts/generate-plan";
import { runStructuredJson } from "@/lib/providers/llm/gateway";
import type { SessionPlanPayload } from "@/lib/db/schema";
import type { SessionRow } from "@/lib/sessions/service";
import type {
  BriefingDTO,
  InterviewLevel,
  SessionPlanDTO,
  SessionMode,
  TargetLang,
} from "@/types/plan";

/** Maksimal catatan bahasa pribadi yang dipakai menyusun rencana (BR-PLAN-003). */
export const MAX_LANGUAGE_NOTES = 5;

function renderProfileText(profile: {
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
}): string {
  const lines: string[] = [];

  if (profile.headline) lines.push(`Judul: ${profile.headline}`);
  if (profile.summary) lines.push(`Ringkasan: ${profile.summary}`);
  if (profile.skills.length > 0) lines.push(`Skill: ${profile.skills.join(", ")}`);

  if (profile.experiences.length > 0) {
    lines.push("Pengalaman:");
    for (const experience of profile.experiences) {
      const parts = [experience.role];
      if (experience.organization) parts.push(experience.organization);
      if (experience.period) parts.push(experience.period);
      lines.push(`- ${parts.join(" - ")}`);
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
      lines.push(`- ${parts.join(" - ")}`);
    }
  }

  if (profile.languages.length > 0) {
    lines.push(
      `Bahasa yang dikuasai: ${profile.languages
        .map((item) =>
          item.selfLevel ? `${item.name} (${item.selfLevel})` : item.name,
        )
        .join(", ")}`,
    );
  }

  return lines.length > 0 ? lines.join("\n") : "(profil kosong)";
}

function renderJobText(job: {
  roleTitle: string;
  companyName: string | null;
  requirements: string[];
  niceToHave: string[];
}): string {
  const lines: string[] = [`Posisi: ${job.roleTitle}`];
  if (job.companyName) lines.push(`Perusahaan: ${job.companyName}`);
  if (job.requirements.length > 0) {
    lines.push(`Kebutuhan: ${job.requirements.join(", ")}`);
  }
  if (job.niceToHave.length > 0) {
    lines.push(`Nice to have: ${job.niceToHave.join(", ")}`);
  }
  return lines.join("\n");
}

export type PlanSources = {
  profileText: string;
  jobText: string | null;
  notesText: string;
};

export async function loadPlanSources(params: {
  userId: string;
  profileId: string | null;
  jobPostingId: string | null;
  targetLang: TargetLang;
}): Promise<PlanSources> {
  const profileRows = params.profileId
    ? await db
        .select()
        .from(profiles)
        .where(
          and(eq(profiles.id, params.profileId), eq(profiles.userId, params.userId)),
        )
        .limit(1)
    : await db
        .select()
        .from(profiles)
        .where(eq(profiles.userId, params.userId))
        .limit(1);

  const profile = profileRows[0];

  if (!profile) {
    throw new HttpError(
      "NOT_FOUND",
      "Profil karier belum tersedia. Isi profil terlebih dahulu sebelum membuat rencana.",
    );
  }

  let jobText: string | null = null;
  if (params.jobPostingId) {
    const jobRows = await db
      .select()
      .from(jobPostings)
      .where(
        and(
          eq(jobPostings.id, params.jobPostingId),
          eq(jobPostings.userId, params.userId),
        ),
      )
      .limit(1);

    const job = jobRows[0];
    if (!job) {
      throw new HttpError("NOT_FOUND", "Lowongan kerja tidak ditemukan.");
    }

    jobText = renderJobText({
      roleTitle: job.roleTitle,
      companyName: job.companyName,
      requirements: job.requirements ?? [],
      niceToHave: job.niceToHave ?? [],
    });
  }

  const noteRows = await db
    .select({
      category: languageNotes.category,
      pattern: languageNotes.pattern,
      explanationId: languageNotes.explanationId,
    })
    .from(languageNotes)
    .where(
      and(
        eq(languageNotes.userId, params.userId),
        eq(languageNotes.targetLang, params.targetLang),
        eq(languageNotes.isActive, true),
      ),
    )
    .orderBy(desc(languageNotes.frequency))
    .limit(MAX_LANGUAGE_NOTES);

  const notesText =
    noteRows.length > 0
      ? noteRows
          .map(
            (note) =>
              `- [${note.category}] ${note.pattern}${
                note.explanationId ? ` - ${note.explanationId}` : ""
              }`,
          )
          .join("\n")
      : "(belum ada catatan bahasa)";

  return {
    profileText: renderProfileText({
      headline: profile.headline,
      summary: profile.summary,
      skills: profile.skills ?? [],
      experiences: profile.experiences ?? [],
      education: profile.education ?? [],
      languages: profile.languages ?? [],
    }),
    jobText,
    notesText,
  };
}

/**
 * Susun rencana 6 topik lewat LLM, lalu TETAPKAN ULANG slot + bobot di kode.
 *
 * Model hanya menentukan URUTAN topik (BR-PLAN-001). Bobot selalu berasal dari
 * `TOPIC_WEIGHTS` per slot posisi, tidak pernah dari keluaran model.
 */
export async function generateSessionPlan(params: {
  userId: string;
  profileId: string | null;
  jobPostingId: string | null;
  targetLang: TargetLang;
  level: InterviewLevel;
  mode: SessionMode;
}): Promise<SessionPlanPayload> {
  const sources = await loadPlanSources({
    userId: params.userId,
    profileId: params.profileId,
    jobPostingId: params.jobPostingId,
    targetLang: params.targetLang,
  });

  let generation: PlanGeneration;

  try {
    generation = await runStructuredJson({
      component: "generate-plan",
      system: GENERATE_PLAN_SYSTEM,
      user: buildGeneratePlanUser({
        targetLang: params.targetLang,
        level: params.level,
        mode: params.mode,
        profileText: sources.profileText,
        jobText: sources.jobText,
        notesText: sources.notesText,
      }),
      schema: planGenerationSchema,
      userId: params.userId,
      // Rencana tanpa satu pun topik tidak berguna - perlakukan sebagai
      // keluaran tidak valid agar gateway mencoba model fallback.
      isMeaningful: (data) => data.topics.length > 0,
    });
  } catch (error) {
    // Jaring pengaman: penyedia LLM sesekali gagal/timeout. Demo dan
    // sesi pengguna TIDAK boleh berhenti total karena itu - pakai rencana
    // deterministik (bukan hasil model) dan catat alasannya dengan jujur.
    console.error("[interviu] rencana LLM gagal, pakai rencana cadangan", {
      userId: params.userId,
      reason: error instanceof Error ? error.message : "unknown",
    });

    return buildFallbackPlan(params);
  }

  const topics = buildPlanTopics(generation.topics);

  return {
    topics: topics.map((topic) => ({
      slot: topic.index,
      title: topic.title,
      weight: topic.weight,
      focus: topic.focus,
    })),
    matchSummary: sanitizeMatchSummary(generation.matchSummary),
    decisionTrace: sanitizeDecisionTrace(generation.decisionTrace),
    targetLang: params.targetLang,
    level: params.level,
    mode: params.mode,
    planSource: "llm",
  };
}

/**
 * Rencana cadangan deterministik.
 *
 * Dipakai HANYA bila LLM gagal dua kali (timeout / keluaran tidak valid).
 * Topiknya generik tapi jujur - tidak berisi hasil karangan model, dan
 * jejak keputusannya menyebutkan bahwa rencana disusun di kode.
 */
const FALLBACK_TOPICS: Array<{ title: string; focus: string }> = [
  {
    title: "Perkenalan Diri dan Motivasi",
    focus: "Siapa kamu, apa yang sedang kamu pelajari, dan kenapa kamu tertarik dengan posisi ini.",
  },
  {
    title: "Proyek Utama",
    focus:
      "Proyek paling relevan: peranmu, keputusan teknis, dan hasil yang bisa kamu tunjukkan.",
  },
  {
    title: "Kemampuan Teknis",
    focus:
      "Skill yang dipakai di proyek nyata, cara kamu belajar, dan batas kemampuanmu.",
  },
  {
    title: "Problem Solving",
    focus: "Contoh masalah nyata, cara mendiagnosisnya, dan trade-off yang pernah kamu ambil.",
  },
  {
    title: "Kerja Sama Tim",
    focus:
      "Cara kamu berkomunikasi, memberi feedback, dan menangani perbedaan pendapat.",
  },
  {
    title: "Penutup dan Pertanyaan",
    focus:
      "Ringkasan diri, hal yang ingin kamu tanyakan, dan pertanyaan balik untuk tim.",
  },
];

function buildFallbackPlan(
  params: {
    userId: string;
    targetLang: TargetLang;
    level: InterviewLevel;
    mode: SessionMode;
  },
): SessionPlanPayload {
  const topics = buildPlanTopics(FALLBACK_TOPICS);

  return {
    topics: topics.map((topic) => ({
      slot: topic.index,
      title: topic.title,
      weight: topic.weight,
      focus: topic.focus,
    })),
    matchSummary: sanitizeMatchSummary({
      level: "perlu konfirmasi",
      matchedSkills: [],
      gaps: [],
      note: "Rencana cadangan dipakai karena layanan AI sedang tidak tersedia. Rincian kecocokan dapat ditinjau pada sesi.",
    }),
    decisionTrace: sanitizeDecisionTrace({
      cvFactsUsed: [],
      jobRequirementsUsed: [],
      languageNotesApplied: [],
      rationaleId:
        "Rencana cadangan disusun di kode dari profil karier dan lowongan peserta karena layanan AI sedang tidak tersedia.",
    }),
    targetLang: params.targetLang,
    level: params.level,
    mode: params.mode,
    planSource: "fallback",
  };
}

export function structureHintFor(
  targetLang: TargetLang,
  level: InterviewLevel,
): string {
  return getBriefingContent(targetLang, level).structure.name;
}

export function toSessionPlanDto(
  session: SessionRow,
  plan: SessionPlanPayload,
): SessionPlanDTO {
  return {
    sessionId: session.id,
    targetLang: plan.targetLang,
    level: plan.level,
    mode: plan.mode,
    matchSummary: plan.matchSummary,
    topics: plan.topics.map((topic) => ({
      index: topic.slot,
      title: topic.title,
      weight: topic.weight,
      focus: topic.focus,
    })),
    decisionTrace: plan.decisionTrace,
    planSource: plan.planSource ?? "llm",
  };
}

export function toBriefingDto(
  session: SessionRow,
  plan: SessionPlanPayload,
): BriefingDTO {
  const content = getBriefingContent(plan.targetLang, plan.level);

  return {
    sessionId: session.id,
    targetLang: plan.targetLang,
    level: plan.level,
    mode: plan.mode,
    plan: toSessionPlanDto(session, plan),
    etiquetteTips: content.etiquetteTips.map((tip) => ({
      id: tip.id,
      title: tip.title,
      body: tip.body,
      ...(tip.example ? { example: tip.example } : {}),
      ...(tip.avoid ? { avoid: tip.avoid } : {}),
    })),
    openingPhraseExample: content.openingPhrases[0] ?? "",
    closingPhraseExample: content.closingPhrases[0] ?? "",
    structureHint: content.structure.name,
    interviewerTone: content.interviewerTone,
    expectedAnswerSeconds: content.expectedAnswerSeconds,
  };
}
