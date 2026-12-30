"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Accordion, Button } from "@heroui/react";
import {
  ArrowLeft,
  ArrowRight,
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
import { AiReasoningTrace, type AiBlockStep } from "@/components/ui/spectrum-ai-blocks";
import { Mascot } from "@/components/mascot/Mascot";
import { stopSpeaking } from "@/hooks/use-speech";
import { ApiClientError } from "@/types/api";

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

const REPORT_TRACE_STEPS: AiBlockStep[] = [
  {
    id: "report-save",
    label: "Menyusun jawaban sesi",
    detail: "Menggabungkan jawaban yang tersimpan dengan pertanyaan dan konteks latihan.",
    status: "running",
  },
  {
    id: "report-evaluate",
    label: "Membaca isi dan kemampuan bahasa",
    detail: "Meninjau struktur jawaban, relevansi, tata bahasa, serta pilihan kosakata.",
    status: "pending",
  },
  {
    id: "report-verify",
    label: "Memverifikasi koreksi",
    detail: "Menampilkan hanya koreksi yang memiliki kutipan sesuai dari jawaban asli.",
    status: "pending",
  },
  {
    id: "report-compose",
    label: "Menyusun review personal",
    detail: "Merangkai ringkasan, prioritas latihan, skor, dan ulasan tiap pertanyaan.",
    status: "pending",
  },
];

const REPORT_READY_STORAGE_PREFIX = "interviu:report-ready:";

function hasPreviouslyLoadedReport(sessionId: string): boolean {
  if (typeof window === "undefined") return false;
  return window.localStorage.getItem(`${REPORT_READY_STORAGE_PREFIX}${sessionId}`) === "1";
}

export function ReportAnalysisLoading({
  isComplete,
  onComplete,
  reportHref,
}: {
  isComplete: boolean;
  onComplete?: () => void;
  /** Tujuan CTA ketika preview/proses analisis sudah selesai. */
  reportHref?: string;
}) {
  const [progress, setProgress] = useState(8);
  const pointerRef = useRef<HTMLSpanElement>(null);
  const router = useRouter();

  // Setelah trace selesai, beri waktu singkat untuk membaca status sukses
  // sebelum otomatis membuka report. Tombol CTA tetap tersedia sebagai jalur
  // manual jika user ingin langsung masuk.
  useEffect(() => {
    if (!isComplete || !reportHref) return;
    const timer = window.setTimeout(() => {
      router.push(reportHref);
    }, 3000);
    return () => window.clearTimeout(timer);
  }, [isComplete, reportHref, router]);

  useEffect(() => {
    if (isComplete) return;

    const timer = window.setInterval(() => {
      setProgress((value) => Math.min(92, value + 1));
    }, 180);
    return () => window.clearInterval(timer);
  }, [isComplete]);

  const displayProgress = isComplete ? 100 : progress;

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    const node = pointerRef.current;
    const box = event.currentTarget.getBoundingClientRect();
    if (!node) return;
    node.style.transform = `translate(${event.clientX - box.left}px, ${event.clientY - box.top}px)`;
  };

  return (
    <div className="flex min-h-[calc(100dvh-8rem)] items-center justify-center px-4 py-6 sm:py-10">
      <div className="w-full max-w-2xl rounded-[30px] border border-[var(--color-border-subtle)] bg-white/90 p-2 shadow-[0_24px_70px_-38px_rgba(57,48,184,.8)] sm:p-3 motion-safe:animate-[interviu-ai-enter_420ms_cubic-bezier(.23,1,.32,1)_both]">
        <div
          className="relative mx-auto flex min-h-[310px] items-center justify-center overflow-visible rounded-[22px] bg-[radial-gradient(circle_at_50%_42%,rgba(201,208,255,.68),rgba(239,237,255,.5)_42%,rgba(255,255,255,.08)_75%)] sm:min-h-[360px]"
          onPointerMove={handlePointerMove}
        >
          <span
            ref={pointerRef}
            aria-hidden="true"
            className="pointer-events-none absolute left-0 top-0 size-1 opacity-0"
          />
          {/*
           * Ring dan mascot sengaja dipisahkan. Canvas robot-heads memiliki
           * gambar yang melampaui box-nya sendiri; bila langsung diletakkan di
           * dalam ring, antena/shadow menabrak spinner dan terlihat overlap.
           */}
          <div className="relative flex size-[min(94vw,400px)] items-center justify-center">
            <div
              className="absolute inset-[5px] rounded-full p-[8px] shadow-[0_24px_60px_-25px_rgba(57,48,184,.72)]"
              style={{
                background: `conic-gradient(var(--color-primary) ${displayProgress}%, rgba(201,208,255,.42) ${displayProgress}% 100%)`,
              }}
            >
              <div className="size-full rounded-full bg-[radial-gradient(circle_at_50%_35%,#ffffff_0%,#efedff_58%,#dfe3ff_100%)]" />
            </div>

            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-[10px] rounded-full border border-white/80 motion-safe:animate-[interviu-report-orbit_4s_linear_infinite]"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-[-2px] rounded-full border border-[var(--color-primary)]/10 border-dashed motion-safe:animate-[interviu-report-orbit-reverse_12s_linear_infinite]"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute right-[11%] top-[13%] size-2.5 rounded-full bg-[var(--color-primary)] shadow-[0_0_0_5px_rgba(57,48,184,.12),0_0_18px_rgba(57,48,184,.55)] motion-safe:animate-pulse"
            />

            {/* Ini mascot Career yang sama, pada ukuran native. Tidak ada
                wrapper bulat, scale, atau overflow-hidden di dalamnya: semua
                bagian robot (antenna, badan, dan floor shadow) harus terlihat
                utuh seperti pada halaman Career. */}
            <Mascot
              state={isComplete ? "happy" : "thinking"}
              size="xl"
              showLabel={false}
              className="relative z-10"
            />
          </div>
          <style>{`
            @keyframes interviu-report-orbit { to { transform: rotate(360deg); } }
            @keyframes interviu-report-orbit-reverse { to { transform: rotate(-360deg); } }
          `}</style>
        </div>

        <div className="mt-6 text-center">
          <p className="text-[11px] font-semibold uppercase tracking-[.18em] text-[var(--color-primary)]">
            InterviU Review Engine
          </p>
          <h2 className="mt-2 font-serif-display text-2xl text-[var(--color-on-surface)] sm:text-3xl">
            {isComplete ? "Review Anda sudah siap" : "AI sedang menganalisis sesi Anda"}
          </h2>
          <p className="mx-auto mt-2 max-w-xl text-sm leading-relaxed text-[var(--color-secondary)]">
            {isComplete
              ? "Visi sudah selesai merangkum pola jawabanmu. Lihat hasil lengkapnya di halaman report."
              : "Visi sedang membaca pola jawabanmu dan merangkainya menjadi review yang lebih personal, lengkap, dan mudah dipraktikkan."}
          </p>
          <div className="mx-auto mt-5 max-w-md">
            <div className="mb-2 flex items-center justify-between text-[11px] font-medium text-[var(--color-secondary)]">
              <span>{isComplete ? "Review siap ditampilkan" : "Menganalisis jawaban"}</span>
              <span className="font-mono tabular-nums">{displayProgress}%</span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-[var(--color-surface-tint)]">
              <div
                className="h-full rounded-full bg-[linear-gradient(90deg,var(--color-primary),#7c83f5)] transition-[width] duration-300"
                style={{ width: `${displayProgress}%` }}
              />
            </div>
          </div>
          {isComplete && reportHref && (
            <div className="mx-auto mt-5 flex max-w-md items-center justify-between gap-3 rounded-2xl border border-[var(--color-primary)]/15 bg-[var(--color-surface-tint)] px-4 py-3 text-left motion-safe:animate-[interviu-ai-enter_420ms_cubic-bezier(.23,1,.32,1)_both]">
              <div className="min-w-0">
                <p className="text-xs font-semibold text-[var(--color-on-surface)]">
                  Report siap dibuka
                </p>
                <p className="mt-0.5 text-[11px] leading-relaxed text-[var(--color-secondary)]">
                  Membuka report otomatis dalam 3 detik.
                </p>
              </div>
              <Link
                href={reportHref}
                className="inline-flex min-h-[36px] shrink-0 items-center gap-1.5 rounded-full bg-[var(--color-primary)] px-3.5 text-[11px] font-semibold text-white transition-transform hover:-translate-y-0.5 hover:bg-[var(--color-primary-hover)]"
              >
                Buka report
                <ArrowRight className="size-3.5" aria-hidden="true" />
              </Link>
            </div>
          )}
        </div>

        <AiReasoningTrace
          steps={REPORT_TRACE_STEPS}
          activeIndex={0}
          isComplete={isComplete}
          layout="spectrum"
          stageIntervalMs={620}
          onComplete={onComplete}
          className="mt-6"
        />
      </div>
    </div>
  );
}

/* ─── Main component ─────────────────────────────────────────── */
export function ReportDashboardView({ sessionId }: { sessionId: string }) {
  const { data: report, isLoading, isError, error, refetch } = useSessionReport(sessionId);
  const [checkedSteps, setCheckedSteps] = useState<string[]>([]);
  const [openTurn, setOpenTurn] = useState<string | null>(null);
  const [reportWasPreviouslyReady] = useState(() =>
    hasPreviouslyLoadedReport(sessionId),
  );

  useEffect(() => {
    if (!report) return;
    window.localStorage.setItem(`${REPORT_READY_STORAGE_PREFIX}${sessionId}`, "1");
  }, [report, sessionId]);

  useEffect(() => {
    stopSpeaking();
    return () => stopSpeaking();
  }, [sessionId]);

  /* ── State galat memuat laporan ── */
  if (isError && !report) {
    const apiError = error instanceof ApiClientError ? error : null;
    if (apiError?.code === "SESSION_STATE_INVALID") {
      return (
        <div className="card-flat space-y-4 p-6 text-center">
          <div className="mx-auto inline-flex size-12 items-center justify-center rounded-full bg-amber-50 text-amber-600">
            <WarningTriangle className="h-6 w-6" />
          </div>
          <h2 className="card-title-sans text-base">Laporan Belum Tersedia</h2>
          <p className="mx-auto max-w-md text-xs text-[var(--color-secondary)]">
            Wawancara belum memiliki jawaban yang cukup untuk dilaporkan.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-2.5">
            <Link
              href={`/room/${sessionId}`}
              className="inline-flex min-h-[38px] items-center justify-center rounded-full bg-[var(--color-primary)] px-5 py-2 text-xs font-semibold text-white hover:bg-[var(--color-primary-hover)]"
            >
              Kembali ke Wawancara
            </Link>
            <Link
              href="/home"
              className="inline-flex min-h-[38px] items-center justify-center rounded-full border border-[var(--color-border-subtle)] px-5 py-2 text-xs font-semibold text-[var(--color-on-surface)] hover:bg-[var(--color-surface-tint)]"
            >
              Kembali ke Beranda
            </Link>
          </div>
        </div>
      );
    }

    if (apiError?.code === "NOT_FOUND") {
      return (
        <div className="card-flat space-y-4 p-6 text-center">
          <div className="mx-auto inline-flex size-12 items-center justify-center rounded-full bg-amber-50 text-amber-600">
            <WarningTriangle className="h-6 w-6" />
          </div>
          <h2 className="card-title-sans text-base">Laporan Tidak Ditemukan</h2>
          <p className="mx-auto max-w-md text-xs text-[var(--color-secondary)]">
            Laporan tidak ditemukan.
          </p>
          <Link
            href="/home"
            className="inline-flex min-h-[38px] items-center justify-center rounded-full bg-[var(--color-primary)] px-5 py-2 text-xs font-semibold text-white hover:bg-[var(--color-primary-hover)]"
          >
            Kembali ke Beranda
          </Link>
        </div>
      );
    }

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

  /*
   * Trace hanya untuk report yang belum pernah tersedia. Saat user membuka
   * report tersimpan kembali, jangan tampilkan animasi analisis lagi hanya
   * karena request GET sedang mengambil data dari server.
   */
  if (isLoading || !report) {
    if (reportWasPreviouslyReady) {
      return (
        <div className="flex min-h-[calc(100dvh-4rem)] w-full items-center justify-center px-4 py-8 text-center">
          <div className="card-flat w-full max-w-2xl p-6">
            <div className="mx-auto size-8 rounded-full border-2 border-[var(--color-surface-tint)] border-t-[var(--color-primary)] motion-safe:animate-spin" />
            <p className="mt-4 text-sm font-semibold text-[var(--color-on-surface)]">
              Memuat report tersimpan...
            </p>
            <p className="mt-1 text-xs text-[var(--color-secondary)]">
              Hasil analisis sesi ini sudah tersedia.
            </p>
          </div>
        </div>
      );
    }

    return (
      <ReportAnalysisLoading
        isComplete={false}
        reportHref={`/report/${sessionId}`}
      />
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

  const primaryFocus =
    report.contentScore <= report.languageScore
      ? "Perkuat struktur dan relevansi jawaban"
      : "Latih ketepatan bahasa dan kelancaran";
  const primaryFocusScore = Math.min(report.contentScore, report.languageScore);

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

      {/* Discovery cue: arahkan user ke detail yang sering terlewat di bawah. */}
      <div className="flex flex-col gap-3 rounded-[20px] border border-[var(--color-primary)]/15 bg-[var(--color-surface-tint)]/65 p-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
        <div className="min-w-0">
          <p className="text-xs font-bold uppercase tracking-[.12em] text-[var(--color-primary)]">
            Review lengkap tersedia
          </p>
          <p className="mt-1 text-sm leading-relaxed text-[var(--color-on-surface)]">
            Buka setiap giliran untuk melihat pertanyaan, jawaban, penilaian, dan koreksi spesifik dari sesi ini.
          </p>
        </div>
        <a
          href="#turn-review"
          className="inline-flex min-h-[40px] shrink-0 items-center justify-center rounded-full bg-[var(--color-primary)] px-4 text-xs font-semibold text-white transition-transform hover:-translate-y-0.5 hover:bg-[var(--color-primary-hover)]"
        >
          Lihat review per giliran ↓
        </a>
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

        {/* Langkah berikutnya + kartu pendamping agar kolom tetap seimbang */}
        <div className="flex flex-col gap-4 lg:col-span-5">
          <div className="card-flat p-4 sm:p-5">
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

          <div className="card-glass overflow-hidden p-4 sm:p-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[.12em] text-[var(--color-primary)]">
                  Arah latihan
                </p>
                <h2 className="card-title-sans mt-1">Mulai dari sini</h2>
              </div>
              <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-xl bg-[var(--color-surface-tint)] text-xs font-bold text-[var(--color-primary)]">
                {primaryFocusScore}%
              </span>
            </div>

            <div className="mt-3 rounded-[14px] bg-[var(--color-surface-tint)]/55 p-3">
              <p className="text-xs font-semibold text-[var(--color-on-surface)]">
                {primaryFocus}
              </p>
              <p className="mt-1 text-[11px] leading-relaxed text-[var(--color-secondary)]">
                Jadikan prioritas pertama di atas sebagai target latihan berikutnya,
                lalu cek detail jawaban untuk melihat contoh konkretnya.
              </p>
            </div>

            <div className="mt-3 grid grid-cols-3 gap-2">
              {[
                ["Isi", report.contentScore],
                ["Bahasa", report.languageScore],
                ["Rata-rata", overallReadiness],
              ].map(([label, value]) => (
                <div key={label} className="rounded-xl border border-[var(--color-border-subtle)] bg-white/70 px-2 py-2 text-center">
                  <p className="text-[10px] text-[var(--color-secondary)]">{label}</p>
                  <p className="mt-0.5 text-sm font-bold tabular-nums text-[var(--color-on-surface)]">{value}%</p>
                </div>
              ))}
            </div>

          </div>
        </div>
      </div>

      {/* ════════════════════════════════════════
          ROW 4 - Review per giliran
      ════════════════════════════════════════ */}
      <div id="turn-review" className="scroll-mt-6 card-flat p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[.12em] text-[var(--color-primary)]">
              Detail sesi
            </p>
            <h2 className="card-title-sans mt-1">Review per Giliran</h2>
          </div>
          <span className="text-xs text-[var(--color-secondary)]">
            {report.turnsReview.length} giliran dinilai
          </span>
        </div>

        <Accordion
          className="mt-3 space-y-2.5"
          expandedKeys={openTurn ? new Set([openTurn]) : new Set()}
          onExpandedChange={(keys) => {
            const nextKey = [...keys][0];
            setOpenTurn(nextKey ? String(nextKey) : null);
          }}
        >
          {report.turnsReview.map((turn) => {
            const contentScore = turn.evaluation?.contentEval?.score ?? 0;
            const languageScore = turn.evaluation?.languageEval?.score ?? 0;
            const turnKey = `turn-${turn.turnNumber}`;
            const isOpen = openTurn === turnKey;
            return (
              <Accordion.Item
                key={turn.turnNumber}
                id={turnKey}
                className={cn(
                  "rounded-[18px] border px-3.5 py-2.5 transition-[background-color,border-color,box-shadow,opacity] duration-200",
                  isOpen
                    ? "border-[var(--color-primary)]/25 bg-[var(--color-surface-tint)]/75 shadow-[0_12px_30px_-24px_rgba(57,48,184,.9)]"
                    : "border-transparent bg-[var(--color-surface-mist)]/45 opacity-80 hover:border-[var(--color-border-subtle)] hover:opacity-100",
                )}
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
                      <span
                        className={cn(
                          "rounded-full px-2 py-0.5 text-[10px] font-semibold",
                          isOpen
                            ? "bg-white text-[var(--color-primary)]"
                            : "bg-white/60 text-[var(--color-secondary)]",
                        )}
                      >
                        {isOpen ? "Sedang dibuka" : "Belum dibuka"}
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
