"use client";

import { use, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { AlertDialog, Button, Skeleton } from "@heroui/react";
import {
  ChatLines,
  ClockRotateRight,
  Home,
  LightBulb,
  Microphone,
  MicrophoneSpeaking,
  MoreHoriz,
  Pause,
  Refresh,
  SendDiagonal,
  SoundHigh,
  WarningTriangle,
  Xmark,
} from "iconoir-react";
import { Mascot } from "@/components/mascot/Mascot";
import { TtsPlayButton } from "@/components/speech/TtsPlayButton";
import { VoiceRecorderBar } from "@/components/speech/VoiceRecorderBar";
import { TimerDisplay, TimerIcon, TimerRoot } from "@/components/ui/timer";
import { useAnswerEvaluation } from "@/hooks/use-evaluation";
import {
  useAnswerHint,
  useInterviewState,
  useStopSession,
  useSubmitAnswer,
} from "@/hooks/use-interview";
import { useBriefing } from "@/hooks/use-plan";
import { useMascotState } from "@/hooks/use-mascot-state";
import { cn } from "@/lib/utils";
import type { AnswerHintDTO } from "@/types/interview";

/* ─── Waveform bar animation ─────────────────────────────────── */
function WaveformBars({
  active,
  side,
  className,
}: {
  active: boolean;
  side: "left" | "right";
  className?: string;
}) {
  const heights = [0.45, 0.65, 0.85, 1, 0.75, 0.55, 0.4];
  const ordered = side === "right" ? [...heights].reverse() : heights;
  return (
    <div
      className={cn("flex items-center gap-[3px]", className)}
      aria-hidden="true"
    >
      {ordered.map((h, i) => (
        <span
          key={i}
          className={cn(
            "w-[3px] rounded-full bg-[var(--color-primary)]/30 transition-all",
            active && "animate-pulse bg-[var(--color-primary)]/60",
          )}
          style={{
            height: `${Math.round(h * 32)}px`,
            animationDelay: active ? `${i * 80}ms` : "0ms",
            animationDuration: "900ms",
          }}
        />
      ))}
    </div>
  );
}

/* ─── Status label helper ────────────────────────────────────── */
function getMascotHeading(state: string): string {
  if (state === "speaking") return "Interviewer Berbicara";
  if (state === "thinking") return "Memproses Jawaban";
  if (state === "happy") return "Siap untuk Pertanyaan Berikutnya";
  if (state === "error") return "Gangguan Teknis";
  return "Wawancara Sedang Berlangsung";
}
function getMascotSubtext(state: string): string {
  if (state === "speaking") return "Dengarkan pertanyaan dengan seksama.";
  if (state === "thinking") return "Mohon tunggu sebentar...";
  if (state === "happy") return "Jawaban Anda berhasil diterima.";
  if (state === "error") return "Periksa koneksi atau izin mikrofon Anda.";
  return "Jawab pertanyaan dengan jelas dan percaya diri.";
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

  const { data: state, isLoading } = useInterviewState(sessionId);
  const { data: briefing } = useBriefing(sessionId);
  const submitAnswer = useSubmitAnswer(sessionId);
  const getHint = useAnswerHint(sessionId);
  const stopSession = useStopSession(sessionId);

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

  const [hint, setHint] = useState<AnswerHintDTO | null>(null);
  const [lastAnswerId, setLastAnswerId] = useState<string | null>(null);
  const [stopDialogOpen, setStopDialogOpen] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [tipsDismissed, setTipsDismissed] = useState(false);
  const [isMicActive, setIsMicActive] = useState(false);
  const [isAudioActive, setIsAudioActive] = useState(false);

  const { mascotState, setMascotState } = useMascotState("listening");

  const evalQuery = useAnswerEvaluation(
    state?.mode === "practice" ? lastAnswerId : null,
  );

  const activeTurn = state?.turns[state.turns.length - 1] ?? null;
  const draftKey = activeTurn
    ? `interviu:draft:${sessionId}:${activeTurn.turnNumber}`
    : null;

  const [answerText, setAnswerText] = useState("");
  const [loadedKey, setLoadedKey] = useState<string | null>(null);

  if (draftKey && loadedKey !== draftKey) {
    const saved =
      typeof window !== "undefined" ? localStorage.getItem(draftKey) : null;
    setLoadedKey(draftKey);
    setAnswerText(saved ?? "");
    setHint(null);
  }

  const handleTextChange = (val: string) => {
    setAnswerText(val);
    if (draftKey) localStorage.setItem(draftKey, val);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeTurn || !state) return;
    setErrorMsg(null);
    const trimmed = answerText.trim();
    if (trimmed.length < 1 || trimmed.length > 4000) {
      setErrorMsg("Jawaban tidak boleh kosong dan maksimal 4.000 karakter.");
      return;
    }
    try {
      setMascotState("thinking");
      const res = await submitAnswer.mutateAsync({
        turnNo: activeTurn.turnNumber,
        body: {
          answerText: trimmed,
          inputMode: "text",
          idempotencyKey: crypto.randomUUID(),
        },
      });
      if (draftKey) localStorage.removeItem(draftKey);
      setAnswerText("");
      setHint(null);
      if (state.mode === "practice") setLastAnswerId(res.answerId);
      if (res.sessionStatus === "completed") {
        setMascotState("happy");
        router.push(`/report/${sessionId}`);
      } else {
        setMascotState("listening");
      }
    } catch (err) {
      setMascotState("error");
      setErrorMsg(
        err instanceof Error
          ? err.message
          : "Gagal mengirim jawaban. Draf Anda aman.",
      );
    }
  };

  const handleStop = async () => {
    const res = await stopSession.mutateAsync();
    setStopDialogOpen(false);
    router.push(res.status === "partial" ? `/report/${sessionId}` : "/home");
  };

  /* ── Loading ── */
  if (isLoading || !state || !activeTurn) {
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

  /* ── Brief phase ── */
  if (phase === "brief") {
    const tips = briefing?.etiquetteTips ?? [
      "Jawab secara ringkas dengan struktur Situasi, Aksi, dan Hasil.",
      "Anda dapat berbicara lewat mikrofon atau mengetik jawaban.",
    ];

    return (
      <div className="flex min-h-[calc(100dvh-6rem)] items-center justify-center py-4">
        <div className="w-full max-w-xl rounded-[28px] border border-[var(--color-border)] bg-white p-6 shadow-[var(--shadow-soft)] sm:p-8">
          <div className="flex flex-col items-start gap-5 sm:flex-row sm:items-center">
            <div className="flex size-16 shrink-0 items-center justify-center rounded-[22px] bg-[var(--color-surface-tint)]">
              <Mascot state="idle" size="md" />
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

          <div className="mt-5 rounded-[22px] bg-[var(--color-surface-mist)]/60 p-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-[var(--color-secondary)]">
              Catatan Singkat
            </p>
            <ul className="mt-2 list-disc space-y-1.5 pl-4 text-sm text-[var(--color-on-surface)]">
              {tips.slice(0, 3).map((tip) => (
                <li key={tip}>{tip}</li>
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
        <div className="flex w-full max-w-md flex-col items-center rounded-[28px] border border-[var(--color-border)] bg-white p-8 text-center shadow-[var(--shadow-soft)]">
          <div className="flex size-28 items-center justify-center rounded-full bg-[var(--color-surface-tint)] ring-4 ring-[var(--color-primary)]/20">
            <span className="font-serif-display text-6xl text-[var(--color-primary)] tabular-nums">
              {countdown}
            </span>
          </div>
          <h2 className="mt-5 font-serif-display text-2xl text-[var(--color-on-surface)]">
            Bersiap, wawancara dimulai...
          </h2>
          <p className="mt-1 text-xs text-[var(--color-secondary)]">
            Pertanyaan pertama akan segera muncul.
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
     ACTIVE INTERVIEW ROOM
  ══════════════════════════════════════════════════════════════ */
  const isJp = state.targetLang === "ja-JP";
  const isSpeaking = mascotState === "speaking";
  const isListening = mascotState === "listening";
  const isThinking = mascotState === "thinking";
  const heading = getMascotHeading(mascotState);
  const subtext = getMascotSubtext(mascotState);

  /* Tips content — use hint if available, else static guidance */
  const tipsText =
    state.mode === "practice" && hint
      ? hint.bulletPoints[0] ?? "Gunakan struktur STAR: Situasi, Tugas, Aksi, Hasil."
      : "Berikan jawaban yang terstruktur: perkenalan, pengalaman, dan kontribusi Anda.";

  const practiceAspects =
    state.mode === "practice"
      ? (evalQuery.data?.contentEval?.aspects ?? [])
      : [];

  return (
    <>
      {/* ── Full-page interview canvas ── */}
      <div
        className="flex min-h-[calc(100dvh-3.5rem)] flex-col"
        style={{ background: "#F4F1FF" }}
      >
        {/* ── Subtle bg decoration ── */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden"
        >
          <div
            className="absolute -left-32 -top-32 h-96 w-96 rounded-full opacity-30"
            style={{ background: "radial-gradient(circle, #C9D0FF 0%, transparent 70%)" }}
          />
          <div
            className="absolute -right-32 bottom-0 h-80 w-80 rounded-full opacity-20"
            style={{ background: "radial-gradient(circle, #C9D0FF 0%, transparent 70%)" }}
          />
        </div>

        <div className="relative mx-auto flex w-full max-w-3xl flex-1 flex-col gap-5 px-4 pb-6 pt-4">

          {/* ════════════════════════════════
              A. FLOATING TOP NAV
          ════════════════════════════════ */}
          <nav className="flex items-center justify-between gap-3">
            {/* Left cluster */}
            <div className="flex items-center gap-2 rounded-full border border-[#E5E5F0] bg-white px-3 py-1.5 shadow-sm">
              {/* Logo mark */}
              <span className="font-serif-display text-sm font-semibold text-[#26225E]">
                iU
              </span>
              <span className="h-4 w-px bg-[#E5E5F0]" />
              <Link
                href="/home"
                aria-label="Kembali ke beranda"
                className="inline-flex h-8 w-8 items-center justify-center rounded-full text-[#777B96] transition-colors hover:bg-[#EFEDFF] hover:text-[#26225E]"
              >
                <Home className="h-4 w-4" />
              </Link>
              <span className="h-4 w-px bg-[#E5E5F0]" />
              {/* Progress pill */}
              <span className="rounded-full bg-[#EFEDFF] px-2.5 py-0.5 text-xs font-semibold text-[#3930B8] tabular-nums">
                Q{activeTurn.turnNumber}/{state.totalTurns}
              </span>
            </div>

            {/* Right cluster */}
            <div className="flex items-center gap-2">
              {/* Timer */}
              <TimerRoot className="rounded-full border border-[#E5E5F0] bg-white shadow-sm">
                <TimerIcon loading={isThinking} />
                <TimerDisplay seconds={90} />
              </TimerRoot>
              {/* Options menu stub */}
              <button
                type="button"
                aria-label="Opsi sesi"
                className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#E5E5F0] bg-white text-[#777B96] shadow-sm transition-colors hover:bg-[#EFEDFF] hover:text-[#26225E]"
              >
                <MoreHoriz className="h-4 w-4" />
              </button>
            </div>
          </nav>

          {/* ════════════════════════════════
              B. MASCOT + WAVEFORM STAGE
          ════════════════════════════════ */}
          <div className="flex flex-col items-center gap-3">
            <div className="relative flex items-center justify-center gap-5">
              {/* Left waveform */}
              <WaveformBars
                active={isSpeaking || isListening}
                side="left"
                className="hidden sm:flex"
              />

              {/* Mascot in lavender circle */}
              <div className="relative">
                {/* Outer decorative ring */}
                <div className="absolute inset-0 -m-3 rounded-full border-2 border-[#C9D0FF]/40" />
                <div className="absolute inset-0 -m-6 rounded-full border border-[#C9D0FF]/20" />
                {/* Circle bg */}
                <div className="flex size-32 items-center justify-center rounded-full bg-[#EFEDFF] sm:size-36">
                  <Mascot state={mascotState} size="lg" className="scale-90" />
                </div>
              </div>

              {/* Right waveform */}
              <WaveformBars
                active={isSpeaking || isListening}
                side="right"
                className="hidden sm:flex"
              />
            </div>

            {/* C. STATUS HEADER */}
            <div className="text-center">
              <h1 className="font-serif-display text-2xl font-semibold text-[#26225E] sm:text-3xl">
                {heading}
              </h1>
              <p className="mt-1 text-sm text-[#777B96]">{subtext}</p>
            </div>

            {/* D. AUDIO STATUS INDICATORS */}
            <div className="inline-flex items-center gap-0 overflow-hidden rounded-full border border-[#E5E5F0] bg-white shadow-sm">
              <div className="flex items-center gap-2 px-4 py-2 text-xs font-medium text-[#26225E]">
                <Microphone className="h-3.5 w-3.5 text-[#777B96]" aria-hidden="true" />
                <span>Mikrofon</span>
                <span
                  className={cn(
                    "size-2 rounded-full",
                    isMicActive ? "bg-[#22A879]" : "bg-[#777B96]/40",
                  )}
                  aria-label={isMicActive ? "Aktif" : "Nonaktif"}
                />
              </div>
              <div className="h-5 w-px bg-[#E5E5F0]" />
              <div className="flex items-center gap-2 px-4 py-2 text-xs font-medium text-[#26225E]">
                <SoundHigh className="h-3.5 w-3.5 text-[#777B96]" aria-hidden="true" />
                <span>Audio</span>
                <span
                  className={cn(
                    "size-2 rounded-full",
                    isAudioActive ? "bg-[#22A879]" : "bg-[#777B96]/40",
                  )}
                  aria-label={isAudioActive ? "Aktif" : "Nonaktif"}
                />
              </div>
            </div>
          </div>

          {/* Error banner */}
          {errorMsg && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-[14px] border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-700"
            >
              <WarningTriangle className="mt-0.5 h-4 w-4 shrink-0" />
              <span className="flex-1">{errorMsg}</span>
              <button
                type="button"
                onClick={() => setErrorMsg(null)}
                aria-label="Tutup pesan error"
                className="shrink-0"
              >
                <Xmark className="h-3.5 w-3.5" />
              </button>
            </div>
          )}

          {/* ════════════════════════════════
              E+F. QUESTION CARD + TIPS
          ════════════════════════════════ */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-12">

            {/* E. Current Question Card */}
            <div className="relative overflow-hidden rounded-[22px] border border-[#E5E5F0] bg-white p-5 shadow-sm sm:col-span-8">
              {/* Decorative chat icon */}
              <div
                aria-hidden="true"
                className="absolute right-4 top-4 opacity-10"
              >
                <ChatLines className="h-16 w-16 text-[#3930B8]" />
              </div>

              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <div className="flex size-7 items-center justify-center rounded-lg bg-[#EFEDFF]">
                    <ChatLines className="h-4 w-4 text-[#3930B8]" />
                  </div>
                  <span className="text-xs font-semibold text-[#26225E]">
                    Pertanyaan Saat Ini
                  </span>
                </div>
                <span className="rounded-full bg-[#EFEDFF] px-2.5 py-0.5 text-xs font-semibold text-[#3930B8] tabular-nums">
                  {activeTurn.turnNumber}/{state.totalTurns}
                </span>
              </div>

              <p
                aria-live="polite"
                className={cn(
                  "relative z-10 mt-3 text-sm font-medium leading-relaxed text-[#26225E] sm:text-base",
                  isJp && "font-jp",
                )}
              >
                {activeTurn.questionText}
              </p>

              <div className="mt-4 flex items-center justify-between gap-3 border-t border-[#E5E5F0] pt-3">
                <div className="flex items-center gap-1.5 text-[11px] text-[#777B96]">
                  <ClockRotateRight className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Waktu untuk menjawab: 02:00</span>
                </div>
                <TtsPlayButton
                  text={activeTurn.questionText}
                  targetLang={state.targetLang}
                  purpose="question"
                  label="Putar"
                  onSpeakingChange={(speaking) => {
                    setMascotState(speaking ? "speaking" : "listening");
                    setIsAudioActive(speaking);
                  }}
                />
              </div>
            </div>

            {/* F. Tips card */}
            {!tipsDismissed && (
              <div className="rounded-[22px] border border-[#E5E5F0] bg-[#EFEDFF] p-4 shadow-sm sm:col-span-4">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="text-base" aria-hidden="true">💡</span>
                    <span className="text-xs font-semibold text-[#26225E]">Tips</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setTipsDismissed(true)}
                    aria-label="Tutup tips"
                    className="text-[#777B96] transition-colors hover:text-[#26225E]"
                  >
                    <Xmark className="h-3.5 w-3.5" />
                  </button>
                </div>
                <p className="mt-2 text-xs leading-relaxed text-[#777B96]">
                  {tipsText}
                </p>

                {/* Practice mode: hint button */}
                {state.mode === "practice" && !hint && (
                  <button
                    type="button"
                    disabled={getHint.isPending}
                    onClick={async () => {
                      const res = await getHint.mutateAsync(activeTurn.turnNumber);
                      setHint(res);
                    }}
                    className="mt-3 inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#3930B8] transition-opacity hover:opacity-70 disabled:opacity-40"
                  >
                    <Refresh className="h-3 w-3" />
                    {getHint.isPending ? "Menyusun..." : "Kerangka Jawaban"}
                  </button>
                )}

                {/* Hint bullet points */}
                {hint && (
                  <ul className="mt-2 list-disc space-y-1 pl-4 text-[11px] text-[#26225E]">
                    {hint.bulletPoints.slice(0, 3).map((pt) => (
                      <li key={pt}>{pt}</li>
                    ))}
                  </ul>
                )}
              </div>
            )}

            {/* If tips dismissed, show Q&A hint icon to restore */}
            {tipsDismissed && (
              <button
                type="button"
                onClick={() => setTipsDismissed(false)}
                className="flex items-center justify-center gap-1.5 rounded-[22px] border border-dashed border-[#C9D0FF] bg-[#EFEDFF]/50 p-4 text-xs font-medium text-[#3930B8] transition-colors hover:bg-[#EFEDFF] sm:col-span-4"
              >
                <LightBulb className="h-4 w-4" />
                Tampilkan Tips
              </button>
            )}
          </div>

          {/* Practice mode: evaluation aspects after first answer */}
          {practiceAspects.length > 0 && (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {practiceAspects.map((asp) => (
                <div
                  key={asp.key}
                  className="rounded-[22px] border border-[#E5E5F0] bg-white p-3 shadow-sm"
                >
                  <span className="text-[11px] text-[#777B96]">{asp.label}</span>
                  <p className="mt-1 font-serif-display text-xl text-[#26225E] tabular-nums">
                    {asp.score}
                    <span className="text-xs font-normal text-[#777B96]">/100</span>
                  </p>
                </div>
              ))}
            </div>
          )}

          {/* ════════════════════════════════
              G. ANSWER INPUT AREA
          ════════════════════════════════ */}
          <form onSubmit={handleSubmit}>
            <div className="rounded-[22px] border border-[#E5E5F0] bg-white p-4 shadow-sm focus-within:border-[#3930B8] focus-within:ring-2 focus-within:ring-[#3930B8]/15">
              <textarea
                rows={4}
                value={answerText}
                onChange={(e) => handleTextChange(e.target.value)}
                placeholder="Ketik jawaban Anda di sini…"
                disabled={submitAnswer.isPending}
                maxLength={4000}
                aria-label="Kolom jawaban"
                className={cn(
                  "w-full resize-none border-0 bg-transparent text-sm leading-relaxed text-[#26225E] placeholder:text-[#777B96]/60 focus:outline-none",
                  isJp && "font-jp",
                )}
              />

              {/* Answer footer row */}
              <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-[#E5E5F0] pt-3">
                {/* Left: char counter + voice recorder */}
                <div className="flex items-center gap-3">
                  <span
                    className={cn(
                      "text-[11px] tabular-nums",
                      answerText.trim().length > 3500
                        ? "text-amber-600"
                        : "text-[#777B96]",
                    )}
                  >
                    {answerText.trim().length} / 4.000
                  </span>
                  <VoiceRecorderBar
                    sessionId={sessionId}
                    turnNo={activeTurn.turnNumber}
                    targetLang={state.targetLang}
                    onTranscriptReady={(text) =>
                      handleTextChange(answerText ? `${answerText} ${text}` : text)
                    }
                    onRecordingStateChange={(rec) => {
                      setMascotState(rec ? "listening" : "thinking");
                      setIsMicActive(rec);
                    }}
                    onError={(msg) => setErrorMsg(msg)}
                  />
                </div>

                {/* Right: send button */}
                <Button
                  type="submit"
                  variant="primary"
                  isDisabled={
                    submitAnswer.isPending || answerText.trim().length === 0
                  }
                  className="min-h-[40px] rounded-full bg-[#3930B8] px-5 text-xs font-semibold text-white hover:bg-[#26225E] disabled:opacity-40"
                >
                  <SendDiagonal className="h-3.5 w-3.5" aria-hidden="true" />
                  {submitAnswer.isPending ? "Mengirim..." : "Kirim Jawaban"}
                </Button>
              </div>
            </div>
          </form>

          {/* ════════════════════════════════
              H. BOTTOM CONTROL BAR
          ════════════════════════════════ */}
          <div className="flex items-center justify-center gap-3">
            <div className="inline-flex items-center gap-0 overflow-hidden rounded-full border border-[#E5E5F0] bg-white shadow-sm">
              {/* Microphone control */}
              <button
                type="button"
                onClick={() => setIsMicActive((v) => !v)}
                className={cn(
                  "flex items-center gap-2 px-5 py-2.5 text-xs font-medium transition-colors",
                  isMicActive
                    ? "bg-[#EFEDFF] text-[#3930B8]"
                    : "text-[#777B96] hover:bg-[#EFEDFF]/60 hover:text-[#26225E]",
                )}
              >
                <Microphone className="h-4 w-4" aria-hidden="true" />
                {isMicActive ? "Matikan Mic" : "Aktifkan Mic"}
              </button>

              <div className="h-5 w-px bg-[#E5E5F0]" />

              {/* Audio control */}
              <button
                type="button"
                onClick={() => setIsAudioActive((v) => !v)}
                className={cn(
                  "flex items-center gap-2 px-5 py-2.5 text-xs font-medium transition-colors",
                  isAudioActive
                    ? "bg-[#EFEDFF] text-[#3930B8]"
                    : "text-[#777B96] hover:bg-[#EFEDFF]/60 hover:text-[#26225E]",
                )}
              >
                <SoundHigh className="h-4 w-4" aria-hidden="true" />
                {isAudioActive ? "Matikan Audio" : "Aktifkan Audio"}
              </button>
            </div>

            {/* End session — danger */}
            <button
              type="button"
              onClick={() => setStopDialogOpen(true)}
              className="inline-flex min-h-[40px] items-center gap-2 rounded-full bg-[#EF4444] px-5 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-red-600"
            >
              <Pause className="h-4 w-4" aria-hidden="true" />
              Akhiri
            </button>
          </div>

          {/* Decision trace (subtle) */}
          <div className="rounded-[14px] border border-[#E5E5F0]/60 bg-white/60 px-3.5 py-2.5 text-[11px] text-[#777B96]">
            <strong className="text-[#26225E]">Jejak Keputusan:</strong>{" "}
            {activeTurn.decisionNote}
          </div>
        </div>
      </div>

      {/* ── Stop Session Confirmation ── */}
      <AlertDialog isOpen={stopDialogOpen} onOpenChange={setStopDialogOpen}>
        <AlertDialog.Backdrop>
          <AlertDialog.Container>
            <AlertDialog.Dialog className="mx-4 max-w-sm rounded-[28px] border border-[var(--color-border)] bg-white p-6">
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
