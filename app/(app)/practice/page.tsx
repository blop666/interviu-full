"use client";

import { useState, type CSSProperties } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button, Card, ProgressBar, Skeleton } from "@heroui/react";
import {
  BookStack,
  ChatBubbleTranslate,
  Check,
  ClockRotateRight,
  DesignPencil,
  LightBulb,
  Microphone,
  MicrophoneSpeaking,
  Suitcase,
  TextBox,
  Timer,
  Translate,
} from "iconoir-react";
import { Mascot } from "@/components/mascot/Mascot";
import {
  SelectableCard,
  SelectableCardGroup,
} from "@/components/ui/astryx-selectable-card-group";
import { KpiCard } from "@/components/ui/kpi-card";
import {
  ProjectDataTable,
  type ConversationRow,
} from "@/components/ui/project-data-table";
import {
  SegmentedControlTabs,
  type SegmentedControlOption,
} from "@/components/ui/segmented-control-tabs";
import { useMe } from "@/hooks/use-auth";
import { useDocuments } from "@/hooks/use-documents";
import { useHomeSummary, useSessionsHistory } from "@/hooks/use-home";
import type { SessionListItemDTO } from "@/types/home";
import type { InterviewMode, TargetLang } from "@/types/profile";

const LANG_OPTIONS: Array<SegmentedControlOption<TargetLang>> = [
  {
    value: "en-US",
    label: "English",
    sublabel: "(en-US)",
  },
  {
    value: "de-DE",
    label: "Deutsch",
    sublabel: "(de-DE)",
  },
  {
    value: "ja-JP",
    label: "日本語",
    sublabel: "(ja-JP)",
  },
];

const MODE_OPTIONS: Array<{
  value: InterviewMode;
  label: string;
  description: string;
  icon: "practice" | "simulation";
}> = [
  {
    value: "practice",
    label: "Mode Latihan",
    description: "Belajar dengan umpan balik AI",
    icon: "practice",
  },
  {
    value: "simulation",
    label: "Mode Simulasi",
    description: "Simulasi wawancara seperti sebenarnya",
    icon: "simulation",
  },
];

const STATUS_LABELS: Record<SessionListItemDTO["status"], string> = {
  completed: "Selesai",
  in_progress: "Berjalan",
  partial: "Parsial",
  draft: "Draf",
  abandoned: "Dibatalkan",
};

const LANG_NAME: Record<TargetLang, string> = {
  "en-US": "Wawancara en-US",
  "de-DE": "Wawancara de-DE",
  "ja-JP": "Wawancara ja-JP",
};

const TOTAL_TURNS = 6;

function formatShortDate(iso: string) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}

export default function PracticeHubPage() {
  const router = useRouter();
  const { data: meData } = useMe();
  const userId = meData?.user.id ?? "";

  const [selectedLang, setSelectedLang] = useState<TargetLang>("en-US");
  const [selectedMode, setSelectedMode] = useState<InterviewMode>("practice");

  const { data: summary } = useHomeSummary(userId);
  const { data: historyData, isLoading } = useSessionsHistory(userId, {});
  const { data: docsData } = useDocuments(userId);

  const docs = docsData?.items ?? [];
  const hasCv = docs.some((d) => d.kind === "cv");

  const sessions = historyData?.items ?? [];
  const completedSessions = sessions.filter((s) => s.status === "completed");
  const completionPct =
    sessions.length > 0
      ? Math.round((completedSessions.length / sessions.length) * 100)
      : 0;

  const scoredSessions = sessions.filter(
    (s) => s.contentScore !== null && s.languageScore !== null,
  );

  const avgContent =
    scoredSessions.length > 0
      ? Math.round(
          scoredSessions.reduce((acc, s) => acc + (s.contentScore ?? 0), 0) /
            scoredSessions.length,
        )
      : 0;

  const avgLanguage =
    scoredSessions.length > 0
      ? Math.round(
          scoredSessions.reduce((acc, s) => acc + (s.languageScore ?? 0), 0) /
            scoredSessions.length,
        )
      : 0;

  const trendPoints = summary?.scoreTrend ?? [];
  const contentSeries = trendPoints.map((p) => p.contentScore);
  const languageSeries = trendPoints.map((p) => p.languageScore);
  const contentDelta =
    contentSeries.length >= 2
      ? contentSeries[contentSeries.length - 1] - contentSeries[contentSeries.length - 2]
      : undefined;
  const languageDelta =
    languageSeries.length >= 2
      ? languageSeries[languageSeries.length - 1] - languageSeries[languageSeries.length - 2]
      : undefined;

  const activeSession = summary?.activeSession ?? null;
  const targetRoomId = activeSession?.id ?? "stub-session-001";

  const handleStartInterview = () => {
    router.push(
      `/room/${targetRoomId}?autostart=1&lang=${selectedLang}&mode=${selectedMode}`,
    );
  };

  const tableRows: ConversationRow[] = sessions.map((session) => {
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
      actionLabel: canResume ? "Lanjutkan" : "Lihat Penilaian",
      actionHref: canResume
        ? `/room/${session.id}?autostart=1`
        : `/report/${session.id}`,
    };
  });

  const activeTurnPct = activeSession
    ? Math.min(100, Math.round((activeSession.currentTurn / TOTAL_TURNS) * 100))
    : 0;

  return (
    <div className="space-y-6">
      {/* Top Launcher Band (StudyStreakCard 3-tier shell + deep contrast tile) */}
      <Card className="surface-shell border-0 p-3 sm:p-3.5">
        <div className="grid grid-cols-1 gap-3 lg:grid-cols-12 lg:items-stretch">
          <div className="surface-inner-card flex flex-col gap-4 p-4 sm:flex-row sm:items-start sm:p-5 lg:col-span-8">
            <div className="flex size-16 shrink-0 items-center justify-center rounded-2xl bg-[var(--color-surface)] shadow-xs">
              <Mascot state="idle" size="md" />
            </div>

            <div className="min-w-0 flex-1 space-y-3">
              <div>
                <h1 className="font-serif-display text-2xl text-[var(--color-on-surface)] sm:text-3xl">
                  Latihan Wawancara Baru
                </h1>
              </div>

              <div className="grid grid-cols-1 gap-3 xl:grid-cols-12 xl:items-end">
                <div className="space-y-1.5 xl:col-span-6">
                  <span className="flex items-center gap-1.5 text-xs font-semibold text-[var(--color-on-surface)]">
                    <Translate className="h-3.5 w-3.5 text-[var(--color-primary)]" aria-hidden="true" />
                    Bahasa
                  </span>
                  <SegmentedControlTabs
                    aria-label="Pilih bahasa wawancara"
                    options={LANG_OPTIONS}
                    value={selectedLang}
                    onValueChange={setSelectedLang}
                  />
                </div>

                <div className="xl:col-span-6">
                  <SelectableCardGroup
                    label="Mode"
                    value={selectedMode}
                    onChange={(val) => setSelectedMode(val as InterviewMode)}
                  >
                    {MODE_OPTIONS.map((mode) => (
                      <SelectableCard
                        key={mode.value}
                        value={mode.value}
                        label={mode.label}
                        description={mode.description}
                        icon={
                          mode.icon === "practice" ? (
                            <BookStack className="h-3.5 w-3.5" aria-hidden="true" />
                          ) : (
                            <Microphone className="h-3.5 w-3.5" aria-hidden="true" />
                          )
                        }
                      />
                    ))}
                  </SelectableCardGroup>
                </div>
              </div>
            </div>
          </div>

          {/* Right Preparation Deep Indigo Tile (StudyStreakCard contrast tile) */}
          <div className="flex flex-col justify-between gap-3 rounded-[22px] bg-[var(--surface-tile-deep)] p-4 text-[#eef1f8] sm:p-5 lg:col-span-4">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[13px] font-semibold text-white/80">
                Persiapan
              </span>
              <span
                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                  hasCv
                    ? "bg-emerald-400/20 text-emerald-200"
                    : "bg-white/12 text-white/85"
                }`}
              >
                <Check className="h-3 w-3" aria-hidden="true" />
                {hasCv ? "CV siap" : "CV opsional"}
              </span>
            </div>

            <div className="flex items-center justify-between gap-3 rounded-2xl border border-white/15 bg-white/8 p-2.5">
              <div className="flex items-center gap-2.5">
                <span className="flex size-8 shrink-0 items-center justify-center rounded-xl bg-white/15 text-[var(--color-tertiary)]">
                  <Suitcase className="h-4 w-4" aria-hidden="true" />
                </span>
                <div>
                  <span className="block text-[11px] text-white/70">
                    Target Lowongan
                  </span>
                  <span className="block text-xs font-semibold text-white">
                    Profil aktif
                  </span>
                </div>
              </div>
              <Link
                href="/setup"
                className="inline-flex min-h-[32px] shrink-0 items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3 text-[11px] font-semibold text-white transition-colors hover:bg-white/20"
              >
                <DesignPencil className="h-3 w-3" aria-hidden="true" />
                Atur CV
              </Link>
            </div>

            <Button
              type="button"
              variant="primary"
              onPress={handleStartInterview}
              className="min-h-[44px] w-full rounded-full bg-[var(--color-primary)] px-6 text-sm font-semibold text-white shadow-sm hover:bg-[var(--color-primary-hover)]"
            >
              <MicrophoneSpeaking className="h-4 w-4" aria-hidden="true" />
              Mulai Wawancara
            </Button>
          </div>
        </div>
      </Card>

      {/* KPI Strip: 1 leader (Isi, lebar + sparkline) + 2 kartu ringkas (Bahasa, Sesi Selesai) */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-12">
        <KpiCard
          label="Penilaian Isi"
          value={scoredSessions.length > 0 ? String(avgContent) : "—"}
          valueSuffix="/ 100"
          delta={contentDelta}
          deltaUnit=""
          caption="dari sesi lalu"
          series={contentSeries.length >= 2 ? contentSeries : undefined}
          color="#2f29a6"
          icon={<TextBox className="h-3.5 w-3.5" aria-hidden="true" />}
          className="lg:col-span-6"
        />

        <KpiCard
          label="Penilaian Bahasa"
          value={scoredSessions.length > 0 ? String(avgLanguage) : "—"}
          valueSuffix="/ 100"
          delta={languageDelta}
          deltaUnit=""
          caption="dari sesi lalu"
          series={languageSeries.length >= 2 ? languageSeries : undefined}
          color="#0ea5e9"
          icon={<ChatBubbleTranslate className="h-3.5 w-3.5" aria-hidden="true" />}
          variant="compact"
          className="lg:col-span-3"
        />

        <Card className="surface-shell flex flex-col border-0 p-2.5 sm:p-3 lg:col-span-3">
          <div className="surface-inner-card flex flex-1 flex-col justify-between gap-2.5 p-3.5">
            <div className="flex items-center justify-between text-[13px] font-semibold tracking-[-0.01em] text-[var(--color-on-surface)]">
              <span className="flex items-center gap-2">
                <span className="flex size-6 items-center justify-center rounded-lg bg-[var(--color-surface-tint)] text-[var(--color-primary)]">
                  <Check className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
                Sesi Selesai
              </span>
            </div>

            <div className="rounded-2xl bg-[var(--color-surface-mist)]/55 p-3 ring-1 ring-[var(--color-border-subtle)]">
              <div className="flex items-center gap-2.5">
                <span className="kpi-number text-[30px] text-[var(--color-on-surface)] sm:text-[34px]">
                  {completedSessions.length} / {sessions.length}
                </span>
                <span className="rounded-full bg-emerald-500/10 px-2 py-0.5 text-[11px] font-semibold text-emerald-700 tabular-nums">
                  {completionPct}%
                </span>
              </div>

              <ProgressBar
                aria-label="Persentase sesi selesai"
                value={completionPct}
                maxValue={100}
                style={{ "--progress-bar-fill": "var(--color-primary)" } as CSSProperties}
                className="mt-2.5"
              >
                <ProgressBar.Track>
                  <ProgressBar.Fill />
                </ProgressBar.Track>
              </ProgressBar>
            </div>
          </div>
        </Card>
      </div>

      {/* Active Session Resume Strip */}
      {activeSession && (
        <div className="flex flex-col justify-between gap-4 rounded-2xl border border-amber-200/80 bg-amber-50/70 px-4 py-3 sm:flex-row sm:items-center">
          <div className="flex items-center gap-3">
            <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-amber-100 text-amber-800">
              <Timer className="h-4 w-4" aria-hidden="true" />
            </span>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-sm font-semibold text-[var(--color-on-surface)]">
                  Lanjutkan Latihan
                </span>
                <span className="rounded-full bg-amber-200/70 px-2 py-0.5 text-[11px] font-medium text-amber-900">
                  Belum selesai
                </span>
              </div>
              <p className="text-xs text-[var(--color-secondary)] tabular-nums">
                Wawancara {activeSession.targetLang} ({activeSession.mode === "practice" ? "Latihan" : "Simulasi"}) — {activeSession.currentTurn} dari {TOTAL_TURNS} pertanyaan
              </p>
            </div>
          </div>

          <div className="flex flex-1 items-center gap-4 sm:max-w-md sm:justify-end">
            <div className="hidden flex-1 items-center gap-2.5 sm:flex">
              <span className="h-2 flex-1 overflow-hidden rounded-full bg-amber-200/70">
                <span
                  className="block h-full rounded-full bg-amber-500"
                  style={{ width: `${activeTurnPct}%` }}
                />
              </span>
              <span className="text-xs font-semibold text-[var(--color-on-surface)] tabular-nums">
                {activeTurnPct}%
              </span>
            </div>

            <Link
              href={`/room/${activeSession.id}?autostart=1`}
              className="inline-flex min-h-[38px] shrink-0 items-center gap-1.5 rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] px-4 text-xs font-semibold text-[var(--color-on-surface)] transition-colors hover:bg-[var(--color-surface-tint)]"
            >
              Lanjutkan Wawancara
            </Link>
          </div>
        </div>
      )}

      {/* Bottom Workspace: Data Table (left 8 cols) + Next Practice Recommendation (right 4 cols) */}
      <div className="grid grid-cols-1 items-stretch gap-4 lg:grid-cols-12">
        <Card className="surface-shell border-0 p-2.5 sm:p-3 lg:col-span-8">
          <div className="surface-inner-card overflow-hidden">
            <div className="flex items-center justify-between gap-3 border-b border-[var(--color-border-subtle)] px-4 py-3 sm:px-5">
              <div className="flex items-center gap-2.5">
                <span className="flex size-8 items-center justify-center rounded-xl bg-[var(--color-surface-tint)] text-[var(--color-primary)]">
                  <ClockRotateRight className="h-4 w-4" aria-hidden="true" />
                </span>
                <h2 className="card-title-sans">Riwayat Sesi</h2>
              </div>
              <Link
                href="/history"
                className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--color-primary)] hover:underline"
              >
                Semua
              </Link>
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
                emptyMessage="Belum ada riwayat percakapan. Tekan tombol Mulai Wawancara di atas untuk memulai."
              />
            )}
          </div>
        </Card>

        {/* Right: Practice Recommendation (folded corner, distinct dari panel shell+inner) */}
        <div className="relative flex flex-col lg:col-span-4">
          <div
            className="surface-inner-card flex flex-1 flex-col justify-between gap-4 p-5 sm:p-6"
            style={{
              clipPath:
                "polygon(0 10px, 10px 0, calc(100% - 44px) 0, 100% 44px, 100% calc(100% - 10px), calc(100% - 10px) 100%, 10px 100%, 0 calc(100% - 10px))",
            }}
          >
            <span
              aria-hidden="true"
              className="absolute top-0 right-0 h-11 w-11"
              style={{
                background:
                  "linear-gradient(225deg, var(--color-surface-tint) 0 50%, transparent 50%)",
              }}
            />
            <div className="space-y-3">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--color-primary)]">
                <LightBulb className="h-4 w-4" aria-hidden="true" />
                Rekomendasi
              </span>

              <div>
                <h3 className="card-title-sans text-[16px]">
                  Latih jawaban STAR
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-[var(--color-secondary)]">
                  Perkuat struktur pengalaman kerja agar nilai Isi meningkat.
                </p>
              </div>

              <div className="flex flex-wrap gap-2 pt-1">
                <span className="rounded-full bg-[var(--color-surface-mist)] px-2.5 py-0.5 text-[11px] font-medium text-[var(--color-on-surface)]">
                  Behavioral
                </span>
                <span className="rounded-full bg-[var(--color-surface-mist)] px-2.5 py-0.5 text-[11px] font-medium text-[var(--color-secondary)]">
                  Menengah
                </span>
              </div>
            </div>

            <Button
              type="button"
              variant="outline"
              onPress={handleStartInterview}
              className="min-h-[40px] w-full rounded-full border-[var(--color-border)] bg-[var(--color-surface)] text-xs font-semibold text-[var(--color-on-surface)] hover:bg-[var(--color-surface-tint)]"
            >
              Mulai Rekomendasi
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
