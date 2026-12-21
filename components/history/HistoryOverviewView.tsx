"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Card, Skeleton } from "@heroui/react";
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts";
import { ClockRotateRight, GraphUp, Play } from "iconoir-react";
import {
  ChartContainer,
  ChartTooltip,
  type ChartConfig,
} from "@/components/ui/line-charts-1";
import { KpiCard } from "@/components/ui/kpi-card";
import {
  ProjectDataTable,
  type ConversationRow,
} from "@/components/ui/project-data-table";
import { SegmentedControlTabs } from "@/components/ui/segmented-control-tabs";
import { useMe } from "@/hooks/use-auth";
import { useSessionsHistory } from "@/hooks/use-home";
import { formatScoreTrendDay } from "@/lib/score-trend";
import {
  LANG_NAME,
  STATUS_LABELS,
  TOTAL_TURNS,
  formatShortDate,
} from "@/lib/session-format";
import type { SessionListItemDTO } from "@/types/home";

const historyChartConfig = {
  contentScore: { label: "Skor Isi", color: "var(--color-primary)" },
  languageScore: { label: "Skor Bahasa", color: "var(--color-chart-secondary)" },
} satisfies ChartConfig;

type StatusFilter = "all" | SessionListItemDTO["status"];

const FILTER_OPTIONS: Array<{ value: StatusFilter; label: string }> = [
  { value: "all", label: "Semua" },
  { value: "completed", label: "Selesai" },
  { value: "partial", label: "Parsial" },
  { value: "in_progress", label: "Berjalan" },
];

function HistoryTooltip({
  active,
  payload,
  label,
}: {
  active?: boolean;
  payload?: Array<{ dataKey?: string; value?: number; color?: string }>;
  label?: string;
}) {
  if (!active || !payload?.length) return null;
  return (
    <div className="min-w-[150px] rounded-xl bg-[var(--color-surface)]/90 p-2.5 shadow-sm">
      <p className="mb-1.5 text-[11px] font-semibold text-[var(--color-secondary)]">
        {label}
      </p>
      <div className="space-y-1">
        {payload.map((entry, index) => (
          <div
            key={entry.dataKey ?? index}
            className="flex items-center justify-between gap-3 text-xs"
          >
            <span className="flex items-center gap-1.5 text-[var(--color-secondary)]">
              <span
                className="size-2.5 rounded-full border-2 bg-[var(--color-surface)]"
                style={{ borderColor: entry.color }}
              />
              {historyChartConfig[entry.dataKey as keyof typeof historyChartConfig]
                ?.label ?? entry.dataKey}
            </span>
            <span className="font-semibold text-[var(--color-on-surface)] tabular-nums">
              {entry.value}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function HistoryOverviewView() {
  const { data: meData } = useMe();
  const userId = meData?.user.id ?? "";
  const { data: historyData, isLoading } = useSessionsHistory(userId, {});
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");

  const sessions = useMemo(
    () => historyData?.items ?? [],
    [historyData?.items],
  );

  const filtered = useMemo(
    () =>
      statusFilter === "all"
        ? sessions
        : sessions.filter((s) => s.status === statusFilter),
    [sessions, statusFilter],
  );

  const scored = filtered.filter(
    (s) => s.contentScore !== null && s.languageScore !== null,
  );

  const avgContent =
    scored.length > 0
      ? Math.round(
          scored.reduce((acc, s) => acc + (s.contentScore ?? 0), 0) /
            scored.length,
        )
      : 0;
  const avgLanguage =
    scored.length > 0
      ? Math.round(
          scored.reduce((acc, s) => acc + (s.languageScore ?? 0), 0) /
            scored.length,
        )
      : 0;

  const ordered = useMemo(
    () =>
      filtered
        .slice()
        .sort(
          (a, b) =>
            new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime(),
        ),
    [filtered],
  );

  const contentSeries = ordered
    .filter((s) => s.contentScore !== null)
    .map((s) => s.contentScore as number);
  const languageSeries = ordered
    .filter((s) => s.languageScore !== null)
    .map((s) => s.languageScore as number);

  const chartData = ordered.map((s) => ({
    label: formatScoreTrendDay(s.createdAt),
    contentScore: s.contentScore ?? 0,
    languageScore: s.languageScore ?? 0,
  }));

  const tableRows: ConversationRow[] = ordered.map((session) => {
    const canResume =
      session.status === "in_progress" || session.status === "draft";
    return {
      id: session.id,
      languageLabel: LANG_NAME[session.targetLang] ?? `Wawancara ${session.targetLang}`,
      targetLang: session.targetLang,
      modeLabel: session.mode === "practice" ? "Latihan" : "Simulasi",
      mode: session.mode,
      statusText: STATUS_LABELS[session.status],
      statusVariant: session.status,
      dateLabel: formatShortDate(session.createdAt),
      currentTurn: session.currentTurn,
      totalTurns: TOTAL_TURNS,
      contentScore: session.contentScore,
      languageScore: session.languageScore,
      actionLabel: canResume ? "Lanjutkan" : "Lihat Hasil",
      actionHref: canResume
        ? `/room/${session.id}?autostart=1`
        : `/report/${session.id}`,
    };
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="card-title-sans text-lg">Riwayat Sesi</h1>
          <p className="mt-1 text-xs text-[var(--color-secondary)]">
            Daftar semua wawancara beserta perbandingan skor antar sesi.
          </p>
        </div>
        <Link
          href="/practice"
          className="inline-flex min-h-[40px] items-center gap-2 rounded-full bg-[var(--color-primary)] px-5 text-xs font-semibold text-white transition-colors hover:bg-[var(--color-primary-hover)]"
        >
          <Play className="h-3.5 w-3.5" aria-hidden="true" />
          Sesi Baru
        </Link>
      </div>

      {/* KPI strip */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-12">
        <KpiCard
          label="Rata-rata Skor Isi"
          value={scored.length > 0 ? String(avgContent) : "—"}
          valueSuffix="/ 100"
          series={contentSeries.length >= 2 ? contentSeries : undefined}
          color="var(--color-primary)"
          caption={`${scored.length} sesi dinilai`}
          icon={<GraphUp className="h-3.5 w-3.5" aria-hidden="true" />}
          className="lg:col-span-6"
        />
        <KpiCard
          label="Rata-rata Skor Bahasa"
          value={scored.length > 0 ? String(avgLanguage) : "—"}
          valueSuffix="/ 100"
          series={languageSeries.length >= 2 ? languageSeries : undefined}
          color="var(--color-chart-secondary)"
          caption={`${scored.length} sesi dinilai`}
          variant="compact"
          className="lg:col-span-3"
        />
        <KpiCard
          label="Sesi Tercatat"
          value={String(filtered.length)}
          caption={`${filtered.filter((s) => s.status === "completed").length} selesai`}
          variant="compact"
          className="lg:col-span-3"
        />
      </div>

      {/* Perbandingan antar sesi */}
      <div className="card-glass flex flex-col p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <GraphUp className="h-4 w-4 text-[var(--color-primary)]" aria-hidden="true" />
            <h2 className="card-title-sans">Perbandingan Skor Antar Sesi</h2>
          </div>
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1.5 text-xs font-medium text-[var(--color-secondary)]">
              <span className="inline-block size-2.5 rounded-full bg-[var(--color-primary)]" />
              Skor Isi
            </span>
            <span className="flex items-center gap-1.5 text-xs font-medium text-[var(--color-secondary)]">
              <span className="inline-block size-2.5 rounded-full bg-[var(--color-chart-secondary)]" />
              Skor Bahasa
            </span>
          </div>
        </div>

        {chartData.length === 0 ? (
          <div className="flex flex-col items-center gap-3 py-10 text-center">
            <p className="text-xs text-[var(--color-secondary)]">
              Belum ada sesi untuk dibandingkan.
            </p>
            <Link
              href="/practice"
              className="inline-flex min-h-[36px] items-center justify-center rounded-full border border-[var(--color-border)] px-4 text-xs font-semibold text-[var(--color-on-surface)] transition-colors hover:bg-[var(--color-surface-mist)]"
            >
              Mulai sesi baru
            </Link>
          </div>
        ) : (
          <ChartContainer
            config={historyChartConfig}
            className="mt-3 h-[220px] w-full aspect-auto"
          >
            <BarChart
              data={chartData}
              margin={{ top: 8, right: 12, left: -18, bottom: 2 }}
            >
              <CartesianGrid
                strokeDasharray="4 4"
                stroke="var(--color-border-subtle)"
                horizontal
                vertical={false}
              />
              <XAxis
                dataKey="label"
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
                tickMargin={8}
              />
              <ChartTooltip content={<HistoryTooltip />} cursor={{ fill: "var(--color-surface-mist)" }} />
              <Bar
                dataKey="contentScore"
                fill="var(--color-contentScore)"
                radius={[6, 6, 0, 0]}
                maxBarSize={26}
              />
              <Bar
                dataKey="languageScore"
                fill="var(--color-languageScore)"
                radius={[6, 6, 0, 0]}
                maxBarSize={26}
              />
            </BarChart>
          </ChartContainer>
        )}
      </div>

      {/* Filter + tabel sesi */}
      <Card className="card-flat overflow-hidden p-0">
        <div className="flex flex-col gap-3 border-b border-[var(--color-border-subtle)] px-4 py-3 sm:px-5">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <span className="flex size-8 items-center justify-center rounded-xl bg-[var(--color-surface-tint)] text-[var(--color-primary)]">
                <ClockRotateRight className="h-4 w-4" aria-hidden="true" />
              </span>
              <h2 className="card-title-sans">Daftar Sesi</h2>
            </div>
            <span className="text-xs text-[var(--color-secondary)]">
              {filtered.length} sesi
            </span>
          </div>
          <SegmentedControlTabs
            options={FILTER_OPTIONS}
            value={statusFilter}
            onValueChange={setStatusFilter}
            aria-label="Filter status sesi"
          />
        </div>

        {!userId || isLoading ? (
          <div className="space-y-3 p-5">
            <Skeleton className="h-10 rounded-xl" />
            <Skeleton className="h-10 rounded-xl" />
            <Skeleton className="h-10 rounded-xl" />
          </div>
        ) : (
          <ProjectDataTable
            rows={tableRows}
            emptyMessage="Belum ada sesi yang cocok dengan filter ini."
          />
        )}
      </Card>
    </div>
  );
}
