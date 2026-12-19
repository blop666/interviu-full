"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export interface FinancialScoreSummaryCardProps {
  title?: string;
  readinessScore: number;
  headline: string;
  description: string;
  badgeLabel?: string;
  className?: string;
}

export function FinancialScoreHalfCircle({
  value,
  max = 100,
}: {
  value: number;
  max?: number;
}) {
  const gradId = React.useId().replace(/:/g, "");
  const radius = 42;
  const circumference = 2 * Math.PI * radius;
  const half = circumference / 2;
  const clamped = Math.max(0, Math.min(value, max));
  const filled = (clamped / max) * half;

  return (
    <svg
      className="h-14 w-28 shrink-0"
      viewBox="0 0 100 54"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={gradId} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#c9dcf2" />
          <stop offset="100%" stopColor="#ffffff" />
        </linearGradient>
      </defs>
      <g fill="none" strokeWidth="9" transform="translate(50, 48)">
        <circle
          r={radius}
          stroke="rgba(238,241,248,0.18)"
          strokeDasharray={`${half} ${half}`}
          strokeDashoffset={0}
          strokeLinecap="round"
          transform="rotate(180)"
        />
        <circle
          r={radius}
          stroke={`url(#${gradId})`}
          strokeDasharray={`${filled} ${circumference}`}
          strokeDashoffset={0}
          strokeLinecap="round"
          transform="rotate(180)"
          className="transition-all duration-500 ease-out"
        />
      </g>
    </svg>
  );
}

export function FinancialScoreSummaryCard({
  title = "Ringkasan",
  readinessScore,
  headline,
  description,
  badgeLabel,
  className,
}: FinancialScoreSummaryCardProps) {
  return (
    <div className={cn("surface-shell p-2.5 sm:p-3", className)}>
      <div className="rounded-[22px] bg-[var(--surface-tile-deep)] p-4 text-[#eef1f8] sm:p-4">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-[13px] font-semibold text-white/75">{title}</h2>
          {badgeLabel && (
            <span className="rounded-full bg-white/15 px-2.5 py-0.5 text-[11px] font-semibold text-[var(--color-tertiary)]">
              {badgeLabel}
            </span>
          )}
        </div>

        <div className="mt-3 flex flex-col justify-between gap-4 border-t border-white/15 pt-3 sm:flex-row sm:items-center">
          <div className="min-w-0">
            <p className="kpi-number text-[24px] text-white sm:text-[26px]">
              {headline}
            </p>
            <p className="mt-1.5 text-xs leading-relaxed text-white/75">
              {description}
            </p>
          </div>

          <div className="relative flex shrink-0 flex-col items-center">
            <FinancialScoreHalfCircle value={readinessScore} max={100} />
            <span className="kpi-number -mt-4 text-xs font-semibold text-white">
              {Math.round(readinessScore)}%
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default FinancialScoreSummaryCard;
