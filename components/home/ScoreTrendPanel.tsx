"use client";

import Link from "next/link";
import { Card } from "@heroui/react";
import { Area, CartesianGrid, Line, LineChart, XAxis, YAxis } from "recharts";
import {
  ChartContainer,
  ChartTooltip,
  type ChartConfig,
} from "@/components/ui/line-charts-4";
import { formatScoreTrendDay } from "@/lib/score-trend";
import type { HomeSummaryDTO } from "@/types/home";

const chartConfig = {
  contentScore: {
    label: "Skor Isi",
    color: "var(--color-primary)",
  },
  languageScore: {
    label: "Skor Bahasa",
    color: "#0ea5e9",
  },
} satisfies ChartConfig;

interface TooltipEntry {
  dataKey?: string;
  value?: number;
  color?: string;
}

function ScoreCustomTooltip({
  active,
  payload,
  label,
}: {
  active?: boolean;
  payload?: TooltipEntry[];
  label?: string;
}) {
  if (!active || !payload?.length) return null;

  return (
    <div className="min-w-[148px] rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-2.5 shadow-md">
      <div className="mb-1.5 text-[11px] font-medium text-[var(--color-secondary)]">
        {label}
      </div>
      <div className="space-y-1.5">
        {payload.map((entry, index) => {
          const cfg =
            chartConfig[entry.dataKey as keyof typeof chartConfig];
          return (
            <div
              key={entry.dataKey ?? index}
              className="flex items-center justify-between gap-3 text-xs"
            >
              <div className="flex items-center gap-1.5">
                <span
                  className="size-2.5 rounded-full border-2 bg-[var(--color-surface)]"
                  style={{ borderColor: entry.color }}
                />
                <span className="text-[var(--color-secondary)]">
                  {cfg?.label ?? entry.dataKey}
                </span>
              </div>
              <span className="font-semibold text-[var(--color-on-surface)] tabular-nums">
                {entry.value}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function ScoreLegendItem({ label, color }: { label: string; color: string }) {
  return (
    <div className="flex items-center gap-1.5">
      <span
        className="size-3 rounded-full border-[3px] bg-[var(--color-surface)]"
        style={{ borderColor: color }}
      />
      <span className="text-xs font-medium text-[var(--color-secondary)]">
        {label}
      </span>
    </div>
  );
}

export function ScoreTrendPanel({
  points,
  className = "",
}: {
  points: HomeSummaryDTO["scoreTrend"];
  className?: string;
}) {
  const chartData = points.map((point) => ({
    day: formatScoreTrendDay(point.date),
    contentScore: point.contentScore,
    languageScore: point.languageScore,
  }));

  return (
    <Card className={`surface-shell flex flex-col border-0 p-2.5 sm:p-3 ${className}`}>
      <div className="surface-inner-card flex flex-1 flex-col justify-between p-3.5 sm:p-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="card-title-sans">Perkembangan Skor</h2>
          <Link
            href="/history"
            className="text-xs font-semibold text-[var(--color-primary)] hover:underline"
          >
            Riwayat
          </Link>
        </div>

        {chartData.length < 2 ? (
          <div className="mt-4 flex flex-col items-center gap-3 text-center">
            <p className="text-xs text-[var(--color-secondary)]">
              Grafik perkembangan muncul setelah Anda menyelesaikan minimal dua sesi latihan.
            </p>
            <Link
              href="/practice"
              className="inline-flex min-h-[36px] items-center justify-center rounded-full border border-[var(--color-border)] px-4 text-xs font-semibold text-[var(--color-on-surface)] transition-colors hover:bg-[var(--color-surface-mist)]"
            >
              Latihan sekarang
            </Link>
          </div>
        ) : (
          <div className="mt-3 flex min-h-0 flex-1 flex-col gap-3">
            <ChartContainer
              config={chartConfig}
              className="min-h-[210px] w-full flex-1 aspect-auto"
            >
              <LineChart
                data={chartData}
                margin={{ top: 8, right: 10, left: -18, bottom: 2 }}
              >
                <defs>
                  <linearGradient id="scoreTrendArea" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="var(--color-primary)" stopOpacity={0.18} />
                    <stop offset="100%" stopColor="var(--color-primary)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid
                  stroke="var(--color-border-subtle)"
                  horizontal
                  vertical={false}
                />
                <XAxis
                  dataKey="day"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 11, fill: "var(--color-secondary)" }}
                  tickMargin={8}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  domain={[0, 100]}
                  ticks={[0, 25, 50, 75, 100]}
                  tick={{ fontSize: 11, fill: "var(--color-secondary)" }}
                  tickMargin={6}
                />
                <ChartTooltip
                  content={<ScoreCustomTooltip />}
                  cursor={{ strokeDasharray: "3 3", stroke: "var(--color-border)" }}
                />
                <Area
                  type="monotone"
                  dataKey="contentScore"
                  stroke="transparent"
                  fill="url(#scoreTrendArea)"
                  strokeWidth={0}
                  dot={false}
                  activeDot={false}
                  isAnimationActive={false}
                />
                <Line
                  dataKey="contentScore"
                  type="monotone"
                  stroke="var(--color-contentScore)"
                  strokeWidth={2.25}
                  dot={false}
                  isAnimationActive={false}
                  activeDot={{ r: 4, strokeWidth: 2, fill: "var(--color-surface)" }}
                />
                <Line
                  dataKey="languageScore"
                  type="monotone"
                  stroke="var(--color-languageScore)"
                  strokeWidth={2.25}
                  dot={false}
                  isAnimationActive={false}
                  activeDot={{ r: 4, strokeWidth: 2, fill: "var(--color-surface)" }}
                />
              </LineChart>
            </ChartContainer>

            <div className="mt-1 flex items-center justify-center gap-5">
              <ScoreLegendItem
                label={chartConfig.contentScore.label}
                color={chartConfig.contentScore.color}
              />
              <ScoreLegendItem
                label={chartConfig.languageScore.label}
                color={chartConfig.languageScore.color}
              />
            </div>
          </div>
        )}
      </div>
    </Card>
  );
}
