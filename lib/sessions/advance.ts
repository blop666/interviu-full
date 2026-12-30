import { and, asc, eq } from "drizzle-orm";

import { db } from "@/lib/db";
import {
  languageNotes,
  sessions,
  turns,
  type SessionPlanPayload,
} from "@/lib/db/schema";
import {
  normalizeTone,
  questionGenerationSchema,
  SHORT_ANSWER_THRESHOLD,
  TOTAL_TURNS,
  type QuestionGeneration,
} from "@/lib/domain/interview";
import { getBriefingContent } from "@/lib/domain/briefing";
import {
  buildInterviewerUser,
  INTERVIEWER_SYSTEM,
} from "@/lib/prompts/interviewer";
import { runStructuredJson } from "@/lib/providers/llm/gateway";
import { sanitizeIndonesianText } from "@/lib/llm/sanitize";
import {
  findTurn,
  loadTurnsWithAnswers,
  type SessionRow,
  type TurnRow,
} from "@/lib/sessions/service";
import type { InterviewLevel, TargetLang } from "@/types/plan";

export type GeneratedQuestion = {
  questionText: string;
  tone: string;
  decisionNote: string;
  isFollowUp: boolean;
};

/**
 * Pertanyaan cadangan bila LLM gagal.
 *
 * WAJIB lebih dari satu varian per bahasa: kalau hanya satu teks, semua
 * giliran yang gagal dibuat memakai pertanyaan yang persis sama dan user
 * merasa pertanyaannya berulang terus-menerus. Varian dipilih berdasarkan
 * nomor giliran supaya dua giliran berurutan tidak sama.
 */
const FALLBACK_QUESTIONS: Record<TargetLang, string[]> = {
  "en-US": [
    "Could you tell me more about your experience and what you did in that project?",
    "What was your specific contribution, and what result did it produce?",
    "Which technical decision in that work was the hardest, and how did you handle it?",
    "How would you explain that experience to someone who has not seen it before?",
  ],
  "de-DE": [
    "Koennen Sie mehr ueber Ihre Erfahrung und Ihre Aufgabe in diesem Projekt erzaehlen?",
    "Was war Ihr konkreter Beitrag, und welches Ergebnis hat er gebracht?",
    "Welche technische Entscheidung war dabei am schwierigsten, und wie haben Sie damit umgegangen?",
    "Wie wuerden Sie diese Erfahrung jemandem erklaeren, der sie nicht kennt?",
  ],
  "ja-JP": [
    "そのプロジェクトでの経験と、你自身が行ったことをもう少し詳しく教えてください。",
    "あなたが担当した具体的な部分と、それがどのような成果をもたらしたか教えてください。",
    "その仕事の中で最も難しい技術的な判断は何ですか。どのように対応しましたか。",
    "その経験を知らない人に説明するとしたら、どう話しますか。",
  ],
};

/**
 * Pertanyaan cadangan bila LLM gagal. Dipakai hanya sebagai jaring
 * pengaman - alur utama tetap memakai model.
 */
export function fallbackQuestion(
  targetLang: TargetLang,
  turnNumber: number,
): GeneratedQuestion {
  const variants = FALLBACK_QUESTIONS[targetLang];
  const variant = variants[Math.abs(turnNumber - 1) % variants.length];
  return {
    questionText: variant,
    tone: "neutral",
    decisionNote:
      "Pertanyaan cadangan dipakai karena model sedang tidak tersedia. Ganti dengan pertanyaan tentang topik sesi ini.",
    isFollowUp: false,
  };
}

export async function generateQuestion(params: {
  userId: string;
  targetLang: TargetLang;
  level: InterviewLevel;
  mode: "practice" | "simulation";
  turnNumber: number;
  topicTitle: string;
  topicFocus: string;
  previousQuestion?: string | null;
  previousAnswer?: string | null;
  isFollowUp: boolean;
}): Promise<GeneratedQuestion> {
  const briefing = getBriefingContent(params.targetLang, params.level);

  const noteRows = await db
    .select({ pattern: languageNotes.pattern })
    .from(languageNotes)
    .where(
      and(
        eq(languageNotes.userId, params.userId),
        eq(languageNotes.targetLang, params.targetLang),
        eq(languageNotes.isActive, true),
      ),
    )
    .limit(3);

  try {
    const generation: QuestionGeneration = await runStructuredJson({
      component: "interviewer",
      system: INTERVIEWER_SYSTEM,
      user: buildInterviewerUser({
        targetLang: params.targetLang,
        level: params.level,
        mode: params.mode,
        turnNumber: params.turnNumber,
        totalTurns: TOTAL_TURNS,
        topicTitle: params.topicTitle,
        topicFocus: params.topicFocus,
        previousQuestion: params.previousQuestion ?? null,
        previousAnswer: params.previousAnswer ?? null,
        languageNotes: noteRows.map((row) => row.pattern),
        structureHint: briefing.structure.name,
      }),
      schema: questionGenerationSchema,
      userId: params.userId,
      isMeaningful: (data) => data.questionText.trim().length > 0,
    });

    return {
      questionText: generation.questionText.trim(),
      tone: normalizeTone(generation.tone),
      decisionNote: sanitizeIndonesianText(generation.decisionNote),
      isFollowUp: generation.isFollowUp,
    };
  } catch (error) {
    console.error("[interviu] gagal membuat pertanyaan, pakai cadangan", {
      turnNumber: params.turnNumber,
      reason: error instanceof Error ? error.message : "unknown",
    });
    return fallbackQuestion(params.targetLang, params.turnNumber);
  }
}

/**
 * Masa tenggang sebelum lazy repair boleh menjalankan pembuatan giliran.
 *
 * Setelah jawaban dikirim, pekerjaan latar (`evaluateAnswer` lalu
 * `advanceSession`) masih berjalan. Tanpa masa tenggang, `GET /state` yang
 * dipoll klien akan membuat giliran yang sama secara paralel - sehingga
 * LLM dipanggil dua kali untuk pertanyaan yang identik (biaya dobel,
 * kuota terkuras). Sesi yang baru saja diperbarui dianggap masih
 * diproses; bila pekerjaan latar benar-benar mati, perbaikan dilakukan
 * setelah masa tenggang berakhir.
 */
export const SESSION_REPAIR_GRACE_MS = 90_000;

function planTopics(plan: SessionPlanPayload | null): SessionPlanPayload["topics"] {
  return plan?.topics ?? [];
}

/**
 * Pilih topik rencana untuk giliran berikutnya.
 *
 * Topik yang sudah dipakai (lewat judul) dilewati. Bila semua topik sudah
 * dipakai, topik terakhir dipakai lagi sebagai bahan pertanyaan penutup.
 */
export function pickNextPlanTopic(
  plan: SessionPlanPayload | null,
  usedTitles: string[],
): { title: string; focus: string; weight: number } {
  const topics = planTopics(plan);
  if (topics.length === 0) {
    return {
      title: "Perkenalan dan Kesiapan",
      focus: "Perkenalan diri, pengalaman, dan kesiapan belajar.",
      weight: 0.1,
    };
  }

  const used = new Set(usedTitles);
  const next = topics.find((topic) => !used.has(topic.title));
  const chosen = next ?? topics[topics.length - 1];

  return {
    title: chosen.title,
    focus: chosen.focus,
    weight: chosen.weight,
  };
}

export type CreateTurnParams = {
  session: SessionRow;
  turnNumber: number;
  topicTitle: string;
  topicFocus: string;
  topicWeight: number;
  isFollowUp: boolean;
  question: GeneratedQuestion;
};

export async function createTurn(params: CreateTurnParams): Promise<TurnRow> {
  // `onConflictDoNothing` + baca ulang: dua proses bisa membuat giliran
  // yang sama (pekerjaan latar `after()` dan lazy repair dari
  // `GET /state`). Unique index `(session_id, turn_number)` yang
  // menentukan pemenang, dan kedua proses melihat hasil yang sama.
  const inserted = await db
    .insert(turns)
    .values({
      sessionId: params.session.id,
      turnNumber: params.turnNumber,
      topicTitle: params.topicTitle,
      topicWeight: params.topicWeight.toFixed(4),
      questionText: params.question.questionText,
      isFollowUp: params.isFollowUp,
      deliveryTone: normalizeTone(params.question.tone),
      decisionNote: params.question.decisionNote,
    })
    .onConflictDoNothing({
      target: [turns.sessionId, turns.turnNumber],
    })
    .returning();

  const row = inserted[0];
  if (row) return row;

  const existing = await findTurn(params.session.id, params.turnNumber);
  if (!existing) {
    throw new Error("Gagal menyimpan giliran.");
  }

  return existing;
}

export type AdvanceResult = {
  nextTurn: TurnRow | null;
  sessionStatus: "in_progress" | "completed";
};

/**
 * Majukan sesi setelah jawaban tersimpan.
 *
 * - Bila giliran terakhir (6) sudah dijawab -> sesi `completed`.
 * - Bila jawaban sebelumnya terlalu pendek -> giliran berikutnya adalah
 *   follow-up pada topik yang sama (BR-INT-002).
 * - Selain itu -> giliran berikutnya memakai topik rencana berikutnya.
 */
export async function advanceSession(params: {
  session: SessionRow;
  answeredTurn: TurnRow;
  answerCharCount: number;
}): Promise<AdvanceResult> {
  const { session, answeredTurn, answerCharCount } = params;
  const nextTurnNumber = answeredTurn.turnNumber + 1;

  if (nextTurnNumber > TOTAL_TURNS) {
    await db
      .update(sessions)
      .set({
        status: "completed",
        currentTurn: TOTAL_TURNS,
        lastActivityAt: new Date(),
        updatedAt: new Date(),
      })
      .where(eq(sessions.id, session.id));

    return { nextTurn: null, sessionStatus: "completed" };
  }

  // Penjaga idempotensi: bila giliran berikutnya sudah ada (mis. karena
  // lazy repair dan background job berjalan bersamaan), pakai yang ada.
  const existingNext = await findTurn(session.id, nextTurnNumber);
  if (existingNext) {
    await db
      .update(sessions)
      .set({
        status: "in_progress",
        currentTurn: nextTurnNumber,
        lastActivityAt: new Date(),
        updatedAt: new Date(),
      })
      .where(eq(sessions.id, session.id));

    return { nextTurn: existingNext, sessionStatus: "in_progress" };
  }

  const items = await loadTurnsWithAnswers(session.id);
  const usedTitles = items.map((item) => item.turn.topicTitle);

  const isFollowUp = answerCharCount < SHORT_ANSWER_THRESHOLD;

  const answeredPlanTopic = session.plan?.topics.find(
    (topic) => topic.title === answeredTurn.topicTitle,
  );

  const topic = isFollowUp
    ? {
        title: answeredTurn.topicTitle,
        focus: answeredPlanTopic?.focus ?? answeredTurn.topicTitle,
        weight: Number(answeredTurn.topicWeight),
      }
    : pickNextPlanTopic(session.plan, usedTitles);

  const question = await generateQuestion({
    userId: session.userId,
    targetLang: session.targetLang as TargetLang,
    level: session.level as InterviewLevel,
    mode: session.mode as "practice" | "simulation",
    turnNumber: nextTurnNumber,
    topicTitle: topic.title,
    topicFocus: topic.focus,
    previousQuestion: answeredTurn.questionText,
    previousAnswer:
      items.find((item) => item.turn.id === answeredTurn.id)?.answer?.answerText ??
      null,
    isFollowUp,
  });

  const created = await createTurn({
    session,
    turnNumber: nextTurnNumber,
    topicTitle: topic.title,
    topicFocus: topic.focus,
    topicWeight: topic.weight,
    isFollowUp,
    question: { ...question, isFollowUp },
  });

  await db
    .update(sessions)
    .set({
      status: "in_progress",
      currentTurn: nextTurnNumber,
      lastActivityAt: new Date(),
      updatedAt: new Date(),
    })
    .where(eq(sessions.id, session.id));

  return { nextTurn: created, sessionStatus: "in_progress" };
}

/**
 * Lazy repair: pastikan sesi `in_progress` punya pertanyaan untuk giliran
 * aktif. Dipanggil dari `GET .../state` bila proses background pernah gagal.
 */
export async function ensureSessionProgress(
  session: SessionRow,
): Promise<SessionRow> {
  if (session.status !== "in_progress") return session;

  // Pekerjaan latar masih berjalan -> jangan membuat pertanyaan yang sama.
  const ageMs = Date.now() - session.updatedAt.getTime();
  if (ageMs < SESSION_REPAIR_GRACE_MS) {
    return session;
  }

  const items = await loadTurnsWithAnswers(session.id);

  // Sesi belum punya giliran sama sekali -> buat giliran 1.
  if (items.length === 0) {
    const topic = pickNextPlanTopic(session.plan, []);
    const question = await generateQuestion({
      userId: session.userId,
      targetLang: session.targetLang as TargetLang,
      level: session.level as InterviewLevel,
      mode: session.mode as "practice" | "simulation",
      turnNumber: 1,
      topicTitle: topic.title,
      topicFocus: topic.focus,
      isFollowUp: false,
    });

    const created = await createTurn({
      session,
      turnNumber: 1,
      topicTitle: topic.title,
      topicFocus: topic.focus,
      topicWeight: topic.weight,
      isFollowUp: false,
      question,
    });

    await db
      .update(sessions)
      .set({
        currentTurn: 1,
        lastActivityAt: new Date(),
        updatedAt: new Date(),
      })
      .where(eq(sessions.id, session.id));

    return { ...session, currentTurn: created.turnNumber };
  }

  const activeTurn =
    items.find((item) => item.turn.turnNumber === session.currentTurn) ?? null;

  // Masih menunggu jawaban pengguna -> tidak ada yang perlu diperbaiki.
  if (activeTurn !== null && activeTurn.answer === null) {
    return session;
  }

  const answeredTurn =
    activeTurn?.turn ??
    items.filter((item) => item.answer !== null).slice(-1)[0]?.turn ??
    null;

  if (!answeredTurn) {
    return session;
  }

  if (answeredTurn.turnNumber >= TOTAL_TURNS) {
    await db
      .update(sessions)
      .set({
        status: "completed",
        lastActivityAt: new Date(),
        updatedAt: new Date(),
      })
      .where(eq(sessions.id, session.id));

    return { ...session, status: "completed" };
  }

  const answerCharCount =
    items.find((item) => item.turn.id === answeredTurn.id)?.answer?.charCount ?? 0;

  const advanced = await advanceSession({
    session,
    answeredTurn,
    answerCharCount,
  });

  if (!advanced.nextTurn) {
    return { ...session, status: advanced.sessionStatus };
  }

  return { ...session, currentTurn: advanced.nextTurn.turnNumber };
}

/** Daftar giliran sebuah sesi terurut. */
export async function listTurns(sessionId: string): Promise<TurnRow[]> {
  return db
    .select()
    .from(turns)
    .where(eq(turns.sessionId, sessionId))
    .orderBy(asc(turns.turnNumber));
}
