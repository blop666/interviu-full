"use client";

import type { HTMLAttributes, ReactNode } from "react";
import { Clock } from "iconoir-react";
import { cn } from "@/lib/utils";

/**
 * Adapted from ui-libbrary/cult-ui/timer.tsx:
 * uses iconoir-react (Clock) + DESIGN.md tokens + tabular-nums.
 */
export function TimerRoot({
  children,
  className,
  ...props
}: HTMLAttributes<HTMLDivElement> & { children: ReactNode }) {
  return (
    <div
      className={cn(
        "inline-flex items-center gap-2 rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-1.5 text-xs font-medium text-[var(--color-on-surface)]",
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}

export function TimerIcon({
  loading = false,
  className,
}: {
  loading?: boolean;
  className?: string;
}) {
  return (
    <Clock
      className={cn(
        "h-3.5 w-3.5 shrink-0 text-[var(--color-primary)]",
        loading && "animate-pulse",
        className
      )}
    />
  );
}

export function TimerDisplay({
  seconds,
  maxSeconds,
  className,
  ...props
}: {
  seconds: number;
  maxSeconds?: number;
  className?: string;
} & HTMLAttributes<HTMLSpanElement>) {
  const formatTime = (s: number) => {
    const mins = Math.floor(s / 60);
    const secs = s % 60;
    return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  };

  return (
    <span className={cn("font-mono tracking-tight tabular-nums", className)} {...props}>
      {formatTime(seconds)}
      {maxSeconds ? ` / ${formatTime(maxSeconds)}` : ""}
    </span>
  );
}
