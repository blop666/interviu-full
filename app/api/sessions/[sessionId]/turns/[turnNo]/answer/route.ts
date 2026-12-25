import { after } from "next/server";
import { eq } from "drizzle-orm";

import { requireAuth } from "@/lib/auth/session";
import { db } from "@/lib/db";
import { sessions } from "@/lib/db/schema";
import {
  submitAnswerSchema,
  turnNumberSchema,
  TOTAL_TURNS,
} from "@/lib/domain/interview";
import { evaluateAnswer } from "@/lib/evaluation/runner";
import { fail, handleError, newRequestId, ok, parseJsonBody } from "@/lib/http";
import { advanceSession } from "@/lib/sessions/advance";
import { linkPronunciationToAnswer } from "@/lib/speech/pronunciation";
import {
  findEvaluationStatusByAnswer,
  insertAnswerAndTouchSession,
  loadExistingAnswers,
  loadOwnedSessionWithTurn,
  isValidSessionId,
} from "@/lib/sessions/service";
import type { SubmitAnswerResponse } from "@/types/interview";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";
/**
 * 120 detik (batas Hobby Vercel = 300 detik).
 *
 * Jawaban ditulis dalam 3 round-trip (1,3-3,4 detik di dev), tapi routes
 * sekelas ini juga dipakai saat penyedia LLM sedang lambat.
 */
export const maxDuration = 120;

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

    if (!isValidSessionId(sessionId)) {
      return fail("NOT_FOUND", "Sesi tidak ditemukan.", { requestId });
    }

    // Dua query SEJAJAR (satu round-trip): sesi + giliran, dan jawaban lama.
    const [owned, existing] = await Promise.all([
      loadOwnedSessionWithTurn(sessionId, user.id, turnNo),
      loadExistingAnswers(user.id, sessionId, turnNo, body.idempotencyKey),
    ]);

    if (!owned) {
      return fail("NOT_FOUND", "Sesi tidak ditemukan.", { requestId });
    }

    const { session, turn } = owned;
    if (!turn) {
      return fail("NOT_FOUND", "Giliran tidak ditemukan.", { requestId });
    }

    // Idempotensi: key yang sama menghasilkan hasil yang sama, tanpa
    // memanggil LLM ulang dan tanpa menyimpan jawaban ganda.
    //
    // Pemeriksaan ini HARUS lebih dulu daripada pemeriksaan status sesi:
    // retry dari klien yang sama setelah sesi selesai tetap harus
    // menerima jawaban yang sama, bukan 409 (FR-INT-005).
    const previousByKey = existing.byKey;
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

    if (existing.byTurn) {
      const response: SubmitAnswerResponse = {
        answerId: existing.byTurn.id,
        turnNumber: turn.turnNumber,
        evaluationStatus: await findEvaluationStatusByAnswer(existing.byTurn.id),
        nextTurn: null,
        nextTurnPending: false,
        sessionStatus: session.status as SubmitAnswerResponse["sessionStatus"],
      };
      return ok(response, { requestId });
    }

    const answerText = body.answerText.trim();

    // Simpan jawaban + sentuh sesi dalam SATU round-trip (CTE).
    // `on conflict do nothing` menjaga agar dua permintaan bersamaan dengan
    // `idempotencyKey` sama (double-click / retry paralel) tidak boleh
    // menghasilkan baris ganda maupun melempar error unique. Unique index
    // `(user_id, idempotency_key)` dan `(session_id, turn_id)` keduanya
    // ditangani di sini.
    const inserted = await insertAnswerAndTouchSession({
      sessionId,
      turnId: turn.id,
      userId: user.id,
      answerText,
      inputMode: body.inputMode,
      idempotencyKey: body.idempotencyKey,
    });

    // Baris yang sudah ada (conflict) berarti permintaan kembar yang lain
    // sudah menangani giliran ini - jangan jalankan evaluasi dua kali.
    if (!inserted.answer) {
      const fallback = await loadExistingAnswers(
        user.id,
        sessionId,
        turnNo,
        body.idempotencyKey,
      );
      const answer = fallback.byKey ?? fallback.byTurn;

      if (!answer) {
        throw new Error("Gagal menyimpan jawaban.");
      }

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

    const answer = inserted.answer;
    const isLastTurn = turn.turnNumber >= TOTAL_TURNS;

    if (isLastTurn) {
      await db
        .update(sessions)
        .set({
          status: "completed",
          currentTurn: TOTAL_TURNS,
          lastActivityAt: new Date(),
          updatedAt: new Date(),
        })
        .where(eq(sessions.id, sessionId));
    }

    // Evaluasi + pembuatan giliran berikutnya berjalan DI LUAR jalur request
    // (BR-EVAL-007). Respons 201 terkirim lebih dulu.
    after(async () => {
      // Ketiganya saling bebas: penilaian jawaban, pembuatan pertanyaan
      // berikutnya, dan penautan hasil pengucapan ke baris jawaban.
      // Menggunakan Promise.allSettled agar kegagalan evaluasi tidak
      // menggagalkan pembuatan pertanyaan berikutnya (BR-EVAL-007).
      const tasks: Promise<unknown>[] = [
        evaluateAnswer(answer.id),
        linkPronunciationToAnswer({
          sessionId,
          turnNumber: turn.turnNumber,
          answerId: answer.id,
        }),
      ];

      if (!isLastTurn) {
        tasks.push(
          advanceSession({
            session,
            answeredTurn: turn,
            answerCharCount: answer.charCount,
          }),
        );
      }

      const results = await Promise.allSettled(tasks);

      for (const res of results) {
        if (res.status === "rejected") {
          console.error("[interviu] pekerjaan latar gagal", {
            answerId: answer.id,
            reason:
              res.reason instanceof Error
                ? res.reason.message
                : String(res.reason),
          });
        }
      }
    });

    const response: SubmitAnswerResponse = {
      answerId: answer.id,
      turnNumber: turn.turnNumber,
      evaluationStatus: "pending",
      nextTurn: null,
      // Pertanyaan berikutnya dibuat oleh pekerjaan latar untuk turn 1-5;
      // Pada turn terakhir (6), sesi langsung rampung (tidak ada giliran lanjutan).
      nextTurnPending: !isLastTurn,
      sessionStatus: isLastTurn ? "completed" : "in_progress",
    };

    return ok(response, { status: 201, requestId });
  } catch (error) {
    return handleError(error, requestId);
  }
}
