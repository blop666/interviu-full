"use client";

import Link from "next/link";
import { Alert, Button, Card, Skeleton } from "@heroui/react";
import { Compass, Play, Plus, Refresh } from "iconoir-react";
import { useMe } from "@/hooks/use-auth";
import { useHomeSummary } from "@/hooks/use-home";
import { useLanguageNotes } from "@/hooks/use-language-notes";
import { ActiveSessionBanner } from "@/components/home/ActiveSessionBanner";
import { QuotaSummaryCard } from "@/components/home/QuotaSummaryCard";
import { ScoreTrendPanel } from "@/components/home/ScoreTrendPanel";

const TOP_NOTES_LIMIT = 3;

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

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-serif-display text-2xl text-[var(--color-on-surface)] sm:text-3xl">
            Halo, {user?.name ?? "Peserta"}
          </h1>
          <p className="mt-1 text-sm text-[var(--color-secondary)]">
            Siap berlatih wawancara kerja bahasa asing hari ini?
          </p>
        </div>

        <div className="flex flex-col gap-2.5 sm:flex-row">
          <Link
            href="/setup"
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full bg-[var(--color-primary)] px-5 text-sm font-medium text-white transition-colors hover:bg-[var(--color-primary-hover)]"
          >
            <Plus className="h-4 w-4" />
            Mulai Latihan Baru
          </Link>
          <Link
            href="/contoh"
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] px-5 text-sm font-medium text-[var(--color-on-surface)] hover:bg-[var(--color-surface-mist)]"
          >
            <Play className="h-4 w-4" />
            Sesi Contoh
          </Link>
        </div>
      </div>

      {!userId || isLoading ? (
        <div className="space-y-4">
          <Skeleton className="h-44 w-full rounded-2xl" />
          <Skeleton className="h-64 w-full rounded-2xl" />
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
        <Card className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-8 text-center">
          <h2 className="font-serif-display text-xl text-[var(--color-on-surface)]">
            {"Sesi pertama Anda belum dimulai"}
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-[var(--color-secondary)]">
            {"Latih enam pertanyaan wawancara, lalu baca umpan balik Isi dan Bahasa berbahasa Indonesia beserta kutipan jawaban Anda."}
          </p>
          <div className="mt-6 flex flex-col items-center justify-center gap-2.5 sm:flex-row">
            <Link
              href="/setup"
              className="inline-flex min-h-[44px] items-center justify-center rounded-full bg-[var(--color-primary)] px-5 text-sm font-medium text-white transition-colors hover:bg-[var(--color-primary-hover)]"
            >
              {"Mulai Latihan Pertama"}
            </Link>
            <Link
              href="/contoh"
              className="inline-flex min-h-[44px] items-center justify-center rounded-full border border-[var(--color-border)] px-5 text-sm font-medium text-[var(--color-on-surface)] hover:bg-[var(--color-surface-mist)]"
            >
              {"Lihat Sesi Contoh"}
            </Link>
          </div>
        </Card>
      ) : (
        <>
          {summary.activeSession && <ActiveSessionBanner session={summary.activeSession} />}

          <div className="grid grid-cols-1 items-start gap-4 md:grid-cols-2">
            <QuotaSummaryCard quota={summary.quota} />
            <ScoreTrendPanel points={summary.scoreTrend} />
          </div>

          <div className="grid grid-cols-1 items-start gap-4 md:grid-cols-2">
            <Card className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5">
              <div className="flex items-center justify-between gap-3">
                <h2 className="font-serif-display text-lg text-[var(--color-on-surface)]">
                  {"Catatan Bahasa Teratas"}
                </h2>
                <Link
                  href="/settings"
                  className="text-xs font-medium text-[var(--color-primary)] hover:underline"
                >
                  {"Kelola"}
                </Link>
              </div>

              {topNotes.length === 0 ? (
                <p className="mt-3 text-sm text-[var(--color-secondary)]">
                  {"Belum ada catatan bahasa. Catatan terkumpul otomatis setelah Anda menyelesaikan sesi wawancara."}
                </p>
              ) : (
                <ul className="mt-3 space-y-2">
                  {topNotes.map((note) => (
                    <li
                      key={note.id}
                      className="rounded-xl border border-[var(--color-border-subtle)] bg-[var(--color-surface-mist)]/35 p-3"
                    >
                      <p className="text-sm font-medium text-[var(--color-on-surface)]">
                        {note.pattern}
                      </p>
                      <p className="mt-1 text-xs text-[var(--color-secondary)] tabular-nums">
                        {note.targetLang} · {note.frequency}x muncul
                      </p>
                    </li>
                  ))}
                </ul>
              )}
            </Card>

            <Card className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-cream)]/60 p-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-sm font-semibold text-[var(--color-on-surface)]">
                    {"Belum punya target lowongan?"}
                  </p>
                  <p className="mt-1 text-xs text-[var(--color-secondary)]">
                    {"Unggah CV Anda dan lihat rekomendasi posisi magang atau kerja pemula yang relevan."}
                  </p>
                </div>
                <Compass className="h-5 w-5 shrink-0 text-[var(--color-primary)]" />
              </div>
              <Link
                href="/career"
                className="mt-4 inline-flex min-h-[40px] items-center text-xs font-medium text-[var(--color-primary)] hover:underline"
              >
                {"Buka Arah Karier →"}
              </Link>
            </Card>
          </div>
        </>
      )}
    </div>
  );
}
