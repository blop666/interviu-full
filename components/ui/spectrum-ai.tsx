"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { ArrowRight, Check, Copy, WarningTriangle } from "iconoir-react";
import { cn } from "@/lib/utils";
import { isPipelineComplete, resolvePipelineSteps } from "@/lib/ai-pipeline";
import { TtsPlayButton } from "@/components/speech/TtsPlayButton";
import type { TargetLang } from "@/types/profile";
import {
  AiAgentPlan,
  AiAgentSteps,
  AiLoadingState,
  AiReasoningTrace,
  SpectrumReasoningTrace,
  type AiBlockStep,
  type AiLoadingVariant,
} from "@/components/ui/spectrum-ai-blocks";
import type { AiTraceVariant } from "@/lib/ai-trace";

export type AiStepStatus = "pending" | "active" | "done" | "error";

export type AiStep = {
  label: string;
  detail?: string;
  status: AiStepStatus;
};

const AI_KEYFRAMES = `
@keyframes interviu-ai-enter {
  0% { opacity: 0; transform: translateY(6px) scale(.98); }
  100% { opacity: 1; transform: translateY(0) scale(1); }
}
@keyframes interviu-ai-pop {
  0% { opacity: 0; transform: scale(.72); }
  70% { transform: scale(1.12); }
  100% { opacity: 1; transform: scale(1); }
}
@keyframes interviu-ai-spin {
  to { transform: rotate(360deg); }
}
@keyframes interviu-ai-shimmer {
  0% { transform: translateX(-100%); }
  100% { transform: translateX(100%); }
}
@keyframes interviu-ai-breathe {
  0%, 100% { opacity: .55; transform: scale(.92); }
  50% { opacity: 1; transform: scale(1.08); }
}
`;

function AiKeyframes() {
  return <style dangerouslySetInnerHTML={{ __html: AI_KEYFRAMES }} />;
}

/**
 * InterviU adaptation of Spectrum's AI activity/status patterns.
 * It intentionally consumes InterviU design tokens instead of importing a
 * second UI system, so all AI feedback remains visually native to the app.
 */
export function AiStatusTracker({
  steps,
  compact = false,
  className,
  isComplete = false,
}: {
  steps: AiStep[];
  compact?: boolean;
  className?: string;
  /** Semua tahap sudah selesai -> header berubah dari "LIVE" ke "DONE". */
  isComplete?: boolean;
}) {
  return (
    <>
      <AiKeyframes />
      <ol
      className={cn(
        "relative w-full overflow-hidden rounded-[20px] border border-[var(--color-border-subtle)] bg-white/80 p-4 shadow-[0_12px_30px_-24px_rgba(57,48,184,.65)]",
        compact && "p-3.5",
        className,
      )}
      aria-label="Status proses AI"
    >
      <li className="mb-3 flex items-center justify-between gap-3 border-b border-[var(--color-border-subtle)] pb-3">
        <span className="flex items-center gap-2 text-[11px] font-semibold tracking-[.12em] text-[var(--color-secondary)] uppercase">
          <span className="relative grid size-5 place-items-center rounded-full bg-[var(--color-surface-tint)] text-[var(--color-primary)]">
            <span className="size-1.5 rounded-full bg-current motion-safe:animate-[interviu-ai-breathe_1.4s_ease-in-out_infinite]" />
          </span>
          {isComplete ? "AI selesai bekerja" : "AI sedang bekerja"}
        </span>
        <span className="font-mono text-[10px] text-[var(--color-secondary)]">
          {isComplete ? "DONE" : "LIVE"}
        </span>
      </li>
      {steps.map((step, index) => {
        const active = step.status === "active";
        const done = step.status === "done";
        const error = step.status === "error";
        return (
          <li
            key={`${step.label}-${index}`}
            className="relative flex items-start gap-2.5 motion-safe:animate-[interviu-ai-enter_360ms_cubic-bezier(.23,1,.32,1)_both]"
            style={{ animationDelay: `${index * 70}ms` }}
          >
            {index < steps.length - 1 && (
              <span
                aria-hidden="true"
                className={cn(
                  "absolute top-6 left-[10px] h-[calc(100%+10px)] w-px origin-top bg-[var(--color-border-subtle)] transition-colors duration-500",
                  done && "bg-emerald-300",
                )}
              />
            )}
            <span
              className={cn(
                "relative z-10 mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full border text-[10px] transition-[background-color,border-color,color,transform] duration-300",
                done && "border-emerald-200 bg-emerald-50 text-emerald-700 motion-safe:animate-[interviu-ai-pop_260ms_cubic-bezier(.23,1,.32,1)_both]",
                active && "border-[var(--color-primary)] bg-[var(--color-primary)] text-white shadow-[0_0_0_4px_var(--color-surface-tint)]",
                error && "border-red-200 bg-red-50 text-red-700",
                step.status === "pending" &&
                  "border-[var(--color-border)] bg-white text-[var(--color-secondary)]",
              )}
            >
              {done ? (
                <Check className="size-3" aria-hidden="true" />
              ) : error ? (
                <WarningTriangle className="size-3" aria-hidden="true" />
              ) : active ? (
                <span className="size-2 rounded-full border-2 border-white/40 border-t-white motion-safe:animate-[interviu-ai-spin_800ms_linear_infinite]" />
              ) : (
                <span>{index + 1}</span>
              )}
            </span>
            <span className="min-w-0">
              <span
                className={cn(
                  "block text-xs font-medium",
                  active || done
                    ? "text-[var(--color-on-surface)]"
                    : "text-[var(--color-secondary)]",
                )}
              >
                {step.label}
              </span>
              {step.detail && (
                <span className="mt-0.5 block text-[11px] leading-relaxed text-[var(--color-secondary)]">
                  {step.detail}
                </span>
              )}
            </span>
          </li>
        );
      })}
      </ol>
    </>
  );
}

/**
 * Spectrum-like live pipeline. The active row advances while a mutation is
 * pending, then unmounts naturally when the caller receives its result.
 */
export function AiProcessingPipeline({
  steps,
  detail,
  stepDetails,
  stageIntervalMs = 1100,
  className,
  compact = false,
  isComplete = true,
  onComplete,
  variant = "tracker",
}: {
  steps: string[];
  detail?: string;
  className?: string;
  /** Versi rapat untuk dialog sempit. */
  compact?: boolean;
  /** Keep the tracker mounted until the final stage is visible. */
  isComplete?: boolean;
  onComplete?: () => void;
  /** Spectrum block shape used by this product context. */
  variant?: AiTraceVariant;
  /** Operational detail for each visible stage; never model hidden reasoning. */
  stepDetails?: string[];
  /** Delay between visible stages. */
  stageIntervalMs?: number;
}) {
  const [activeIndex, setActiveIndex] = useState(0);
  const onCompleteRef = useRef(onComplete);

  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  useEffect(() => {
    if (steps.length < 2) return;
    // Keep the visible work balanced while the request is still running. Once
    // the response arrives, reveal any remaining steps gently instead of
    // leaving the last step frozen for the rest of the request.
    const interval = isComplete
      ? Math.min(stageIntervalMs / 4, 360)
      : stageIntervalMs;
    const timer = window.setInterval(() => {
      setActiveIndex((current) => Math.min(current + 1, steps.length - 1));
    }, interval);
    return () => window.clearInterval(timer);
  }, [isComplete, stageIntervalMs, steps.length]);

  useEffect(() => {
    if (!isPipelineComplete(activeIndex, steps.length, isComplete)) return;
    if (!onCompleteRef.current) return;
    const timer = window.setTimeout(() => onCompleteRef.current?.(), 500);
    return () => window.clearTimeout(timer);
  }, [activeIndex, isComplete, steps.length]);

  const complete = isPipelineComplete(activeIndex, steps.length, isComplete);
  const states = resolvePipelineSteps(steps, activeIndex, isComplete, detail, stepDetails);
  const blockSteps: AiBlockStep[] = states.map((step, index) => ({
    id: `${step.label}-${index}`,
    label: step.label,
    detail: step.detail,
    status:
      step.status === "done"
        ? "success"
        : step.status === "active"
          ? "running"
          : "pending",
  }));

  if (variant === "drive" || variant === "orbit") {
    return (
      <div className={cn("rounded-2xl border border-[var(--color-border-subtle)] bg-white/80 p-3.5", className)}>
        <AiLoadingState
          variant={(variant === "drive" ? "Drive" : "Orbit") satisfies AiLoadingVariant}
          label={steps[activeIndex] ?? "AI sedang bekerja"}
        />
        <p className="mt-1.5 truncate text-[11px] leading-relaxed text-[var(--color-secondary)]">
          {stepDetails?.[activeIndex] ?? detail ?? "Sedang memproses informasi yang diperlukan..."}
        </p>
        <p className="mt-1 text-[10px] leading-relaxed text-[var(--color-secondary)]/80">
          Tahap {Math.min(activeIndex + 1, steps.length)} dari {steps.length}
        </p>
      </div>
    );
  }

  if (variant === "reasoning") {
    return <AiReasoningTrace className={className} steps={blockSteps} activeIndex={activeIndex} isComplete={complete} />;
  }

  if (variant === "reasoning-trace") {
    return (
      <SpectrumReasoningTrace
        className={className}
        defaultOpen
        activeIndex={activeIndex}
        status={complete ? "complete" : "thinking"}
        steps={states.map((step, index) => ({
          id: `${step.label}-${index}`,
          title: step.label,
          description: step.detail,
        }))}
      />
    );
  }

  if (variant === "agent") {
    return (
      <div className={cn("rounded-2xl border border-[var(--color-border-subtle)] bg-white/80 p-2.5", className)}>
        <AiAgentSteps steps={blockSteps} />
      </div>
    );
  }

  if (variant === "plan") {
    return <AiAgentPlan className={className} steps={blockSteps} />;
  }

  return (
    <AiStatusTracker
      className={className}
      compact={compact}
      isComplete={complete}
      steps={states}
    />
  );
}

export function InsightCard({
  eyebrow = "Insight AI",
  title,
  body,
  tone = "neutral",
  children,
}: {
  eyebrow?: string;
  title: string;
  body?: string;
  tone?: "neutral" | "positive" | "attention";
  children?: ReactNode;
}) {
  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-[18px] bg-[var(--color-surface-mist)]/70 p-3.5 motion-safe:animate-[interviu-ai-enter_420ms_cubic-bezier(.23,1,.32,1)_both]",
        tone === "positive" && "bg-emerald-50/70",
        tone === "attention" && "bg-amber-50/70",
      )}
    >
      <p className="text-[10px] font-semibold tracking-[0.12em] text-[var(--color-secondary)] uppercase">
        {eyebrow}
      </p>
      <p className="mt-1 text-sm font-semibold text-[var(--color-on-surface)]">{title}</p>
      {body && <p className="mt-1 text-xs leading-relaxed text-[var(--color-secondary)]">{body}</p>}
      {children}
    </div>
  );
}

export function ApprovalCard({
  onConfirm,
  onEdit,
  isPending = false,
}: {
  onConfirm: () => void;
  onEdit?: () => void;
  isPending?: boolean;
}) {
  return (
    <div className="relative overflow-hidden rounded-[18px] bg-[var(--color-surface-tint)]/75 p-4 motion-safe:animate-[interviu-ai-enter_420ms_cubic-bezier(.23,1,.32,1)_both]">
      <span className="pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-white/45 to-transparent motion-safe:animate-[interviu-ai-sheen_1.8s_ease-out_300ms_both]" aria-hidden="true" />
      <div className="flex items-start gap-2.5">
        <span className="relative z-10 flex size-7 shrink-0 items-center justify-center rounded-full bg-[var(--color-primary)] text-white motion-safe:animate-[interviu-ai-pop_320ms_cubic-bezier(.23,1,.32,1)_120ms_both]">
          <Check className="size-4" aria-hidden="true" />
        </span>
        <div>
          <p className="text-sm font-semibold text-[var(--color-on-surface)]">
            Profil siap dikonfirmasi
          </p>
          <p className="mt-1 text-xs leading-relaxed text-[var(--color-secondary)]">
            Setelah dikonfirmasi, profil ini menjadi dasar pencocokan lowongan dan penyusunan rencana wawancara.
          </p>
        </div>
      </div>
      <div className="mt-3 flex flex-col gap-2 sm:flex-row-reverse">
        <button
          type="button"
          onClick={onConfirm}
          disabled={isPending}
          className="inline-flex min-h-10 flex-1 items-center justify-center gap-1.5 rounded-full bg-[var(--color-primary)] px-4 text-xs font-semibold text-white transition-[background-color,transform,box-shadow] duration-200 hover:-translate-y-0.5 hover:bg-[var(--color-primary-hover)] hover:shadow-[0_10px_22px_-14px_rgba(57,48,184,.9)] disabled:cursor-wait disabled:translate-y-0 disabled:opacity-60"
        >
          {isPending ? (
            <>
              <span className="size-3.5 rounded-full border-2 border-white/35 border-t-white motion-safe:animate-[interviu-ai-spin_800ms_linear_infinite]" />
              Menyimpan profil...
            </>
          ) : "Konfirmasi Profil"}
          {!isPending && <ArrowRight className="size-3.5" aria-hidden="true" />}
        </button>
        {onEdit && (
          <button
            type="button"
            onClick={onEdit}
            className="inline-flex min-h-10 flex-1 items-center justify-center rounded-full border border-[var(--color-border)] bg-white px-4 text-xs font-medium text-[var(--color-on-surface)] transition-[background-color,border-color,transform] duration-200 hover:-translate-y-0.5 hover:border-[var(--color-primary)] hover:bg-[var(--color-surface-mist)]"
          >
            Tinjau Lagi
          </button>
        )}
      </div>
    </div>
  );
}

export function SuggestionBanner({
  title,
  body,
  actionLabel,
  onAction,
  secondaryLabel,
  onSecondary,
}: {
  title: string;
  body: string;
  actionLabel: string;
  onAction: () => void;
  secondaryLabel?: string;
  onSecondary?: () => void;
}) {
  return (
    <div className="relative overflow-hidden flex flex-col gap-3 rounded-[18px] bg-[var(--color-surface-tint)]/80 p-4 motion-safe:animate-[interviu-ai-enter_420ms_cubic-bezier(.23,1,.32,1)_both] sm:flex-row sm:items-center sm:justify-between">
      <span className="pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-white/40 to-transparent motion-safe:animate-[interviu-ai-sheen_1.8s_ease-out_250ms_both]" aria-hidden="true" />
      <div>
        <p className="text-sm font-semibold text-[var(--color-on-surface)]">{title}</p>
        <p className="mt-1 text-xs leading-relaxed text-[var(--color-secondary)]">{body}</p>
      </div>
      <div className="flex shrink-0 flex-wrap gap-2">
        {secondaryLabel && onSecondary && (
          <button
            type="button"
            onClick={onSecondary}
            className="min-h-9 rounded-full border border-[var(--color-border)] bg-white px-3.5 text-xs font-medium text-[var(--color-on-surface)] transition-[background-color,border-color,transform] duration-200 hover:-translate-y-0.5 hover:border-[var(--color-primary)] hover:bg-[var(--color-surface-mist)]"
          >
            {secondaryLabel}
          </button>
        )}
        <button
          type="button"
          onClick={onAction}
          className="inline-flex min-h-9 items-center gap-1 rounded-full bg-[var(--color-primary)] px-3.5 text-xs font-semibold text-white transition-[background-color,transform,box-shadow] duration-200 hover:-translate-y-0.5 hover:bg-[var(--color-primary-hover)] hover:shadow-[0_10px_22px_-14px_rgba(57,48,184,.9)]"
        >
          {actionLabel}
          <ArrowRight className="size-3.5" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}

export function ErrorState({
  title,
  body,
  actionLabel,
  onAction,
}: {
  title: string;
  body: string;
  actionLabel?: string;
  onAction?: () => void;
}) {
  return (
    <div role="alert" className="motion-safe:animate-[interviu-ai-enter_320ms_cubic-bezier(.23,1,.32,1)_both] rounded-[18px] border border-red-200 bg-red-50 p-4 text-red-700">
      <div className="flex items-start gap-2.5">
        <WarningTriangle className="mt-0.5 size-4 shrink-0 motion-safe:animate-[interviu-ai-pop_260ms_cubic-bezier(.23,1,.32,1)_both]" aria-hidden="true" />
        <div>
          <p className="text-sm font-semibold">{title}</p>
          <p className="mt-1 text-xs leading-relaxed">{body}</p>
          {actionLabel && onAction && (
            <button
              type="button"
              onClick={onAction}
              className="mt-3 rounded-full bg-red-700 px-3.5 py-1.5 text-xs font-semibold text-white transition-[background-color,transform] duration-200 hover:-translate-y-0.5 hover:bg-red-800"
            >
              {actionLabel}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

/** Small, accessible action row adapted from Spectrum's message actions block. */
export function AiMessageActions({
  text,
  targetLang,
  speakerEnabled,
  isReady = true,
  onSpeakingChange,
}: {
  text: string;
  targetLang: TargetLang;
  speakerEnabled: boolean;
  isReady?: boolean;
  onSpeakingChange?: (speaking: boolean) => void;
}) {
  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // Clipboard can be unavailable in an insecure context; reading remains available.
    }
  };

  return (
    <div className="flex flex-wrap items-center justify-end gap-1.5 motion-safe:animate-[interviu-ai-enter_300ms_cubic-bezier(.23,1,.32,1)_both]" aria-label="Aksi pertanyaan">
      <TtsPlayButton
        text={text}
        targetLang={targetLang}
        purpose="question"
        label="Putar ulang"
        isDisabled={!speakerEnabled}
        isReady={isReady}
        onSpeakingChange={onSpeakingChange}
      />
      <button
        type="button"
        onClick={() => void handleCopy()}
        disabled={!isReady}
        className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-[var(--color-border)] bg-white px-3 text-xs font-medium text-[var(--color-secondary)] transition-[background-color,border-color,color,transform] duration-200 hover:-translate-y-0.5 hover:border-[var(--color-primary)] hover:bg-[var(--color-surface-mist)] hover:text-[var(--color-on-surface)]"
      >
        <Copy className="size-3.5" aria-hidden="true" />
        Salin
      </button>
    </div>
  );
}
