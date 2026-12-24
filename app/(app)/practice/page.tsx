"use client";

import { useState, type CSSProperties } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button, Card, ProgressBar, Skeleton } from "@heroui/react";
import {
  BookStack,
  ChatBubbleTranslate,
  Check,
  CheckCircle,
  ClockRotateRight,
  DesignPencil,
  Globe,
  LightBulb,
  List,
  Microphone,
  Play,
  Suitcase,
  TextBox,
  Timer,
  Translate,
  WarningTriangle,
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
import { useProfile } from "@/hooks/use-profile";
import { useCreateSession } from "@/hooks/use-plan";
import {
  LANG_NAME,
  STATUS_LABELS,
  TOTAL_TURNS,
  formatShortDate,
} from "@/lib/session-format";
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
    labelClassName: "font-jp",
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

export default function PracticeHubPage() {
  const router = useRouter();
  const { data: meData } = useMe();
  const userId = meData?.user.id ?? "";

  const [selectedLang, setSelectedLang] = useState<TargetLang>("en-US");
  const [selectedMode, setSelectedMode] = useState<InterviewMode>("practice");

  const selectedLangLabel =
    LANG_OPTIONS.find((o) => o.value === selectedLang)?.label ?? selectedLang;
  const selectedModeLabel =
    MODE_OPTIONS.find((o) => o.value === selectedMode)?.label ?? selectedMode;

  const { data: summary } = useHomeSummary(userId);
  const { data: historyData, isLoading } = useSessionsHistory(userId, {});
  const { data: docsData } = useDocuments(userId);
  const { data: profile } = useProfile(userId);

  const createSession = useCreateSession(userId);
  const [isStarting, setIsStarting] = useState(false);
  const [startError, setStartError] = useState<string | null>(null);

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
  // Skor sesi parsial boleh null (belum dinilai) -> buang agar seri sparkline
  // tetap number[] dan delta tidak pernah menghitung null.
  const contentSeries = trendPoints
    .map((p) => p.contentScore)
    .filter((v): v is number => v !== null);
  const languageSeries = trendPoints
    .map((p) => p.languageScore)
    .filter((v): v is number => v !== null);
  const contentDelta =
    contentSeries.length >= 2
      ? contentSeries[contentSeries.length - 1] - contentSeries[contentSeries.length - 2]
      : undefined;
  const languageDelta =
    languageSeries.length >= 2
      ? languageSeries[languageSeries.length - 1] - languageSeries[languageSeries.length - 2]
      : undefined;

  const activeSession = summary?.activeSession ?? null;

  /**
   * "Mulai Wawancara" - dua kemungkinan:
   *
   * 1. Ada sesi aktif -> lanjutkan sesi itu (jangan buat sesi baru,
   *    kuota sesi harian terbatas).
   * 2. Belum ada sesi -> buat sesi baru lalu masuk ke ruang interviewer.
   *
   * Dulu dipakai id dummy `stub-session-001` kalau tidak ada sesi aktif.
   * Id dummy itu bukan UUID, jadi permintaan ke `/api/sessions/stub-session-001/*`
   * ditolak database dengan `22P02` dan muncul sebagai HTTP 500 di browser
   * (FE-EXEC-052).
   */
  const handleStartInterview = async () => {
    setStartError(null);

    if (activeSession) {
      router.push(`/room/${activeSession.id}?autostart=1`);
      return;
    }

    if (!profile) {
      setStartError(
        "Profil karier belum tersedia. Isi profil di halaman Setup dulu.",
      );
      return;
    }

    setIsStarting(true);
    try {
      const created = await createSession.mutateAsync({
        profileId: profile.id,
        jobPostingId: null,
        targetLang: selectedLang,
        level: "intermediate",
        mode: selectedMode,
      });
      router.push(`/room/${created.id}?autostart=1`);
    } catch (err) {
      setStartError(
        err instanceof Error ? err.message : "Gagal memulai sesi wawancara.",
      );
    } finally {
      setIsStarting(false);
    }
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
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12 lg:items-stretch">
        <div className="card-flat card-glow flex flex-col gap-5 p-5 sm:p-6 lg:col-span-8">
          <div className="flex items-start gap-4">
            <div className="flex size-20 shrink-0 items-center justify-center rounded-full bg-[var(--color-surface-tint)]">
              <Mascot state="idle" size="sm" className="scale-90" showLabel={false} />
            </div>

            <div className="min-w-0 flex-1">
              <span className="text-[11px] font-semibold tracking-[0.14em] text-[var(--color-primary)] uppercase">
                Sesi baru
              </span>
              <h1 className="mt-1 font-serif-display text-2xl text-[var(--color-on-surface)] sm:text-3xl">
                Latihan Wawancara Baru
              </h1>
              <p className="mt-1.5 text-xs leading-relaxed text-[var(--color-secondary)]">
                Pilih bahasa dan mode latihan, lalu mulai sesi dalam hitungan
                detik.
              </p>
            </div>
          </div>

          <div className="space-y-4 border-t border-[var(--color-border-subtle)] pt-4">
            <div className="space-y-2">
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

            <div className="space-y-2">
              <span className="flex items-center gap-1.5 text-xs font-semibold text-[var(--color-on-surface)]">
                <Microphone className="h-3.5 w-3.5 text-[var(--color-primary)]" aria-hidden="true" />
                Mode
              </span>
              <SelectableCardGroup
                aria-label="Pilih mode latihan"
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

        {/* Right Preparation Deep Indigo Tile (StudyStreakCard contrast tile) */}
        <div
          className="card-indigo relative flex flex-col justify-between gap-5 overflow-hidden p-5 sm:p-6 lg:col-span-4"
          style={{
            backgroundImage:
              "radial-gradient(120% 95% at 88% -12%, color-mix(in oklab, var(--color-tertiary) 30%, transparent) 0%, transparent 60%), linear-gradient(158deg, color-mix(in oklab, var(--color-primary) 58%, var(--color-on-surface)) 0%, var(--color-on-surface) 100%)",
          }}
        >

          <div className="relative space-y-3">
            <div className="flex items-center justify-between gap-3">
              <span className="inline-flex items-center gap-2 rounded-full bg-white/12 px-3 py-1.5 text-sm font-semibold text-white">
                <Suitcase className="h-4 w-4" aria-hidden="true" />
                Persiapan
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-400/20 px-2.5 py-1 text-xs font-semibold text-emerald-200">
                <CheckCircle className="h-3.5 w-3.5" aria-hidden="true" />
                Siap
              </span>
            </div>

            <div className="rounded-2xl bg-white/10 p-3.5">
              <div className="flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <span className="block text-[11px] text-white/70">
                    Target Lowongan
                  </span>
                  <span className="block text-sm font-semibold text-white">
                    Profil aktif
                  </span>
                </div>
                <span
                  className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                    hasCv
                      ? "bg-emerald-400/20 text-emerald-200"
                      : "bg-white/12 text-white/85"
                  }`}
                >
                  <Check className="h-3 w-3" aria-hidden="true" />
                  {hasCv ? "CV siap" : "CV opsional"}
                </span>
              </div>

              <Link
                href="/setup"
                className="mt-3 inline-flex min-h-[32px] items-center gap-1.5 rounded-full bg-white/12 px-3 text-[11px] font-semibold text-white transition-colors hover:bg-white/22"
              >
                <DesignPencil className="h-3 w-3" aria-hidden="true" />
                Atur CV
              </Link>
            </div>

            <div className="space-y-2.5 border-t border-white/12 pt-3.5">
              <span className="flex items-center gap-2 text-sm font-semibold text-white">
                <List className="h-4 w-4 text-white/70" aria-hidden="true" />
                Ringkasan Sesi
              </span>

              <div className="flex items-center justify-between gap-3 text-sm">
                <span className="flex items-center gap-2 text-white/70">
                  <Globe className="h-4 w-4" aria-hidden="true" />
                  Bahasa
                </span>
                <span className="font-semibold text-white">{selectedLangLabel}</span>
              </div>

              <div className="flex items-center justify-between gap-3 text-sm">
                <span className="flex items-center gap-2 text-white/70">
                  <Microphone className="h-4 w-4" aria-hidden="true" />
                  Mode
                </span>
                <span className="font-semibold text-white">{selectedModeLabel}</span>
              </div>
            </div>
          </div>

          <Button
            type="button"
            variant="primary"
            onPress={handleStartInterview}
            isDisabled={isStarting}
            className="relative min-h-[46px] w-full rounded-full bg-white px-6 text-sm font-semibold text-[var(--color-primary)] shadow-sm hover:bg-[var(--color-surface-tint)]"
          >
            <Play className="h-4 w-4" aria-hidden="true" />
            {isStarting ? "Menyiapkan Sesi..." : "Mulai Wawancara"}
          </Button>
        </div>
      </div>

      {startError && (
        <div
          role="alert"
          className="flex flex-wrap items-center gap-2 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700"
        >
          <WarningTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span className="flex-1">{startError}</span>
          <Link
            href="/setup"
            className="rounded-full bg-red-700 px-3 py-1 font-semibold text-white"
          >
            Buka Setup
          </Link>
        </div>
      )}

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
          color="var(--color-primary)"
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
          color="var(--color-chart-secondary)"
          icon={<ChatBubbleTranslate className="h-3.5 w-3.5" aria-hidden="true" />}
          variant="compact"
          className="lg:col-span-3"
        />

        <Card className="card-cream flex flex-col p-4 sm:p-5 lg:col-span-3">
          <div className="flex flex-1 flex-col justify-between gap-2.5">
            <div className="flex items-center justify-between text-[13px] font-semibold tracking-[-0.01em] text-[var(--color-on-surface)]">
              <span className="flex items-center gap-2">
                <span className="flex size-6 items-center justify-center rounded-lg bg-[var(--color-surface-tint)] text-[var(--color-primary)]">
                  <Check className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
                Sesi Selesai
              </span>
            </div>

            <div className="rounded-2xl bg-[var(--color-surface)]/70 p-3">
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

      {/* Next Practice Recommendation: horizontal band (indeks rekomendasi) */}
      <div
        className="card-tinted relative flex flex-col gap-4 overflow-hidden p-5 sm:p-6 lg:flex-row lg:items-center lg:justify-between"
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
              "linear-gradient(225deg, var(--color-tertiary) 0 50%, transparent 50%)",
          }}
        />
        <div className="relative flex items-start gap-3">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-[var(--color-surface)]/70 text-[var(--color-primary)]">
            <LightBulb className="h-4 w-4" aria-hidden="true" />
          </span>
          <div>
            <span className="text-[11px] font-semibold tracking-[0.14em] text-[var(--color-primary)] uppercase">
              Rekomendasi
            </span>
            <h2 className="mt-0.5 text-[16px] font-semibold text-[var(--color-on-surface)]">
              Latih jawaban STAR
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-[var(--color-secondary)]">
              Perkuat struktur pengalaman kerja agar nilai Isi meningkat.
            </p>
            <div className="mt-2.5 flex flex-wrap gap-2">
              <span className="rounded-full bg-[var(--color-surface)]/70 px-2.5 py-0.5 text-[11px] font-medium text-[var(--color-on-surface)]">
                Behavioral
              </span>
              <span className="rounded-full bg-[var(--color-surface)]/70 px-2.5 py-0.5 text-[11px] font-medium text-[var(--color-secondary)]">
                Menengah
              </span>
            </div>
          </div>
        </div>

        <Button
          type="button"
          variant="outline"
          onPress={handleStartInterview}
          isDisabled={isStarting}
          className="relative min-h-[40px] w-full shrink-0 rounded-full border-[var(--color-border)] bg-[var(--color-surface)] px-5 text-xs font-semibold text-[var(--color-on-surface)] hover:bg-[var(--color-surface-tint)] lg:w-auto"
        >
          {isStarting ? "Menyiapkan Sesi..." : "Mulai Rekomendasi"}
        </Button>
      </div>

      {/* Bottom Workspace: Data Table (full width) */}
      <div className="grid grid-cols-1 items-stretch gap-4">
        <Card className="card-flat overflow-hidden p-0">
          <div className="flex flex-col">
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
      </div>
    </div>
  );
}
