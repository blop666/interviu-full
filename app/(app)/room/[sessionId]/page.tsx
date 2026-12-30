"use client";

import { use, useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { AlertDialog, Button, Skeleton } from "@heroui/react";
import {
  ChatLines,
  CheckCircle,
  InfoCircle,
  Microphone,
  MicrophoneMute,
  MicrophoneSpeaking,
  Phone,
  SoundHigh,
  SoundOff,
  WarningTriangle,
  Xmark,
} from "iconoir-react";
import { RoomChatPanel } from "@/components/interview/RoomChatPanel";
import { AiMessageActions, AiProcessingPipeline } from "@/components/ui/spectrum-ai";
import { VisiMascot } from "@/components/mascot/VisiMascot";
import { TimerDisplay, TimerIcon, TimerRoot } from "@/components/ui/timer";
import { Orb, type OrbLook } from "@/components/ui/thinking-orbs";
import {
  useInterviewState,
  useStartInterview,
  useStopSession,
  useSubmitAnswer,
  useReviseAnswer,
  shouldWaitForNextTurn,
  waitForReportReady,
  waitForNextTurn,
} from "@/hooks/use-interview";
import {
  useLiveCall,
  type LivePhase,
  type LiveSegment,
  type LiveSegmentResult,
} from "@/hooks/use-live-call";
import { useBriefing, useGeneratePlan } from "@/hooks/use-plan";
import { useMascotState, type MascotAppState } from "@/hooks/use-mascot-state";
import { stopSpeaking, useTtsSpeaker, unlockAudioContext } from "@/hooks/use-speech";
import { queryKeys } from "@/lib/query-keys";
import { classifySegment, findRunningTurn } from "@/lib/interview/turn-flow";
import {
  describeLanguage,
  containsJapaneseScript,
  romajiToHiragana,
  TARGET_LANG_LABELS,
} from "@/lib/speech/language";
import { cn } from "@/lib/utils";
import { useMediaQuery } from "@/hooks/use-media-query";
import { ApiClientError } from "@/types/api";
import type { EtiquetteTipDTO } from "@/types/plan";
import type {
  InterviewStateDTO,
  InterviewTurnDTO,
  SubmitAnswerResponse,
} from "@/types/interview";

/** Fase panggilan → status maskot. */
const PHASE_TO_MASCOT: Record<LivePhase, MascotAppState> = {
  idle: "idle",
  requesting: "thinking",
  speaking: "speaking",
  listening: "listening",
  processing: "thinking",
  error: "error",
};

/** Level suara pengguna → look orb (bukan meter bar). */
type VoiceBucket = "error" | "off" | "silent" | "soft" | "loud";

/**
 * Galat "sesi belum punya rencana".
 *
 * Backend menjawab `SESSION_STATE_INVALID` kalau `/start` dipanggil untuk
 * sesi yang belum punya rencana. Kode ini memakai galat itu untuk menyusun
 * rencana dulu, baru memulai sesi.
 */
function isMissingPlanError(error: unknown): boolean {
  return (
    error instanceof ApiClientError &&
    error.code === "SESSION_STATE_INVALID"
  );
}

const VOICE_ORB: Record<VoiceBucket, { look: OrbLook; speed: number; label: string }> = {
  error: { look: { state: "retrying" }, speed: 0.5, label: "Mikrofon tidak aktif" },
  off: { look: { state: "base" }, speed: 0.5, label: "Mikrofon dimatikan" },
  silent: { look: { state: "waiting" }, speed: 0.7, label: "Indikator suara mikrofon" },
  soft: { look: { state: "working" }, speed: 1, label: "Anda berbicara" },
  loud: { look: { state: "working", variant: "gyro" }, speed: 1.6, label: "Anda berbicara" },
};

const COMPLETION_MESSAGES = {
  "en-US": [
    "Thank you for completing this interview. Your answers have been recorded and your review is ready shortly.",
    "Thank you for taking part in this interview. We have saved your answers and will prepare your personalized review.",
  ],
  "de-DE": [
    "Vielen Dank für deine Teilnahme am Vorstellungsgespräch. Deine Antworten wurden gespeichert und deine Auswertung wird vorbereitet.",
    "Danke, dass du dieses Vorstellungsgespräch abgeschlossen hast. Deine Antworten sind gespeichert und deine persönliche Auswertung folgt gleich.",
  ],
  "ja-JP": [
    "面接に参加してくれてありがとうございました。回答は保存され、あなたのレビューを準備しています。",
    "面接を最後まで受けてくれてありがとうございます。回答を保存しました。まもなくパーソナルレビューを確認できます。",
  ],
} as const;

function getCompletionMessage(
  targetLang: keyof typeof COMPLETION_MESSAGES,
  sessionId: string,
) {
  const messages = COMPLETION_MESSAGES[targetLang];
  let hash = 0;
  for (const char of sessionId) hash = (hash * 31 + char.charCodeAt(0)) | 0;
  return messages[Math.abs(hash) % messages.length];
}

/* ─── Page ───────────────────────────────────────────────────── */
export default function InterviewRoomPage({
  params,
}: {
  params: Promise<{ sessionId: string }>;
}) {
  const { sessionId } = use(params);
  const router = useRouter();
  const searchParams = useSearchParams();
  const autostart = searchParams.get("autostart") === "1";
  const queryClient = useQueryClient();

  const {
    data: state,
    isLoading,
    error: stateError,
  } = useInterviewState(sessionId);
  const { data: briefing } = useBriefing(sessionId);
  const submitAnswer = useSubmitAnswer(sessionId);
  const reviseAnswer = useReviseAnswer(sessionId);
  const stopSession = useStopSession(sessionId);
  const startInterview = useStartInterview(sessionId);
  const generatePlan = useGeneratePlan(sessionId);

  /**
   * Persiapan sesi sampai pertanyaan pertama siap.
   *
   * Dulu halaman ini HANYA membaca `GET /state`. Kalau sesinya masih
   * `draft`, `turns` kosong, `activeTurn` null -> halaman menampilkan
   * skeleton tanpa henti (tidak ada yang pernah memanggil
   * `POST /api/sessions/[id]/start`). Sekarang halaman ini yang memulai
   * sesi: susun rencana bila belum ada, lalu `/start` (FE-EXEC-052).
   */
  const prepareStartedRef = useRef(false);
  const [isPreparing, setIsPreparing] = useState(false);
  const [prepareError, setPrepareError] = useState<string | null>(null);
  const [prepareAttempt, setPrepareAttempt] = useState(0);
  /**
   * Keempat tahap persiapan selesai ditampilkan -> baru masuk ke ruang
   * wawancara. Di-set `false` hanya saat sesi benar-benar disiapkan ulang,
   * sehingga pengguna yang membuka sesi berjalan tidak menunggu pipeline.
   */
  const [prepStagesDone, setPrepStagesDone] = useState(true);

  useEffect(() => {
    if (!state) return;
    if (state.status !== "draft") return;
    if (state.turns.length > 0) return;
    if (prepareStartedRef.current) return;

    prepareStartedRef.current = true;
    let cancelled = false;

    const prepare = async () => {
      setIsPreparing(true);
      setPrepareError(null);
      setPrepStagesDone(false);

      try {
        try {
          await startInterview.mutateAsync();
        } catch (err) {
          // Sesi belum punya rencana: susun dulu, lalu mulai lagi.
          if (!isMissingPlanError(err)) throw err;

          await generatePlan.mutateAsync({
            sessionId,
            targetLang: state.targetLang,
            level: state.level,
            mode: state.mode,
          });

          await startInterview.mutateAsync();
        }
      } catch (err) {
        // Izinkan percobaan ulang lewat tombol "Coba lagi".
        prepareStartedRef.current = false;
        if (!cancelled) {
          setPrepareError(
            err instanceof Error
              ? err.message
              : "Gagal menyiapkan sesi wawancara.",
          );
        }
      } finally {
        if (!cancelled) setIsPreparing(false);
      }
    };

    void prepare();

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state, sessionId, prepareAttempt]);

  const [phase, setPhase] = useState<"brief" | "countdown" | "active">(() =>
    autostart ? "countdown" : "brief",
  );
  const [countdown, setCountdown] = useState<number>(3);

  useEffect(() => {
    if (phase !== "countdown") return;
    const timer = window.setTimeout(() => {
      if (countdown <= 1) setPhase("active");
      else setCountdown((prev) => prev - 1);
    }, 850);
    return () => window.clearTimeout(timer);
  }, [phase, countdown]);

  const startCountdown = () => {
    unlockAudioContext();

    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      setPhase("active");
      return;
    }
    setCountdown(3);
    setPhase("countdown");
  };

  const [stopDialogOpen, setStopDialogOpen] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [muted, setMuted] = useState(false);
  const [speakerOn, setSpeakerOn] = useState(true);
  const [manualSpeaking, setManualSpeaking] = useState(false);
  const [lastSegment, setLastSegment] = useState<LiveSegment | null>(null);
  const [languageMismatchDismissed, setLanguageMismatchDismissed] =
    useState(false);
  /** Panel obrolan di kanan bawah: pertanyaan, jawaban, pengucapan. */
  const [chatOpen, setChatOpen] = useState(false);
  const [textAnswer, setTextAnswer] = useState("");
  const [revisionTurnNo, setRevisionTurnNo] = useState<number | null>(null);
  /**
   * Target revisi yang aktif (pertanyaan + jawaban lama).
   *
   * Disimpan terpisah supaya panel obrolan tetap menampilkan pertanyaan
   * sebelumnya walau data sesi sedang disegarkan.
   */
  const [revisionTarget, setRevisionTarget] = useState<{
    turnNumber: number;
    questionText: string;
    topicTitle: string;
    answerText: string;
  } | null>(null);
  /** Giliran berikutnya yang sedang disiapkan di latar server. */
  const [pendingNextTurn, setPendingNextTurn] = useState<number | null>(null);
  /**
   * Kabar menenangkan (bukan galat): jawaban tersimpan, giliran
   * berikutnya sedang disiapkan di latar server.
   */
  const [waitingMsg, setWaitingMsg] = useState<string | null>(null);
  const [answerSeconds, setAnswerSeconds] = useState(0);
  const previousLivePhaseRef = useRef<LivePhase>("idle");
  /** Pertanyaan saat ini; dipakai saat mikrofon mati dan giliran maju lewat teks. */
  const [displayQuestion, setDisplayQuestion] = useState<string | null>(null);
  /** Tracks when TTS has started or the text-only fallback has been chosen. */
  const [revealedTurnNo, setRevealedTurnNo] = useState<number | null>(null);
  /** Umpan balik kemajuan AI saat memproses jawaban & menyusun pertanyaan berikutnya. */
  const [isAdvancing, setIsAdvancing] = useState(false);
  const [advancingStep, setAdvancingStep] = useState<"analyzing" | "generating" | null>(null);
  /** Mikrofon merekam giliran lama (mode revisi). */
  const captureTurnRef = useRef<(turnNo: number) => void>(() => {});
  /** Kembali ke giliran berjalan (pertanyaan tidak dibacakan ulang). */
  const resumeTurnRef = useRef<(turnNo: number, question: string) => void>(
    () => {},
  );
  /** Revisi sedang dikirim: revisi lain untuk giliran sama ditolak. */
  const revisionInFlightRef = useRef(false);
  const [completionPhase, setCompletionPhase] = useState<"idle" | "analyzing" | "ready">("idle");
  /** Laporan sudah siap diproses; gerbang untuk membuka pilihan navigasi. */
  const completionStartedRef = useRef(false);

  const { mascotState, setMascotState } = useMascotState("listening");
  const { speak } = useTtsSpeaker();
  const isMobile = useMediaQuery("(max-width: 639px)");

  const beginCompletion = useCallback(() => {
    if (completionStartedRef.current) return;
    completionStartedRef.current = true;
    // The interview is terminal at this point. Stop both active playback and
    // any TTS request that is still waiting for a server response before the
    // report analysis UI takes over.
    stopSpeaking();
    const targetLang = state?.targetLang ?? "en-US";
    void speak(
      getCompletionMessage(targetLang, sessionId),
      targetLang,
      "question",
      undefined,
      false,
    ).catch(() => {
      // Ucapan completion bersifat tambahan; dialog/navigasi tetap berjalan.
    });
    // Popup ini hanya konfirmasi. Proses loading/trace hidup di halaman
    // Report agar tidak ada dua indikator analisis dan pengguna bisa segera
    // memilih Beranda atau Review.
    setCompletionPhase("ready");
    // Warm the idempotent report builder in the background. Tidak ada UI
    // analysis di Room; Report tetap menjadi satu-satunya tempat loading trace.
    void waitForReportReady(sessionId, state?.totalTurns ?? 6);
  }, [sessionId, state?.targetLang, state?.totalTurns, setCompletionPhase, speak]);

  /* ── Visi memandangi kursor, hanya di atas panggung interviewer ── */
  const stageRef = useRef<HTMLElement>(null);
  const trackerRef = useRef<HTMLSpanElement>(null);
  const trackingRef = useRef(false);
  const [tracking, setTracking] = useState(false);

  const handleStagePointerMove = (e: React.PointerEvent<HTMLElement>) => {
    const tracker = trackerRef.current;
    const stage = stageRef.current;
    if (!tracker || !stage) return;
    const box = stage.getBoundingClientRect();
    // Penanda ikut kursor; Visi menghitung arah towards elemen ini.
    tracker.style.transform = `translate(${e.clientX - box.left}px, ${e.clientY - box.top}px)`;
    if (!trackingRef.current) {
      trackingRef.current = true;
      setTracking(true);
    }
  };

  const handleStagePointerLeave = () => {
    if (!trackingRef.current) return;
    trackingRef.current = false;
    setTracking(false);
  };

  const currentTurn = state?.turns[state.turns.length - 1] ?? null;
  /** Giliran yang jawabannya sedang direvisi (bukan giliran berjalan). */
  const revisionTurn = revisionTurnNo === null
    ? null
    : state?.turns.find((turn) => turn.turnNumber === revisionTurnNo) ?? null;
  /**
   * Giliran yang sedang menunggu jawaban.
   *
   * Bukan `state.currentTurn` (server bisa sudah naik ke giliran
   * berikutnya sementara giliran baru belum dibuat), tapi giliran
   * **terbaru yang belum punya jawaban**. Ini satu-satunya acuan
   * "pertanyaan mana yang harus dijawab user" - mikrofon juga merekam
   * giliran ini, sehingga pertanyaan yang sama tidak pernah diulang.
   */
  const runningTurn =
    findRunningTurn(state?.turns);
  const runningTurnNo = runningTurn?.turnNumber ?? null;
  const runningQuestion = runningTurn?.questionText ?? "";
  // Jika pertanyaan berikutnya sudah tersedia, selalu pakai giliran yang
  // belum dijawab sebagai activeTurn. `turns.at(-1)` bisa masih menunjuk
  // giliran lama ketika state server/client sedang tidak sinkron.
  const activeTurn = runningTurn ?? currentTurn;
  const turnNumber = activeTurn?.turnNumber ?? 0;
  /**
   * Giliran yang direkam mikrofon + pertanyaan yang dibacakan.
   *
   * Mikrofon harus terikat ke giliran yang **belum dijawab**. Kalau
   * terikat ke giliran terakhir yang sudah terjawab, jawaban berikutnya
   * terkirim ke giliran yang salah dan pertanyaannya terulang.
   */
  const liveTurnNo = runningTurnNo ?? turnNumber;
  const liveQuestion = runningQuestion || activeTurn?.questionText || "";
  const sessionFinished =
    state?.status === "completed" ||
    state?.status === "partial" ||
    state?.status === "abandoned";

  // Completion state lives on the server, so a refresh must restore the
  // analysis dialog instead of booting the microphone and replaying the last
  // question from the cached turn list.
  useEffect(() => {
    if (!state || !sessionFinished || completionStartedRef.current) return;
    beginCompletion();
  }, [beginCompletion, sessionFinished, state]);

  /**
   * Tentukan giliran berikutnya setelah jawaban terkirim.
   *
   * Backend membuat pertanyaan berikutnya di pekerjaan latar (BR-EVAL-007),
   * jadi ketika `nextTurnPending` true FE polling
   * `GET /api/sessions/[id]/state` sampai giliran baru siap.
   *
   * Begitu giliran siap, cache TanStack Query diperbarui seketika agar
   * `activeTurn`, nomor pertanyaan (Qx/6), teks pertanyaan, dan giliran
   * yang dituju langsung sinkron (FE-EXEC-053).
   */
  const resolveNextTurn = async (
    res: SubmitAnswerResponse,
  ): Promise<InterviewTurnDTO | null> => {
    if (res.nextTurn) {
      queryClient.setQueryData<InterviewStateDTO | undefined>(
        queryKeys.turns(sessionId),
        (old) => {
          if (!old) return old;
          const exists = old.turns.some(
            (t) => t.turnNumber === res.nextTurn!.turnNumber,
          );
          return {
            ...old,
            currentTurn: res.nextTurn!.turnNumber,
            turns: exists ? old.turns : [...old.turns, res.nextTurn!],
          };
        },
      );
      return res.nextTurn;
    }
    if (!shouldWaitForNextTurn(res, state?.totalTurns ?? 6)) return null;

    setAdvancingStep("generating");
    const nextTurnNumber = res.turnNumber + 1;
    const nextState = await waitForNextTurn(sessionId, nextTurnNumber);

    if (nextState) {
      // Perbarui query cache TanStack Query dengan data server terbaru
      queryClient.setQueryData(queryKeys.turns(sessionId), nextState);
      queryClient.invalidateQueries({ queryKey: queryKeys.session(sessionId) });
    }

    if (
      nextState?.status === "completed" ||
      nextState?.status === "partial" ||
      nextState?.status === "abandoned"
    ) {
      return null;
    }

    return (
      nextState?.turns.find((t) => t.turnNumber === nextTurnNumber) ?? null
    );
  };

  /* ── Mode panggilan: jawaban terkirim otomatis, tanpa tombol kirim ── */
  const handleSegment = async (
    segment: LiveSegment,
  ): Promise<LiveSegmentResult> => {
    const action = classifySegment({
      segmentTurnNo: segment.turnNo,
      runningTurnNo,
      revisionTurnNo,
    });
    if (action === "discard" || action === "wait") {
      // Segmen dari giliran yang sudah tidak aktif (mis. sisa rekaman
      // sebelum pengguna masuk mode revisi). Jangan dikirim sebagai
      // jawaban giliran yang salah - tapi mikrofon harus tetap merekam
      // giliran berjalan supaya jawaban berikutnya tidak terpotong.
      const resumeTurn = revisionTurnNo !== null
        ? revisionTurn
        : runningTurn;
      return resumeTurn
        ? {
            kind: "resume",
            turn: {
              turnNo: resumeTurn.turnNumber,
              question: resumeTurn.questionText,
            },
          }
        : { kind: "wait" };
    }
    if (action === "revise" && revisionTurnNo !== null) {
      const revisionTurnNumber = revisionTurnNo;
      // Kunci proses: revisi lewat teks dan revisi lewat suara tidak boleh
      // berjalan bersamaan untuk pertanyaan yang sama.
      if (revisionInFlightRef.current) return { kind: "wait" };
      revisionInFlightRef.current = true;
      setLastSegment(segment);
      setErrorMsg(null);
      setIsAdvancing(true);
      setAdvancingStep("analyzing");
      try {
        await reviseAnswer.mutateAsync({
          turnNo: revisionTurnNumber,
          body: {
            answerText: segment.transcript,
            inputMode: "voice",
            idempotencyKey: crypto.randomUUID(),
          },
        });
        // Sukses: keluar dari mode revisi.
        setRevisionTurnNo(null);
        setRevisionTarget(null);
        setTextAnswer("");
        // Kembali ke giliran yang sedang berjalan. Live-call memakai nilai
        // ini untuk menyalakan perekam lagi di giliran berjalan - tanpa
        // membacakan ulang pertanyaannya.
        return runningTurn
          ? {
              kind: "next",
              turn: {
                turnNo: runningTurn.turnNumber,
                question: runningTurn.questionText,
              },
            }
          : { kind: "wait" };
      } catch (err) {
        setErrorMsg(err instanceof Error ? err.message : "Gagal menyimpan revisi jawaban.");
        // Gagal: tetap di mode revisi dan rekam ulang giliran yang sama
        // supaya jawaban pengguna tidak hilang.
        return { kind: "retry" };
      } finally {
        revisionInFlightRef.current = false;
        setIsAdvancing(false);
        setAdvancingStep(null);
      }
    }
    setLastSegment(segment);
    setLanguageMismatchDismissed(false);
    setIsAdvancing(true);
    setAdvancingStep("analyzing");
    try {
      const res = await submitAnswer.mutateAsync({
        turnNo: segment.turnNo,
        body: {
          answerText: segment.transcript,
          inputMode: "voice",
          idempotencyKey: crypto.randomUUID(),
        },
      });
      if (res.sessionStatus === "completed" || segment.turnNo >= (state?.totalTurns ?? 6)) {
        setMascotState("happy");
        beginCompletion();
        return { kind: "wait" };
      }
      setAdvancingStep("generating");
      const nextTurn = await resolveNextTurn(res);
      if (!nextTurn) {
        // Cek jika resolveNextTurn mendapati sesi sudah selesai
        const currentData = queryClient.getQueryData<InterviewStateDTO>(queryKeys.turns(sessionId));
        if (
          currentData?.status === "completed" ||
          currentData?.status === "partial" ||
          currentData?.status === "abandoned"
        ) {
          setMascotState("happy");
          beginCompletion();
          return { kind: "wait" };
        }

        if (res.nextTurnPending) {
          setWaitingMsg(
            "Jawaban tersimpan. Visi menyiapkan pertanyaan berikutnya di latar - mikrofon dinonaktifkan sebentar.",
          );
          // Jawaban sudah tersimpan; giliran berikutnya disiapkan di
          // latar. Efek `pendingNextTurn` melanjutkan otomatis begitu
          // pertanyaannya jadi - jadi user tidak perlu mengulang jawaban.
          setPendingNextTurn(res.turnNumber + 1);
        }
        return { kind: "wait" };
      }
      setDisplayQuestion(null);
      setRevealedTurnNo((prev) => (prev === nextTurn.turnNumber ? prev : null));
      return {
        kind: "next",
        turn: { turnNo: nextTurn.turnNumber, question: nextTurn.questionText },
      };
    } catch (err) {
      setMascotState("error");
      setErrorMsg(
        err instanceof Error ? err.message : "Gagal mengirim jawaban Anda.",
      );
      // Rekam ulang giliran yang sama: jawaban pengguna tidak hilang.
      return { kind: "retry" };
    } finally {
      setIsAdvancing(false);
      setAdvancingStep(null);
    }
  };

  const live = useLiveCall({
    // Jangan boot live-call sebelum turn pertama benar-benar tersedia.
    // Sebelumnya autostart dapat menjalankan TTS dengan `text: ""`, yang
    // ditolak endpoint TTS sebagai 400 dan meninggalkan recorder pada turn 0.
    enabled:
      phase === "active" &&
      Boolean(activeTurn?.questionText) &&
      turnNumber > 0 &&
      !sessionFinished &&
      completionPhase === "idle",
    muted,
    speakerEnabled: speakerOn,
    // "Putar ulang" membunyikan suara Visi lewat pemutar terpisah. Recorder
    // harus dijeda supaya suara itu tidak ikut dianalisis sebagai jawaban.
    speakerBusy: manualSpeaking,
    sessionId,
    targetLang: state?.targetLang ?? "en-US",
    question: liveQuestion,
    turnNo: liveTurnNo,
    onSegment: handleSegment,
    onQuestionAudioReady: (turnNo) => {
      setRevealedTurnNo(turnNo);
    },
    onError: setErrorMsg,
  });
  useEffect(() => {
    captureTurnRef.current = live.captureTurn;
    resumeTurnRef.current = live.resumeTurn;
  }, [live.captureTurn, live.resumeTurn]);

  const reviseTurns = (state?.turns ?? [])
    .filter((turn) => turn.answer !== null)
    .map((turn) => ({
      turnNumber: turn.turnNumber,
      questionText: turn.questionText,
    }));

  const handleRevise = (turnNo: number) => {
    const turn = state?.turns.find((item) => item.turnNumber === turnNo);
    if (!turn?.answer || isAdvancing) return;
    stopSpeaking();
    setManualSpeaking(false);
    setErrorMsg(null);
    setRevisionTurnNo(turnNo);
    setRevisionTarget({
      turnNumber: turn.turnNumber,
      questionText: turn.questionText,
      topicTitle: turn.topicTitle,
      answerText: turn.answer.answerText,
    });
    setTextAnswer(turn.answer.answerText);
    setChatOpen(true);
    // Mikrofon langsung merekam giliran lama. Pertanyaannya **tidak**
    // dibacakan: pengguna sudah pernah mendengarnya.
    captureTurnRef.current(turnNo);
  };

  /**
   * Kembali ke giliran berjalan.
   *
   * Pertanyaan giliran berjalan hanya dibacakan kalau belum pernah
   * dibacakan - jadi pembatalan revisi tidak mengulang pertanyaan.
   */
  const resumeRunningTurn = useCallback(() => {
    if (runningTurnNo === null) return;
    resumeTurnRef.current(runningTurnNo, runningQuestion);
  }, [runningQuestion, runningTurnNo]);

  /** Batalkan mode revisi: kembali mendengarkan giliran berjalan. */
  const handleCancelRevise = () => {
    setRevisionTurnNo(null);
    setRevisionTarget(null);
    setTextAnswer("");
    resumeRunningTurn();
  };

  // A final/partial session is read-only. Stop question audio left by the
  // previous room before the report becomes visible or the page is reused.
  useEffect(() => {
    // Saat completion dimulai, justru ada ucapan penutup yang harus dibiarkan
    // selesai. Hentikan audio hanya sebelum dialog completion dibuka.
    if (sessionFinished && completionPhase === "idle") stopSpeaking();
  }, [completionPhase, sessionFinished]);

  /**
   * Giliran berikutnya belum siap: tunggu di latar lalu lanjutkan otomatis.
   *
   * Tanpa ini mikrofon tetap mati dan user bingung: jawabannya sudah
   * tersimpan, tapi tidak ada pertanyaan baru yang muncul.
   */
  useEffect(() => {
    if (pendingNextTurn === null) return;
    let cancelled = false;
    const run = async () => {
      let ready = false;
      // Batas putaran: `waitForNextTurn` sendiri sudah menunggu ~72 detik.
      // Putaran tambahan menutup kasus LLM yang lambat tanpa membuat Room
      // menunggu tanpa henti.
      for (let attempt = 0; attempt < 3 && !cancelled; attempt += 1) {
        const nextState = await waitForNextTurn(sessionId, pendingNextTurn);
        if (cancelled) return;
        if (nextState) {
          queryClient.setQueryData(queryKeys.turns(sessionId), nextState);
          ready = nextState.turns.some(
            (turn) => turn.turnNumber === pendingNextTurn,
          );
          break;
        }
        // Giliran belum jadi (mis. LLM lambat) - coba lagi.
        await new Promise((resolve) => setTimeout(resolve, 3000));
      }
      if (cancelled) return;
      setPendingNextTurn(null);
      setWaitingMsg(null);
      const finished =
        queryClient.getQueryData<InterviewStateDTO | undefined>(
          queryKeys.turns(sessionId),
        )?.status;
      if (!ready && finished !== "completed" && finished !== "partial") {
        // Jangan biarkan pengguna terjebak: mikrofon mati dan tidak ada
        // pertanyaan baru. Saran muat ulang halaman.
        setErrorMsg(
          "Pertanyaan berikutnya belum siap. Muat ulang halaman untuk melanjutkan wawancara.",
        );
      }
    };
    void run();
    return () => {
      cancelled = true;
    };
  }, [pendingNextTurn, queryClient, sessionId]);

  /**
   * Giliran berjalan berubah (pertanyaan baru dibuat) -> sambungkan
   * mikrofon ke giliran itu. Pertanyaannya dibacakan hanya sekali.
   */
  useEffect(() => {
    if (revisionTurnNo !== null) return;
    if (runningTurnNo === null) return;
    resumeRunningTurn();
  }, [revisionTurnNo, resumeRunningTurn, runningTurnNo]);

  /* ── Panel obrolan mengikuti fase panggilan: terbuka saat Visi bicara
        dan saat mikrofon gagal. State updates belong in an effect, not during
        render, otherwise React can interrupt a turn transition mid-render. ── */
  useEffect(() => {
    if (previousLivePhaseRef.current === live.phase) return;
    previousLivePhaseRef.current = live.phase;
    let timer: number | undefined;
    if ((live.phase === "speaking" || live.phase === "processing") && !isMobile) {
      timer = window.setTimeout(() => {
        setChatOpen(true);
        setAnswerSeconds(0);
      }, 0);
    } else if (live.phase === "error") {
      timer = window.setTimeout(() => setChatOpen(true), 0);
    }
    return () => {
      if (timer !== undefined) window.clearTimeout(timer);
    };
  }, [isMobile, live.phase]);

  /* ── Status maskot mengikuti fase panggilan & pemrosesan AI ── */
  const mascotAppState = manualSpeaking
    ? ("speaking" as MascotAppState)
    : isAdvancing || live.phase === "processing"
      ? ("thinking" as MascotAppState)
      : PHASE_TO_MASCOT[live.phase];
  useEffect(() => {
    setMascotState(mascotAppState);
  }, [mascotAppState, setMascotState]);

  /* ── Timer jawaban berjalan saat giliran aktif mendengarkan ── */
  useEffect(() => {
    if (live.phase !== "listening" || isAdvancing) return;
    const timer = window.setInterval(
      () => setAnswerSeconds((prev) => prev + 1),
      1000,
    );
    return () => window.clearInterval(timer);
  }, [live.phase, isAdvancing]);

  const handleStop = async () => {
    stopSpeaking();
    const res = await stopSession.mutateAsync();
    setStopDialogOpen(false);
    if (res.status === "completed" || res.status === "partial") {
      beginCompletion();
    } else {
      router.push("/home");
    }
  };

  const handleTextSubmit = async () => {
    const trimmed = textAnswer.trim();
    if (!activeTurn || trimmed.length === 0 || isAdvancing) return;
    setErrorMsg(null);
    setIsAdvancing(true);
    setAdvancingStep("analyzing");
    try {
      if (revisionTurnNo !== null) {
        const revisionTurnNumber = revisionTurnNo;
        await reviseAnswer.mutateAsync({
          turnNo: revisionTurnNumber,
          body: {
            answerText: trimmed,
            inputMode: "text",
            idempotencyKey: crypto.randomUUID(),
          },
        });
        // Sukses: keluar dari mode revisi.
        setRevisionTurnNo(null);
        setRevisionTarget(null);
        setTextAnswer("");
        // Kembali ke giliran berjalan tanpa membacakan ulang pertanyaannya.
        resumeRunningTurn();
        return;
      }
      const res = await submitAnswer.mutateAsync({
        turnNo: activeTurn.turnNumber,
        body: {
          answerText: trimmed,
          inputMode: "text",
          idempotencyKey: crypto.randomUUID(),
        },
      });
      setTextAnswer("");
      if (res.sessionStatus === "completed" || activeTurn.turnNumber >= (state?.totalTurns ?? 6)) {
        setMascotState("happy");
        beginCompletion();
        return;
      }
      setAdvancingStep("generating");
      const nextTurn = await resolveNextTurn(res);
      if (!nextTurn) {
        const currentData = queryClient.getQueryData<InterviewStateDTO>(queryKeys.turns(sessionId));
        if (
          currentData?.status === "completed" ||
          currentData?.status === "partial" ||
          currentData?.status === "abandoned"
        ) {
          setMascotState("happy");
          beginCompletion();
          return;
        }

        if (res.nextTurnPending) {
          setWaitingMsg(
            "Jawaban tersimpan. Visi menyiapkan pertanyaan berikutnya di latar - mikrofon dinonaktifkan sebentar.",
          );
          setPendingNextTurn(res.turnNumber + 1);
        }
        return;
      }
      // Mikrofon tidak aktif: giliran berikutnya dibacakan manual.
      setDisplayQuestion(null);
      setRevealedTurnNo((prev) => (prev === nextTurn.turnNumber ? prev : null));
      setChatOpen(true);
      // Peny-speaking dilakukan live-call supaya tidak pernah dobel:
      // satu giliran hanya boleh dibacakan satu kali.
      if (live.phase === "error") {
        setIsAdvancing(false);
        setAdvancingStep(null);
        try {
          if (speakerOn) {
            await speak(
              nextTurn.questionText,
              state?.targetLang ?? "en-US",
              "question",
              () => {
                setRevealedTurnNo(nextTurn.turnNumber);
              },
              false,
            );
          }
        } catch {
          // Kegagalan audio tidak boleh menahan teks pertanyaan.
        } finally {
          setRevealedTurnNo(nextTurn.turnNumber);
        }
      } else {
        resumeTurnRef.current(nextTurn.turnNumber, nextTurn.questionText);
      }
    } catch (err) {
      setMascotState("error");
      setErrorMsg(
        err instanceof Error ? err.message : "Gagal mengirim jawaban Anda.",
      );
    } finally {
      setIsAdvancing(false);
      setAdvancingStep(null);
    }
  };

  /* ── Loading ── */
  if (isLoading) {
    return (
      <div className="flex min-h-[calc(100dvh-4rem)] items-center justify-center">
        <div className="w-full max-w-2xl space-y-4 px-4">
          <Skeleton className="h-12 w-full rounded-full" />
          <Skeleton className="mx-auto h-40 w-40 rounded-full" />
          <Skeleton className="h-32 w-full rounded-2xl" />
          <Skeleton className="h-24 w-full rounded-2xl" />
        </div>
      </div>
    );
  }

  /* ── Sesi tidak ada / bukan milik pengguna (404) ── */
  if (stateError || !state) {
    return (
      <div className="flex min-h-[calc(100dvh-4rem)] items-center justify-center px-4">
        <div className="card-glass w-full max-w-xl motion-safe:animate-[interviu-ai-enter_420ms_cubic-bezier(.23,1,.32,1)_both] p-6 text-center sm:p-8">
          <WarningTriangle
            className="mx-auto h-10 w-10 text-amber-600"
            aria-hidden="true"
          />
          <h2 className="mt-3 font-serif-display text-xl text-[var(--color-on-surface)]">
            Sesi tidak ditemukan
          </h2>
          <p className="mt-1.5 text-sm text-[var(--color-secondary)]">
            {stateError instanceof Error
              ? stateError.message
              : "Sesi ini tidak ada atau bukan milikmu."}
          </p>
          <Link
            href="/practice"
            className="mt-5 inline-flex min-h-[44px] items-center justify-center rounded-full bg-[var(--color-primary)] px-6 text-sm font-semibold text-white"
          >
            Kembali ke Latihan
          </Link>
        </div>
      </div>
    );
  }

  /* ── Sesi belum punya pertanyaan: sedang disiapkan ── */
  if (!activeTurn || !prepStagesDone) {
    return (
      <div className="relative flex min-h-[calc(100dvh-4rem)] items-center justify-center overflow-hidden px-4 py-8">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_28%,rgba(239,237,255,.86),transparent_48%)]"
        />
        <div className="card-glass relative w-full max-w-2xl overflow-hidden rounded-[30px] border border-[var(--color-border-card)] bg-white/90 p-5 text-center shadow-[0_24px_70px_-42px_rgba(57,48,184,.85)] sm:p-8">
          {prepareError ? (
            <>
              <WarningTriangle
                className="mx-auto h-10 w-10 text-amber-600 motion-safe:animate-[interviu-ai-pop_300ms_cubic-bezier(.23,1,.32,1)_both]"
                aria-hidden="true"
              />
              <h2 className="mt-3 font-serif-display text-xl text-[var(--color-on-surface)]">
                Sesi belum siap dimulai
              </h2>
              <p className="mt-1.5 text-sm text-[var(--color-secondary)]">
                {prepareError}
              </p>
              <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
                <Button
                  variant="primary"
                  isDisabled={isPreparing}
                  onPress={() => setPrepareAttempt((n) => n + 1)}
                  className="min-h-[44px] rounded-full bg-[var(--color-primary)] px-6 text-sm font-semibold text-white"
                >
                  Coba Lagi
                </Button>
                <Link
                  href={`/understand/${sessionId}`}
                  className="text-xs font-medium text-[var(--color-secondary)] hover:text-[var(--color-primary)] hover:underline"
                >
                  Susun Rencana Manual
                </Link>
              </div>
            </>
          ) : (
            <>
              <div className="mx-auto inline-flex items-center gap-2 rounded-full border border-[var(--color-primary)]/15 bg-[var(--color-surface-tint)] px-3 py-1 text-[10px] font-bold uppercase tracking-[.18em] text-[var(--color-primary)]">
                <span className="size-1.5 rounded-full bg-[var(--color-primary)] motion-safe:animate-pulse" />
                Pre-flight interview
              </div>
              <div className="relative mx-auto mt-5 flex size-28 items-center justify-center rounded-full bg-[var(--color-surface-tint)] shadow-[0_0_0_12px_rgba(239,237,255,.62)] sm:size-32">
                <span className="absolute size-24 rounded-full border border-[var(--color-primary)]/15 motion-safe:animate-[interviu-ai-breathe_2.2s_ease-in-out_infinite] sm:size-28" />
                <span className="absolute size-16 rounded-full border-2 border-[var(--color-primary)]/20 motion-safe:animate-[interviu-ai-breathe_1.6s_ease-in-out_infinite]" />
                <span className="relative flex size-10 items-center justify-center rounded-full bg-[var(--color-primary)]/75 shadow-[0_8px_24px_rgba(57,48,184,.28)] motion-safe:animate-[interviu-ai-breathe_1.2s_ease-in-out_infinite]">
                  <span className="size-2 rounded-full bg-white/90" />
                </span>
              </div>
              <h2 className="mt-6 font-serif-display text-2xl text-[var(--color-on-surface)] sm:text-[26px]">
                Menyiapkan sesi wawancara...
              </h2>
              <p className="mx-auto mt-2 max-w-lg text-sm leading-relaxed text-[var(--color-secondary)]">
                Visi menyusun rencana interviewer lalu menyiapkan pertanyaan
                pertama. Proses ini butuh 10-20 detik.
              </p>
              <AiProcessingPipeline
                variant="reasoning-trace"
                className="mx-auto mt-6 max-w-xl rounded-[22px] border border-[var(--color-border-subtle)] bg-white/75 p-4 text-left shadow-[0_16px_40px_-34px_rgba(57,48,184,.8)] sm:p-5"
                isComplete={Boolean(activeTurn)}
                onComplete={() => setPrepStagesDone(true)}
                // Jangan menampilkan "Ruang wawancara siap" sebelum API benar
                // benar selesai. Tahap 1-3 tetap berjalan sebagai progress,
                // tahap 4 menjadi final gate yang hanya dibuka setelah activeTurn
                // tersedia.
                stageIntervalMs={2200}
                steps={[
                  "Memuat profil dan konteks sesi",
                  "Menyiapkan pertanyaan pertama",
                  "Menyiapkan suara interviewer",
                  "Ruang wawancara siap",
                ]}
                stepDetails={[
                  "Menghubungkan profil, bahasa, level, dan mode latihan ke sesi ini.",
                  "Menyusun pertanyaan pembuka yang relevan dengan konteks wawancara.",
                  "Menyiapkan suara interviewer agar pertanyaan terdengar natural.",
                  "Semua komponen siap. Kamu akan masuk ke ruang wawancara.",
                ]}
              />
              <p className="mt-4 text-[11px] text-[var(--color-secondary)]/80">
                Kamu tidak perlu melakukan apa pun — kami sedang menyiapkan ruang yang personal untukmu.
              </p>
            </>
          )}
        </div>
      </div>
    );
  }

  /* ── Brief phase ── */
  if (phase === "brief") {
    const tips: EtiquetteTipDTO[] = briefing?.etiquetteTips ?? [
      {
        id: "fallback-sar",
        title: "Struktur jawaban",
        body: "Jawab secara ringkas dengan struktur Situasi, Aksi, dan Hasil.",
      },
      {
        id: "fallback-visi",
        title: "Jawab tanpa ragu",
        body: "Berbicara seperti pada panggilan biasa — Visi mengirim jawaban Anda otomatis.",
      },
    ];

    return (
      <div className="flex min-h-[calc(100dvh-6rem)] items-center justify-center py-4">
        <div className="card-glass w-full max-w-xl motion-safe:animate-[interviu-ai-enter_420ms_cubic-bezier(.23,1,.32,1)_both] p-6 sm:p-8">
          <div className="flex flex-col items-start gap-5 motion-safe:animate-[interviu-ai-enter_360ms_cubic-bezier(.23,1,.32,1)_both] sm:flex-row sm:items-center">
            <div className="flex size-16 shrink-0 items-center justify-center rounded-[22px] bg-[var(--color-surface-tint)] transition-transform duration-300 hover:scale-105">
              <VisiMascot state="idle" size="sm" className="scale-90" showLabel={false} />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-[var(--color-surface-tint)] px-2.5 py-0.5 text-[11px] font-semibold text-[var(--color-primary)]">
                  {state.targetLang}
                </span>
                <span className="rounded-full bg-[var(--color-surface-mist)] px-2.5 py-0.5 text-[11px] font-medium text-[var(--color-secondary)]">
                  {state.mode === "practice" ? "Mode Latihan" : "Mode Simulasi"}
                </span>
                <span className="rounded-full bg-[var(--color-surface-mist)] px-2.5 py-0.5 text-[11px] font-medium text-[var(--color-secondary)] tabular-nums">
                  {state.totalTurns} Pertanyaan
                </span>
              </div>
              <h1 className="mt-2 font-serif-display text-2xl text-[var(--color-on-surface)] sm:text-3xl">
                Siap Mulai Latihan?
              </h1>
              <p className="mt-1 text-sm text-[var(--color-secondary)]">
                Briefing singkat sebelum ruang wawancara dimulai.
              </p>
            </div>
          </div>

          <div className="mt-5 rounded-[22px] bg-[var(--color-surface-mist)]/60 p-4 motion-safe:animate-[interviu-ai-enter_420ms_cubic-bezier(.23,1,.32,1)_both]">
            <p className="text-xs font-semibold uppercase tracking-wide text-[var(--color-secondary)]">
              Catatan Singkat
            </p>
            <ul className="mt-2 list-disc space-y-1.5 pl-4 text-sm text-[var(--color-on-surface)]">
              {tips.slice(0, 3).map((tip) => (
                <li key={tip.id} className="motion-safe:animate-[interviu-ai-enter_300ms_cubic-bezier(.23,1,.32,1)_both]" style={{ animationDelay: `${tip.id.length * 8}ms` }}>
                  <span className="font-semibold">{tip.title}: </span>
                  {tip.body}
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
            <Link
              href="/setup"
              className="text-xs font-medium text-[var(--color-secondary)] hover:text-[var(--color-primary)] hover:underline"
            >
              Sesuaikan CV &amp; Target Lowongan
            </Link>
            <Button
              type="button"
              variant="primary"
              onPress={startCountdown}
              className="min-h-[46px] rounded-full bg-[var(--color-primary)] px-7 text-sm font-semibold text-white hover:bg-[var(--color-primary-hover)]"
            >
              <MicrophoneSpeaking className="h-4 w-4" aria-hidden="true" />
              Mulai Latihan
            </Button>
          </div>
        </div>
      </div>
    );
  }

  /* ── Countdown phase ── */
  if (phase === "countdown") {
    return (
      <div className="flex min-h-[calc(100dvh-6rem)] items-center justify-center py-4">
        <div className="card-glass flex w-full max-w-md motion-safe:animate-[interviu-ai-enter_420ms_cubic-bezier(.23,1,.32,1)_both] flex-col items-center p-8 text-center">
          <div className="relative flex size-28 items-center justify-center rounded-full bg-[var(--color-surface-tint)] ring-4 ring-[var(--color-primary)]/20">
            <span className="absolute inset-2 rounded-full border border-[var(--color-primary)]/20 motion-safe:animate-[interviu-ai-breathe_1.3s_ease-in-out_infinite]" />
            <span className="font-serif-display text-6xl text-[var(--color-primary)] tabular-nums">
              {countdown}
            </span>
          </div>
          <h2 className="mt-5 font-serif-display text-2xl text-[var(--color-on-surface)]">
            Bersiap, wawancara dimulai...
          </h2>
          <p className="mt-1 text-xs text-[var(--color-secondary)]">
            Mikrofon aktif otomatis. Jawab dengan suara seperti pada panggilan.
          </p>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onPress={() => setPhase("active")}
            className="mt-5 rounded-full text-xs text-[var(--color-secondary)]"
          >
            Lewati hitung mundur
          </Button>
        </div>
      </div>
    );
  }

  /* ══════════════════════════════════════════════════════════════
     ACTIVE INTERVIEW ROOM — mode panggilan layar penuh
  ══════════════════════════════════════════════════════════════ */
  const isJp = state.targetLang === "ja-JP";
  const pronunciationWords =
    lastSegment?.turnNo === activeTurn.turnNumber
      ? (lastSegment.pronunciation.words ?? [])
      : [];
  // Pertanyaan dan audio harus muncul bersamaan. Selama audio belum mulai,
  // tampilkan state persiapan agar user tidak membaca lebih dulu.
  const questionAudioReady =
    revealedTurnNo === activeTurn.turnNumber;
  const questionText = displayQuestion ?? activeTurn.questionText;
  /** Jawaban giliran saat ini: hanya tampilkan bila milik giliran yang sedang aktif */
  const activeAnswer =
    activeTurn.answer?.answerText ??
    (lastSegment?.turnNo === activeTurn.turnNumber ? lastSegment.transcript : null);
  const displayedAnswer = activeAnswer && isJp ? romajiToHiragana(activeAnswer) : activeAnswer;
  /**
   * Saat mode revisi aktif, panel obrolan menampilkan pertanyaan dan
   * jawaban lama yang menjadi target revisi, bukan giliran berjalan.
   */
  const chatQuestion =
    revisionTarget?.questionText ??
    revisionTurn?.questionText ??
    (questionAudioReady ? questionText : "Visi sedang menyiapkan pertanyaan…");
  const chatTopicTitle =
    revisionTarget?.topicTitle ?? revisionTurn?.topicTitle ?? activeTurn.topicTitle;
  const chatAnswer = revisionTarget
    ? revisionTarget.answerText
    : revisionTurn
      ? (revisionTurn.answer?.answerText ?? null)
      : displayedAnswer;
  const languageMismatchNotice =
    lastSegment?.languageMismatch &&
    !containsJapaneseScript(lastSegment.transcript) &&
    !languageMismatchDismissed
      ? `Jawaban terdeteksi dalam bahasa ${describeLanguage(lastSegment.detectedLanguage)}, bukan ${TARGET_LANG_LABELS[state.targetLang]}. Transkrip tidak diterjemahkan; jawaban tetap diproses apa adanya.`
      : null;

  /* ─── Voice orb: level mikrofon → look orb (bukan meter bar) ────── */
  const voiceKey: VoiceBucket = muted
    ? "off"
    : live.phase === "error"
      ? "error"
      : live.voice;
  const voiceOrb = VOICE_ORB[voiceKey];
  const voiceScale =
    voiceKey === "off" || voiceKey === "error"
      ? 1
      : 1 + Math.min(0.3, live.level * 2.5);

  return (
    <>
      <div className="-mx-4 -my-3 flex h-[calc(100dvh-3.5rem)] flex-col overflow-hidden sm:-mx-6 lg:h-[calc(100dvh-1.5rem)]">
        {/* ════════════════════════════════
            A. PANGGUNG — Visi memenuhi layar
        ════════════════════════════════ */}
        <section
          ref={stageRef}
          onPointerMove={handleStagePointerMove}
          onPointerLeave={handleStagePointerLeave}
          className="relative flex min-h-0 flex-1 flex-col overflow-hidden"
        >
          {/* Latar panggung */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                "radial-gradient(circle at 50% 34%, var(--color-surface-tint) 0%, var(--color-surface) 62%)",
            }}
          />
          {/* Penanda posisi kursor; Visi memandangi elemen ini. */}
          <span
            ref={trackerRef}
            aria-hidden="true"
            className="pointer-events-none absolute left-0 top-0 size-px"
          />

          {/* Bar atas: navigasi + progres + timer */}
          <div className="relative z-10 flex items-center justify-between gap-2 p-3 sm:p-4">
            <div className="flex min-w-0 items-center gap-2">
              <span className="rounded-full bg-white px-2.5 py-1 text-xs font-semibold text-[var(--color-primary)] tabular-nums shadow-sm">
                Q{turnNumber}/{state.totalTurns}
              </span>
              <span className="hidden truncate rounded-full bg-white px-2.5 py-1 text-xs font-medium text-[var(--color-secondary)] shadow-sm sm:inline">
                {activeTurn.topicTitle}
              </span>
            </div>
            <div className="flex shrink-0 items-center gap-2">
              <TimerRoot className="bg-white shadow-sm">
                <TimerIcon loading={live.phase === "processing" || isAdvancing} />
                <TimerDisplay
                  seconds={answerSeconds}
                  title="Waktu menjawab (elapsed, bukan batas waktu)"
                  aria-label="Waktu menjawab, elapsed, bukan batas waktu"
                  className={cn(
                    answerSeconds > 120 && "text-amber-700",
                  )}
                />
              </TimerRoot>
            </div>
          </div>

          {/* Visi — satu-satunya yang memenuhi panggung, voice orb di bawahnya */}
          <div className="relative z-10 flex min-h-0 flex-1 items-center justify-center">
            <div className="flex flex-col items-center gap-3">
              <VisiMascot
                state={mascotState}
                size="full"
                showLabel={false}
                target={tracking ? trackerRef : null}
              />
              <div
                className="transition-transform duration-150"
                style={{ transform: `scale(${voiceScale})` }}
              >
                <Orb
                  {...voiceOrb.look}
                  size={56}
                  speed={voiceOrb.speed}
                  label={voiceOrb.label}
                  className="text-[var(--color-primary)]"
                />
              </div>
            </div>
          </div>

          {/* Kartu Pertanyaan Panggung Utama (Subtitle Card) */}
          <div className="relative z-10 mx-auto w-full max-w-xl px-3 pb-2 sm:px-4 sm:pb-3">
            {/* Mode revisi: pertanyaan sebelumnya yang jadi target, dengan
                label + latar berbeda supaya jelas bukan giliran berjalan. */}
            {revisionTarget && (
              <div className="relative overflow-hidden rounded-2xl border border-dashed border-[var(--color-primary)]/60 bg-[var(--color-surface-tint)] p-3.5 text-center shadow-sm sm:p-4">
                <div className="mb-1.5 flex flex-wrap items-center justify-center gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--color-primary)] px-2.5 py-0.5 text-[11px] font-semibold text-white">
                    Mode revisi
                  </span>
                  <span className="text-xs font-semibold uppercase tracking-wide text-[var(--color-primary)]">
                    Pertanyaan sebelumnya
                  </span>
                </div>
                <p className="text-xs font-medium text-[var(--color-secondary)]">
                  {revisionTarget.topicTitle}
                </p>
                <p
                  className={cn(
                    "font-serif-display mt-1.5 text-sm font-semibold leading-relaxed text-[var(--color-on-surface)] sm:text-base",
                    isJp && "font-jp",
                  )}
                >
                  &ldquo;{revisionTarget.questionText}&rdquo;
                </p>
                <div className="mt-2.5 flex flex-wrap items-center justify-center gap-2 text-[11px]">
                  <span className="text-[var(--color-secondary)]">
                    Jawab ulang lewat suara atau ketik di panel Obrolan.
                  </span>
                  <button
                    type="button"
                    onClick={handleCancelRevise}
                    className="rounded-full border border-[var(--color-primary)] px-2.5 py-1 font-semibold text-[var(--color-primary)] transition-colors hover:bg-[var(--color-primary)] hover:text-white"
                  >
                    Kembali ke pertanyaan sekarang
                  </button>
                </div>
              </div>
            )}
            <div
              key={turnNumber}
              className={cn(
                "card-glass relative overflow-hidden rounded-2xl border border-[var(--color-border-card)] bg-white/95 p-3.5 text-center shadow-sm backdrop-blur-md motion-safe:animate-[interviu-ai-enter_360ms_cubic-bezier(.23,1,.32,1)_both] transition-all duration-300 sm:p-4",
                revisionTarget && "hidden",
              )}
            >
              <div className="mb-1.5 flex flex-wrap items-center justify-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--color-primary)]/10 px-2.5 py-0.5 text-[11px] font-semibold text-[var(--color-primary)]">
                  <span className="relative flex size-1.5">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[var(--color-primary)] opacity-75" />
                    <span className="relative inline-flex size-1.5 rounded-full bg-[var(--color-primary)]" />
                  </span>
                  Pertanyaan {turnNumber} dari {state.totalTurns}
                </span>
                <span className="text-xs font-medium text-[var(--color-secondary)]">
                  • {activeTurn.topicTitle}
                </span>
              </div>

              {/* Teks Pertanyaan Utama */}
              <p
                className={cn(
                  "font-serif-display text-sm font-semibold leading-relaxed text-[var(--color-on-surface)] sm:text-base",
                  isJp && "font-jp",
                )}
              >
                {questionAudioReady
                  ? <>&ldquo;{questionText}&rdquo;</>
                  : "Visi sedang menyiapkan pertanyaan…"}
              </p>

              {/* Status Giliran Berbicara / Mendengarkan */}
              <div className="mt-2 flex items-center justify-center gap-2 text-[11px]">
                {manualSpeaking ? (
                  <span className="flex items-center gap-1.5 font-medium text-[var(--color-primary)]">
                    <SoundHigh className="h-3.5 w-3.5 animate-pulse" />
                    Visi sedang mengulang pertanyaan…
                  </span>
                ) : !questionAudioReady ? (
                  <span className="flex items-center gap-1.5 font-medium text-[var(--color-secondary)]">
                    <span className="size-1.5 animate-pulse rounded-full bg-[var(--color-primary)]" />
                    Visi sedang menyiapkan pertanyaan…
                  </span>
                ) : live.phase === "speaking" ? (
                  <span className="flex items-center gap-1.5 font-medium text-[var(--color-primary)]">
                    <SoundHigh className="h-3.5 w-3.5 animate-pulse" />
                    Visi sedang membacakan pertanyaan…
                  </span>
                ) : (live.phase === "processing" || isAdvancing) ? (
                  <span
                    role="status"
                    aria-live="polite"
                    className="flex items-center gap-1.5 font-medium text-[var(--color-secondary)]"
                  >
                    <span className="inline-block size-3 rounded-full border-2 border-[var(--color-primary)]/25 border-t-[var(--color-primary)] motion-safe:animate-spin" />
                    {pendingNextTurn !== null || advancingStep === "generating"
                      ? "Menyiapkan pertanyaan berikutnya…"
                      : live.phase === "processing" && !isAdvancing
                        ? "Menulis jawaban Anda…"
                        : "Menganalisis jawaban Anda…"}
                  </span>
                ) : live.phase === "listening" && !isAdvancing ? (
                  <span className="flex items-center gap-1.5 font-medium text-emerald-600">
                    <span className="inline-block size-1.5 rounded-full bg-emerald-500 animate-pulse" />
                    Giliran Anda: silakan bicara sekarang
                  </span>
                ) : null}
              </div>
              <div className="mt-2 flex justify-center">
                <AiMessageActions
                  text={activeTurn.questionText}
                  targetLang={state.targetLang}
                  speakerEnabled={speakerOn}
                  isReady={questionAudioReady}
                  onSpeakingChange={setManualSpeaking}
                />
              </div>
            </div>
          </div>

          {/* Banner: galat mikrofon / layanan */}
          {(live.micError || errorMsg) && (
            <div className="relative z-10 mx-3 mb-2 sm:mx-4 sm:mb-3">
              <div
                role="alert"
                className="flex flex-wrap items-center gap-2 rounded-[14px] border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs text-amber-800 motion-safe:animate-[interviu-ai-enter_320ms_cubic-bezier(.23,1,.32,1)_both]"
              >
                <WarningTriangle className="h-4 w-4 shrink-0" />
                <span className="flex-1">{live.micError ?? errorMsg}</span>
                {live.micError && (
                  <button
                    type="button"
                    onClick={() => setChatOpen(true)}
                    className="rounded-full bg-amber-800 px-2.5 py-1 font-semibold text-white"
                  >
                    Balas lewat Teks
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setErrorMsg(null)}
                  aria-label="Tutup pesan"
                  className="shrink-0"
                >
                  <Xmark className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          )}

          {/* Kabar menenangkan: jawaban tersimpan, giliran berikutnya
              sedang disiapkan di latar server. */}
          {waitingMsg && !errorMsg && !live.micError && (
            <div className="relative z-10 mx-3 mb-2 sm:mx-4 sm:mb-3">
              <div
                role="status"
                aria-live="polite"
                className="flex flex-wrap items-center gap-2 rounded-[14px] border border-sky-200 bg-sky-50 px-3.5 py-2.5 text-xs text-sky-800 motion-safe:animate-[interviu-ai-enter_320ms_cubic-bezier(.23,1,.32,1)_both]"
              >
                <span className="inline-block size-3 shrink-0 rounded-full border-2 border-sky-300/60 border-t-sky-600 motion-safe:animate-spin" />
                <span className="flex-1">{waitingMsg}</span>
                <button
                  type="button"
                  onClick={() => setWaitingMsg(null)}
                  aria-label="Tutup pesan"
                  className="shrink-0"
                >
                  <Xmark className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          )}

          {/* Banner: jawaban terdengar dalam bahasa lain dari bahasa latihan.
              Transkrip tetap apa adanya (tidak diterjemahkan), jadi
              pengguna perlu tahu kalau bahasa yang dia pakai berbeda. */}
          {languageMismatchNotice && (
            <div className="relative z-10 mx-3 mb-2 sm:mx-4 sm:mb-3">
              <div
                role="status"
                className="flex flex-wrap items-center gap-2 rounded-[14px] border border-sky-200 bg-sky-50 px-3.5 py-2.5 text-xs text-sky-800 motion-safe:animate-[interviu-ai-enter_320ms_cubic-bezier(.23,1,.32,1)_both]"
              >
                <InfoCircle className="h-4 w-4 shrink-0" />
                <span className="flex-1">{languageMismatchNotice}</span>
                <button
                  type="button"
                  onClick={() => setLanguageMismatchDismissed(true)}
                  aria-label="Tutup pesan"
                  className="shrink-0"
                >
                  <Xmark className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          )}

          {/* Panel obrolan: kanan bawah, di atas bar kontrol. */}
          {chatOpen && (
            <div
              className={cn(
                "absolute inset-x-3 bottom-20 z-20 max-h-[calc(100%-12rem)] overflow-y-auto rounded-3xl motion-safe:animate-[interviu-ai-modal_320ms_cubic-bezier(.23,1,.32,1)_both] sm:inset-x-auto sm:right-4 sm:top-16 sm:bottom-auto sm:max-h-[calc(100%-10rem)] sm:rounded-none",
              )}
            >
              <RoomChatPanel
                topicTitle={chatTopicTitle}
                question={chatQuestion}
                targetLang={state.targetLang}
                answer={chatAnswer}
                pronunciation={pronunciationWords}
                isJp={isJp}
                speakerEnabled={speakerOn}
                questionReady={questionAudioReady}
                onSpeakingChange={setManualSpeaking}
                showTextFallback={
                  muted ||
                  Boolean(live.micError) ||
                  Boolean(errorMsg) ||
                  revisionTurnNo !== null
                }
                textValue={textAnswer}
                onTextChange={setTextAnswer}
                onTextSubmit={handleTextSubmit}
                textPending={submitAnswer.isPending}
                reviseTurns={reviseTurns}
                revisionTurnNo={revisionTurnNo}
                revisionTarget={revisionTarget}
                onRevise={handleRevise}
                onCancelRevise={handleCancelRevise}
                isProcessing={live.phase === "processing"}
                isAdvancing={isAdvancing}
                advancingStatus={
                  advancingStep === "generating"
                    ? "Menyiapkan pertanyaan berikutnya…"
                    : "Menganalisis jawaban…"
                }
                onClose={() => setChatOpen(false)}
              />
            </div>
          )}

          {/* Pemicu obrolan */}
        </section>

        {/* ════════════════════════════════
            B. KONTROL PANGGUNGAN
        ════════════════════════════════ */}
        <div className="relative z-10 flex shrink-0 items-center justify-center border-t border-[var(--color-border-card)] bg-white px-3 py-3">
          <div className="flex items-center gap-1 rounded-full border border-[var(--color-border-card)] bg-white p-1.5 shadow-sm">
            <button
              type="button"
              onClick={() => setChatOpen((open) => !open)}
              aria-label={chatOpen ? "Tutup obrolan" : "Buka obrolan"}
              aria-pressed={chatOpen}
              title={chatOpen ? "Tutup obrolan" : "Buka obrolan"}
              className={cn(
                "relative inline-flex size-11 items-center justify-center rounded-full transition-colors",
                chatOpen
                  ? "bg-[var(--color-surface-tint)] text-[var(--color-primary)]"
                  : "text-[var(--color-secondary)] hover:bg-[var(--color-surface-mist)] hover:text-[var(--color-on-surface)]",
              )}
            >
              <ChatLines className="h-5 w-5" aria-hidden="true" />
              {!chatOpen && (
                <span className="absolute right-2 top-2 size-1.5 rounded-full bg-[var(--color-primary)]" aria-hidden="true" />
              )}
            </button>
            {/* Mikrofon */}
            <button
              type="button"
              onClick={() => setMuted((v) => !v)}
              aria-pressed={muted}
              title={muted ? "Aktifkan Mic" : "Matikan Mic"}
              className={cn(
                "inline-flex size-11 items-center justify-center rounded-full transition-colors",
                muted
                  ? "bg-red-50 text-red-600 hover:bg-red-100"
                  : "bg-[var(--color-surface-tint)] text-[var(--color-primary)]",
              )}
            >
              {muted ? (
                <MicrophoneMute className="h-5 w-5" aria-hidden="true" />
              ) : (
                <Microphone className="h-5 w-5" aria-hidden="true" />
              )}
              <span className="sr-only">
                {muted ? "Aktifkan Mic" : "Matikan Mic"}
              </span>
            </button>

            {/* Speaker */}
            <button
              type="button"
              onClick={() => setSpeakerOn((v) => !v)}
              aria-pressed={speakerOn}
              title={speakerOn ? "Matikan Suara Visi" : "Aktifkan Suara Visi"}
              className={cn(
                "inline-flex size-11 items-center justify-center rounded-full transition-colors",
                speakerOn
                  ? "bg-[var(--color-surface-tint)] text-[var(--color-primary)]"
                  : "bg-red-50 text-red-600 hover:bg-red-100",
              )}
            >
              {speakerOn ? (
                <SoundHigh className="h-5 w-5" aria-hidden="true" />
              ) : (
                <SoundOff className="h-5 w-5" aria-hidden="true" />
              )}
              <span className="sr-only">
                {speakerOn ? "Matikan Suara Visi" : "Aktifkan Suara Visi"}
              </span>
            </button>

            {/* Akhiri panggilan */}
            <button
              type="button"
              onClick={() => setStopDialogOpen(true)}
              title="Akhiri sesi"
              className="inline-flex size-11 items-center justify-center rounded-full bg-red-500 text-white transition-colors hover:bg-red-600"
            >
              <Phone className="h-5 w-5" aria-hidden="true" />
              <span className="sr-only">Akhiri</span>
            </button>
          </div>
        </div>
      </div>

      <AlertDialog
        isOpen={completionPhase !== "idle"}
        onOpenChange={(open) => {
          if (!open && completionPhase === "ready") setCompletionPhase("idle");
        }}
      >
        <AlertDialog.Backdrop>
          <AlertDialog.Container>
            <AlertDialog.Dialog className="mx-4 max-w-md card-flat motion-safe:animate-[interviu-ai-modal_360ms_cubic-bezier(.23,1,.32,1)_both] p-6">
              <AlertDialog.Header>
                <div className="mx-auto flex size-14 items-center justify-center rounded-full bg-emerald-50 text-emerald-600 motion-safe:animate-[interviu-ai-pop_320ms_cubic-bezier(.23,1,.32,1)_both]">
                  <CheckCircle className="size-7" aria-hidden="true" />
                </div>
                <AlertDialog.Heading className="mt-4 text-center font-serif-display text-xl text-[var(--color-on-surface)]">
                  Sesi wawancara selesai
                </AlertDialog.Heading>
              </AlertDialog.Header>
              <AlertDialog.Body className="mt-3 text-center text-sm leading-relaxed text-[var(--color-secondary)]">
                Jawabanmu sudah tersimpan dan sesi ini sudah ditutup. Buka review
                untuk melihat hasil analisis; proses analisis akan ditampilkan di
                halaman Report.
              </AlertDialog.Body>
              <AlertDialog.Footer className="mt-5 flex flex-col gap-2 sm:flex-row sm:justify-center">
                    <Button
                      variant="tertiary"
                      onPress={() => {
                        stopSpeaking();
                        router.push("/home");
                      }}
                      className="min-h-[44px] rounded-full"
                    >
                      Ke Beranda
                    </Button>
                    <Button
                      variant="primary"
                      onPress={() => {
                        stopSpeaking();
                        router.push(`/report/${sessionId}`);
                      }}
                      className="min-h-[44px] rounded-full bg-[var(--color-primary)] text-white"
                    >
                      Lihat Review
                    </Button>
              </AlertDialog.Footer>
            </AlertDialog.Dialog>
          </AlertDialog.Container>
        </AlertDialog.Backdrop>
      </AlertDialog>

      {/* ── Stop Session Confirmation ── */}
      <AlertDialog isOpen={stopDialogOpen} onOpenChange={setStopDialogOpen}>
        <AlertDialog.Backdrop>
          <AlertDialog.Container>
            <AlertDialog.Dialog className="mx-4 max-w-sm card-flat p-6">
              <AlertDialog.Header>
                <AlertDialog.Heading className="font-serif-display text-lg text-[var(--color-on-surface)]">
                  Akhiri sesi lebih awal?
                </AlertDialog.Heading>
              </AlertDialog.Header>
              <AlertDialog.Body className="mt-2 text-sm text-[var(--color-secondary)]">
                Bila sudah ada ≥ 1 jawaban, Anda diarahkan ke Laporan Parsial.
              </AlertDialog.Body>
              <AlertDialog.Footer className="mt-5 flex flex-col gap-2 sm:flex-row sm:justify-end">
                <Button
                  variant="tertiary"
                  onPress={() => setStopDialogOpen(false)}
                  className="min-h-[40px] rounded-full"
                >
                  Lanjut Latihan
                </Button>
                <Button
                  variant="danger"
                  onPress={handleStop}
                  isDisabled={stopSession.isPending}
                  className="min-h-[40px] rounded-full"
                >
                  {stopSession.isPending ? "Mengakhiri..." : "Akhiri Sesi"}
                </Button>
              </AlertDialog.Footer>
            </AlertDialog.Dialog>
          </AlertDialog.Container>
        </AlertDialog.Backdrop>
      </AlertDialog>
    </>
  );
}
