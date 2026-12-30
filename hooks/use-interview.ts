"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { isTerminalReportError } from "@/hooks/use-report";
import { apiRequest, USE_STUB_BE } from "@/lib/api-client";
import { queryKeys } from "@/lib/query-keys";
import type {
  AnswerHintDTO,
  InterviewStateDTO,
  InterviewTurnDTO,
  StopSessionResponse,
  SubmitAnswerRequest,
  SubmitAnswerResponse,
  ReviseAnswerResponse,
} from "@/types/interview";
import type { SessionStatus } from "@/types/plan";

/** Jeda antar polling giliran berikutnya (ms). */
const NEXT_TURN_POLL_MS = 1200;
/** Batas tunggu giliran berikutnya: ~72 detik (cukup untuk kerja latar BE). */
const NEXT_TURN_MAX_ATTEMPTS = 60;
const REPORT_READY_MAX_ATTEMPTS = 50;

/**
 * Tunggu giliran berikutnya siap (BR-EVAL-007).
 *
 * Backend membalas 201 lebih dulu lalu membuat pertanyaan berikutnya di
 * pekerjaan latar, jadi FE harus polling `GET /api/sessions/[id]/state`
 * sampai giliran baru muncul. Mengembalikan state terbaru; `null` bila
 * batas tunggu habis.
 */
export async function waitForNextTurn(
  sessionId: string,
  nextTurnNumber: number,
  onAttempt?: (attempt: number) => void,
): Promise<InterviewStateDTO | null> {
  for (let attempt = 0; attempt < NEXT_TURN_MAX_ATTEMPTS; attempt++) {
    const delay =
      attempt === 0 ? 800 : attempt < 3 ? 1000 : NEXT_TURN_POLL_MS;
    await new Promise((resolve) => setTimeout(resolve, delay));
    onAttempt?.(attempt + 1);

    try {
      const state = await apiRequest<InterviewStateDTO>(
        `/api/sessions/${sessionId}/state`,
      );

      if (state.turns.some((t) => t.turnNumber === nextTurnNumber)) {
        return state;
      }

      if (
        state.status === "completed" ||
        state.status === "partial" ||
        state.status === "abandoned"
      ) {
        return state;
      }
    } catch {
      // Gagal sementara (jaringan / sesi belum siap): coba lagi.
    }
  }

  return null;
}

/**
 * A replayed/idempotent answer response may omit `nextTurnPending` even while
 * the background job that advances the session is still running. The turn
 * number is the reliable signal that a non-final answer still needs resolving.
 */
export function shouldWaitForNextTurn(
  response: Pick<SubmitAnswerResponse, "nextTurn" | "nextTurnPending" | "turnNumber">,
  totalTurns: number,
): boolean {
  return !response.nextTurn && response.turnNumber < totalTurns;
}

/**
 * Wait until background evaluation has caught up with the final answer.
 * The session endpoint intentionally returns before evaluation/report work;
 * this keeps the completion dialog honest instead of navigating into a blank
 * report immediately.
 */
export async function waitForReportReady(
  sessionId: string,
  totalTurns: number,
  onAttempt?: (attempt: number) => void,
): Promise<boolean> {
  for (let attempt = 0; attempt < REPORT_READY_MAX_ATTEMPTS; attempt++) {
    await new Promise((resolve) => setTimeout(resolve, attempt === 0 ? 700 : 1200));
    onAttempt?.(attempt + 1);

    try {
      const state = await apiRequest<InterviewStateDTO>(
        `/api/sessions/${sessionId}/state`,
      );
      const answered = state.turns.filter((turn) => turn.answer);
      const evaluationsSettled = answered.every(
        (turn) =>
          turn.answer?.evaluationStatus === "ready" ||
          turn.answer?.evaluationStatus === "failed",
      );

      const sessionFinished =
        (state.status === "completed" && answered.length >= totalTurns) ||
        (state.status === "partial" && answered.length > 0);

      if (sessionFinished && evaluationsSettled) {
        // Trigger the idempotent report builder only after all available
        // evaluations settle; otherwise a partial report could be persisted
        // with temporary zero scores.
        try {
          await apiRequest(`/api/sessions/${sessionId}/report`);
          return true;
        } catch (error) {
          if (isTerminalReportError(error)) return false;
          // Report generation can still be finishing; keep polling state.
        }
      }
      if (state.status === "abandoned") return false;
    } catch (error) {
      if (isTerminalReportError(error)) return false;
      // Temporary network/provider delay; keep the completion UI visible.
    }
  }

  return false;
}

const STUB_QUESTIONS = [
  {
    topicTitle: "Perkenalan & Motivasi",
    questionText: "Could you briefly introduce yourself and tell us why you applied for this role?",
    tone: "warm" as const,
    decisionNote: "Memulai dengan perkenalan ringan sesuai bobot topik 1 (10%).",
  },
  {
    topicTitle: "Proyek Teknis Utama",
    questionText: "Tell me about the React dashboard project you built during your internship.",
    tone: "probing" as const,
    decisionNote: "Menggali fakta CV PKL PT Contoh Digital pada topik bobot 20%.",
  },
  {
    topicTitle: "Pemecahan Masalah",
    questionText: "What was a difficult UI bug you encountered and how did you solve it?",
    tone: "probing" as const,
    decisionNote: "Menguji proses debugging pada komponen frontend.",
  },
  {
    topicTitle: "Kolaborasi Tim",
    questionText: "How did you coordinate with designers or teammates during your project?",
    tone: "neutral" as const,
    decisionNote: "Menilai komunikasi kerja tim sesuai bobot topik 4 (20%).",
  },
  {
    topicTitle: "Adaptasi & Belajar",
    questionText: "How do you usually learn a new tool or library quickly?",
    tone: "neutral" as const,
    decisionNote: "Mengukur kesiapan belajar mandiri untuk posisi magang.",
  },
  {
    topicTitle: "Pertanyaan Penutup",
    questionText: "Before we wrap up, do you have any questions for our team?",
    tone: "closing" as const,
    decisionNote: "Penutup wawancara untuk melihat antusiasme dan etika penutup.",
  },
];

let stubInterviewState: InterviewStateDTO = {
  sessionId: "stub-session-001",
  status: "in_progress",
  mode: "practice",
  targetLang: "en-US",
  level: "intermediate",
  currentTurn: 1,
  totalTurns: 6,
  turns: [
    {
      id: "turn-1",
      turnNumber: 1,
      topicTitle: STUB_QUESTIONS[0].topicTitle,
      questionText: STUB_QUESTIONS[0].questionText,
      isFollowUp: false,
      delivery: { tone: STUB_QUESTIONS[0].tone },
      decisionNote: STUB_QUESTIONS[0].decisionNote,
      answer: null,
    },
  ],
};

export function useInterviewState(sessionId: string) {
  return useQuery({
    queryKey: queryKeys.turns(sessionId),
    enabled: Boolean(sessionId),
    staleTime: 10_000,
    queryFn: async () => {
      if (USE_STUB_BE) {
        return { ...stubInterviewState, sessionId };
      }
      return apiRequest<InterviewStateDTO>(`/api/sessions/${sessionId}/state`);
    },
  });
}

export function useStartInterview(sessionId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      if (USE_STUB_BE) return { ...stubInterviewState, sessionId };
      return apiRequest<InterviewStateDTO>(`/api/sessions/${sessionId}/start`, {
        method: "POST",
      });
    },
    onSuccess: (data) => {
      queryClient.setQueryData(queryKeys.turns(sessionId), data);
    },
  });
}

export function useSubmitAnswer(sessionId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: { turnNo: number; body: SubmitAnswerRequest }) => {
      if (USE_STUB_BE) {
        const answerId = `ans-${input.turnNo}-${Date.now()}`;
        const updatedTurns = stubInterviewState.turns.map((t) =>
          t.turnNumber === input.turnNo
            ? {
                ...t,
                answer: {
                  id: answerId,
                  answerText: input.body.answerText,
                  inputMode: input.body.inputMode,
                  charCount: input.body.answerText.trim().length,
                  evaluationStatus: "evaluating" as const,
                },
              }
            : t
        );

        let nextTurn: InterviewTurnDTO | null = null;
        if (input.turnNo < 6) {
          const q = STUB_QUESTIONS[input.turnNo];
          nextTurn = {
            id: `turn-${input.turnNo + 1}`,
            turnNumber: input.turnNo + 1,
            topicTitle: q.topicTitle,
            questionText: q.questionText,
            isFollowUp: false,
            delivery: { tone: q.tone },
            decisionNote: q.decisionNote,
            answer: null,
          };
          updatedTurns.push(nextTurn);
        }

        const sessionStatus: SessionStatus =
          input.turnNo >= 6 ? "completed" : "in_progress";
        stubInterviewState = {
          ...stubInterviewState,
          status: sessionStatus,
          currentTurn: Math.min(6, input.turnNo + 1),
          turns: updatedTurns,
        };

        return {
          answerId,
          turnNumber: input.turnNo,
          evaluationStatus: "evaluating",
          nextTurn,
          // Stub menyediakan giliran berikutnya langsung (tanpa polling).
          nextTurnPending: false,
          sessionStatus,
        } satisfies SubmitAnswerResponse;
      }

      return apiRequest<SubmitAnswerResponse>(
        `/api/sessions/${sessionId}/turns/${input.turnNo}/answer`,
        {
          method: "POST",
          body: JSON.stringify(input.body),
        }
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.turns(sessionId) });
      queryClient.invalidateQueries({ queryKey: queryKeys.session(sessionId) });
    },
  });
}

export function useReviseAnswer(sessionId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: { turnNo: number; body: SubmitAnswerRequest }) => {
      if (USE_STUB_BE) {
        const turn = stubInterviewState.turns.find((item) => item.turnNumber === input.turnNo);
        if (!turn?.answer) throw new Error("Jawaban untuk pertanyaan ini belum tersedia.");
        turn.answer = {
          ...turn.answer,
          answerText: input.body.answerText,
          inputMode: input.body.inputMode,
          charCount: input.body.answerText.trim().length,
          evaluationStatus: "evaluating",
        };
        return { answerId: turn.answer.id, turnNumber: input.turnNo, evaluationStatus: "pending" } satisfies ReviseAnswerResponse;
      }
      return apiRequest<ReviseAnswerResponse>(
        `/api/sessions/${sessionId}/turns/${input.turnNo}/revise`,
        { method: "POST", body: JSON.stringify(input.body) },
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.turns(sessionId) });
      queryClient.invalidateQueries({ queryKey: queryKeys.session(sessionId) });
    },
  });
}

export function useAnswerHint(sessionId: string) {
  return useMutation({
    mutationFn: async (turnNo: number) => {
      if (USE_STUB_BE) {
        return {
          bulletPoints: [
            "Sebutkan latar belakang jurusan RPL dan pengalaman PKL Anda di PT Contoh Digital.",
            "Ceritakan satu komponen React yang Anda bangun dan dampaknya bagi pengguna.",
          ],
          basedOnFacts: ["SMK RPL", "PKL PT Contoh Digital", "React & TypeScript"],
        } satisfies AnswerHintDTO;
      }
      return apiRequest<AnswerHintDTO>(
        `/api/sessions/${sessionId}/turns/${turnNo}/hint`,
        { method: "POST" }
      );
    },
  });
}

export function useStopSession(sessionId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      if (USE_STUB_BE) {
        const answeredCount = stubInterviewState.turns.filter((t) => t.answer !== null).length;
        const status: SessionStatus =
          answeredCount >= 1 ? "partial" : "abandoned";
        stubInterviewState = { ...stubInterviewState, status };
        return { sessionId, status, answeredCount } satisfies StopSessionResponse;
      }
      return apiRequest<StopSessionResponse>(`/api/sessions/${sessionId}/stop`, {
        method: "POST",
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.turns(sessionId) });
    },
  });
}
