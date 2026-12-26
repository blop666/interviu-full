"use client";

import { useState } from "react";
import Link from "next/link";
import { Accordion, Button } from "@heroui/react";
import {
  ArrowLeft,
  BookmarkBook,
  Check,
  CheckCircle,
  GraphUp,
  Language,
  Microphone,
  Play,
  Refresh,
  ShieldCheck,
  Sparks,
  WarningTriangle,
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
import { EvaluationSplitPanel } from "@/components/eval/EvaluationSplitPanel";
import { TtsPlayButton } from "@/components/speech/TtsPlayButton";
import { CopyButton } from "@/components/ui/copy-button";
import { FinancialScoreSummaryCard } from "@/components/ui/financial-score-cards";
import {
  ChartContainer,
  ChartTooltip,
  type ChartConfig,
} from "@/components/ui/line-charts-1";
import { Progress, ProgressCircle } from "@/components/ui/progress";
import { useSessionReport } from "@/hooks/use-report";
import { LANG_NAME, formatShortDate } from "@/lib/session-format";
import { cn } from "@/lib/utils";
import { AiProcessingPipeline } from "@/components/ui/spectrum-ai";

/* ─── Chart config ───────────────────────────────────────────── */
const reportChartConfig = {
  contentScore: { label: "Skor Isi", color: "var(--color-primary)" },
  languageScore: { label: "Skor Bahasa", color: "var(--color-chart-secondary)" },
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
    <div className="min-w-[160px] rounded-xl bg-white/90 p-2.5 shadow-sm">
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
      <div className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-[var(--color-surface-tint)] text-[var(--color-primary)]">
        {icon}
      </div>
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
export function ReportDashboardView({ sessionId }: { sessionId: string }) {
  const { data: report, isLoading, isError, refetch } = useSessionReport(sessionId);
  const [checkedSteps, setCheckedSteps] = useState<string[]>([]);
  /**
   * Id sesi yang keempat tahap analisisnya sudah selesai terlihat.
   * Disimpan per sesi supaya pindah sesi selalu memulai pipeline dari awal.
   */
  const [analysisStagesDoneFor, setAnalysisStagesDoneFor] = useState<string | null>(null);
  const analysisStagesDone = analysisStagesDoneFor === sessionId;

  /* ── State galat memuat laporan ── */
  if (isError && !report) {
    return (
      <div className="card-flat space-y-4 p-6 text-center">
        <div className="mx-auto inline-flex size-12 items-center justify-center rounded-full bg-amber-50 text-amber-600">
          <WarningTriangle className="h-6 w-6" />
        </div>
        <h2 className="card-title-sans text-base">Gagal Memuat Laporan Penilaian</h2>
        <p className="mx-auto max-w-md text-xs text-[var(--color-secondary)]">
          Layanan penilaian sedang sibuk atau mengalami kendala koneksi sementara. Silakan coba muat ulang laporan.
        </p>
        <Button
          type="button"
          onPress={() => refetch()}
          className="rounded-full bg-[var(--color-primary)] px-5 py-2 text-xs font-semibold text-white hover:bg-[var(--color-primary-hover)]"
        >
          <Refresh className="mr-1.5 h-3.5 w-3.5" />
          Coba Lagi
        </Button>
      </div>
    );
  }

  /* ── Analisis report: jangan tampilkan skeleton tanpa konteks ── */
  if (isLoading || !report || !analysisStagesDone) {
    return (
      <div className="flex min-h-[calc(100dvh-8rem)] items-center justify-center px-4">
        <div className="w-full max-w-xl rounded-[28px] border border-[var(--color-border-subtle)] bg-white/85 p-5 shadow-[0_20px_50px_-36px_rgba(57,48,184,.8)] sm:p-7 motion-safe:animate-[interviu-ai-enter_420ms_cubic-bezier(.23,1,.32,1)_both]">
          <div className="mx-auto flex size-16 items-center justify-center rounded-full bg-[var(--color-surface-tint)]">
            <span className="size-7 rounded-full border-2 border-[var(--color-primary)]/25 border-t-[var(--color-primary)] motion-safe:animate-[interviu-ai-spin_800ms_linear_infinite]" />
          </div>
          <h2 className="mt-4 text-center font-serif-display text-xl text-[var(--color-on-surface)]">
            AI sedang menganalisis sesi Anda
          </h2>
          <p className="mx-auto mt-1.5 max-w-md text-center text-sm leading-relaxed text-[var(--color-secondary)]">
            Kami sedang memeriksa isi jawaban, kemampuan bahasa, koreksi yang
            terverifikasi, dan merangkumnya menjadi laporan. Halaman ini akan
            diperbarui otomatis — tidak perlu mengirim ulang sesi.
          </p>
          <AiProcessingPipeline
            variant="tracker"
            className="mt-5"
            isComplete={Boolean(report)}
            onComplete={() => setAnalysisStagesDoneFor(sessionId)}
            steps={[
              "Menyimpan jawaban sesi",
              "Menganalisis isi dan bahasa",
              "Memverifikasi koreksi",
              "Menyusun ringkasan laporan",
            ]}
          />
          <p className="mt-3 text-center text-[11px] text-[var(--color-secondary)]">
            Biasanya selesai dalam beberapa detik, tergantung antrean AI.
          </p>
        </div>
      </div>
    );
  }

  const isJp = report.targetLang === "ja-JP";

  const chartData = report.turnsReview.map((t) => {
    const c = t.evaluation?.contentEval?.score ?? 0;
    const l = t.evaluation?.languageEval?.score ?? 0;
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
    (t.evaluation?.languageEval?.corrections ?? []).map((c) => ({
      ...c,
      turnNumber: t.turnNumber,
    })),
  );

  const toggleStep = (step: string) => {
    setCheckedSteps((prev) =>
      prev.includes(step) ? prev.filter((x) => x !== step) : [...prev, step],
    );
  };

  const modeLabel = report.mode === "practice" ? "Mode Latihan" : "Mode Simulasi";

  return (
    <div className="space-y-4">

      {/* ════════════════════════════════════════
          HEADER - identitas sesi
      ════════════════════════════════════════ */}
      <div className="card-flat p-4 sm:p-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0">
            <Link
              href="/history"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--color-secondary)] transition-colors hover:text-[var(--color-primary)]"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              Semua riwayat
            </Link>
            <h1 className="card-title-sans mt-2 text-lg">Hasil Wawancara</h1>
            <p className="mt-1 text-xs text-[var(--color-secondary)]">
              {LANG_NAME[report.targetLang] ?? `Wawancara ${report.targetLang}`} ·{" "}
              {modeLabel} · {formatShortDate(report.createdAt)}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={cn(
                "inline-flex items-center rounded-full px-2.5 py-1 text-[11px] font-semibold",
                report.isPartial
                  ? "bg-amber-50 text-amber-800 ring-1 ring-amber-200/80"
                  : "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200/80",
              )}
            >
              {report.isPartial ? "Laporan Parsial" : "Selesai"}
            </span>
            <span className="inline-flex items-center rounded-full bg-[var(--color-surface-tint)] px-2.5 py-1 text-[11px] font-semibold text-[var(--color-primary)]">
              Estimasi latihan
            </span>
          </div>
        </div>
      </div>

      {/* ════════════════════════════════════════
          ROW 1 - Rincian skor | Ringkasan
      ════════════════════════════════════════ */}
      <div className="grid grid-cols-1 items-stretch gap-4 lg:grid-cols-12">

        {/* Rincian skor - ring + detail bars */}
        <div className="card-flat p-4 sm:p-5 lg:col-span-7">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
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

            <div className="w-full flex-1 space-y-4">
              <h3 className="card-title-sans text-sm">Rincian Skor</h3>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-[var(--color-on-surface)]">Skor Tata Bahasa</span>
                  <span className="font-semibold text-[var(--color-secondary)] tabular-nums">
                    {report.languageScore} ·{" "}
                    <span className="text-[var(--color-chart-secondary)]">
                      {scoreLevelLabel(report.languageScore)}
                    </span>
                  </span>
                </div>
                <Progress
                  value={report.languageScore}
                  className="h-2"
                  indicatorClassName="bg-[var(--color-chart-secondary)]"
                />
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-[var(--color-on-surface)]">Kesiapan Keseluruhan</span>
                  <span className="font-semibold text-[var(--color-secondary)] tabular-nums">
                    {overallReadiness} ·{" "}
                    <span className="text-emerald-700">{scoreLevelLabel(overallReadiness)}</span>
                  </span>
                </div>
                <Progress value={overallReadiness} className="h-2" indicatorClassName="bg-emerald-500" />
              </div>

              <p className="text-[11px] leading-relaxed text-[var(--color-secondary)]">
                Skor adalah estimasi latihan, bukan hasil tes bahasa resmi (CEFR/JLPT).
              </p>
            </div>
          </div>
        </div>

        {/* Ringkasan - dark indigo */}
        <div className="lg:col-span-5">
          <FinancialScoreSummaryCard
            title="Ringkasan"
            readinessScore={overallReadiness}
            headline={`${overallReadiness}% kesiapan keseluruhan`}
            description={report.summaryId}
            badgeLabel={scoreLevelLabel(overallReadiness)}
            className="h-full"
          />
        </div>
      </div>

      {/* ════════════════════════════════════════
          ROW 2 - Kurva per giliran | Progres keterampilan
      ════════════════════════════════════════ */}
      <div className="grid grid-cols-1 items-stretch gap-4 lg:grid-cols-12">

        {/* Kurva per giliran */}
        <div className="card-glass flex flex-col p-4 sm:p-5 lg:col-span-7">
          <div className="flex flex-1 flex-col">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <GraphUp className="h-4 w-4 text-[var(--color-primary)]" aria-hidden="true" />
                <h2 className="card-title-sans">Rata-rata Poin per Pertanyaan</h2>
              </div>
              <div className="flex items-center gap-4">
                <span className="flex items-center gap-1.5 text-xs font-medium text-[var(--color-secondary)]">
                  <span className="inline-block h-2.5 w-5 rounded-full bg-[var(--color-primary)]" />
                  Skor Isi
                </span>
                <span className="flex items-center gap-1.5 text-xs font-medium text-[var(--color-secondary)]">
                  <span
                    className="inline-block h-2.5 w-5 rounded-full bg-[var(--color-chart-secondary)]"
                    style={{ backgroundImage: "repeating-linear-gradient(90deg,var(--color-chart-secondary) 0 4px,transparent 4px 8px)" }}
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
                      <stop offset="0%" stopColor="var(--color-primary)" stopOpacity={0.18} />
                      <stop offset="100%" stopColor="var(--color-primary)" stopOpacity={0.01} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="4 4" stroke="var(--color-border-subtle)" horizontal vertical={false} />
                  <XAxis dataKey="question" axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: "var(--color-secondary)" }} tickMargin={8} />
                  <YAxis axisLine={false} tickLine={false} domain={[0, 100]} ticks={[0, 20, 40, 60, 80, 100]} tick={{ fontSize: 11, fill: "var(--color-secondary)" }} tickMargin={8} />
                  {midQuestion && (
                    <ReferenceLine x={midQuestion} stroke="var(--color-primary)" strokeOpacity={0.2} strokeWidth={1} />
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

        {/* Progres keterampilan */}
        <div className="card-flat p-4 sm:p-5 lg:col-span-5">
          <div className="flex flex-col">
            <h2 className="card-title-sans">Progres Keterampilan</h2>
            <div className="mt-4 space-y-3.5">
              {skillMetrics.map((skill) => (
                <SkillItem key={skill.label} label={skill.label} value={skill.value} />
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* ════════════════════════════════════════
          ROW 3 - Sorotan umpan balik | Langkah berikutnya
      ════════════════════════════════════════ */}
      <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-12">

        {/* Sorotan umpan balik + pengucapan */}
        <div className="card-tinted p-4 sm:p-5 lg:col-span-7">
          <div className="flex flex-col">
            <h2 className="card-title-sans">Sorotan Umpan Balik</h2>

            <div className="mt-3">
              <div className="flex items-center gap-1.5">
                <CheckCircle className="h-4 w-4 shrink-0 text-emerald-600" aria-hidden="true" />
                <span className="text-xs font-semibold text-emerald-700">Kelebihan</span>
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-[var(--color-on-surface)]">
                {report.turnsReview[0]?.evaluation?.contentEval?.feedbackId ??
                  "Pembukaan jawaban jelas dan relevan dengan profil Anda."}
              </p>
            </div>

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
                      className="rounded-[14px] bg-[var(--color-surface-mist)]/50 p-3"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5">
                          <span className="inline-flex h-5 items-center rounded-md bg-[var(--color-surface-tint)] px-1.5 text-[10px] font-bold text-[var(--color-primary)]">
                            F{idx + 1}
                          </span>
                          <span className="text-[11px] font-semibold text-[var(--color-secondary)]">
                            · Koreksi (P{corr.turnNumber})
                          </span>
                        </div>
                        <CopyButton value={corr.suggestedFix} />
                      </div>

                      <p
                        className={cn(
                          "mt-2 break-words text-xs font-semibold text-[var(--color-on-surface)] italic",
                          isJp && "font-jp",
                        )}
                      >
                        {corr.suggestedFix}
                      </p>

                      {corr.originalQuote && (
                        <p className={cn("mt-0.5 break-words text-[11px] text-[var(--color-secondary)]", isJp && "font-jp")}>
                          <del className="opacity-60">{corr.originalQuote}</del>
                        </p>
                      )}

                      <p className="mt-1.5 text-[11px] leading-snug text-[var(--color-secondary)]">
                        {corr.explanationId}
                      </p>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="mt-3.5 rounded-[14px] bg-[var(--color-surface-tint)]/30 p-3">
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

        {/* Langkah berikutnya */}
        <div className="card-flat p-4 sm:p-5 lg:col-span-5">
          <div className="flex flex-col">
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

            <div className="mt-4 flex items-center gap-3">
              <Link
                href="/practice"
                className="inline-flex min-h-[40px] flex-1 items-center justify-center gap-2 rounded-full bg-[var(--color-primary)] px-5 text-xs font-semibold text-white transition-colors hover:bg-[var(--color-primary-hover)]"
              >
                <Play className="h-3.5 w-3.5" aria-hidden="true" />
                Mulai Latihan
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* ════════════════════════════════════════
          ROW 4 - Review per giliran
      ════════════════════════════════════════ */}
      <div className="card-flat p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="card-title-sans">Review per Giliran</h2>
          <span className="text-xs text-[var(--color-secondary)]">
            {report.turnsReview.length} giliran dinilai
          </span>
        </div>

        <Accordion className="mt-3 space-y-2.5">
          {report.turnsReview.map((turn) => {
            const contentScore = turn.evaluation?.contentEval?.score ?? 0;
            const languageScore = turn.evaluation?.languageEval?.score ?? 0;
            return (
              <Accordion.Item
                key={turn.turnNumber}
                id={`turn-${turn.turnNumber}`}
                className="rounded-[18px] bg-[var(--color-surface-mist)]/45 px-3.5 py-2.5"
              >
                <Accordion.Heading>
                  <Accordion.Trigger className="flex w-full items-center justify-between gap-3 text-left">
                    <div className="flex min-w-0 flex-wrap items-center gap-2">
                      <span className="inline-flex items-center rounded-md bg-[var(--color-surface-tint)] px-1.5 py-0.5 text-[10px] font-bold text-[var(--color-primary)]">
                        Giliran {turn.turnNumber}
                      </span>
                      <span className="truncate text-xs font-semibold text-[var(--color-on-surface)]">
                        {turn.topicTitle}
                      </span>
                      <span className="rounded-full bg-[var(--color-surface)] px-2 py-0.5 text-[10px] font-semibold text-[var(--color-on-surface)] tabular-nums">
                        Isi {contentScore}
                      </span>
                      <span className="rounded-full bg-[var(--color-surface)] px-2 py-0.5 text-[10px] font-semibold text-[var(--color-chart-secondary)] tabular-nums">
                        Bahasa {languageScore}
                      </span>
                    </div>
                    <Accordion.Indicator />
                  </Accordion.Trigger>
                </Accordion.Heading>
                <Accordion.Panel>
                  <Accordion.Body className="space-y-3 pt-3">
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-wide text-[var(--color-secondary)]">
                        Pertanyaan
                      </p>
                      <p className={cn("mt-1 text-sm sm:text-base font-medium leading-relaxed text-[var(--color-on-surface)]", isJp && "font-jp")}>
                        {turn.questionText}
                      </p>
                    </div>
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-wide text-[var(--color-secondary)]">
                        Jawaban Anda
                      </p>
                      <p className={cn("mt-1 text-xs leading-relaxed text-[var(--color-on-surface)]", isJp && "font-jp")}>
                        {turn.answerText}
                      </p>
                    </div>

                    {turn.evaluation ? (
                      <EvaluationSplitPanel
                        answerId={turn.evaluation.answerId}
                        preloaded={turn.evaluation}
                      />
                    ) : (
                      <p className="text-xs text-[var(--color-secondary)]">
                        Penilaian giliran ini belum tersedia (mungkin sesi masih berjalan).
                      </p>
                    )}

                    {turn.pronunciation?.available && turn.pronunciation.words.length > 0 && (
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="flex items-center gap-1.5 text-[11px] font-semibold text-[var(--color-secondary)]">
                          <Microphone className="h-3.5 w-3.5 text-[var(--color-primary)]" aria-hidden="true" />
                          Pengucapan
                        </span>
                        {turn.pronunciation.words.map((word) => (
                          <span
                            key={word.word}
                            className="inline-flex items-center gap-2 rounded-full bg-[var(--color-surface)] px-2.5 py-1 text-[11px] font-semibold text-[var(--color-on-surface)] tabular-nums"
                          >
                            {word.word}
                            <span className="text-[10px] text-[var(--color-secondary)]">
                              {word.accuracyScore}
                            </span>
                            <TtsPlayButton
                              text={word.word}
                              targetLang={report.targetLang}
                              purpose="pronunciation_example"
                              label="Dengar"
                            />
                          </span>
                        ))}
                      </div>
                    )}
                  </Accordion.Body>
                </Accordion.Panel>
              </Accordion.Item>
            );
          })}
        </Accordion>
      </div>
    </div>
  );
}
