import { after } from "next/server";

import { and, eq } from "drizzle-orm";

import { requireAuth } from "@/lib/auth/session";
import { db } from "@/lib/db";
import { answers, sessions } from "@/lib/db/schema";
import {
  submitAnswerSchema,
  turnNumberSchema,
} from "@/lib/domain/interview";
import { evaluateAnswer } from "@/lib/evaluation/runner";
import { fail, handleError, newRequestId, ok, parseJsonBody } from "@/lib/http";
import { advanceSession } from "@/lib/sessions/advance";
import { linkPronunciationToAnswer } from "@/lib/speech/pronunciation";
import {
  findAnswerByIdempotencyKey,
  findAnswerByTurn,
  findEvaluationStatusByAnswer,
  findTurn,
  getOwnedSession,
} from "@/lib/sessions/service";
import type { SubmitAnswerResponse } from "@/types/interview";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";
export const maxDuration = 60;

export async function POST(
  request: Request,
  context: { params: Promise<{ sessionId: string; turnNo: string }> },
) {
  const requestId = newRequestId();

  try {
    const user = await requireAuth({ requireConsent: true });
    const { sessionId, turnNo: rawTurnNo } = await context.params;
    const turnNo = turnNumberSchema.parse(rawTurnNo);
    const body = await parseJsonBody(request, submitAnswerSchema);

    const session = await getOwnedSession(sessionId, user.id);
    if (!session) {
      return fail("NOT_FOUND", "Sesi tidak ditemukan.", { requestId });
    }

    const turn = await findTurn(sessionId, turnNo);
    if (!turn) {
      return fail("NOT_FOUND", "Giliran tidak ditemukan.", { requestId });
    }

    // Idempotensi: key yang sama menghasilkan hasil yang sama, tanpa
    // memanggil LLM ulang dan tanpa menyimpan jawaban ganda.
    //
    // Pemeriksaan ini HARUS lebih dulu daripada pemeriksaan status sesi:
    // retry dari klien yang sama setelah sesi selesai tetap harus
    // menerima jawaban yang sama, bukan 409 (FR-INT-005).
    //
    // Dua pencarian dijalankan bersamaan supaya jalur request tidak
    // menambah satu putaran bolak-balik ke database.
    const [previousByKey, existingAnswer] = await Promise.all([
      findAnswerByIdempotencyKey(user.id, body.idempotencyKey),
      findAnswerByTurn(sessionId, turn.id),
    ]);

    if (previousByKey) {
      if (previousByKey.turnId !== turn.id) {
        return fail(
          "CONFLICT",
          "idempotencyKey sudah dipakai untuk giliran lain.",
          { requestId },
        );
      }

      const response: SubmitAnswerResponse = {
        answerId: previousByKey.id,
        turnNumber: turn.turnNumber,
        evaluationStatus: await findEvaluationStatusByAnswer(previousByKey.id),
        nextTurn: null,
        nextTurnPending: false,
        sessionStatus: session.status as SubmitAnswerResponse["sessionStatus"],
      };

      return ok(response, { requestId });
    }

    if (session.status !== "in_progress") {
      return fail(
        "SESSION_STATE_INVALID",
        "Sesi tidak sedang berjalan. Kirim jawaban hanya saat sesi aktif.",
        { requestId },
      );
    }

    if (turnNo !== session.currentTurn) {
      return fail(
        "SESSION_STATE_INVALID",
        `Giliran yang menunggu jawaban adalah giliran ${session.currentTurn}.`,
        { requestId },
      );
    }

    if (existingAnswer) {
      const response: SubmitAnswerResponse = {
        answerId: existingAnswer.id,
        turnNumber: turn.turnNumber,
        evaluationStatus: await findEvaluationStatusByAnswer(existingAnswer.id),
        nextTurn: null,
        nextTurnPending: false,
        sessionStatus: session.status as SubmitAnswerResponse["sessionStatus"],
      };
      return ok(response, { requestId });
    }

    const answerText = body.answerText.trim();

    // `onConflictDoNothing` + baca ulang: dua permintaan bersamaan dengan
    // `idempotencyKey` sama (double-click / retry paralel) tidak boleh
    // menghasilkan baris ganda maupun melempar error unique. Unique index
    // `(user_id, idempotency_key)` dan `(session_id, turn_id)` keduanya
    // ditangani di sini.
    const inserted = await db
      .insert(answers)
      .values({
        sessionId,
        turnId: turn.id,
        userId: user.id,
        answerText,
        charCount: answerText.length,
        inputMode: body.inputMode,
        idempotencyKey: body.idempotencyKey,
      })
      .onConflictDoNothing()
      .returning();

    const answer =
      inserted[0] ??
      (await findAnswerByIdempotencyKey(user.id, body.idempotencyKey)) ??
      (await findAnswerByTurn(sessionId, turn.id));

    if (!answer) {
      throw new Error("Gagal menyimpan jawaban.");
    }

    // Baris yang sudah ada (conflict) berarti permintaan kembar yang lain
    // sudah menangani giliran ini - jangan jalankan evaluasi dua kali.
    if (!inserted[0]) {
      const evaluationStatus = await findEvaluationStatusByAnswer(answer.id);
      const response: SubmitAnswerResponse = {
        answerId: answer.id,
        turnNumber: turn.turnNumber,
        evaluationStatus,
        nextTurn: null,
        nextTurnPending: false,
        sessionStatus: session.status as SubmitAnswerResponse["sessionStatus"],
      };

      return ok(response, { requestId });
    }

    // Tandai sesi sebagai "baru saja berubah". `ensureSessionProgress`
    // memakai tanda ini untuk tidak membuat giliran yang sama dua kali
    // selagi pekerjaan latar masih berjalan (BR-EVAL-007).
    await db
      .update(sessions)
      .set({ lastActivityAt: new Date(), updatedAt: new Date() })
      .where(and(eq(sessions.id, sessionId), eq(sessions.userId, user.id)));

    // Evaluasi + pembuatan giliran berikutnya berjalan DI LUAR jalur request
    // (BR-EVAL-007). Respons 201 terkirim lebih dulu.
    after(async () => {
      try {
        // Ketiganya saling bebas: penilaian jawaban, pembuatan pertanyaan
        // berikutnya, dan penautan hasil pengucapan ke baris jawaban.
        // Semuanya dijalankan bersamaan agar pekerjaan latar tidak
        // melebihi maxDuration.
        await Promise.all([
          evaluateAnswer(answer.id),
          advanceSession({
            session,
            answeredTurn: turn,
            answerCharCount: answer.charCount,
          }),
          linkPronunciationToAnswer({
            sessionId,
            turnNumber: turn.turnNumber,
            answerId: answer.id,
          }),
        ]);
      } catch (error) {
        console.error("[interviu] pekerjaan latar gagal", {
          answerId: answer.id,
          reason: error instanceof Error ? error.message : "unknown",
        });
      }
    });

    const response: SubmitAnswerResponse = {
      answerId: answer.id,
      turnNumber: turn.turnNumber,
      evaluationStatus: "pending",
      nextTurn: null,
      // Pertanyaan berikutnya dibuat oleh pekerjaan latar, jadi FE perlu
      // polling `GET /api/sessions/[id]/state` (BR-EVAL-007).
      nextTurnPending: true,
      sessionStatus: "in_progress",
    };

    return ok(response, { status: 201, requestId });
  } catch (error) {
    return handleError(error, requestId);
  }
}
