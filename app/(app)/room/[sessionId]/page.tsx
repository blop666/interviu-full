"use client";

import { use, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { AlertDialog, Button, Skeleton } from "@heroui/react";
import {
  ChatLines,
  CheckCircle,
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
  waitForReportReady,
  waitForNextTurn,
} from "@/hooks/use-interview";
import {
  useLiveCall,
  type LivePhase,
  type LiveSegment,
  type LiveTurn,
} from "@/hooks/use-live-call";
import { useBriefing, useGeneratePlan } from "@/hooks/use-plan";
import { useMascotState, type MascotAppState } from "@/hooks/use-mascot-state";
import { useTtsSpeaker, unlockAudioContext } from "@/hooks/use-speech";
import { queryKeys } from "@/lib/query-keys";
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
    // Prefetch audio pertanyaan 1 lebih awal ke server cache / HTTP cache
    if (activeTurn?.questionText && state?.targetLang) {
      void fetch("/api/speech/tts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text: activeTurn.questionText,
          targetLang: state.targetLang,
          purpose: "question",
        }),
      }).catch(() => {});
    }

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
  /** Panel obrolan di kanan bawah: pertanyaan, jawaban, pengucapan. */
  const [chatOpen, setChatOpen] = useState(false);
  const [textAnswer, setTextAnswer] = useState("");
  const [answerSeconds, setAnswerSeconds] = useState(0);
  const [prevLivePhase, setPrevLivePhase] = useState<LivePhase>("idle");
  /** Pertanyaan saat ini; dipakai saat mikrofon mati dan giliran maju lewat teks. */
  const [displayQuestion, setDisplayQuestion] = useState<string | null>(null);
  /** Holds the first/next question until TTS actually starts or text fallback is chosen. */
  const [revealedTurnNo, setRevealedTurnNo] = useState<number | null>(null);
  /** Umpan balik kemajuan AI saat memproses jawaban & menyusun pertanyaan berikutnya. */
  const [isAdvancing, setIsAdvancing] = useState(false);
  const [advancingStep, setAdvancingStep] = useState<"analyzing" | "generating" | null>(null);
  const [completionPhase, setCompletionPhase] = useState<"idle" | "analyzing" | "ready">("idle");
  /** Laporan sudah siap diproses; gerbang untuk membuka pilihan navigasi. */
  const [reportReady, setReportReady] = useState(false);
  const completionStartedRef = useRef(false);

  const { mascotState, setMascotState } = useMascotState("listening");
  const { speak } = useTtsSpeaker();
  const isMobile = useMediaQuery("(max-width: 639px)");

  const beginCompletion = () => {
    if (completionStartedRef.current) return;
    completionStartedRef.current = true;
    setCompletionPhase("analyzing");
    setReportReady(false);
    void waitForReportReady(sessionId, state?.totalTurns ?? 6).then(() => {
      // Laporan sudah bisa diambil. Pilihan navigasi baru muncul setelah
      // keempat tahap AI selesai ditampilkan (lihat AiProcessingPipeline).
      setReportReady(true);
    });
  };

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

  const activeTurn = state?.turns[state.turns.length - 1] ?? null;
  const turnNumber = activeTurn?.turnNumber ?? 0;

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
    if (!res.nextTurnPending) return null;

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
  const handleSegment = async (segment: LiveSegment): Promise<LiveTurn | null> => {
    setLastSegment(segment);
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
        return null;
      }
      setAdvancingStep("generating");
      const nextTurn = await resolveNextTurn(res);
      if (!nextTurn) {
        // Cek jika resolveNextTurn mendapati sesi sudah selesai
        const currentData = queryClient.getQueryData<InterviewStateDTO>(queryKeys.turns(sessionId));
        if (currentData?.status === "completed") {
          setMascotState("happy");
          beginCompletion();
          return null;
        }

        if (res.nextTurnPending) {
          setErrorMsg(
            "Giliran berikutnya belum siap. Tunggu sebentar lalu coba kirim lagi.",
          );
        }
        return null;
      }
      setDisplayQuestion(null);
      setRevealedTurnNo(null);
      return { turnNo: nextTurn.turnNumber, question: nextTurn.questionText };
    } catch (err) {
      setMascotState("error");
      setErrorMsg(
        err instanceof Error ? err.message : "Gagal mengirim jawaban Anda.",
      );
      return null;
    } finally {
      setIsAdvancing(false);
      setAdvancingStep(null);
    }
  };

  const live = useLiveCall({
    enabled: phase === "active",
    muted,
    speakerEnabled: speakerOn,
    // "Putar ulang" membunyikan suara Visi lewat pemutar terpisah. Recorder
    // harus dijeda supaya suara itu tidak ikut dianalisis sebagai jawaban.
    speakerBusy: manualSpeaking,
    sessionId,
    targetLang: state?.targetLang ?? "en-US",
    question: activeTurn?.questionText ?? "",
    turnNo: turnNumber,
    onSegment: handleSegment,
    onQuestionAudioReady: (turnNo) => {
      setRevealedTurnNo(turnNo);
    },
    onError: setErrorMsg,
  });

  /* ── Panel obrolan mengikuti fase panggilan: terbuka saat Visi bicara
        dan saat mikrofon gagal. ── */
  if (prevLivePhase !== live.phase) {
    setPrevLivePhase(live.phase);
    if (live.phase === "speaking" && !isMobile) {
      setChatOpen(true);
      setAnswerSeconds(0);
    } else if (live.phase === "error") {
      setChatOpen(true);
    }
  }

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
        if (currentData?.status === "completed") {
          setMascotState("happy");
          beginCompletion();
          return;
        }

        if (res.nextTurnPending) {
          setErrorMsg(
            "Giliran berikutnya belum siap. Tunggu sebentar lalu coba kirim lagi.",
          );
        }
        return;
      }
      // Mikrofon tidak aktif: giliran berikutnya dibacakan manual.
      setDisplayQuestion(null);
      setRevealedTurnNo(null);
      setChatOpen(true);
      try {
        if (speakerOn) {
          await speak(
            nextTurn.questionText,
            state?.targetLang ?? "en-US",
            "question",
            () => {
              // Teks muncul begitu Visi mulai bicara.
              setRevealedTurnNo(nextTurn.turnNumber);
            },
          );
        }
      } catch {
        // Kegagalan audio tidak boleh menahan teks pertanyaan.
      } finally {
        // Teks pertanyaan WAJIB tampil: audio sukses, gagal, atau dilewati.
        setRevealedTurnNo(nextTurn.turnNumber);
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
      <div className="flex min-h-[calc(100dvh-4rem)] items-center justify-center px-4">
        <div className="card-glass w-full max-w-xl p-6 text-center sm:p-8">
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
              <div className="relative mx-auto flex size-24 items-center justify-center rounded-full bg-[var(--color-surface-tint)] shadow-[0_0_0_10px_rgba(239,237,255,.55)]">
                <span className="absolute size-12 rounded-full border border-[var(--color-primary)]/20 motion-safe:animate-[interviu-ai-breathe_1.5s_ease-in-out_infinite]" />
                <span className="relative size-8 rounded-full bg-[var(--color-primary)]/70 motion-safe:animate-[interviu-ai-breathe_1.2s_ease-in-out_infinite]" />
              </div>
              <h2 className="mt-4 font-serif-display text-xl text-[var(--color-on-surface)]">
                Menyiapkan sesi wawancara...
              </h2>
              <p className="mt-1.5 text-sm text-[var(--color-secondary)]">
                Visi menyusun rencana interviewer lalu menyiapkan pertanyaan
                pertama. Proses ini butuh 10-20 detik.
              </p>
              <AiProcessingPipeline
                variant="tracker"
                className="mt-5 text-left"
                isComplete={Boolean(activeTurn)}
                onComplete={() => setPrepStagesDone(true)}
                steps={[
                  "Memuat profil dan konteks sesi",
                  "Menyiapkan pertanyaan pertama",
                  "Menyiapkan suara interviewer",
                  "Ruang wawancara siap",
                ]}
              />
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
  const questionIsRevealed = revealedTurnNo === activeTurn.turnNumber;
  const questionText = questionIsRevealed
    ? (displayQuestion ?? activeTurn.questionText)
    : "Visi sedang menyiapkan pertanyaan untukmu...";
  /** Jawaban giliran saat ini: hanya tampilkan bila milik giliran yang sedang aktif */
  const activeAnswer =
    activeTurn.answer?.answerText ??
    (lastSegment?.turnNo === activeTurn.turnNumber ? lastSegment.transcript : null);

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
              {(isAdvancing || live.phase === "processing") && (
                <div
                  role="status"
                  aria-live="polite"
                  className="mt-1 flex items-center gap-2 rounded-full border border-[var(--color-border-card)] bg-white/95 px-4 py-2 shadow-sm backdrop-blur-sm motion-safe:animate-[interviu-ai-enter_280ms_cubic-bezier(.23,1,.32,1)_both]"
                >
                  <span className="relative flex size-2">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[var(--color-primary)] opacity-75" />
                    <span className="relative inline-flex size-2 rounded-full bg-[var(--color-primary)]" />
                  </span>
                  <span className="text-xs font-medium text-[var(--color-on-surface)]">
                    {advancingStep === "generating"
                      ? "Visi sedang menyusun pertanyaan berikutnya…"
                      : "Visi sedang menganalisis jawaban Anda…"}
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Kartu Pertanyaan Panggung Utama (Subtitle Card) */}
          <div className="relative z-10 mx-auto w-full max-w-xl px-3 pb-2 sm:px-4 sm:pb-3">
            <div
              key={turnNumber}
              className="card-glass relative overflow-hidden rounded-2xl border border-[var(--color-border-card)] bg-white/95 p-3.5 text-center shadow-sm backdrop-blur-md motion-safe:animate-[interviu-ai-enter_360ms_cubic-bezier(.23,1,.32,1)_both] transition-all duration-300 sm:p-4"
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
                {questionIsRevealed ? <>&ldquo;{questionText}&rdquo;</> : questionText}
              </p>

              {/* Status Giliran Berbicara / Mendengarkan */}
              <div className="mt-2 flex items-center justify-center gap-2 text-[11px]">
                {manualSpeaking ? (
                  <span className="flex items-center gap-1.5 font-medium text-[var(--color-primary)]">
                    <SoundHigh className="h-3.5 w-3.5 animate-pulse" />
                    Visi sedang mengulang pertanyaan…
                  </span>
                ) : !questionIsRevealed ? (
                  <span className="flex items-center gap-1.5 font-medium text-[var(--color-secondary)]">
                    <span className="size-1.5 animate-pulse rounded-full bg-[var(--color-primary)]" />
                    Menyiapkan suara pertanyaan…
                  </span>
                ) : live.phase === "speaking" ? (
                  <span className="flex items-center gap-1.5 font-medium text-[var(--color-primary)]">
                    <SoundHigh className="h-3.5 w-3.5 animate-pulse" />
                    Visi sedang membacakan pertanyaan…
                  </span>
                ) : live.phase === "listening" && !isAdvancing ? (
                  <span className="flex items-center gap-1.5 font-medium text-emerald-600">
                    <span className="inline-block size-1.5 rounded-full bg-emerald-500 animate-pulse" />
                    Giliran Anda: silakan bicara sekarang
                  </span>
                ) : isAdvancing ? (
                  <span className="flex items-center gap-1.5 font-medium text-[var(--color-secondary)]">
                    <span className="inline-block size-1.5 rounded-full bg-[var(--color-primary)] animate-pulse" />
                    {advancingStep === "generating"
                      ? "Menyiapkan pertanyaan berikutnya…"
                      : "Menganalisis jawaban Anda…"}
                  </span>
                ) : null}
              </div>
              <div className="mt-2 flex justify-center">
                <AiMessageActions
                  text={activeTurn.questionText}
                  targetLang={state.targetLang}
                  speakerEnabled={speakerOn}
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

          {/* Panel obrolan: kanan bawah, di atas bar kontrol. */}
          {chatOpen && (
            <div
              className={cn(
                "absolute inset-x-0 bottom-0 z-20 max-h-[calc(100%-5rem)] overflow-y-auto rounded-t-3xl motion-safe:animate-[interviu-ai-modal_320ms_cubic-bezier(.23,1,.32,1)_both] sm:inset-x-auto sm:right-4 sm:top-16 sm:bottom-auto sm:max-h-[calc(100%-10rem)] sm:rounded-none",
              )}
            >
              <RoomChatPanel
                topicTitle={activeTurn.topicTitle}
                question={questionText}
                targetLang={state.targetLang}
                answer={activeAnswer}
                pronunciation={pronunciationWords}
                isJp={isJp}
                speakerEnabled={speakerOn}
                onSpeakingChange={setManualSpeaking}
                showTextFallback={muted || Boolean(live.micError) || Boolean(errorMsg)}
                textValue={textAnswer}
                onTextChange={setTextAnswer}
                onTextSubmit={handleTextSubmit}
                textPending={submitAnswer.isPending}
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
              {completionPhase === "analyzing" ? (
                <AlertDialog.Body className="mt-3 space-y-3">
                  <p className="text-center text-sm leading-relaxed text-[var(--color-secondary)]">
                    Jawabanmu sudah tersimpan. AI sedang menganalisis isi, bahasa,
                    dan koreksi tiap jawaban sebelum laporan ditampilkan.
                  </p>
                  <AiProcessingPipeline
                    variant="tracker"
                    compact
                    isComplete={reportReady}
                    onComplete={() => setCompletionPhase("ready")}
                    steps={[
                      "Menyimpan jawaban terakhir",
                      "Menganalisis isi dan bahasa",
                      "Memverifikasi koreksi",
                      "Menyusun laporan hasil",
                    ]}
                  />
                </AlertDialog.Body>
              ) : (
                <>
                  <AlertDialog.Body className="mt-3 text-center text-sm leading-relaxed text-[var(--color-secondary)]">
                    Analisis awal sudah siap. Lihat laporan lengkap atau kembali ke
                    beranda dan buka lagi kapan saja dari riwayat sesi.
                  </AlertDialog.Body>
                  <AlertDialog.Footer className="mt-5 flex flex-col gap-2 sm:flex-row sm:justify-center">
                    <Button
                      variant="tertiary"
                      onPress={() => router.push("/home")}
                      className="min-h-[44px] rounded-full"
                    >
                      Ke Beranda
                    </Button>
                    <Button
                      variant="primary"
                      onPress={() => router.push(`/report/${sessionId}`)}
                      className="min-h-[44px] rounded-full bg-[var(--color-primary)] text-white"
                    >
                      Lihat Laporan Hasil
                    </Button>
                  </AlertDialog.Footer>
                </>
              )}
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
