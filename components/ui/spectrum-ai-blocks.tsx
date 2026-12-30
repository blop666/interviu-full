"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { Check, MagicWand, NavArrowDown } from "iconoir-react";
import { cn } from "@/lib/utils";

const KEYFRAMES = `
@keyframes interviu-spectrum-pixel-on { 0%, 100% { opacity: .18 } 40% { opacity: 1 } }
@keyframes interviu-spectrum-shimmer { 0% { background-position: 200% 0 } 100% { background-position: -200% 0 } }
@keyframes interviu-spectrum-dot { 0%, 60%, 100% { opacity: .25; transform: translateY(0) } 30% { opacity: 1; transform: translateY(-2px) } }
@keyframes interviu-spectrum-slide { 0% { transform: translateX(-100%) } 100% { transform: translateX(400%) } }
@keyframes interviu-spectrum-pop { 0% { opacity: 0; transform: scale(.82) } 100% { opacity: 1; transform: scale(1) } }
`;

export type AiLoadingVariant = "Drive" | "Dots" | "Orbit";

const REASONING_TRACE_KEYFRAMES = `
@keyframes interviu-spectrum-trace-shimmer { 0% { background-position: 200% 0 } 100% { background-position: -200% 0 } }
@keyframes interviu-spectrum-trace-step-in { 0% { opacity: 0; transform: translateY(7px) } 100% { opacity: 1; transform: translateY(0) } }
@keyframes interviu-spectrum-trace-rail { 0%, 100% { opacity: .45; transform: scaleY(.7) } 50% { opacity: 1; transform: scaleY(1) } }
`;

export type ReasoningTraceVariant = "Steps" | "Reasoning";

export interface ReasoningTraceStep {
  id: string;
  title?: string;
  description?: ReactNode;
  content?: ReactNode;
}

function useThinkingClock(active: boolean) {
  const [tenths, setTenths] = useState(0);
  const wasActive = useRef(active);

  useEffect(() => {
    if (active && !wasActive.current) setTenths(0);
    wasActive.current = active;
    if (!active) return;
    const timer = window.setInterval(() => setTenths((value) => value + 1), 100);
    return () => window.clearInterval(timer);
  }, [active]);

  return tenths / 10;
}

/**
 * Spectrum reasoning trace pattern adapted to InterviU operational stages.
 * It describes observable product work only; it never renders hidden model
 * reasoning or invents an extra AI request.
 */
export function SpectrumReasoningTrace({
  steps,
  status,
  durationMs,
  defaultOpen = false,
  activeIndex = 0,
  className,
}: {
  steps: ReasoningTraceStep[];
  status: "thinking" | "complete";
  durationMs?: number;
  variant?: ReasoningTraceVariant;
  defaultOpen?: boolean;
  activeIndex?: number;
  className?: string;
}) {
  const [open, setOpen] = useState(defaultOpen);
  const thinking = status === "thinking";
  const elapsed = useThinkingClock(thinking);
  const seconds = thinking
    ? elapsed.toFixed(1)
    : ((durationMs ?? elapsed * 1000) / 1000).toFixed(1);
  const currentIndex = Math.min(Math.max(activeIndex, 0), Math.max(steps.length - 1, 0));
  const currentStep = steps[currentIndex];

  return (
    <div className={cn("w-full max-w-full text-sm", className)}>
      <style dangerouslySetInnerHTML={{ __html: REASONING_TRACE_KEYFRAMES }} />
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        className="group flex items-center gap-2 rounded-lg py-1.5 text-[var(--color-secondary)] transition-[color,transform] duration-150 hover:text-[var(--color-on-surface)] active:scale-[0.98] focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-[var(--color-primary)]/40"
      >
        <MagicWand
          aria-hidden
          className={cn("size-4", thinking && "motion-safe:animate-pulse")}
        />
        {thinking ? (
          <span
            className="bg-clip-text font-medium text-transparent motion-reduce:!animate-none motion-reduce:!text-current"
            style={{
              backgroundImage:
                "linear-gradient(90deg, var(--color-secondary) 35%, var(--color-on-surface) 50%, var(--color-secondary) 65%)",
              backgroundSize: "200% 100%",
              animation: "interviu-spectrum-trace-shimmer 1.4s linear infinite",
            }}
          >
            Thinking
          </span>
        ) : (
          <span className="font-medium">Thought for {seconds}s</span>
        )}
        {thinking && (
          <span className="font-mono text-[13px] tabular-nums text-[var(--color-secondary)]">
            {seconds}s
          </span>
        )}
        <NavArrowDown
          aria-hidden
          className={cn(
            "size-4 text-[var(--color-secondary)] transition-transform duration-200 ease-[cubic-bezier(0.23,1,0.32,1)]",
            open && "rotate-180",
          )}
        />
      </button>

      <div
        className="grid transition-[grid-template-rows] duration-[240ms] ease-[cubic-bezier(0.32,0.72,0,1)]"
        style={{ gridTemplateRows: open ? "1fr" : "0fr" }}
      >
        <div className="overflow-hidden">
          <div className="relative ml-2 mt-1.5 min-h-[92px] pb-1.5 pl-8 pt-1.5">
            <span
              aria-hidden="true"
              className="absolute inset-y-0 left-1 w-px origin-center bg-[var(--color-border-subtle)] motion-safe:animate-[interviu-spectrum-trace-rail_1.8s_ease-in-out_infinite]"
            />
            {currentStep && (
              <div
                key={currentStep.id}
                className="motion-safe:animate-[interviu-spectrum-trace-step-in_380ms_cubic-bezier(0.22,1,0.36,1)_both]"
              >
                <div className="flex items-baseline gap-3">
                  <span className="min-w-8 rounded-md bg-[var(--color-surface-tint)] px-1.5 py-0.5 text-center font-mono text-xs font-semibold tabular-nums text-[var(--color-primary)] transition-[background-color,color,transform] duration-300">
                    {String(currentIndex + 1).padStart(2, "0")}
                  </span>
                  <span className="text-sm font-semibold text-[var(--color-on-surface)]">
                    {currentStep.title ?? "Tahap analisis"}
                  </span>
                </div>
                <p className="ml-11 mt-2 text-sm leading-[1.75] text-[var(--color-secondary)]">
                  {currentStep.description ?? currentStep.content}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

const CHEVRON_DELAYS = Array.from({ length: 9 }, (_, index) => {
  const row = Math.floor(index / 3);
  const column = index % 3;
  return (column + Math.abs(row - 1)) * 90;
});
const ORBIT_ORDER = [0, 1, 2, 5, 8, 7, 6, 3];
const ORBIT_DELAYS = Array.from({ length: 9 }, (_, index) => {
  const position = ORBIT_ORDER.indexOf(index);
  return position === -1 ? null : position * 110;
});

function useElapsed() {
  const [tenths, setTenths] = useState(0);

  useEffect(() => {
    const timer = window.setInterval(() => setTenths((value) => value + 1), 100);
    return () => window.clearInterval(timer);
  }, []);

  const seconds = tenths / 10;
  return seconds < 60
    ? `${seconds.toFixed(1)}s`
    : `${Math.floor(seconds / 60)}m ${(seconds % 60).toFixed(1)}s`;
}
export function AiLoadingState({
  label = "AI sedang bekerja",
  variant = "Drive",
  className,
}: {
  label?: string;
  variant?: AiLoadingVariant;
  className?: string;
}) {
  const elapsed = useElapsed();
  const delays = variant === "Orbit" ? ORBIT_DELAYS : CHEVRON_DELAYS;
  const duration = variant === "Orbit" ? 950 : 650;
  const round = variant === "Dots";

  return (
    <div
      role="status"
      aria-label={label}
      className={cn(
        "flex w-fit items-center gap-2.5 text-[var(--color-on-surface)]",
        className,
      )}
    >
      <style dangerouslySetInnerHTML={{ __html: KEYFRAMES }} />
      <span aria-hidden="true" className="grid grid-cols-[repeat(3,4px)] gap-[1.5px]">
        {delays.map((delay, index) => (
          <span
            key={index}
            className={cn(
              "size-1 bg-current motion-reduce:!animate-none",
              round ? "rounded-full" : "rounded-[1px]",
            )}
            style={{
              opacity: delay === null ? 0.07 : 0.15,
              animation:
                delay === null
                  ? "none"
                  : `interviu-spectrum-pixel-on ${duration}ms ease-in-out ${delay}ms infinite`,
            }}
          />
        ))}
      </span>
      <span
        className="bg-clip-text text-xs font-medium text-transparent motion-reduce:!animate-none motion-reduce:!text-current"
        style={{
          backgroundImage:
            "linear-gradient(90deg, var(--color-secondary) 35%, var(--color-on-surface) 50%, var(--color-secondary) 65%)",
          backgroundSize: "200% 100%",
          animation: "interviu-spectrum-shimmer 1.4s linear infinite",
        }}
      >
        {label}
      </span>
      <span className="font-mono text-[10px] tabular-nums text-[var(--color-secondary)]">
        {elapsed}
      </span>
    </div>
  );
}

export function AiThinkingDots({
  label = "AI sedang berpikir",
  variant = "Dots",
  className,
}: {
  label?: string;
  variant?: "Dots" | "Bar";
  className?: string;
}) {
  return (
    <div role="status" aria-label={label} className={cn("flex items-center gap-2 text-xs text-[var(--color-secondary)]", className)}>
      <style dangerouslySetInnerHTML={{ __html: KEYFRAMES }} />
      {variant === "Dots" ? (
        <span aria-hidden="true" className="flex items-center gap-1">
          {[0, 1, 2].map((index) => (
            <span
              key={index}
              className="size-1.5 rounded-full bg-[var(--color-primary)] motion-reduce:!animate-none"
              style={{ animation: `interviu-spectrum-dot 1.1s ease-in-out ${index * 140}ms infinite` }}
            />
          ))}
        </span>
      ) : (
        <span aria-hidden="true" className="relative h-1.5 w-16 overflow-hidden rounded-full bg-[var(--color-surface-tint)]">
          <span className="absolute inset-y-0 left-0 w-1/3 rounded-full bg-[var(--color-primary)] motion-reduce:!animate-none" style={{ animation: "interviu-spectrum-slide 1.15s ease-in-out infinite" }} />
        </span>
      )}
      <span>{label}</span>
    </div>
  );
}

export type AiBlockStepStatus = "pending" | "running" | "success" | "error";

export interface AiBlockStep {
  id: string;
  label: string;
  detail?: string;
  status: AiBlockStepStatus;
}

export function AiAgentSteps({ steps, className }: { steps: AiBlockStep[]; className?: string }) {
  return (
    <div className={cn("space-y-1.5", className)} aria-label="Langkah kerja AI">
      <style dangerouslySetInnerHTML={{ __html: KEYFRAMES }} />
      {steps.map((step) => {
        const done = step.status === "success";
        const running = step.status === "running";
        return (
          <div key={step.id} className="flex items-start gap-2.5 rounded-xl px-2 py-1.5 motion-safe:animate-[interviu-spectrum-pop_240ms_ease-out_both]">
            <span className={cn(
              "mt-0.5 flex size-4 shrink-0 items-center justify-center rounded-full border text-[9px]",
              done && "border-emerald-200 bg-emerald-50 text-emerald-700",
              running && "border-[var(--color-primary)] bg-[var(--color-surface-tint)] text-[var(--color-primary)]",
              step.status === "pending" && "border-[var(--color-border)] text-[var(--color-secondary)]",
              step.status === "error" && "border-red-200 bg-red-50 text-red-700",
            )}>
              {done ? <Check className="size-2.5" /> : running ? <span className="size-1.5 rounded-full bg-current motion-safe:animate-pulse" /> : ""}
            </span>
            <span className="min-w-0">
              <span className={cn("block text-xs font-medium", step.status === "pending" ? "text-[var(--color-secondary)]" : "text-[var(--color-on-surface)]")}>{step.label}</span>
              {step.detail && <span className="mt-0.5 block text-[11px] leading-relaxed text-[var(--color-secondary)]">{step.detail}</span>}
            </span>
          </div>
        );
      })}
    </div>
  );
}

export function AiReasoningTrace({
  steps,
  activeIndex,
  isComplete,
  layout = "default",
  stageIntervalMs = 1400,
  onComplete,
  className,
}: {
  steps: AiBlockStep[];
  activeIndex: number;
  isComplete: boolean;
  layout?: "default" | "spectrum";
  stageIntervalMs?: number;
  onComplete?: () => void;
  className?: string;
}) {
  const [open, setOpen] = useState(true);

  if (layout === "spectrum") {
    return (
      <SpectrumReasoningSteps
        steps={steps}
        isComplete={isComplete}
        stageIntervalMs={stageIntervalMs}
        onComplete={onComplete}
        className={className}
      />
    );
  }

  return (
    <div className={cn("rounded-2xl border border-[var(--color-border-subtle)] bg-white/80 p-3.5", className)}>
      <button type="button" onClick={() => setOpen((value) => !value)} aria-expanded={open} className="flex w-full items-center justify-between gap-3 text-left">
        <span className="flex items-center gap-2 text-xs font-semibold text-[var(--color-on-surface)]">
          <span className="size-2 rounded-full bg-[var(--color-primary)] motion-safe:animate-pulse" />
          {isComplete ? "Rangkuman proses selesai" : "AI sedang menyusun"}
        </span>
        <NavArrowDown className={cn("size-4 text-[var(--color-secondary)] transition-transform", open && "rotate-180")} />
      </button>
      {open && (
        <ol className="mt-3 space-y-2.5 border-t border-[var(--color-border-subtle)] pt-3">
          {steps.map((step, index) => (
            <li key={step.id} className="flex items-start gap-2.5">
              <span className={cn("mt-0.5 flex size-4 shrink-0 items-center justify-center rounded-full text-[9px]", index < activeIndex || (isComplete && index === activeIndex) ? "bg-emerald-50 text-emerald-700" : index === activeIndex ? "bg-[var(--color-primary)] text-white" : "bg-[var(--color-surface-mist)] text-[var(--color-secondary)]")}>
                {index < activeIndex || (isComplete && index === activeIndex) ? <Check className="size-2.5" /> : index + 1}
              </span>
              <span className={cn("text-xs", index <= activeIndex ? "text-[var(--color-on-surface)]" : "text-[var(--color-secondary)]")}>
                {step.label}
                {step.detail && <span className="mt-0.5 block text-[11px] leading-relaxed text-[var(--color-secondary)]">{step.detail}</span>}
              </span>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}

/**
 * Full-width Spectrum-style trace for pages where the complete operational
 * plan is useful context. Unlike the compact trace, this intentionally shows
 * each known step vertically and never exposes hidden model reasoning.
 */
function SpectrumReasoningSteps({
  steps,
  isComplete,
  stageIntervalMs,
  onComplete,
  className,
}: {
  steps: AiBlockStep[];
  isComplete: boolean;
  stageIntervalMs: number;
  onComplete?: () => void;
  className?: string;
}) {
  const [open, setOpen] = useState(true);
  const [currentIndex, setCurrentIndex] = useState(0);
  const completeRef = useRef(onComplete);

  useEffect(() => {
    completeRef.current = onComplete;
  }, [onComplete]);

  // The trace owns its visual timeline. The API may finish early, but the
  // user still sees every operational step in order before results replace it.
  useEffect(() => {
    if (
      steps.length < 2 ||
      currentIndex >= steps.length - 1 ||
      (currentIndex === steps.length - 2 && !isComplete)
    )
      return;
    const timer = window.setTimeout(() => {
      setCurrentIndex((index) => Math.min(index + 1, steps.length - 1));
    }, stageIntervalMs);
    return () => window.clearTimeout(timer);
  }, [currentIndex, isComplete, stageIntervalMs, steps.length]);

  useEffect(() => {
    if (!isComplete || currentIndex < steps.length - 1 || !completeRef.current) return;
    const timer = window.setTimeout(() => completeRef.current?.(), 650);
    return () => window.clearTimeout(timer);
  }, [currentIndex, isComplete, steps.length]);

  const visualComplete = isComplete && currentIndex >= steps.length - 1;
  const elapsed = useThinkingClock(!visualComplete);
  const seconds = elapsed.toFixed(1);

  return (
    <div
      className={cn(
        "w-full rounded-[22px] border border-[var(--color-border-subtle)] bg-white/90 p-5 shadow-[0_18px_42px_-34px_rgba(57,48,184,.7)] sm:p-6",
        className,
      )}
    >
      <style dangerouslySetInnerHTML={{ __html: REASONING_TRACE_KEYFRAMES }} />
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        className="flex w-full items-center justify-between gap-4 text-left focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-[var(--color-primary)]/30"
      >
        <span className="flex min-w-0 items-center gap-2.5">
          <span
            aria-hidden="true"
            className={cn(
              "size-2 shrink-0 rounded-full bg-[var(--color-primary)]",
              !visualComplete && "motion-safe:animate-pulse",
            )}
          />
          {visualComplete ? (
            <span className="text-sm font-semibold text-[var(--color-on-surface)]">
              Rangkuman proses selesai
            </span>
          ) : (
            <span
              className="bg-clip-text text-sm font-semibold text-transparent motion-reduce:!animate-none motion-reduce:!text-[var(--color-on-surface)]"
              style={{
                backgroundImage:
                  "linear-gradient(90deg, var(--color-secondary) 35%, var(--color-on-surface) 50%, var(--color-secondary) 65%)",
                backgroundSize: "200% 100%",
                animation: "interviu-spectrum-trace-shimmer 1.4s linear infinite",
              }}
            >
              Thinking
            </span>
          )}
          {!visualComplete && (
            <span className="font-mono text-xs tabular-nums text-[var(--color-secondary)]">
              {seconds}s
            </span>
          )}
        </span>
        <NavArrowDown
          aria-hidden="true"
          className={cn(
            "size-4 shrink-0 text-[var(--color-secondary)] transition-transform duration-200",
            open && "rotate-180",
          )}
        />
      </button>

      <div
        className="grid transition-[grid-template-rows] duration-300 ease-[cubic-bezier(.32,.72,0,1)]"
        style={{ gridTemplateRows: open ? "1fr" : "0fr" }}
      >
        <div className="overflow-hidden">
          <ol
            className="relative mt-5 space-y-4 overflow-hidden border-t border-[var(--color-border-subtle)] pt-5 transition-[max-height] duration-500 ease-[cubic-bezier(.22,1,.36,1)] sm:space-y-5"
            style={{ maxHeight: `${Math.max(currentIndex + 1, 1) * 220 + 24}px` }}
          >
            <span
              aria-hidden="true"
              className="absolute top-8 bottom-7 left-[11px] w-px bg-[var(--color-border-subtle)] transition-[height] duration-500 ease-[cubic-bezier(.22,1,.36,1)]"
            />
            {steps.slice(0, currentIndex + 1).map((step, index) => {
              const isDone = index < currentIndex || (isComplete && index === currentIndex);
              const isRunning = index === currentIndex && !isDone;
              return (
                <li
                  key={step.id}
                  className="relative flex items-start gap-4 motion-safe:animate-[interviu-spectrum-trace-step-in_320ms_cubic-bezier(.22,1,.36,1)_both]"
                  style={{ animationDelay: `${index * 80}ms` }}
                >
                  <span
                    className={cn(
                      "relative z-10 mt-0.5 flex size-[23px] shrink-0 items-center justify-center rounded-full border bg-white text-[10px] font-semibold transition-[background-color,border-color,color,transform,box-shadow] duration-500",
                      isDone && "border-emerald-200 bg-emerald-50 text-emerald-700",
                      isRunning && "border-[var(--color-primary)] bg-[var(--color-primary)] text-white shadow-[0_0_0_4px_var(--color-surface-tint)]",
                      !isDone && !isRunning && "border-[var(--color-border)] text-[var(--color-secondary)]",
                    )}
                  >
                    {isDone ? <Check className="size-3" /> : index + 1}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span
                      className={cn(
                        "block text-sm font-medium",
                        isRunning || isDone
                          ? "text-[var(--color-on-surface)]"
                          : "text-[var(--color-secondary)]",
                      )}
                    >
                      {step.label}
                    </span>
                    {step.detail && (
                      <span className="mt-1 block max-w-3xl text-xs leading-[1.7] text-[var(--color-secondary)]">
                        {step.detail}
                      </span>
                    )}
                  </span>
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    </div>
  );
}

export function AiAgentPlan({ steps, className }: { steps: AiBlockStep[]; className?: string }) {
  return (
    <div className={cn("rounded-2xl border border-[var(--color-border-subtle)] bg-white/80 p-3.5", className)}>
      <div className="flex items-center justify-between border-b border-[var(--color-border-subtle)] pb-2.5">
        <span className="text-xs font-semibold text-[var(--color-on-surface)]">Rencana kerja AI</span>
        <span className="font-mono text-[10px] text-[var(--color-secondary)]">{steps.filter((step) => step.status === "success").length}/{steps.length}</span>
      </div>
      <ol className="mt-2 space-y-0.5">
        {steps.map((step, index) => (
          <li key={step.id} className="flex items-start gap-2 rounded-lg px-1.5 py-1.5">
            <span className={cn("mt-0.5 flex size-4 shrink-0 items-center justify-center rounded-[5px] border text-[9px]", step.status === "success" ? "border-[var(--color-primary)] bg-[var(--color-primary)] text-white" : "border-[var(--color-border)] text-[var(--color-secondary)]")}>
              {step.status === "success" ? <Check className="size-2.5" /> : String(index + 1).padStart(2, "0")}
            </span>
            <span className="text-xs text-[var(--color-on-surface)]">{step.label}{step.detail && <span className="mt-0.5 block text-[11px] text-[var(--color-secondary)]">{step.detail}</span>}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}
