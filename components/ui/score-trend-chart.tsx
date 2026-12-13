"use client";

import { useEffect, useRef, useState } from "react";
import { createScoreTrendScale, formatScoreTrendDay } from "@/lib/score-trend";
import { cn } from "@/lib/utils";

/**
 * Adapted from ui-libbrary/cult-ui/apps/www/registry/default/ui/analytics-chart.tsx
 * (AnalyticsLineChart): pure SVG line chart without any chart dependency.
 * Adaptation for InterviU: two fixed series (Isi / Bahasa), score domain 0-100,
 * DESIGN.md tokens, Indonesian date format, SVG-native tooltip.
 */
export interface ScoreTrendPoint {
  date: string;
  contentScore: number;
  languageScore: number;
}

interface ScoreTrendChartProps {
  points: ScoreTrendPoint[];
  className?: string;
}

const DEFAULT_W = 560;
const CHART_H = 210;
const PAD = { top: 14, right: 14, bottom: 26, left: 32 };
const TICKS = [0, 25, 50, 75, 100];
const TIP_W = 136;
const TIP_H = 58;

const SERIES = [
  { key: "contentScore", label: "Isi", color: "var(--color-primary)", dashed: false },
  { key: "languageScore", label: "Bahasa", color: "var(--color-secondary)", dashed: true },
] as const;

export function ScoreTrendChart({ points, className }: ScoreTrendChartProps) {
  const [hover, setHover] = useState<number | null>(null);
  const [width, setWidth] = useState(DEFAULT_W);
  const boxRef = useRef<HTMLDivElement | null>(null);
  const svgRef = useRef<SVGSVGElement | null>(null);

  useEffect(() => {
    const box = boxRef.current;
    if (!box) return;
    const observer = new ResizeObserver((entries) => {
      const next = entries[0]?.contentRect.width ?? DEFAULT_W;
      if (next > 0) setWidth(next);
    });
    observer.observe(box);
    return () => observer.disconnect();
  }, []);

  const plotW = Math.max(width - PAD.left - PAD.right, 1);
  const plotH = CHART_H - PAD.top - PAD.bottom;

  const scale = createScoreTrendScale(points.length, {
    left: PAD.left,
    top: PAD.top,
    width: plotW,
    height: plotH,
  });
  const xAt = scale.x;
  const yAt = scale.y;

  const handleMove = (event: React.MouseEvent<SVGSVGElement>) => {
    const svg = svgRef.current;
    if (!svg || points.length === 0) return;
    const rect = svg.getBoundingClientRect();
    if (rect.width === 0) return;
    const viewX = event.clientX - rect.left;
    let nearest = 0;
    let best = Number.POSITIVE_INFINITY;
    points.forEach((_, index) => {
      const distance = Math.abs(xAt(index) - viewX);
      if (distance < best) {
        best = distance;
        nearest = index;
      }
    });
    setHover(nearest);
  };

  const pathFor = (key: (typeof SERIES)[number]["key"]) =>
    points
      .map(
        (point, index) =>
          `${index ? "L" : "M"}${xAt(index).toFixed(1)},${yAt(point[key]).toFixed(1)}`
      )
      .join(" ");

  const hovered = hover !== null ? points[hover] : null;
  const tipX = hover !== null ? xAt(hover) : 0;
  const tipY =
    hover !== null
      ? Math.min(yAt(points[hover].contentScore), yAt(points[hover].languageScore))
      : 0;
  const tipLeft = Math.min(Math.max(tipX - TIP_W / 2, 2), width - TIP_W - 2);
  const tipTop = tipY - TIP_H - 10 > 0 ? tipY - TIP_H - 10 : tipY + 12;

  const labelIndexes =
    points.length <= 6 ? points.map((_, index) => index) : [0, points.length - 1];

  return (
    <div ref={boxRef} className={cn("w-full", className)}>
      <div className="mb-3 flex flex-wrap items-center gap-4">
        {SERIES.map((series) => (
          <span
            key={series.key}
            className="flex items-center gap-2 text-xs text-[var(--color-secondary)]"
          >
            <span
              aria-hidden="true"
              className="inline-block h-0 w-5 border-t-2"
              style={{
                borderColor: series.color,
                borderStyle: series.dashed ? "dashed" : "solid",
              }}
            />
            {series.label}
          </span>
        ))}
      </div>

      <svg
        ref={svgRef}
        role="img"
        aria-label="Tren skor Isi dan Bahasa antar sesi"
        width={width}
        height={CHART_H}
        onMouseMove={handleMove}
        onMouseLeave={() => setHover(null)}
        className="block max-w-full overflow-visible"
      >
        {TICKS.map((tick) => (
          <g key={tick}>
            <line
              x1={PAD.left}
              x2={PAD.left + plotW}
              y1={yAt(tick)}
              y2={yAt(tick)}
              stroke="var(--color-border-subtle)"
              strokeWidth={1}
            />
            <text
              x={PAD.left - 8}
              y={yAt(tick)}
              textAnchor="end"
              dominantBaseline="middle"
              fontSize={10}
              fill="var(--color-secondary)"
            >
              {tick}
            </text>
          </g>
        ))}

        {hover !== null && (
          <line
            x1={tipX}
            x2={tipX}
            y1={PAD.top}
            y2={PAD.top + plotH}
            stroke="var(--color-border)"
            strokeDasharray="3 3"
          />
        )}

        {SERIES.map((series) => (
          <path
            key={series.key}
            d={pathFor(series.key)}
            fill="none"
            stroke={series.color}
            strokeWidth={2.5}
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeDasharray={series.dashed ? "7 5" : undefined}
          />
        ))}

        {points.map((point, index) => (
          <g key={`${point.date}-${index}`}>
            {SERIES.map((series) => (
              <circle
                key={series.key}
                cx={xAt(index)}
                cy={yAt(point[series.key])}
                r={hover === index ? 5 : 3.5}
                fill={series.color}
                stroke="var(--color-surface)"
                strokeWidth={1.5}
              >
                <title>{`${series.label} ${point[series.key]} - ${formatScoreTrendDay(point.date)}`}</title>
              </circle>
            ))}
          </g>
        ))}

        {labelIndexes.map((index) => (
          <text
            key={`label-${index}`}
            x={xAt(index)}
            y={CHART_H - 8}
            textAnchor={index === 0 ? "start" : index === points.length - 1 ? "end" : "middle"}
            fontSize={10}
            fill="var(--color-secondary)"
          >
            {formatScoreTrendDay(points[index].date)}
          </text>
        ))}

        {hovered && (
          <g>
            <rect
              x={tipLeft}
              y={tipTop}
              width={TIP_W}
              height={TIP_H}
              rx={8}
              fill="var(--color-surface)"
              stroke="var(--color-border)"
            />
            <text x={tipLeft + 12} y={tipTop + 17} fontSize={10} fill="var(--color-secondary)">
              {formatScoreTrendDay(hovered.date)}
            </text>
            <text x={tipLeft + 12} y={tipTop + 34} fontSize={12} fill="var(--color-on-surface)">
              Isi {hovered.contentScore}
            </text>
            <text x={tipLeft + 12} y={tipTop + 49} fontSize={12} fill="var(--color-on-surface)">
              Bahasa {hovered.languageScore}
            </text>
          </g>
        )}
      </svg>
    </div>
  );
}
