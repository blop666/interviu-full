"use client";

import { useMemo } from "react";
import Link from "next/link";
import { Alert, Button, Card, Skeleton } from "@heroui/react";
import { Compass, Refresh } from "iconoir-react";
import { useMe } from "@/hooks/use-auth";
import { useHomeSummary } from "@/hooks/use-home";
import { useLanguageNotes } from "@/hooks/use-language-notes";
import { buildEmptyStudyDays, type StudyDay } from "@/lib/study-streak";
import { ActiveSessionBanner } from "@/components/home/ActiveSessionBanner";
import { QuotaSummaryCard } from "@/components/home/QuotaSummaryCard";
import { ScoreTrendPanel } from "@/components/home/ScoreTrendPanel";
import { StudyStreakCard } from "@/components/home/StudyStreakCard";

const TOP_NOTES_LIMIT = 2;

export default function HomePage() {
  const { data: meData } = useMe();
  const user = meData?.user;
  const userId = user?.id ?? "";

  const { data: summary, isLoading, isError, refetch } = useHomeSummary(userId);
  const { data: notesData } = useLanguageNotes(userId);

  const topNotes = (notesData?.items ?? [])
    .slice()
    .sort((a, b) => b.frequency - a.frequency)
    .slice(0, TOP_NOTES_LIMIT);

  const isNewUser =
    Boolean(summary) &&
    !summary?.activeSession &&
    summary?.scoreTrend.length === 0 &&
    summary?.quota.sessionsUsed === 0;

  const rawStudyDays = summary?.studyDays;

  const studyDays = useMemo(() => {
    const baseDays =
      rawStudyDays && rawStudyDays.length > 0
        ? rawStudyDays
        : buildEmptyStudyDays();

    if (typeof window === "undefined" || !userId) return baseDays;

    try {
      const todayKey = baseDays[baseDays.length - 1]?.date;
      if (!todayKey) return baseDays;
      const extra =
        Number(
          localStorage.getItem(`interviu_extra_minutes_${userId}_${todayKey}`) ?? "0",
        ) || 0;
      if (extra <= 0) return baseDays;

      return baseDays.map((d, i) =>
        i === baseDays.length - 1
          ? { ...d, minutes: Math.min(600, d.minutes + extra) }
          : d,
      );
    } catch {
      return baseDays;
    }
  }, [rawStudyDays, userId]);

  const handleLogLesson = (day: StudyDay) => {
    if (typeof window === "undefined" || !userId) return;
    try {
      const key = `interviu_extra_minutes_${userId}_${day.date}`;
      const prev = Number(localStorage.getItem(key) ?? "0") || 0;
      localStorage.setItem(key, String(prev + 15));
    } catch {
      // ignore
    }
  };

  return (
    <div className="space-y-6">
      {!userId || isLoading ? (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <Skeleton className="h-64 rounded-[28px] lg:col-span-7" />
          <Skeleton className="h-64 rounded-[28px] lg:col-span-5" />
        </div>
      ) : isError ? (
        <Alert status="danger">
          <Alert.Indicator />
          <Alert.Content>
            <Alert.Title>Gagal memuat beranda.</Alert.Title>
            <Alert.Description>
              Ringkasan sesi dan kuota tidak dapat dimuat. Silakan coba lagi.
            </Alert.Description>
          </Alert.Content>
          <Button variant="danger" size="sm" onPress={() => refetch()}>
            <Refresh className="h-4 w-4" />
            Coba Lagi
          </Button>
        </Alert>
      ) : !summary ? (
        <Alert status="accent">
          <Alert.Indicator />
          <Alert.Content>
            <Alert.Title>Belum ada ringkasan.</Alert.Title>
            <Alert.Description>
              Muat ulang halaman untuk mengambil ringkasan terbaru.
            </Alert.Description>
          </Alert.Content>
        </Alert>
      ) : isNewUser ? (
        <Card className="card-flat p-8 text-center">
          <h2 className="font-serif-display text-2xl text-[var(--color-on-surface)]">
            Sesi pertama Anda belum dimulai
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-[var(--color-secondary)]">
            Latih enam pertanyaan wawancara, lalu baca umpan balik Isi dan Bahasa berbahasa Indonesia
            beserta kutipan jawaban Anda.
          </p>
          <div className="mt-6 flex flex-col items-center justify-center gap-2.5 sm:flex-row">
            <Link
              href="/setup"
              className="inline-flex min-h-[44px] items-center justify-center rounded-full bg-[var(--color-primary)] px-6 text-sm font-medium text-white transition-colors hover:bg-[var(--color-primary-hover)]"
            >
              Mulai Latihan Pertama
            </Link>
            <Link
              href="/contoh"
              className="inline-flex min-h-[44px] items-center justify-center rounded-full border border-[var(--color-border)] px-5 text-sm font-medium text-[var(--color-on-surface)] hover:bg-[var(--color-surface-mist)]"
            >
              Lihat Sesi Contoh
            </Link>
          </div>
        </Card>
      ) : (
        <div className="space-y-6">
          {summary.activeSession && <ActiveSessionBanner session={summary.activeSession} />}

          {/* Primary 7 / 5 Workspace: kartu mengikuti tinggi konten (tanpa void putih) */}
          <div className="grid grid-cols-1 items-stretch gap-5 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <StudyStreakCard
                days={studyDays}
                greetingTitle={`Halo, ${user?.name ?? "Peserta"} 👋`}
                greetingSubtitle="Ringkasan latihan Anda hari ini."
                onLog={handleLogLesson}
                className="h-full"
              />
            </div>

            <div className="flex flex-col gap-4 lg:col-span-5">
              <ScoreTrendPanel points={summary.scoreTrend} className="flex-1" />

              <div className="card-flat p-4 sm:p-5">
                <div className="flex items-baseline justify-between gap-3">
                  <h2 className="card-title-sans">Catatan Bahasa</h2>
                  <Link
                    href="/settings"
                    className="text-xs font-semibold text-[var(--color-primary)] hover:underline"
                  >
                    Kelola
                  </Link>
                </div>

                {topNotes.length === 0 ? (
                  <p className="mt-2.5 text-xs text-[var(--color-secondary)]">
                    Belum ada catatan bahasa. Catatan terkumpul otomatis setelah Anda menyelesaikan
                    sesi wawancara.
                  </p>
                ) : (
                  <ul className="divide-y divide-[var(--color-border-subtle)]">
                    {topNotes.map((note) => (
                      <li key={note.id} className="py-2 first:pt-1.5 last:pb-0">
                        <p className="text-[13px] font-medium leading-snug text-[var(--color-on-surface)]">
                          {note.pattern}
                        </p>
                        <div className="mt-1 flex items-center gap-2 text-[11px] text-[var(--color-secondary)] tabular-nums">
                          <span className="rounded-full bg-[var(--color-surface-mist)] px-2 py-0.5 text-[10.5px] font-medium text-[var(--color-on-surface)]">
                            {note.targetLang}
                          </span>
                          <span>{note.frequency} kali muncul</span>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </div>

          {/* Bottom Row: Arah Karier + Quota Summary Card */}
          <div className="grid grid-cols-1 items-stretch gap-4 lg:grid-cols-12">
            <div className="flex flex-col justify-between gap-3 card-cream p-5 sm:flex-row sm:items-center lg:col-span-4">
              <div className="flex items-start gap-3">
                <Compass className="mt-0.5 h-5 w-5 shrink-0 text-[var(--color-primary)]" />
                <div>
                  <p className="text-sm font-semibold text-[var(--color-on-surface)]">
                    Arah Karier
                  </p>
                  <p className="mt-0.5 text-xs text-[var(--color-secondary)]">
                    Rekomendasi posisi berdasarkan CV Anda.
                  </p>
                </div>
              </div>
              <Link
                href="/career"
                className="inline-flex min-h-[38px] w-fit shrink-0 items-center justify-center rounded-full bg-[var(--color-surface)] px-4 text-xs font-semibold text-[var(--color-on-surface)] transition-colors hover:bg-[var(--color-surface-tint)]"
              >
                Buka
              </Link>
            </div>

            <div className="lg:col-span-8">
              <QuotaSummaryCard quota={summary.quota} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
