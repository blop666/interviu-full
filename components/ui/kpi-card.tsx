"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export interface KpiCardProps {
  label: string;
  value: string;
  valueSuffix?: string;
  /** Change in points or percent. Positive is green and points up, negative is red and points down. Leave out when there is no comparison. */
  delta?: number;
  deltaUnit?: string;
  /** Values for the sparkline. Left out, the sparkline is omitted (no invented data). */
  series?: number[];
  /** Sparkline colour. Defaults to primary or emerald/red. */
  color?: string;
  caption?: string;
  icon?: React.ReactNode;
  /** Leader cards are wider and carry the sparkline; compact cards only show value + delta. */
  variant?: "leader" | "compact";
  className?: string;
}

function DeltaChip({ value, unit = "%" }: { value: number; unit?: string }) {
  const up = value >= 0;
  return (
    <span
      className={cn(
        "inline-flex h-5 items-center gap-1 rounded-full px-1.5 text-[11px] font-medium tabular-nums",
        up
          ? "bg-emerald-500/10 text-emerald-700"
          : "bg-red-500/10 text-red-700",
      )}
    >
      <svg
        width="8"
        height="8"
        viewBox="0 0 8 8"
        aria-hidden="true"
        className={up ? "" : "rotate-180"}
      >
        <path d="M4 1.2 L7.2 6.4 H0.8 Z" fill="currentColor" />
      </svg>
      {up ? "+" : "-"}
      {unit === "%" ? Math.abs(value).toFixed(1) : Math.abs(Math.round(value))}
      {unit}
    </span>
  );
}

/** Metric card: label and icon, value, delta pill and an area sparkline in an inner well. */
export function KpiCard({
  label,
  value,
  valueSuffix,
  delta,
  deltaUnit = "%",
  series,
  color,
  caption = "dari sesi lalu",
  icon,
  variant = "leader",
  className = "",
}: KpiCardProps) {
  const id = React.useId().replace(/[^a-zA-Z0-9]/g, "");
  const hasSeries = Boolean(series && series.length >= 2);
  const data = hasSeries ? (series as number[]) : [];
  const c = color ?? ((delta ?? 0) >= 0 ? "var(--color-primary)" : "var(--color-red-600)");
  const showSparkline = variant === "leader" && hasSeries;
  const W = 120;
  const H = 38;
  const min = data.length ? Math.min(...data) : 0;
  const max = data.length ? Math.max(...data) : 0;
  const pts = data.map((v, i) => [
    (i / (data.length - 1)) * W,
    H - ((v - min) / (max - min || 1)) * (H - 6) - 3,
  ]);
  const line = pts
    .map((p, i) => `${i ? "L" : "M"}${p[0].toFixed(1)} ${p[1].toFixed(1)}`)
    .join(" ");

  return (
    <div
      className={cn(
        variant === "compact" ? "card-tinted" : "card-flat",
        "flex flex-col justify-between p-4 sm:p-5",
        className,
      )}
    >
      <div className="flex flex-1 flex-col justify-between gap-2.5 text-[var(--color-on-surface)]">
        <div className="flex items-center gap-2 text-[13px] font-semibold tracking-[-0.01em] text-[var(--color-on-surface)]">
          {icon && (
            <span className="flex size-6 items-center justify-center rounded-lg bg-[var(--color-surface-tint)] text-[var(--color-primary)]">
              {icon}
            </span>
          )}
          <span>{label}</span>
        </div>

        <div className="flex items-end justify-between gap-3 rounded-2xl bg-[var(--color-surface)]/70 p-3">
          <div className="flex flex-col gap-1">
            <div className="flex items-baseline gap-1">
              <span className="kpi-number text-[30px] text-[var(--color-on-surface)] sm:text-[34px]">
                {value}
              </span>
              {valueSuffix && (
                <span className="text-xs font-semibold text-[var(--color-secondary)]">
                  {valueSuffix}
                </span>
              )}
            </div>
            {delta !== undefined && (
              <span className="flex items-center gap-1.5 whitespace-nowrap text-[11px] font-medium text-[var(--color-secondary)]">
                <DeltaChip value={delta} unit={deltaUnit} />
                <span>{caption}</span>
              </span>
            )}
            {delta === undefined && caption && (
              <span className="whitespace-nowrap text-[11px] font-medium text-[var(--color-secondary)]">
                {caption}
              </span>
            )}
          </div>

          {showSparkline && (
            <svg
              viewBox={`0 0 ${W} ${H}`}
              className="h-10 w-24 min-w-0 shrink-0"
              aria-hidden="true"
            >
              <defs>
                <linearGradient id={`k${id}`} x1="0" x2="0" y1="0" y2="1">
                  <stop offset="0" stopColor={c} stopOpacity="0.22" />
                  <stop offset="1" stopColor={c} stopOpacity="0" />
                </linearGradient>
              </defs>
              <path
                d={`${line} L${W} ${H} L0 ${H} Z`}
                fill={`url(#k${id})`}
              />
              <path
                d={line}
                fill="none"
                stroke={c}
                strokeWidth="1.75"
                strokeLinejoin="round"
                strokeLinecap="round"
              />
              {pts.length > 0 && (
                <circle
                  cx={pts[pts.length - 1][0]}
                  cy={pts[pts.length - 1][1]}
                  r="2.5"
                  fill={c}
                />
              )}
            </svg>
          )}
        </div>
      </div>
    </div>
  );
}

export default KpiCard;
