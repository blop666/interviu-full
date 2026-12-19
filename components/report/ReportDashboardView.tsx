"use client";

import { useState } from "react";
import Link from "next/link";
import { Skeleton } from "@heroui/react";
import {
  BookmarkBook,
  Check,
  CheckCircle,
  Language,
  Microphone,
  Play,
  ShieldCheck,
  Sparks,
  GraphUp,  WarningTriangle,
} from "iconoir-react";
import {
  Area,
  CartesianGrid,
  ComposedChart,
  Line,
  ReferenceLine,
  XAxis,
  YAxis,
} from "recharts";
import { TtsPlayButton } from "@/components/speech/TtsPlayButton";
import { ActivityBlock, type ActivitySessionItem } from "@/components/ui/activity-1";
import { CopyButton } from "@/components/ui/copy-button";
import { FinancialScoreSummaryCard } from "@/components/ui/financial-score-cards";
import {
  ChartContainer,
  ChartTooltip,
  type ChartConfig,
} from "@/components/ui/line-charts-1";
import { Progress, ProgressCircle } from "@/components/ui/progress";
import { useMe } from "@/hooks/use-auth";
import { useSessionsHistory } from "@/hooks/use-home";
import { useSessionReport } from "@/hooks/use-report";
import { cn } from "@/lib/utils";

/* ─── Chart config ───────────────────────────────────────────── */
const reportChartConfig = {
  contentScore: { label: "Skor Isi", color: "#2f29a6" },
  languageScore: { label: "Skor Bahasa", color: "#0ea5e9" },
} satisfies ChartConfig;

/* ─── Helpers ────────────────────────────────────────────────── */
function scoreLevelLabel(score: number): string {
  if (score >= 85) return "Sangat Baik";
  if (score >= 70) return "Baik";
  if (score >= 55) return "Cukup";
  return "Perlu Latihan";
}

/* ─── Custom tooltip ─────────────────────────────────────────── */
function ReportChartTooltip({
  active,
  payload,
  label,
}: {
  active?: boolean;
  payload?: Array<{ dataKey?: string; value?: number; color?: string }>;
  label?: string;
}) {
  if (!active || !payload?.length) return null;
  const filtered = payload.filter((item) => item.dataKey !== "avgArea");
  return (
    <div className="min-w-[160px] rounded-xl border border-[var(--color-border)] bg-white p-2.5 shadow-md">
      <p className="mb-1.5 text-[11px] font-semibold text-[var(--color-secondary)]">{label}</p>
      <div className="space-y-1">
        {filtered.map((entry, idx) => {
          const cfg = reportChartConfig[entry.dataKey as keyof typeof reportChartConfig];
          return (
            <div key={entry.dataKey ?? idx} className="flex items-center justify-between gap-3 text-xs">
              <span className="flex items-center gap-1.5 text-[var(--color-secondary)]">
                <span
                  className="size-2.5 rounded-full border-2 bg-white"
                  style={{ borderColor: entry.color }}
                />
                {cfg?.label ?? entry.dataKey}
              </span>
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

/* ─── Skill icon map ─────────────────────────────────────────── */
const SKILL_ICONS: Record<string, React.ReactNode> = {
  "Struktur Jawaban": <BookmarkBook className="h-3.5 w-3.5" />,
  "Kosakata Lowongan": <Language className="h-3.5 w-3.5" />,
  "Tata Bahasa & Etiket": <CheckCircle className="h-3.5 w-3.5" />,
  "Kelancaran & Kepercayaan Diri": <GraphUp className="h-3.5 w-3.5" />,
};

/* ─── Skill progress item ────────────────────────────────────── */
function SkillItem({ label, value }: { label: string; value: number }) {
  const icon = SKILL_ICONS[label] ?? <Sparks className="h-3.5 w-3.5" />;
  return (
    <div className="flex items-center gap-3">
      {/* Icon container */}
      <div className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-[var(--color-surface-tint)] text-[var(--color-primary)]">
        {icon}
      </div>
      {/* Label + bar */}
      <div className="min-w-0 flex-1">
        <div className="mb-1 flex items-center justify-between gap-2">
          <span className="text-xs font-medium text-[var(--color-on-surface)]">{label}</span>
          <span className="shrink-0 text-xs font-semibold text-[var(--color-secondary)] tabular-nums">
            {value}%
          </span>
        </div>
        <Progress value={value} className="h-1.5" />
      </div>
    </div>
  );
}

/* ─── Main component ─────────────────────────────────────────── */
export function ReportDashboardView({ initialSessionId }: { initialSessionId?: string }) {
  const { data: meData } = useMe();
  const userId = meData?.user.id ?? "";
  const { data: sessionsData } = useSessionsHistory(userId, {});
  const allSessions = sessionsData?.items ?? [];

  const defaultSessionId =
    initialSessionId ??
    allSessions.find((s) => s.status === "completed")?.id ??
    allSessions[0]?.id ??
    "stub-session-002";

  const [selectedSessionId, setSelectedSessionId] = useState<string | null>(null);
  const activeSessionId = selectedSessionId ?? defaultSessionId;

  const { data: report, isLoading } = useSessionReport(activeSessionId);
  const [search, setSearch] = useState("");
  const [checkedSteps, setCheckedSteps] = useState<string[]>([]);

  /* ── Loading skeleton ── */
  if (isLoading || !report) {
    return (
      <div className="space-y-4">
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          <Skeleton className="h-64 rounded-[28px] lg:col-span-4" />
          <Skeleton className="h-64 rounded-[28px] lg:col-span-8" />
        </div>
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          <Skeleton className="h-72 rounded-[28px] lg:col-span-6" />
          <Skeleton className="h-72 rounded-[28px] lg:col-span-6" />
        </div>
      </div>
    );
  }

  const isJp = report.targetLang === "ja-JP";

  const sessions = allSessions.filter((s) =>
    search.trim()
      ? s.targetLang.toLowerCase().includes(search.toLowerCase()) ||
        s.id.toLowerCase().includes(search.toLowerCase())
      : true,
  );

  const activityItems: ActivitySessionItem[] = sessions.slice(0, 5).map((s, idx) => {
    const avg =
      s.contentScore !== null && s.languageScore !== null
        ? Math.round((s.contentScore + s.languageScore) / 20)
        : "—";
    return {
      id: s.id,
      indexLabel: String(idx + 1).padStart(2, "0"),
      title: `Sesi ${s.targetLang}`,
      subtitle: s.mode === "practice" ? "Mode Latihan" : "Mode Simulasi",
      scoreLabel: `${avg}/10`,
      href: `/history?session=${encodeURIComponent(s.id)}`,
      active: s.id === activeSessionId,
      onClick: (e) => {
        e.preventDefault();
        setSelectedSessionId(s.id);
      },
    };
  });

  const chartData = report.turnsReview.map((t) => {
    const c = t.evaluation.contentEval?.score ?? 0;
    const l = t.evaluation.languageEval?.score ?? 0;
    return {
      question: `Pertanyaan ${t.turnNumber}`,
      contentScore: c,
      languageScore: l,
      avgArea: Math.round((c + l) / 2),
    };
  });

  const midQuestion =
    chartData.length >= 2
      ? chartData[Math.floor(chartData.length / 2)]?.question
      : undefined;

  const overallReadiness = Math.round((report.contentScore + report.languageScore) / 2);

  const skillMetrics = [
    { label: "Struktur Jawaban", value: report.contentScore },
    {
      label: "Kosakata Lowongan",
      value: Math.min(100, Math.round((report.contentScore + report.languageScore) / 2)),
    },
    { label: "Tata Bahasa & Etiket", value: report.languageScore },
    {
      label: "Kelancaran & Kepercayaan Diri",
      value: Math.max(40, Math.round(report.languageScore * 0.9)),
    },
  ];

  const allCorrections = report.turnsReview.flatMap((t) =>
    (t.evaluation.languageEval?.corrections ?? []).map((c) => ({
      ...c,
      turnNumber: t.turnNumber,
    })),
  );

  const toggleStep = (step: string) => {
    setCheckedSteps((prev) =>
      prev.includes(step) ? prev.filter((x) => x !== step) : [...prev, step],
    );
  };

  /* ── Page background — very light lavender ── */
  return (
    <div className="space-y-4">

      {/* ════════════════════════════════════════
          ROW 1 — Session list + Chart
      ════════════════════════════════════════ */}
      <div className="grid grid-cols-1 items-stretch gap-4 lg:grid-cols-12">

        {/* Session list */}
        <ActivityBlock
          title="Sesi"
          countBadge={sessions.length}
          seeAllHref="/practice"
          seeAllLabel="Semua Sesi"
          searchValue={search}
          onSearchChange={setSearch}
          searchPlaceholder="Cari sesi..."
          items={activityItems}
          className="lg:col-span-4"
        />

        {/* Performance chart */}
        <div className="surface-shell flex flex-col p-2.5 sm:p-3 lg:col-span-8">
          <div className="surface-inner-card flex flex-1 flex-col p-3.5 sm:p-4">
            {/* Chart header */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <GraphUp className="h-4 w-4 text-[var(--color-primary)]" aria-hidden="true" />
                <h2 className="card-title-sans">Rata-rata Poin per Pertanyaan</h2>
              </div>
              <div className="flex items-center gap-4">
                <span className="flex items-center gap-1.5 text-xs font-medium text-[var(--color-secondary)]">
                  <span className="inline-block h-2.5 w-5 rounded-full bg-[#2f29a6]" />
                  Skor Isi
                </span>
                <span className="flex items-center gap-1.5 text-xs font-medium text-[var(--color-secondary)]">
                  <span
                    className="inline-block h-2.5 w-5 rounded-full bg-[#0ea5e9]"
                    style={{ backgroundImage: "repeating-linear-gradient(90deg,#0ea5e9 0 4px,transparent 4px 8px)" }}
                  />
                  Skor Bahasa
                </span>
              </div>
            </div>

            {chartData.length === 0 ? (
              <div className="flex flex-col items-center gap-3 py-10 text-center">
                <p className="text-xs text-[var(--color-secondary)]">Belum ada data pertanyaan.</p>
                <Link
                  href="/practice"
                  className="inline-flex min-h-[36px] items-center justify-center rounded-full border border-[var(--color-border)] px-4 text-xs font-semibold text-[var(--color-on-surface)] transition-colors hover:bg-[var(--color-surface-mist)]"
                >
                  Mulai sesi baru
                </Link>
              </div>
            ) : (
              <ChartContainer config={reportChartConfig} className="mt-3 h-[230px] w-full aspect-auto">
                <ComposedChart data={chartData} margin={{ top: 10, right: 12, left: -16, bottom: 2 }}>
                  <defs>
                    <linearGradient id="reportAreaGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#2f29a6" stopOpacity={0.18} />
                      <stop offset="100%" stopColor="#2f29a6" stopOpacity={0.01} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="4 4" stroke="var(--color-border-subtle)" horizontal vertical={false} />
                  <XAxis dataKey="question" axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: "var(--color-secondary)" }} tickMargin={8} />
                  <YAxis axisLine={false} tickLine={false} domain={[0, 100]} ticks={[0, 20, 40, 60, 80, 100]} tick={{ fontSize: 11, fill: "var(--color-secondary)" }} tickMargin={8} />
                  {midQuestion && (
                    <ReferenceLine x={midQuestion} stroke="#2f29a6" strokeOpacity={0.2} strokeWidth={1} />
                  )}
                  <ChartTooltip content={<ReportChartTooltip />} />
                  <Area type="monotone" dataKey="avgArea" stroke="transparent" fill="url(#reportAreaGradient)" strokeWidth={0} dot={false} />
                  <Line
                    type="monotone"
                    dataKey="contentScore"
                    stroke="var(--color-contentScore)"
                    strokeWidth={2.5}
                    dot={{ fill: "white", strokeWidth: 2.5, r: 4.5, stroke: "var(--color-contentScore)" }}
                  />
                  <Line
                    type="monotone"
                    dataKey="languageScore"
                    stroke="var(--color-languageScore)"
                    strokeWidth={2}
                    strokeDasharray="5 4"
                    dot={{ fill: "white", strokeWidth: 2, r: 4, stroke: "var(--color-languageScore)", strokeDasharray: "0" }}
                  />
                </ComposedChart>
              </ChartContainer>
            )}
          </div>
        </div>
      </div>

      {/* ════════════════════════════════════════
          ROW 2 — Left column | Right column
      ════════════════════════════════════════ */}
      <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-12">

        {/* ── LEFT COLUMN ── */}
        <div className="space-y-4 lg:col-span-6">

          {/* A. Skill progress */}
          <div className="surface-shell p-2.5 sm:p-3">
            <div className="surface-inner-card p-3.5 sm:p-4">
              <div className="flex items-center justify-between gap-2">
                <h2 className="card-title-sans">Progres Keterampilan</h2>
                <button
                  type="button"
                  className="text-[11px] font-semibold text-[var(--color-primary)] transition-opacity hover:opacity-70"
                >
                  Detail Lainnya →
                </button>
              </div>
              <div className="mt-4 space-y-3.5">
                {skillMetrics.map((skill) => (
                  <SkillItem key={skill.label} label={skill.label} value={skill.value} />
                ))}
              </div>
            </div>
          </div>

          {/* B. Feedback highlights */}
          <div className="surface-shell p-2.5 sm:p-3">
            <div className="surface-inner-card p-3.5 sm:p-4">
              <h2 className="card-title-sans">Sorotan Umpan Balik</h2>

              {/* Kelebihan */}
              <div className="mt-3">
                <div className="flex items-center gap-1.5">
                  <CheckCircle className="h-4 w-4 shrink-0 text-emerald-600" aria-hidden="true" />
                  <span className="text-xs font-semibold text-emerald-700">Kelebihan</span>
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-[var(--color-on-surface)]">
                  {report.turnsReview[0]?.evaluation.contentEval?.feedbackId ??
                    "Pembukaan jawaban jelas dan relevan dengan profil Anda."}
                </p>
              </div>

              {/* Perlu Ditingkatkan */}
              <div className="mt-3.5 border-t border-[var(--color-border-subtle)] pt-3.5">
                <div className="flex items-center gap-1.5">
                  <WarningTriangle className="h-4 w-4 shrink-0 text-amber-500" aria-hidden="true" />
                  <span className="text-xs font-semibold text-amber-700">Perlu Ditingkatkan</span>
                </div>

                {allCorrections.length === 0 ? (
                  <p className="mt-1.5 text-xs text-[var(--color-secondary)]">
                    Tidak ada koreksi yang mendesak pada sesi ini.
                  </p>
                ) : (
                  <ul className="mt-2 space-y-2">
                    {allCorrections.slice(0, 3).map((corr, idx) => (
                      <li
                        key={corr.id}
                        className="rounded-[14px] border border-[var(--color-border-subtle)] bg-[var(--color-surface-mist)]/50 p-3"
                      >
                        {/* Correction header */}
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-1.5">
                            {/* F-label chip */}
                            <span className="inline-flex h-5 items-center rounded-md bg-[var(--color-surface-tint)] px-1.5 text-[10px] font-bold text-[var(--color-primary)]">
                              F{idx + 1}
                            </span>
                            <span className="text-[11px] font-semibold text-[var(--color-secondary)]">
                              · Koreksi (P{corr.turnNumber})
                            </span>
                          </div>
                          <div className="flex items-center gap-1.5">
                            <CopyButton value={corr.suggestedFix} />
                            <button
                              type="button"
                              className="text-[10px] font-semibold text-[var(--color-primary)] underline-offset-2 hover:underline"
                            >
                              Lihat Saran →
                            </button>
                          </div>
                        </div>

                        {/* Corrected sentence */}
                        <p
                          className={cn(
                            "mt-2 break-words text-xs font-semibold text-[var(--color-on-surface)] italic",
                            isJp && "font-jp",
                          )}
                        >
                          {corr.suggestedFix}
                        </p>

                        {/* Original with strikethrough */}
                        {corr.originalQuote && (
                          <p className={cn("mt-0.5 break-words text-[11px] text-[var(--color-secondary)]", isJp && "font-jp")}>
                            <del className="opacity-60">{corr.originalQuote}</del>
                          </p>
                        )}

                        {/* Explanation */}
                        <p className="mt-1.5 text-[11px] leading-snug text-[var(--color-secondary)]">
                          {corr.explanationId}
                        </p>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              {/* C. Pronunciation chips */}
              <div className="mt-3.5 rounded-[14px] border border-[var(--color-border-subtle)] bg-[var(--color-surface-tint)]/30 p-3">
                <div className="flex items-center gap-1.5">
                  <Microphone className="h-3.5 w-3.5 text-[var(--color-primary)]" aria-hidden="true" />
                  <span className="text-xs font-semibold text-[var(--color-on-surface)]">
                    Pengucapan (Pendamping)
                  </span>
                </div>
                {report.pronunciationCard.available ? (
                  <div className="mt-2 flex flex-wrap gap-2">
                    {report.pronunciationCard.priorityWords.map((w) => (
                      <div
                        key={w.word}
                        className="inline-flex items-center gap-2 rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-800"
                      >
                        <span>{w.word}</span>
                        <TtsPlayButton
                          text={w.word}
                          targetLang={report.targetLang}
                          purpose="pronunciation_example"
                          label="Dengar"
                        />
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="mt-1.5 text-[11px] text-[var(--color-secondary)]">
                    {report.pronunciationCard.noteId}
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* ── RIGHT COLUMN ── */}
        <div className="space-y-4 lg:col-span-6">

          {/* E. Score overview — ring + detail bars */}
          <div className="surface-shell p-2.5 sm:p-3">
            <div className="surface-inner-card p-4 sm:p-5">
              <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
                {/* Circular ring */}
                <div className="flex shrink-0 flex-col items-center gap-1">
                  <p className="text-[12px] font-semibold text-[var(--color-secondary)]">Skor Isi</p>
                  <ProgressCircle
                    value={report.contentScore}
                    size={120}
                    strokeWidth={11}
                    indicatorClassName="text-[var(--color-primary)]"
                  >
                    <div className="flex flex-col items-center">
                      <span className="kpi-number text-[30px] text-[var(--color-on-surface)]">
                        {report.contentScore}
                      </span>
                      <span className="text-[10px] font-semibold text-[var(--color-secondary)]">/100</span>
                    </div>
                  </ProgressCircle>
                  <span className="rounded-full bg-[var(--color-surface-tint)] px-2 py-0.5 text-[10px] font-semibold text-[var(--color-primary)]">
                    {scoreLevelLabel(report.contentScore)}
                  </span>
                </div>

                {/* Score detail bars */}
                <div className="w-full flex-1 space-y-4">
                  <h3 className="card-title-sans text-sm">Rincian Skor</h3>

                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-[var(--color-on-surface)]">Skor Tata Bahasa</span>
                      <span className="font-semibold text-[var(--color-secondary)] tabular-nums">
                        {report.languageScore} · <span className="text-sky-600">{scoreLevelLabel(report.languageScore)}</span>
                      </span>
                    </div>
                    <Progress value={report.languageScore} className="h-2" indicatorClassName="bg-sky-500" />
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-[var(--color-on-surface)]">Kesiapan Keseluruhan</span>
                      <span className="font-semibold text-[var(--color-secondary)] tabular-nums">
                        {overallReadiness} · <span className="text-emerald-600">{scoreLevelLabel(overallReadiness)}</span>
                      </span>
                    </div>
                    <Progress value={overallReadiness} className="h-2" indicatorClassName="bg-emerald-500" />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* H. Summary banner — dark indigo */}
          <FinancialScoreSummaryCard
            title="Ringkasan"
            readinessScore={overallReadiness}
            headline={`${overallReadiness}% kesiapan keseluruhan`}
            description={report.summaryId}
            badgeLabel={scoreLevelLabel(overallReadiness)}
          />

          {/* I. Next steps */}
          <div className="surface-shell p-2.5 sm:p-3">
            <div className="surface-inner-card p-3.5 sm:p-4">
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-[var(--color-primary)]" aria-hidden="true" />
                <h2 className="card-title-sans">Langkah Berikutnya</h2>
              </div>

              <ul className="mt-3 space-y-2">
                {report.topPriorities.map((priority, idx) => {
                  const checked = checkedSteps.includes(priority);
                  return (
                    <li
                      key={priority}
                      className={cn(
                        "flex items-start gap-3 rounded-[14px] border p-3 transition-colors",
                        checked
                          ? "border-[var(--color-border-subtle)] bg-[var(--color-surface-mist)]/50 opacity-60"
                          : "border-[var(--color-border-subtle)] bg-[var(--color-surface)] hover:border-[var(--color-border)]",
                      )}
                    >
                      {/* Number circle */}
                      <span
                        className={cn(
                          "flex size-6 shrink-0 items-center justify-center rounded-full text-[11px] font-bold tabular-nums",
                          checked
                            ? "bg-emerald-100 text-emerald-700"
                            : "bg-[var(--color-surface-tint)] text-[var(--color-primary)]",
                        )}
                        aria-hidden="true"
                      >
                        {checked ? <Check className="h-3.5 w-3.5" /> : idx + 1}
                      </span>

                      <label className="flex min-w-0 flex-1 cursor-pointer items-start gap-2.5 text-xs text-[var(--color-on-surface)]">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleStep(priority)}
                          className="mt-0.5 size-4 shrink-0 rounded border-[var(--color-border)] accent-[var(--color-primary)]"
                        />
                        <span className={checked ? "line-through opacity-60" : ""}>{priority}</span>
                      </label>
                    </li>
                  );
                })}
              </ul>

              {/* CTA row */}
              <div className="mt-4 flex items-center gap-3">
                <Link
                  href="/practice"
                  className="inline-flex min-h-[40px] flex-1 items-center justify-center gap-2 rounded-full bg-[var(--color-primary)] px-5 text-xs font-semibold text-white transition-colors hover:bg-[var(--color-primary-hover)]"
                >
                  <Play className="h-3.5 w-3.5" aria-hidden="true" />
                  Mulai Latihan
                </Link>
                <button
                  type="button"
                  className="text-xs font-semibold text-[var(--color-secondary)] transition-colors hover:text-[var(--color-primary)]"
                >
                  Lihat Rekomendasi →
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
