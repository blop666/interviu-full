import { and, desc, eq, isNotNull, isNull } from "drizzle-orm";

import { db } from "@/lib/db";
import {
  jobPostings,
  languageNotes,
  profiles,
  sessions,
} from "@/lib/db/schema";
import {
  buildPlanTopics,
  planGenerationSchema,
  sanitizeDecisionTrace,
  sanitizeMatchSummary,
  TOPIC_COUNT,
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

/**
 * Umur maksimum rencana yang boleh dipakai ulang.
 *
 * Rencana yang lebih tua dari ini dianggap sudah tidak mencerminkan
 * profil terbaru, jadi rencana baru dihitung ulang.
 */
const PLAN_REUSE_MAX_AGE_MS = 24 * 60 * 60 * 1000;

/**
 * Cari rencana yang masih layak dipakai ulang.
 *
 * Rencana hanya bergantung pada profil + lowongan + bahasa + level + mode.
 * Kalau semua itu sama dan profil tidak berubah sejak rencana itu dibuat,
 * rencana yang sama PUNYA JADI dipakai ulang - tanpa memanggil LLM lagi.
 *
 * Dampaknya besar untuk pengguna: sesi kedua dan seterusnya tidak lagi
 * menunggu ~13 detik (satu panggilan LLM) dan kuota 40 panggilan AI per
 * hari tidak terpakai untuk hal yang sama berulang kali.
 *
 * Syarat yang diperiksa:
 * - pemilik sesi sama (scoping `user_id`, bukan delegesi);
 * - profil, lowongan, bahasa, level, dan mode identik;
 * - profil TIDAK diubah setelah rencana itu dibuat;
 * - lowongan TIDAK diubah setelah rencana itu dibuat;
 * - umur rencana masih di bawah 24 jam.
 */
async function findReusablePlan(params: {
  userId: string;
  profileId: string | null;
  jobPostingId: string | null;
  targetLang: TargetLang;
  level: InterviewLevel;
  mode: SessionMode;
}): Promise<SessionPlanPayload | null> {
  const rows = await db
    .select({
      plan: sessions.plan,
      sessionUpdatedAt: sessions.updatedAt,
      profileUpdatedAt: profiles.updatedAt,
      jobPostingUpdatedAt: jobPostings.updatedAt,
    })
    .from(sessions)
    .leftJoin(
      profiles,
      and(eq(profiles.id, sessions.profileId), eq(profiles.userId, sessions.userId)),
    )
    .leftJoin(jobPostings, eq(jobPostings.id, sessions.jobPostingId))
    .where(
      and(
        eq(sessions.userId, params.userId),
        // Hanya sesi yang SUDAH punya rencana yang boleh dipakai ulang.
        // Tanpa filter ini, sesi yang sedang dibuat (rencana masih null)
        // selalu menjadi baris terbaru dan cache selalu miss.
        isNotNull(sessions.plan),
        params.profileId === null
          ? isNull(sessions.profileId)
          : eq(sessions.profileId, params.profileId),
        params.jobPostingId === null
          ? isNull(sessions.jobPostingId)
          : eq(sessions.jobPostingId, params.jobPostingId),
        eq(sessions.targetLang, params.targetLang),
        eq(sessions.level, params.level),
        eq(sessions.mode, params.mode),
      ),
    )
    .orderBy(desc(sessions.updatedAt))
    .limit(1);

  const row = rows[0];
  if (!row?.plan) return null;

  // Waktu penyusunan rencana: dari payload (`generatedAt`). Baris lama yang
  // belum punya penanda itu memakai `sessions.updated_at` sebagai perkiraan.
  const generatedAtMs = row.plan.generatedAt
    ? Date.parse(row.plan.generatedAt)
    : row.sessionUpdatedAt.getTime();
  if (!Number.isFinite(generatedAtMs)) return null;

  const ageMs = Date.now() - generatedAtMs;
  if (ageMs > PLAN_REUSE_MAX_AGE_MS) return null;
  // Tanggal di masa depan = jam sistem tidak sinkron -> jangan dipakai.
  if (ageMs < 0) return null;

  // Profil diubah setelah rencana dibuat -> rencana lama sudah basi.
  // `leftJoin` membuat `profileUpdatedAt` bisa null (sesi tanpa profil),
  // jadi tidak boleh diasumsikan selalu ada.
  if (row.profileUpdatedAt && row.profileUpdatedAt.getTime() > generatedAtMs) {
    return null;
  }

  // Lowongan diubah setelah rencana dibuat -> rencana lama sudah basi.
  if (row.jobPostingUpdatedAt && row.jobPostingUpdatedAt.getTime() > generatedAtMs) {
    return null;
  }

  return row.plan;
}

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
  // Rencana yang sama untuk profil/lowongan/bahasa/level/mode yang sama
  // dipakai ulang - tanpa memanggil LLM lagi (EXEC-018). Ini yang membuat
  // sesi kedua dan seterusnya langsung masuk ke ruang wawancara.
  const reusable = await findReusablePlan(params);
  if (reusable) {
    console.info("[interviu] memakai ulang rencana yang sudah ada", {
      userId: params.userId,
      generatedAt: reusable.generatedAt ?? null,
      planSource: reusable.planSource ?? "llm",
    });
    return {
      ...reusable,
      targetLang: params.targetLang,
      level: params.level,
      mode: params.mode,
      reusedAt: new Date().toISOString(),
    };
  }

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
      // Rencana harus berisi 6 topik (BR-PLAN-001). Model kadang menulis
      // hanya 1 topik lalu berhenti - kalau itu diterima, lima topik
      // sisanya diisi placeholder "Topik N" oleh `buildPlanTopics` dan
      // pengguna melihat rencana yang rusak. Perlakukan sebagai keluaran
      // tidak valid agar gateway mencoba model fallback.
      isMeaningful: (data) => data.topics.length >= TOPIC_COUNT,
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
    generatedAt: new Date().toISOString(),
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
    generatedAt: new Date().toISOString(),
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
