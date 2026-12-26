"use client";

import { useEffect, useState } from "react";
import { Check, NavArrowDown } from "iconoir-react";
import { cn } from "@/lib/utils";

const KEYFRAMES = `
@keyframes interviu-spectrum-pixel-on { 0%, 100% { opacity: .18 } 40% { opacity: 1 } }
@keyframes interviu-spectrum-shimmer { 0% { background-position: 200% 0 } 100% { background-position: -200% 0 } }
@keyframes interviu-spectrum-dot { 0%, 60%, 100% { opacity: .25; transform: translateY(0) } 30% { opacity: 1; transform: translateY(-2px) } }
@keyframes interviu-spectrum-slide { 0% { transform: translateX(-100%) } 100% { transform: translateX(400%) } }
@keyframes interviu-spectrum-pop { 0% { opacity: 0; transform: scale(.82) } 100% { opacity: 1; transform: scale(1) } }
`;

export type AiLoadingVariant = "Drive" | "Dots" | "Orbit";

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
  className,
}: {
  steps: AiBlockStep[];
  activeIndex: number;
  isComplete: boolean;
  className?: string;
}) {
  const [open, setOpen] = useState(true);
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
