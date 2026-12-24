"use client";

import {
  useEffect,
  useId,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
} from "react";
import { WarningCircle, WarningTriangle } from "iconoir-react";

export interface UsageMeterSegment {
  /** Stable identity. Keep it the same while the value changes, so the segment re-flows instead of being replaced. */
  id: string;
  label: string;
  value: number;
}

/** Use a usage meter for a fixed allowance, such as storage, seats, or daily sessions, when people need to see what takes the space and how close they are to the limit. */
export interface UsageMeterProps {
  /** What is measured, such as "Kuota hari ini (WIB)". */
  label: string;
  /** Used amounts in display order. Up to four read clearly. */
  segments: UsageMeterSegment[];
  /** The plan limit, in the same unit as the segments. */
  limit: number;
  unit?: string;
  /** Digits after the decimal point. */
  decimals?: number;
  freeLabel?: string;
  overLabel?: string;
  nearLabel?: string;
  freeBadgeSuffix?: string;
  overBadgeSuffix?: string;
  captionOfLabel?: string;
  captionUsedSuffix?: string;
  captionFreeSuffix?: string;
  captionOverSuffix?: string;
  /** Share of the limit at which the meter warns that it is almost full. */
  warnAt?: number;
  className?: string;
}

type Status = "ok" | "near" | "over";

const SEGMENT_COLORS = [
  "var(--color-primary)",
  "var(--color-chart-tertiary)",
  "var(--color-chart-secondary)",
  "var(--color-emerald-500)",
];

function AnimatedNumber({
  value,
  decimals,
}: {
  value: number;
  decimals: number;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const currentRef = useRef(value);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const from = currentRef.current;
    if (
      from === value ||
      (typeof window !== "undefined" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches)
    ) {
      currentRef.current = value;
      el.textContent = value.toFixed(decimals);
      return;
    }

    const duration = 420;
    const start = performance.now();
    let rafId = 0;

    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      const next = from + (value - from) * eased;
      currentRef.current = next;
      el.textContent = next.toFixed(decimals);
      if (t < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        currentRef.current = value;
        el.textContent = value.toFixed(decimals);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [value, decimals]);

  return (
    <span ref={ref} className="tabular-nums">
      {value.toFixed(decimals)}
    </span>
  );
}

export function UsageMeter({
  label,
  segments,
  limit,
  unit = "",
  decimals = 1,
  freeLabel = "Free",
  overLabel = "Over limit",
  nearLabel = "Almost full",
  freeBadgeSuffix = "free",
  overBadgeSuffix = "over",
  captionOfLabel = "of",
  captionUsedSuffix = "used",
  captionFreeSuffix = "free",
  captionOverSuffix = "over the limit",
  warnAt = 0.9,
  className = "",
}: UsageMeterProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const legendRef = useRef<HTMLDivElement>(null);
  const titleId = useId();
  const hatchId = `hatch-${titleId.replace(/[^a-zA-Z0-9_-]/g, "")}`;

  const safeLimit = Math.max(limit, 0);
  const round = (value: number) =>
    Math.round(value * 10 ** decimals) / 10 ** decimals;
  const total = round(
    segments.reduce((sum, segment) => sum + Math.max(0, segment.value), 0),
  );
  const free = round(Math.max(0, safeLimit - total));
  const over = round(Math.max(0, total - safeLimit));
  const status: Status =
    safeLimit <= 0
      ? total > 0
        ? "over"
        : "ok"
      : total > safeLimit
        ? "over"
        : total >= safeLimit * warnAt
          ? "near"
          : "ok";

  const format = (value: number) =>
    `${value.toFixed(decimals)}${unit ? ` ${unit}` : ""}`;
  const limitText = format(safeLimit).replace(/\.0+(?= |$)/, "");
  const span = Math.max(safeLimit, total, 1e-6);

  const [hovered, setHovered] = useState<string | null>(null);
  const [focused, setFocused] = useState<string | null>(null);
  const [pinned, setPinned] = useState<string | null>(null);
  const [roving, setRoving] = useState(0);

  const items = [
    ...segments.map((segment) => ({
      id: segment.id,
      label: segment.label,
      value: Math.max(0, segment.value),
    })),
    {
      id: "free",
      label: status === "over" ? overLabel : freeLabel,
      value: status === "over" ? over : free,
    },
  ];

  const active = hovered ?? focused ?? pinned;
  const activeItem = items.find((item) => item.id === active) ?? null;

  const idAt = (clientX: number) => {
    const rect = trackRef.current?.getBoundingClientRect();
    if (!rect?.width) return null;
    const at = ((clientX - rect.left) / rect.width) * Math.max(safeLimit, total);
    if (at > safeLimit) return "free";
    let end = 0;
    for (const segment of segments) {
      end += Math.max(0, segment.value);
      if (at <= end) return segment.id;
    }
    return "free";
  };

  const onTrackMove = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType === "mouse") setHovered(idAt(event.clientX));
  };

  const onTrackTap = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType !== "mouse") {
      const id = idAt(event.clientX);
      setPinned((current) => (current === id ? null : id));
    }
  };

  const onLegendKey = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "Escape") {
      if (pinned || focused) {
        event.preventDefault();
        setPinned(null);
      }
      return;
    }
    const next = (
      {
        ArrowRight: roving + 1,
        ArrowDown: roving + 1,
        ArrowLeft: roving - 1,
        ArrowUp: roving - 1,
        Home: 0,
        End: items.length - 1,
      } as Record<string, number>
    )[event.key];
    if (next === undefined) return;
    event.preventDefault();
    const index = (next + items.length) % items.length;
    setRoving(index);
    legendRef.current
      ?.querySelectorAll<HTMLButtonElement>("button")
      [index]?.focus();
  };

  const headline = activeItem ? activeItem.value : total;
  const share =
    activeItem && safeLimit > 0
      ? Math.round((activeItem.value / safeLimit) * 100)
      : 0;
  const caption = !activeItem
    ? `${unit ? `${unit} ` : ""}${captionOfLabel} ${limitText} ${captionUsedSuffix}`.trim()
    : activeItem.id === "free"
      ? `${unit ? `${unit} ` : ""}${status === "over" ? captionOverSuffix : captionFreeSuffix}`.trim()
      : `${unit ? `${unit} ` : ""}${activeItem.label} · ${share}%`;

  const badgeText =
    status === "over"
      ? `${format(over)} ${overBadgeSuffix}`
      : status === "near"
        ? nearLabel
        : `${format(free)} ${freeBadgeSuffix}`;

  const summary = `${label}: ${format(total)} ${captionOfLabel} ${limitText} ${captionUsedSuffix}. ${segments
    .map((segment) => `${segment.label} ${format(segment.value)}`)
    .join(", ")}.`;

  const badgeStyles: Record<Status, string> = {
    ok: "bg-[var(--color-surface-tint)] text-[var(--color-on-surface)]",
    near: "bg-amber-50 text-amber-800 ring-1 ring-amber-200",
    over: "bg-red-50 text-red-700 ring-1 ring-red-200",
  };

  const limitPct = Math.min(100, Math.max(0, (safeLimit / span) * 100));

  const segmentRects = segments.map((segment, index) => {
    const val = Math.max(0, segment.value);
    const start = segments
      .slice(0, index)
      .reduce((sum, prev) => sum + Math.max(0, prev.value), 0);
    return {
      segment,
      index,
      leftPct: (start / span) * 100,
      widthPct: (val / span) * 100,
    };
  });

  return (
    <div
      className={`w-full ${className}`}
      role="group"
      aria-labelledby={titleId}
      data-status={status}
    >
      <div className="flex items-center justify-between gap-3">
        <span
          id={titleId}
          className="text-[13px] font-semibold tracking-[-0.01em] text-[var(--color-on-surface)]"
        >
          {label}
        </span>
        <span
          className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-semibold tabular-nums transition-colors duration-200 ${badgeStyles[status]}`}
        >
          {status === "over" && (
            <WarningTriangle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          )}
          {status === "near" && (
            <WarningCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          )}
          <span>{badgeText}</span>
        </span>
      </div>

      <p className="mt-1.5 flex items-baseline gap-2">
        <span className="sr-only">
          {format(total)} {captionOfLabel} {limitText} {captionUsedSuffix}
        </span>
        <span
          className="kpi-number text-[30px] text-[var(--color-on-surface)] sm:text-[34px]"
          aria-hidden="true"
        >
          <AnimatedNumber value={headline} decimals={decimals} />
        </span>
        <span
          className="text-xs font-medium text-[var(--color-secondary)] tabular-nums"
          aria-hidden="true"
        >
          {caption}
        </span>
      </p>

      <div className="relative mt-3">
        <div
          ref={trackRef}
          className="relative h-2.5 w-full overflow-hidden rounded-full bg-[var(--color-surface-mist)]"
          role="img"
          aria-label={summary}
          onPointerMove={onTrackMove}
          onPointerLeave={() => setHovered(null)}
          onPointerUp={onTrackTap}
        >
          {segmentRects.map(({ segment, index, leftPct, widthPct }) => {
            const isDimmed = active !== null && active !== segment.id;
            const color = SEGMENT_COLORS[index % SEGMENT_COLORS.length];

            return (
              <span
                key={segment.id}
                className="absolute inset-y-0 block rounded-full transition-[width,left,opacity] duration-300 ease-out"
                style={{
                  left: `${leftPct}%`,
                  width: widthPct > 0 ? `calc(${widthPct}% - 2px)` : "0%",
                  backgroundColor: color,
                  opacity: isDimmed ? 0.32 : 1,
                }}
              />
            );
          })}

          {status === "over" && (
            <svg
              className="pointer-events-none absolute inset-0 h-full w-full transition-opacity duration-200"
              style={{
                clipPath: `inset(0 0 0 calc(${limitPct}% + 2px))`,
                opacity: active !== null && active !== "free" ? 0.3 : 1,
              }}
              aria-hidden="true"
              focusable="false"
            >
              <defs>
                <pattern
                  id={hatchId}
                  width={6}
                  height={6}
                  patternUnits="userSpaceOnUse"
                  patternTransform="rotate(45)"
                >
                  <rect width={2.5} height={6} fill="rgba(220, 38, 38, 0.35)" />
                </pattern>
              </defs>
              <rect width="100%" height="100%" fill="rgba(220, 38, 38, 0.12)" />
              <rect width="100%" height="100%" fill={`url(#${hatchId})`} />
            </svg>
          )}
        </div>

        {status === "over" && (
          <span
            className="pointer-events-none absolute -top-0.5 -bottom-0.5 w-0.5 rounded-full bg-red-600 transition-[left] duration-300"
            style={{ left: `${limitPct}%` }}
            aria-hidden="true"
          />
        )}
      </div>

      <div
        ref={legendRef}
        className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5"
        role="group"
        aria-label={`${label} rincian`}
        onKeyDown={onLegendKey}
      >
        {items.map((item, index) => {
          const isWarning = item.id === "free" && status === "over";
          const isDimmed = active !== null && active !== item.id;
          const swatchColor =
            item.id === "free"
              ? "var(--color-border)"
              : SEGMENT_COLORS[index % SEGMENT_COLORS.length];

          return (
            <button
              key={item.id}
              type="button"
              className="inline-flex items-center gap-1.5 rounded-md py-0.5 text-left text-xs transition-opacity duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-primary)]"
              style={{ opacity: isDimmed ? 0.45 : 1 }}
              aria-pressed={pinned === item.id}
              aria-label={`${item.label}, ${format(item.value)}`}
              tabIndex={index === roving ? 0 : -1}
              onClick={() => {
                setRoving(index);
                setPinned((current) => (current === item.id ? null : item.id));
              }}
              onFocus={() => {
                setRoving(index);
                setFocused(item.id);
              }}
              onBlur={() => setFocused(null)}
              onPointerEnter={(event) => {
                if (event.pointerType === "mouse") setHovered(item.id);
              }}
              onPointerLeave={(event) => {
                if (event.pointerType === "mouse") setHovered(null);
              }}
            >
              {isWarning ? (
                <WarningTriangle
                  className="h-3 w-3 shrink-0 text-red-600"
                  aria-hidden="true"
                />
              ) : (
                <span
                  className="h-2.5 w-2.5 shrink-0 rounded-full"
                  style={{ backgroundColor: swatchColor }}
                  aria-hidden="true"
                />
              )}
              <span className="font-medium text-[var(--color-secondary)]">
                {item.label}
              </span>
              <span className="font-semibold text-[var(--color-on-surface)] tabular-nums">
                {item.value.toFixed(decimals)}
                {unit ? ` ${unit}` : ""}
              </span>
            </button>
          );
        })}
      </div>

      <p className="sr-only" aria-live="polite" aria-atomic="true">
        {status === "over"
          ? `${overLabel}: ${format(over)}`
          : status === "near"
            ? `${nearLabel}. ${format(free)} ${freeBadgeSuffix}.`
            : `${format(free)} ${freeBadgeSuffix}.`}
      </p>
    </div>
  );
}

export default UsageMeter;
