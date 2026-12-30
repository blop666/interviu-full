import { and, asc, eq, inArray } from "drizzle-orm";
import { z } from "zod";

import { db } from "@/lib/db";
import { env } from "@/lib/env";
import {
  answers as answersTable,
  corrections,
  evaluations,
  languageNotes,
  pronunciationResults,
  reports,
  turns,
} from "@/lib/db/schema";
import { llmText, llmTextList } from "@/lib/domain/llm-output";
import { toEvaluationDto } from "@/lib/evaluation/dto";
import { HttpError } from "@/lib/http";
import {
  buildGenerateReportUser,
  GENERATE_REPORT_SYSTEM,
} from "@/lib/prompts/generate-report";
import { runStructuredJson } from "@/lib/providers/llm/gateway";
import {
  sanitizeIndonesianArray,
  sanitizeIndonesianText,
} from "@/lib/llm/sanitize";
import {
  combineScores,
  computeWeightedSessionScore,
} from "@/lib/scoring/calculator";
import { getOwnedSession, type SessionRow } from "@/lib/sessions/service";
import type {
  InterviewLevel,
  SessionMode,
  SessionStatus,
  TargetLang,
} from "@/types/plan";
import type {
  PronunciationCardDTO,
  PronunciationWordDTO,
  ReportDTO,
  TurnPronunciationDTO,
  TurnReviewDTO,
} from "@/types/report";

export const MAX_PRIORITY_WORDS = 5;

type TurnBundle = {
  turn: typeof turns.$inferSelect;
  answer: typeof answersTable.$inferSelect | null;
  evaluation: typeof evaluations.$inferSelect | null;
  corrections: (typeof corrections.$inferSelect)[];
  pronunciation: typeof pronunciationResults.$inferSelect | null;
};

export async function loadReportBundles(
  sessionId: string,
): Promise<TurnBundle[]> {
  const turnRows = await db
    .select()
    .from(turns)
    .where(eq(turns.sessionId, sessionId))
    .orderBy(asc(turns.turnNumber));

  if (turnRows.length === 0) return [];

  const answerRows = await db
    .select()
    .from(answersTable)
    .where(eq(answersTable.sessionId, sessionId));

  const evaluationRows = await db
    .select()
    .from(evaluations)
    .where(eq(evaluations.sessionId, sessionId));

  const correctionRows = await db
    .select()
    .from(corrections)
    .where(
      inArray(
        corrections.answerId,
        answerRows.length > 0
          ? answerRows.map((row) => row.id)
          : ["00000000-0000-0000-0000-000000000000"],
      ),
    );

  const pronunciationRows = await db
    .select()
    .from(pronunciationResults)
    .where(
      inArray(
        pronunciationResults.answerId,
        answerRows.length > 0
          ? answerRows.map((row) => row.id)
          : ["00000000-0000-0000-0000-000000000000"],
      ),
    );

  const answerByTurnId = new Map(answerRows.map((row) => [row.turnId, row]));
  const evaluationByAnswerId = new Map(
    evaluationRows.map((row) => [row.answerId, row]),
  );
  const correctionsByAnswerId = new Map<string, (typeof corrections.$inferSelect)[]>();
  for (const correction of correctionRows) {
    const list = correctionsByAnswerId.get(correction.answerId) ?? [];
    list.push(correction);
    correctionsByAnswerId.set(correction.answerId, list);
  }
  const pronunciationByAnswerId = new Map(
    pronunciationRows.map((row) => [row.answerId, row]),
  );

  return turnRows.map((turn) => {
    const answer = answerByTurnId.get(turn.id) ?? null;
    return {
      turn,
      answer,
      evaluation: answer ? (evaluationByAnswerId.get(answer.id) ?? null) : null,
      corrections: answer ? (correctionsByAnswerId.get(answer.id) ?? []) : [],
      pronunciation: answer ? (pronunciationByAnswerId.get(answer.id) ?? null) : null,
    };
  });
}

function toPronunciationWords(
  row: typeof pronunciationResults.$inferSelect | null,
): PronunciationWordDTO[] {
  if (!row) return [];
  return (row.words ?? []).map((word) => ({
    word: word.word,
    accuracyScore: Math.round(word.score),
    status: word.score >= 80 ? ("good" as const) : ("needs_practice" as const),
  }));
}

function toTurnPronunciation(
  row: typeof pronunciationResults.$inferSelect | null,
): TurnPronunciationDTO | null {
  if (!row) return null;

  return {
    available: (row.words ?? []).length > 0,
    prosodyStatus:
      row.status === "available" ? "available" : "not_available",
    words: toPronunciationWords(row),
  };
}

/** Kartu pengucapan: maksimal 5 kata dengan skor terendah. */
export function buildPronunciationCard(
  bundles: TurnBundle[],
): PronunciationCardDTO {
  const best = new Map<string, PronunciationWordDTO>();

  for (const bundle of bundles) {
    for (const word of toPronunciationWords(bundle.pronunciation)) {
      const existing = best.get(word.word);
      if (!existing || word.accuracyScore < existing.accuracyScore) {
        best.set(word.word, word);
      }
    }
  }

  const priorityWords = [...best.values()]
    .sort((a, b) => a.accuracyScore - b.accuracyScore)
    .slice(0, MAX_PRIORITY_WORDS);

  const noteId =
    priorityWords.length > 0
      ? `Fokuskan latihan pada kata: ${priorityWords
          .map((word) => word.word)
          .join(", ")}.`
      : "";

  return {
    available: priorityWords.length > 0,
    priorityWords,
    noteId,
  };
}

export function toTurnReviews(bundles: TurnBundle[]): TurnReviewDTO[] {
  return bundles
    .filter((bundle) => bundle.answer !== null)
    .map((bundle) => ({
      turnNumber: bundle.turn.turnNumber,
      topicTitle: bundle.turn.topicTitle,
      questionText: bundle.turn.questionText,
      answerText: bundle.answer?.answerText ?? "",
      inputMode: (bundle.answer?.inputMode ?? "text") as "text" | "voice",
      evaluation:
        bundle.evaluation === null
          ? null
          : toEvaluationDto(bundle.evaluation, bundle.corrections),
      pronunciation: toTurnPronunciation(bundle.pronunciation),
   }));
}

const reportGenerationSchema = z.object({
  summaryId: llmText(600, {
    min: 1,
    message: "Ringkasan laporan wajib diisi.",
  }),
  topPriorities: llmTextList(5, 240, {
    min: 1,
    message: "Minimal satu prioritas perbaikan.",
  }).default([]),
});

type ReportRow = typeof reports.$inferSelect;

function computeSessionScores(bundles: TurnBundle[]): {
  contentScore: number;
  languageScore: number;
  turnsEvaluated: number;
  verifiedCorrectionsCount: number;
  droppedCorrectionsCount: number;
} {
  const contentEntries: { score: number; weight: number }[] = [];
  const languageEntries: { score: number; weight: number }[] = [];
  let verifiedCorrectionsCount = 0;
  let droppedCorrectionsCount = 0;
  let turnsEvaluated = 0;

  for (const bundle of bundles) {
    const evaluation = bundle.evaluation;
    if (!bundle.answer || !evaluation || evaluation.status !== "ready") continue;

    const weight = Number(bundle.turn.topicWeight);
    turnsEvaluated += 1;

    if (evaluation.contentScore !== null) {
      contentEntries.push({ score: evaluation.contentScore, weight });
    }
    if (evaluation.languageScore !== null) {
      languageEntries.push({ score: evaluation.languageScore, weight });
    }

    for (const correction of bundle.corrections) {
      if (correction.status === "verified") verifiedCorrectionsCount += 1;
      if (correction.status === "dropped") droppedCorrectionsCount += 1;
    }
  }

  return {
    contentScore: computeWeightedSessionScore(contentEntries),
    languageScore: computeWeightedSessionScore(languageEntries),
    turnsEvaluated,
    verifiedCorrectionsCount,
    droppedCorrectionsCount,
  };
}

async function upsertLanguageNotes(params: {
  userId: string;
  targetLang: TargetLang;
  bundles: TurnBundle[];
}): Promise<number> {
  let updated = 0;

  for (const bundle of params.bundles) {
    for (const correction of bundle.corrections) {
      if (correction.status !== "verified") continue;

      const existing = await db
        .select({ id: languageNotes.id, frequency: languageNotes.frequency })
        .from(languageNotes)
        .where(
          and(
            eq(languageNotes.userId, params.userId),
            eq(languageNotes.targetLang, params.targetLang),
            eq(languageNotes.category, correction.category),
            eq(languageNotes.pattern, correction.originalQuote),
          ),
        )
        .limit(1);

      if (existing[0]) {
        await db
          .update(languageNotes)
          .set({
            frequency: existing[0].frequency + 1,
            explanationId: correction.explanationId,
            lastSeenAt: new Date(),
            updatedAt: new Date(),
          })
          .where(eq(languageNotes.id, existing[0].id));
      } else {
        await db.insert(languageNotes).values({
          userId: params.userId,
          targetLang: params.targetLang,
          category: correction.category,
          pattern: correction.originalQuote,
          explanationId: correction.explanationId,
          frequency: 1,
          isActive: true,
          lastSeenAt: new Date(),
        });
      }

      updated += 1;
    }
  }

  return updated;
}

function toReportDto(params: {
  session: SessionRow;
  report: ReportRow;
  bundles: TurnBundle[];
  isPartial: boolean;
  notesUpdatedCount: number;
}): ReportDTO {
  const { session, report, bundles } = params;

  return {
    sessionId: session.id,
    status: session.status as SessionStatus,
    isPartial: report.isPartial,
    isEstimation: true,
    targetLang: session.targetLang as TargetLang,
    mode: session.mode as SessionMode,
    level: session.level as InterviewLevel,
    contentScore: report.contentScore ?? 0,
    languageScore: report.languageScore ?? 0,
    overallScore: Number(report.overallScore ?? 0),
    summaryId: report.summaryId ?? "",
    topPriorities: report.topPriorities ?? [],
    pronunciationCard: buildPronunciationCard(bundles),
    decisionTrace: report.decisionTrace,
    turnsReview: toTurnReviews(bundles),
    createdAt: report.createdAt.toISOString(),
  };
}

const inFlightReports = new Map<string, Promise<ReportDTO>>();

function countVerifiedCorrections(bundles: TurnBundle[]): number {
  let count = 0;
  for (const bundle of bundles) {
    for (const correction of bundle.corrections) {
      if (correction.status === "verified") {
        count += 1;
      }
    }
  }
  return count;
}

/**
 * Susun laporan sesi (idempotent & race-safe).
 *
 * Panggilan kedua dan seterusnya TIDAK memanggil LLM lagi - baris `reports`
 * yang sudah ada langsung dikembalikan (FR-REP-BE-001).
 */
export async function buildReport(params: {
  sessionId: string;
  userId: string;
}): Promise<ReportDTO> {
  const key = `${params.userId}:${params.sessionId}`;
  const active = inFlightReports.get(key);
  if (active) return active;

  const promise = buildReportInternal(params).finally(() => {
    if (inFlightReports.get(key) === promise) {
      inFlightReports.delete(key);
    }
  });

  inFlightReports.set(key, promise);
  return promise;
}

async function buildReportInternal(params: {
  sessionId: string;
  userId: string;
}): Promise<ReportDTO> {
  const session = await getOwnedSession(params.sessionId, params.userId);

  if (!session) {
    throw new HttpError("NOT_FOUND", "Sesi tidak ditemukan.");
  }

  const existing = await db
    .select()
    .from(reports)
    .where(eq(reports.sessionId, session.id))
    .limit(1);

  const saved = existing[0];
  if (saved) {
    const bundles = await loadReportBundles(session.id);
    return toReportDto({
      session,
      report: saved,
      bundles,
      isPartial: saved.isPartial,
      notesUpdatedCount: saved.decisionTrace.notesUpdatedCount,
    });
  }

  if (session.status !== "completed" && session.status !== "partial") {
    throw new HttpError(
      "SESSION_STATE_INVALID",
      "Laporan hanya bisa dibuat setelah sesi selesai atau dihentikan.",
    );
  }

  const bundles = await loadReportBundles(session.id);

  const scores = computeSessionScores(bundles);
  const isPartial = session.status === "partial";

  const promptTurns = bundles
    .filter((bundle) => bundle.answer !== null)
    .map((bundle) => ({
      turnNumber: bundle.turn.turnNumber,
      topicTitle: bundle.turn.topicTitle,
      questionText: bundle.turn.questionText,
      answerText: bundle.answer?.answerText ?? "",
      contentScore: bundle.evaluation?.contentScore ?? null,
      languageScore: bundle.evaluation?.languageScore ?? null,
      contentFeedback: bundle.evaluation?.contentFeedback ?? null,
      verifiedCorrections: bundle.corrections
        .filter((correction) => correction.status === "verified")
        .map((correction) => ({
          category: correction.category,
          originalQuote: correction.originalQuote,
          suggestedFix: correction.suggestedFix,
          explanationId: correction.explanationId,
        })),
    }));

  let summaryId = "";
  let topPriorities: string[] = [];

  try {
    const generation = await runStructuredJson({
      component: "generate-report",
      system: GENERATE_REPORT_SYSTEM,
      user: buildGenerateReportUser({
        targetLang: session.targetLang as TargetLang,
        mode: session.mode as SessionMode,
        isPartial,
        turns: promptTurns,
        contentScore: scores.contentScore,
        languageScore: scores.languageScore,
      }),
      schema: reportGenerationSchema,
      // Ringkasan + maksimal lima prioritas tidak membutuhkan keluaran
      // panjang. Batas ini mengurangi waktu generasi tanpa menyentuh skor.
      maxOutputTokens: 900,
      userId: params.userId,
      sessionId: session.id,
      isMeaningful: (data) => data.summaryId.trim().length > 0,
    });
    summaryId = sanitizeIndonesianText(generation.summaryId);
    topPriorities = sanitizeIndonesianArray(generation.topPriorities).slice(0, 5);
  } catch (error) {
    if (env.DEMO_ONLY) {
      throw error;
    }
    // Fallback deterministik berbasis skor bila LLM gateway gagal/kuota habis.
    // Skor dihitung murni di kode, sehingga laporan tetap valid dan tidak menghasilkan HTTP 502.
    const langLabel =
      session.targetLang === "ja-JP"
        ? "Jepang"
        : session.targetLang === "de-DE"
          ? "Jerman"
          : "Inggris";

    const overall = combineScores(scores.contentScore, scores.languageScore);
    const perfDesc =
      overall >= 80
        ? "sangat baik dan menunjukkan kesiapan wawancara kerja yang solid"
        : overall >= 60
          ? "cukup baik dengan beberapa aspek yang dapat diasah lebih mendalam"
          : "memerlukan latihan terfokus pada penguasaan kosakata dan struktur kalimat";

    summaryId = `Latihan wawancara kerja dalam bahasa ${langLabel} telah selesai dievaluasi. Performa Anda ${perfDesc}, dengan skor isi ${scores.contentScore}/100 dan kemampuan bahasa ${scores.languageScore}/100. Simak rincian per giliran untuk meninjau masukan spesifik.`;

    const priorities: string[] = [];
    if (scores.languageScore < 70) {
      priorities.push("Perhatikan struktur kalimat dan pilihan kosakata profesional saat menyampaikan jawaban.");
    }
    if (scores.contentScore < 70) {
      priorities.push("Gunakan metode STAR (Situation, Task, Action, Result) untuk menjelaskan pengalaman dengan lebih konkret.");
    }
    if (scores.verifiedCorrectionsCount > 0) {
      priorities.push("Tinjau koreksi tata bahasa pada ulasan per giliran untuk menghindari pengulangan kekeliruan serupa.");
    }
    if (priorities.length === 0) {
      priorities.push("Pertahankan kelancaran dan perbanyak variasi ungkapan profesional untuk pertanyaan teknis.");
      priorities.push("Latih artikulasi dan jeda alami agar penyampaian terdengar semakin percaya diri.");
    }
    topPriorities = priorities.slice(0, 3);
  }

  const notesUpdatedCount = countVerifiedCorrections(bundles);
  const overallScore = combineScores(scores.contentScore, scores.languageScore);

  const inserted = await db
    .insert(reports)
    .values({
      sessionId: session.id,
      userId: params.userId,
      isPartial,
      contentScore: scores.contentScore,
      languageScore: scores.languageScore,
      overallScore: overallScore.toFixed(2),
      summaryId,
      topPriorities,
      decisionTrace: {
        turnsEvaluated: scores.turnsEvaluated,
        verifiedCorrectionsCount: scores.verifiedCorrectionsCount,
        droppedCorrectionsCount: scores.droppedCorrectionsCount,
        notesUpdatedCount,
      },
    })
    .onConflictDoNothing({ target: reports.sessionId })
    .returning();

  let row = inserted[0];
  if (row) {
    await upsertLanguageNotes({
      userId: params.userId,
      targetLang: session.targetLang as TargetLang,
      bundles,
    });
  } else {
    const winner = await db
      .select()
      .from(reports)
      .where(eq(reports.sessionId, session.id))
      .limit(1);
    row = winner[0];
  }

  if (!row) {
    throw new HttpError("INTERNAL_ERROR", "Gagal menyimpan laporan.");
  }

  return toReportDto({
    session,
    report: row,
    bundles,
    isPartial: row.isPartial,
    notesUpdatedCount: row.decisionTrace.notesUpdatedCount,
  });
}
