import { asc, eq } from "drizzle-orm";

import { db } from "@/lib/db";
import {
  aiRuns,
  answers,
  consents,
  corrections,
  documents,
  evaluations,
  jobPostings,
  languageNotes,
  profiles,
  pronunciationResults,
  reports,
  sessions,
  turns,
  users,
} from "@/lib/db/schema";

export type AccountExport = {
  id: string;
  email: string;
  name: string;
  role: string;
  preferredUiLang: string;
  createdAt: string;
  updatedAt: string;
};

export type UserDataExport = {
  exportedAt: string;
  account: AccountExport | null;
  consents: Array<Record<string, unknown>>;
  documents: Array<Record<string, unknown>>;
  profiles: Array<Record<string, unknown>>;
  jobPostings: Array<Record<string, unknown>>;
  languageNotes: Array<Record<string, unknown>>;
  sessions: Array<Record<string, unknown>>;
  turns: Array<Record<string, unknown>>;
  answers: Array<Record<string, unknown>>;
  evaluations: Array<Record<string, unknown>>;
  corrections: Array<Record<string, unknown>>;
  pronunciationResults: Array<Record<string, unknown>>;
  reports: Array<Record<string, unknown>>;
  aiRuns: Array<Record<string, unknown>>;
};

/**
 * Bangun bagian akun hasil ekspor.
 *
 * Fungsi murni supaya bisa diuji tanpa database. `passwordHash` **tidak
 * pernah** ikut - hanya kolom identitas yang aman.
 */
export function buildAccountExport(row: {
  id: string;
  email: string;
  name: string;
  role: string;
  preferredUiLang: string;
  createdAt: Date;
  updatedAt: Date;
}): AccountExport {
  return {
    id: row.id,
    email: row.email,
    name: row.name,
    role: row.role,
    preferredUiLang: row.preferredUiLang,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

/**
 * API-SET-005 - ekspor seluruh data milik pengguna.
 *
 * Portabilitas data: pengguna boleh mengambil salinan semua data yang
 * disimpan tentang dirinya. Yang **tidak** ikut: `password_hash`, token
 * sesi, kunci API, dan isi `ai_runs` (hanya metadata).
 *
 * Seluruh query di-scope `user_id` (atau lewat relasi ke sesi/jawaban
 * milik pengguna sendiri).
 */
export async function exportUserData(userId: string): Promise<UserDataExport> {
  const accountRows = await db
    .select({
      id: users.id,
      email: users.email,
      name: users.name,
      role: users.role,
      preferredUiLang: users.preferredUiLang,
      createdAt: users.createdAt,
      updatedAt: users.updatedAt,
    })
    .from(users)
    .where(eq(users.id, userId))
    .limit(1);

  const consentRows = await db
    .select({
      version: consents.version,
      status: consents.status,
      grantedAt: consents.grantedAt,
      revokedAt: consents.revokedAt,
      createdAt: consents.createdAt,
    })
    .from(consents)
    .where(eq(consents.userId, userId))
    .orderBy(asc(consents.createdAt));

  const documentRows = await db
    .select({
      id: documents.id,
      kind: documents.kind,
      title: documents.title,
      sourceType: documents.sourceType,
      extractedText: documents.extractedText,
      charCount: documents.charCount,
      status: documents.status,
      createdAt: documents.createdAt,
    })
    .from(documents)
    .where(eq(documents.userId, userId))
    .orderBy(asc(documents.createdAt));

  const profileRows = await db
    .select({
      id: profiles.id,
      headline: profiles.headline,
      summary: profiles.summary,
      skills: profiles.skills,
      experiences: profiles.experiences,
      education: profiles.education,
      languages: profiles.languages,
      defaultTargetLang: profiles.defaultTargetLang,
      defaultMode: profiles.defaultMode,
      isConfirmed: profiles.isConfirmed,
      createdAt: profiles.createdAt,
      updatedAt: profiles.updatedAt,
    })
    .from(profiles)
    .where(eq(profiles.userId, userId))
    .orderBy(asc(profiles.createdAt));

  const jobPostingRows = await db
    .select({
      id: jobPostings.id,
      roleTitle: jobPostings.roleTitle,
      companyName: jobPostings.companyName,
      sourceType: jobPostings.sourceType,
      rawText: jobPostings.rawText,
      requirements: jobPostings.requirements,
      niceToHave: jobPostings.niceToHave,
      status: jobPostings.status,
      createdAt: jobPostings.createdAt,
    })
    .from(jobPostings)
    .where(eq(jobPostings.userId, userId))
    .orderBy(asc(jobPostings.createdAt));

  const noteRows = await db
    .select({
      id: languageNotes.id,
      targetLang: languageNotes.targetLang,
      category: languageNotes.category,
      pattern: languageNotes.pattern,
      explanationId: languageNotes.explanationId,
      frequency: languageNotes.frequency,
      isActive: languageNotes.isActive,
      lastSeenAt: languageNotes.lastSeenAt,
      createdAt: languageNotes.createdAt,
    })
    .from(languageNotes)
    .where(eq(languageNotes.userId, userId))
    .orderBy(asc(languageNotes.createdAt));

  const sessionRows = await db
    .select({
      id: sessions.id,
      targetLang: sessions.targetLang,
      level: sessions.level,
      mode: sessions.mode,
      status: sessions.status,
      currentTurn: sessions.currentTurn,
      createdAt: sessions.createdAt,
      updatedAt: sessions.updatedAt,
    })
    .from(sessions)
    .where(eq(sessions.userId, userId))
    .orderBy(asc(sessions.createdAt));

  const turnRows = await db
    .select({
      id: turns.id,
      sessionId: turns.sessionId,
      turnNumber: turns.turnNumber,
      topicTitle: turns.topicTitle,
      questionText: turns.questionText,
      createdAt: turns.createdAt,
    })
    .from(turns)
    .innerJoin(sessions, eq(sessions.id, turns.sessionId))
    .where(eq(sessions.userId, userId))
    .orderBy(asc(turns.turnNumber));

  const answerRows = await db
    .select({
      id: answers.id,
      sessionId: answers.sessionId,
      turnId: answers.turnId,
      answerText: answers.answerText,
      inputMode: answers.inputMode,
      charCount: answers.charCount,
      createdAt: answers.createdAt,
    })
    .from(answers)
    .where(eq(answers.userId, userId))
    .orderBy(asc(answers.createdAt));

  const evaluationRows = await db
    .select({
      id: evaluations.id,
      answerId: evaluations.answerId,
      sessionId: evaluations.sessionId,
      status: evaluations.status,
      contentScore: evaluations.contentScore,
      languageScore: evaluations.languageScore,
      contentFeedback: evaluations.contentFeedback,
      createdAt: evaluations.createdAt,
    })
    .from(evaluations)
    .innerJoin(sessions, eq(sessions.id, evaluations.sessionId))
    .where(eq(sessions.userId, userId))
    .orderBy(asc(evaluations.createdAt));

  const correctionRows = await db
    .select({
      id: corrections.id,
      evaluationId: corrections.evaluationId,
      answerId: corrections.answerId,
      category: corrections.category,
      originalQuote: corrections.originalQuote,
      suggestedFix: corrections.suggestedFix,
      explanationId: corrections.explanationId,
      status: corrections.status,
      createdAt: corrections.createdAt,
    })
    .from(corrections)
    .innerJoin(answers, eq(answers.id, corrections.answerId))
    .where(eq(answers.userId, userId))
    .orderBy(asc(corrections.createdAt));

  const pronunciationRows = await db
    .select({
      id: pronunciationResults.id,
      sessionId: pronunciationResults.sessionId,
      turnNumber: pronunciationResults.turnNumber,
      targetLang: pronunciationResults.targetLang,
      provider: pronunciationResults.provider,
      overallScore: pronunciationResults.overallScore,
      accuracyScore: pronunciationResults.accuracyScore,
      fluencyScore: pronunciationResults.fluencyScore,
      completenessScore: pronunciationResults.completenessScore,
      prosodyScore: pronunciationResults.prosodyScore,
      status: pronunciationResults.status,
      prosodyStatus: pronunciationResults.prosodyStatus,
      createdAt: pronunciationResults.createdAt,
    })
    .from(pronunciationResults)
    .where(eq(pronunciationResults.userId, userId))
    .orderBy(asc(pronunciationResults.createdAt));

  const reportRows = await db
    .select({
      id: reports.id,
      sessionId: reports.sessionId,
      isPartial: reports.isPartial,
      contentScore: reports.contentScore,
      languageScore: reports.languageScore,
      overallScore: reports.overallScore,
      summaryId: reports.summaryId,
      topPriorities: reports.topPriorities,
      createdAt: reports.createdAt,
    })
    .from(reports)
    .where(eq(reports.userId, userId))
    .orderBy(asc(reports.createdAt));

  const aiRunRows = await db
    .select({
      id: aiRuns.id,
      component: aiRuns.component,
      provider: aiRuns.provider,
      model: aiRuns.model,
      tokensIn: aiRuns.tokensIn,
      tokensOut: aiRuns.tokensOut,
      latencyMs: aiRuns.latencyMs,
      status: aiRuns.status,
      errorCode: aiRuns.errorCode,
      createdAt: aiRuns.createdAt,
    })
    .from(aiRuns)
    .where(eq(aiRuns.userId, userId))
    .orderBy(asc(aiRuns.createdAt));

  const account = accountRows[0];

  return {
    exportedAt: new Date().toISOString(),
    account: account ? buildAccountExport(account) : null,
    consents: consentRows.map((row) => ({
      ...row,
      grantedAt: row.grantedAt?.toISOString() ?? null,
      revokedAt: row.revokedAt?.toISOString() ?? null,
      createdAt: row.createdAt.toISOString(),
    })),
    documents: documentRows.map((row) => ({
      ...row,
      createdAt: row.createdAt.toISOString(),
    })),
    profiles: profileRows.map((row) => ({
      ...row,
      createdAt: row.createdAt.toISOString(),
      updatedAt: row.updatedAt.toISOString(),
    })),
    jobPostings: jobPostingRows.map((row) => ({
      ...row,
      createdAt: row.createdAt.toISOString(),
    })),
    languageNotes: noteRows.map((row) => ({
      ...row,
      lastSeenAt: row.lastSeenAt.toISOString(),
      createdAt: row.createdAt.toISOString(),
    })),
    sessions: sessionRows.map((row) => ({
      ...row,
      createdAt: row.createdAt.toISOString(),
      updatedAt: row.updatedAt.toISOString(),
    })),
    turns: turnRows.map((row) => ({
      ...row,
      createdAt: row.createdAt.toISOString(),
    })),
    answers: answerRows.map((row) => ({
      ...row,
      createdAt: row.createdAt.toISOString(),
    })),
    evaluations: evaluationRows.map((row) => ({
      ...row,
      createdAt: row.createdAt.toISOString(),
    })),
    corrections: correctionRows.map((row) => ({
      ...row,
      createdAt: row.createdAt.toISOString(),
    })),
    pronunciationResults: pronunciationRows.map((row) => ({
      ...row,
      overallScore: row.overallScore === null ? null : Number(row.overallScore),
      accuracyScore:
        row.accuracyScore === null ? null : Number(row.accuracyScore),
      fluencyScore:
        row.fluencyScore === null ? null : Number(row.fluencyScore),
      completenessScore:
        row.completenessScore === null
          ? null
          : Number(row.completenessScore),
      prosodyScore:
        row.prosodyScore === null ? null : Number(row.prosodyScore),
      createdAt: row.createdAt.toISOString(),
    })),
    reports: reportRows.map((row) => ({
      ...row,
      overallScore: row.overallScore === null ? null : Number(row.overallScore),
      createdAt: row.createdAt.toISOString(),
    })),
    aiRuns: aiRunRows.map((row) => ({
      ...row,
      createdAt: row.createdAt.toISOString(),
    })),
  };
}
