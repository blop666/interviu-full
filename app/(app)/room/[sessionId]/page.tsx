"use client";

import { use, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertDialog,
  Button,
  Card,
  ProgressBar,
  Skeleton,
} from "@heroui/react";
import {
  Compress,
  Expand,
  Home,
  LightBulb,
  Pause,
  Refresh,
  SendDiagonal,
  WarningTriangle,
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
import { useMascotState } from "@/hooks/use-mascot-state";
import type { AnswerHintDTO } from "@/types/interview";

export default function InterviewRoomPage({
  params,
}: {
  params: Promise<{ sessionId: string }>;
}) {
  const { sessionId } = use(params);
  const router = useRouter();
  const { data: state, isLoading } = useInterviewState(sessionId);
  const submitAnswer = useSubmitAnswer(sessionId);
  const getHint = useAnswerHint(sessionId);
  const stopSession = useStopSession(sessionId);

  const [isFullscreen, setIsFullscreen] = useState(false);
  const [hint, setHint] = useState<AnswerHintDTO | null>(null);
  const [lastAnswerId, setLastAnswerId] = useState<string | null>(null);
  const [stopDialogOpen, setStopDialogOpen] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const { mascotState, setMascotState } = useMascotState("listening");

  const evalQuery = useAnswerEvaluation(
    state?.mode === "practice" ? lastAnswerId : null
  );

  const activeTurn = state?.turns[state.turns.length - 1] ?? null;
  const draftKey = activeTurn ? `interviu:draft:${sessionId}:${activeTurn.turnNumber}` : null;

  const [answerText, setAnswerText] = useState("");
  const [loadedKey, setLoadedKey] = useState<string | null>(null);

  if (draftKey && loadedKey !== draftKey) {
    const saved = typeof window !== "undefined" ? localStorage.getItem(draftKey) : null;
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

      if (state.mode === "practice") {
        setLastAnswerId(res.answerId);
      }
      if (res.sessionStatus === "completed") {
        setMascotState("happy");
        router.push(`/report/${sessionId}`);
      } else {
        setMascotState("listening");
      }
    } catch (err) {
      setMascotState("error");
      setErrorMsg(
        err instanceof Error ? err.message : "Gagal mengirim jawaban. Draf Anda aman."
      );
    }
  };

  const handleStop = async () => {
    const res = await stopSession.mutateAsync();
    setStopDialogOpen(false);
    if (res.status === "partial") {
      router.push(`/report/${sessionId}`);
    } else {
      router.push("/home");
    }
  };

  if (isLoading || !state || !activeTurn) {
    return (
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <Skeleton className="h-[420px] rounded-2xl lg:col-span-8" />
        <Skeleton className="h-[420px] rounded-2xl lg:col-span-4" />
      </div>
    );
  }

  const isJp = state.targetLang === "ja-JP";
  const practiceAspects = evalQuery.data?.contentEval?.aspects ?? [];

  const chatComposer = (
    <form onSubmit={handleSubmit} className="mt-2 space-y-2">
      <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-2.5 focus-within:border-[var(--color-primary)] focus-within:ring-2 focus-within:ring-[var(--color-primary)]/20">
        <textarea
          rows={3}
          value={answerText}
          onChange={(e) => handleTextChange(e.target.value)}
          placeholder="Ketik jawaban Anda di sini..."
          disabled={submitAnswer.isPending}
          maxLength={4000}
          className={`w-full resize-none border-0 bg-transparent text-xs leading-relaxed text-[var(--color-on-surface)] focus:outline-none ${
            isJp ? "font-jp" : ""
          }`}
        />
        <div className="mt-1.5 flex items-center justify-between gap-2">
          <span className="text-[11px] text-[var(--color-secondary)] tabular-nums">
            {answerText.trim().length} / 4.000
          </span>
          <Button
            type="submit"
            variant="primary"
            size="sm"
            isDisabled={submitAnswer.isPending || answerText.trim().length === 0}
            className="min-h-[34px] rounded-full bg-[var(--color-primary)] px-3.5 text-xs font-medium text-white"
          >
            <SendDiagonal className="h-3.5 w-3.5" />
            {submitAnswer.isPending ? "Kirim..." : "Kirim"}
          </Button>
        </div>
      </div>
    </form>
  );

  return (
    <>
      {/* Fullscreen Mode Overlay */}
      {isFullscreen ? (
        <div className="fixed inset-0 z-40 flex flex-col justify-between bg-[var(--color-surface-mist)] p-4 sm:p-6">
          {/* Top Floating Bar */}
          <div className="flex items-center justify-between gap-3">
            <div className="inline-flex items-center gap-2 rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-1.5 shadow-sm">
              <span className="font-serif-display text-sm font-semibold text-[var(--color-primary)]">
                iU
              </span>
              <span className="h-4 w-px bg-[var(--color-border)]" />
              <Link
                href="/home"
                aria-label="Beranda"
                className="inline-flex h-8 w-8 items-center justify-center rounded-full text-[var(--color-secondary)] hover:bg-[var(--color-surface-mist)]"
              >
                <Home className="h-4 w-4" />
              </Link>
              <span className="rounded-full bg-[var(--color-surface-tint)] px-2.5 py-0.5 text-xs font-medium text-[var(--color-primary)] tabular-nums">
                Q{activeTurn.turnNumber}/6
              </span>
            </div>

            <div className="flex items-center gap-2">
              <TimerRoot>
                <TimerIcon loading />
                <TimerDisplay seconds={90} />
              </TimerRoot>
              <button
                type="button"
                onClick={() => setIsFullscreen(false)}
                aria-label="Keluar layar penuh"
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-on-surface)] shadow-sm hover:bg-[var(--color-surface-tint)]"
              >
                <Compress className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Center Mascot Stage */}
          <div className="flex flex-1 flex-col items-center justify-center py-4">
            <Mascot state={mascotState} size="lg" />
          </div>

          {/* Bottom Floating Row */}
          <div className="grid grid-cols-1 items-end gap-4 lg:grid-cols-12">
            {/* Bottom-left Mini Chat */}
            <Card className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-3.5 shadow-[var(--shadow-soft)] lg:col-span-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-[var(--color-on-surface)]">
                  INTERVIU CHAT · Q{activeTurn.turnNumber}/6
                </span>
                <button
                  type="button"
                  onClick={() => setIsFullscreen(false)}
                  className="text-[11px] font-medium text-[var(--color-primary)] hover:underline"
                >
                  + Semua Pertanyaan
                </button>
              </div>
              {chatComposer}
            </Card>

            {/* Bottom-center Call Controls */}
            <div className="flex flex-col items-center justify-center gap-2.5 lg:col-span-4">
              {state.mode === "practice" && (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  isDisabled={getHint.isPending}
                  onPress={async () => {
                    const res = await getHint.mutateAsync(activeTurn.turnNumber);
                    setHint(res);
                  }}
                  className="min-h-[38px] rounded-full border-[var(--color-border)] bg-[var(--color-surface)] px-4 text-xs font-medium shadow-sm"
                >
                  <Refresh className="h-3.5 w-3.5" />
                  Kerangka Jawaban
                </Button>
              )}
              <div className="flex items-center gap-2.5">
                <VoiceRecorderBar
                  sessionId={sessionId}
                  turnNo={activeTurn.turnNumber}
                  targetLang={state.targetLang}
                  onTranscriptReady={(text) =>
                    handleTextChange(answerText ? `${answerText} ${text}` : text)
                  }
                  onRecordingStateChange={(rec) =>
                    setMascotState(rec ? "listening" : "thinking")
                  }
                  onError={(msg) => setErrorMsg(msg)}
                />
                <Button
                  type="button"
                  variant="danger"
                  onPress={() => setStopDialogOpen(true)}
                  className="min-h-[40px] rounded-full px-4 text-xs font-medium"
                >
                  <Pause className="h-3.5 w-3.5" />
                  Akhiri
                </Button>
              </div>
            </div>

            {/* Bottom-right Speech Bubble */}
            <Card className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 shadow-[var(--shadow-soft)] lg:col-span-4">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-medium text-[var(--color-primary)]">
                  {activeTurn.topicTitle}
                </span>
                <TtsPlayButton
                  text={activeTurn.questionText}
                  targetLang={state.targetLang}
                  purpose="question"
                  label="Putar"
                  onSpeakingChange={(speaking) =>
                    setMascotState(speaking ? "speaking" : "listening")
                  }
                />
              </div>
              <p
                aria-live="polite"
                className={`mt-2 text-sm font-medium leading-relaxed text-[var(--color-on-surface)] ${
                  isJp ? "font-jp" : ""
                }`}
              >
                {activeTurn.questionText}
              </p>
            </Card>
          </div>
        </div>
      ) : (
        /* Normal Dashboard - Interview Layout */
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          {/* Left/Center Main Column */}
          <div className="space-y-5 lg:col-span-8">
            {errorMsg && (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-700"
              >
                <WarningTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            {/* Video-Call Mascot Stage */}
            <Card className="relative flex min-h-[340px] flex-col justify-between rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface-mist)]/75 p-4 sm:p-5">
              <div className="flex items-center justify-between gap-2">
                <TimerRoot>
                  <TimerIcon loading />
                  <TimerDisplay seconds={90} />
                </TimerRoot>

                <div className="flex items-center gap-2">
                  <TtsPlayButton
                    text={activeTurn.questionText}
                    targetLang={state.targetLang}
                    purpose="question"
                    label="Putar"
                    onSpeakingChange={(speaking) =>
                      setMascotState(speaking ? "speaking" : "listening")
                    }
                  />
                  <button
                    type="button"
                    onClick={() => setIsFullscreen(true)}
                    aria-label="Mode layar penuh"
                    className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-on-surface)] hover:bg-[var(--color-surface-tint)]"
                  >
                    <Expand className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <div className="my-4 flex flex-col items-center justify-center text-center">
                <Mascot state={mascotState} size="lg" />
                <p
                  aria-live="polite"
                  className={`mt-3 max-w-xl text-sm font-medium text-[var(--color-on-surface)] ${
                    isJp ? "font-jp" : ""
                  }`}
                >
                  &ldquo;{activeTurn.questionText}&rdquo;
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3">
                <VoiceRecorderBar
                  sessionId={sessionId}
                  turnNo={activeTurn.turnNumber}
                  targetLang={state.targetLang}
                  onTranscriptReady={(text) =>
                    handleTextChange(answerText ? `${answerText} ${text}` : text)
                  }
                  onRecordingStateChange={(rec) =>
                    setMascotState(rec ? "listening" : "thinking")
                  }
                  onError={(msg) => setErrorMsg(msg)}
                />

                <Button
                  type="button"
                  variant="danger"
                  onPress={() => setStopDialogOpen(true)}
                  className="min-h-[40px] rounded-full px-4 text-xs font-medium"
                >
                  <Pause className="h-3.5 w-3.5" />
                  Akhiri Sesi
                </Button>
              </div>
            </Card>

            {/* Bottom Performance Review (Practice) or Neutral Status (Simulation) */}
            <div>
              <h2 className="mb-3 font-serif-display text-lg text-[var(--color-on-surface)]">
                {state.mode === "practice" ? "Evaluasi Jawaban" : "Status Sesi"}
              </h2>

              {state.mode === "simulation" ? (
                <Card className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 text-xs text-[var(--color-secondary)]">
                  Mode Simulasi aktif — skor dan koreksi ditampilkan setelah 6 pertanyaan selesai.
                </Card>
              ) : practiceAspects.length > 0 ? (
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {practiceAspects.map((asp) => (
                    <Card
                      key={asp.key}
                      className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-medium text-[var(--color-secondary)]">
                          {asp.label}
                        </span>
                        <span className="font-serif-display text-xl text-[var(--color-on-surface)] tabular-nums">
                          {asp.score} <span className="text-xs font-normal">/ 100</span>
                        </span>
                      </div>
                      <ProgressBar
                        value={asp.score}
                        maxValue={100}
                        aria-label={asp.label}
                        className="mt-2.5"
                      />
                    </Card>
                  ))}
                </div>
              ) : (
                <Card className="rounded-2xl border border-dashed border-[var(--color-border)] bg-[var(--color-surface)] p-4 text-xs text-[var(--color-secondary)]">
                  Skor 4 aspek akan muncul di sini setelah Anda mengirim jawaban pertama.
                </Card>
              )}
            </div>
          </div>

          {/* Right Panel: INTERVIU CHAT */}
          <aside className="flex flex-col justify-between rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 lg:col-span-4">
            <div className="space-y-3">
              <div className="flex items-center justify-between border-b border-[var(--color-border-subtle)] pb-3">
                <span className="text-xs font-bold tracking-wide text-[var(--color-on-surface)] uppercase">
                  InterviU Chat
                </span>
                <span className="rounded-full bg-[var(--color-surface-tint)] px-2.5 py-0.5 text-[11px] font-medium text-[var(--color-primary)]">
                  {state.mode === "practice" ? "Latihan" : "Simulasi"}
                </span>
              </div>

              <div className="max-h-[420px] space-y-2.5 overflow-y-auto pr-1 custom-scrollbar">
                {state.turns.map((turn) => {
                  const isCurrent = turn.turnNumber === activeTurn.turnNumber && !turn.answer;
                  return (
                    <div
                      key={turn.id}
                      className={`rounded-xl border p-3 ${
                        isCurrent
                          ? "border-[var(--color-primary)]/40 bg-[var(--color-surface-tint)]/30"
                          : "border-[var(--color-border-subtle)] bg-[var(--color-surface-mist)]/40"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--color-on-surface)]">
                          <span className="rounded bg-[var(--color-on-surface)] px-1.5 py-0.5 text-[10px] text-white tabular-nums">
                            Q{turn.turnNumber}
                          </span>
                          <span className="truncate">{turn.topicTitle}</span>
                        </span>
                        <span className="text-[10px] text-[var(--color-secondary)] tabular-nums">
                          {turn.turnNumber}/6
                        </span>
                      </div>

                      <p className={`mt-1.5 text-xs text-[var(--color-on-surface)] ${isJp ? "font-jp" : ""}`}>
                        {turn.questionText}
                      </p>

                      {turn.answer ? (
                        <p className="mt-2 rounded-lg bg-white p-2 text-xs text-[var(--color-secondary)]">
                          {turn.answer.answerText}
                        </p>
                      ) : (
                        <>
                          {chatComposer}
                          {state.mode === "practice" && (
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              isDisabled={getHint.isPending}
                              onPress={async () => {
                                const res = await getHint.mutateAsync(turn.turnNumber);
                                setHint(res);
                              }}
                              className="mt-2 min-h-[34px] w-full rounded-full border-[var(--color-border)] text-[11px]"
                            >
                              <LightBulb className="h-3.5 w-3.5" />
                              {getHint.isPending ? "Menyusun..." : "Bantu Kerangka Jawaban"}
                            </Button>
                          )}
                        </>
                      )}
                    </div>
                  );
                })}
              </div>

              {state.mode === "practice" && hint && (
                <div className="rounded-xl bg-[var(--color-cream)]/70 p-3 text-xs">
                  <p className="font-semibold text-[var(--color-on-surface)]">Kerangka CV:</p>
                  <ul className="mt-1 list-disc space-y-0.5 pl-4 text-[var(--color-secondary)]">
                    {hint.bulletPoints.map((pt) => (
                      <li key={pt}>{pt}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            <div className="mt-4 space-y-2 border-t border-[var(--color-border-subtle)] pt-3">
              <div className="rounded-xl bg-[var(--color-surface-mist)]/60 p-3 text-[11px] text-[var(--color-secondary)]">
                <strong className="text-[var(--color-on-surface)]">Jejak Keputusan:</strong>{" "}
                {activeTurn.decisionNote}
              </div>
            </div>
          </aside>
        </div>
      )}

      {/* Stop Session Confirmation */}
      <AlertDialog isOpen={stopDialogOpen} onOpenChange={setStopDialogOpen}>
        <AlertDialog.Backdrop>
          <AlertDialog.Container>
            <AlertDialog.Dialog className="mx-4 max-w-sm rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-6">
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
