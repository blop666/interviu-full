"use client";

import { useState } from "react";
import Link from "next/link";
import { Card, Tabs } from "@heroui/react";
import { ArrowLeft, Check, Eye, Lock, Notes } from "iconoir-react";
import { Wordmark } from "@/components/layout/Wordmark";
import { useSampleSession } from "@/hooks/use-demo";
import type { TargetLang } from "@/types/profile";

export default function SampleSessionPage() {
  const [lang, setLang] = useState<TargetLang>("en-US");
  const { data: sample } = useSampleSession(lang);

  const isJp = lang === "ja-JP";

  return (
    <div className="min-h-screen bg-[var(--color-background)] text-[var(--color-on-surface)]">
      <header className="sticky top-0 z-30 border-b border-[var(--color-border-subtle)] bg-[var(--color-surface)]/95 backdrop-blur-sm">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-4 sm:px-6">
          <Wordmark href="/" />
          <div className="flex items-center gap-2">
            <Link
              href="/"
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full px-3 text-xs font-medium text-[var(--color-secondary)] hover:bg-[var(--color-surface-mist)]"
            >
              <ArrowLeft className="h-4 w-4" />
              Beranda
            </Link>
            <Link
              href="/register"
              className="inline-flex min-h-[40px] items-center rounded-full bg-[var(--color-primary)] px-4 text-xs font-medium text-white hover:bg-[var(--color-primary-hover)]"
            >
              Mulai Latihan Sendiri
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl space-y-6 px-4 py-8 sm:px-6">
        <div className="card-tinted p-4 sm:p-5">
          <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-[var(--color-primary)]">
            <Eye className="h-4 w-4" aria-hidden="true" />
            <span>Sesi Contoh Statis (Tanpa Login &amp; Tanpa Panggilan AI)</span>
          </div>
          <h1 className="mt-2 font-serif-display text-2xl text-[var(--color-on-surface)] sm:text-3xl">
            Lihat Cara Kerja InterviU Sebelum Mencoba
          </h1>
          <p className="mt-1 text-sm text-[var(--color-secondary)]">
            Contoh nyata profil CV, rencana 6 topik, Jejak Keputusan, evaluasi dua jalur (Isi &amp;
            Bahasa), serta koreksi dengan kutipan terverifikasi.
          </p>
        </div>

        <Tabs
          selectedKey={lang}
          onSelectionChange={(k) => setLang(k as TargetLang)}
        >
          <Tabs.ListContainer>
            <Tabs.List aria-label="Pilih bahasa contoh">
              <Tabs.Tab id="en-US">Inggris (en-US)</Tabs.Tab>
              <Tabs.Tab id="de-DE">Jerman (de-DE)</Tabs.Tab>
              <Tabs.Tab id="ja-JP">Jepang (ja-JP)</Tabs.Tab>
            </Tabs.List>
          </Tabs.ListContainer>
        </Tabs>

        {sample && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
    <Card className="card-tinted p-5">
                <h2 className="font-serif-display text-lg text-[var(--color-on-surface)]">
                  Profil &amp; Target Lowongan
                </h2>
                <p className="mt-2 text-sm font-medium">{sample.profile.headline}</p>
                <p className="mt-1 text-xs text-[var(--color-secondary)]">
                  {sample.profile.summary}
                </p>
                <div className="mt-3 rounded-xl bg-[var(--color-surface-mist)]/60 p-3 text-xs">
                  <strong>Target:</strong> {sample.jobPosting.roleTitle} ·{" "}
                  {sample.jobPosting.companyName}
                </div>
              </Card>

    <Card className="card-tinted p-5">
                <div className="flex items-center gap-2 text-[var(--color-primary)]">
                  <Notes className="h-4 w-4" aria-hidden="true" />
                  <h2 className="font-serif-display text-lg text-[var(--color-on-surface)]">
                    Jejak Keputusan Agent
                  </h2>
                </div>
                <p className="mt-2 text-xs text-[var(--color-secondary)]">
                  <strong>Fakta CV dipakai:</strong>{" "}
                  {sample.plan.decisionTrace.cvFactsUsed.join(", ")}
                </p>
                <p className="mt-1.5 text-xs text-[var(--color-secondary)]">
                  <strong>Alasan:</strong> {sample.plan.decisionTrace.rationaleId}
                </p>
              </Card>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Card className="card-flat p-5">
                <p className="text-xs font-medium text-[var(--color-secondary)]">
                  Skor Jalur Isi (Estimasi)
                </p>
                <p className="mt-1 font-serif-display text-3xl text-[var(--color-on-surface)] tabular-nums">
                  {sample.report.contentScore} / 100
                </p>
              </Card>
              <Card className="card-flat p-5">
                <p className="text-xs font-medium text-[var(--color-secondary)]">
                  Skor Jalur Bahasa (Estimasi)
                </p>
                <p className="mt-1 font-serif-display text-3xl text-[var(--color-on-surface)] tabular-nums">
                  {sample.report.languageScore} / 100
                </p>
              </Card>
            </div>

            {sample.report.turnsReview.map((turn) => (
              <Card
                key={turn.turnNumber}
                className="card-flat p-5 sm:p-6"
              >
                <p className="text-xs font-medium text-[var(--color-primary)]">
                  Giliran {turn.turnNumber} · {turn.topicTitle}
                </p>
                <p className={`mt-2 text-sm font-semibold ${isJp ? "font-jp" : ""}`}>
                  Q: &ldquo;{turn.questionText}&rdquo;
                </p>
                <p
                  className={`mt-2 rounded-xl bg-[var(--color-surface-mist)]/60 p-3 text-sm ${
                    isJp ? "font-jp" : ""
                  }`}
                >
                  A: &ldquo;{turn.answerText}&rdquo;
                </p>

                {turn.contentFeedbackId && (
                  <div className="mt-3 rounded-xl border border-[var(--color-border-subtle)] bg-[var(--color-surface-mist)]/40 p-3.5 text-xs">
                    <div className="flex items-center gap-1.5 font-medium text-[var(--color-primary)]">
                      <Notes className="h-3.5 w-3.5" aria-hidden="true" />
                      Umpan Balik Isi
                    </div>
                    <p
                      className={`mt-1.5 text-[var(--color-on-surface)] ${
                        isJp ? "font-jp" : ""
                      }`}
                    >
                      {turn.contentFeedbackId}
                    </p>
                  </div>
                )}

                {turn.corrections.map((corr, corrIdx) => (
                  <div
                    key={`${turn.turnNumber}-corr-${corrIdx}`}
                    className="mt-3 rounded-xl border border-emerald-200 bg-emerald-50/60 p-3.5 text-xs"
                  >
                    <div className="flex items-center gap-1.5 font-medium text-emerald-800">
                      <Check className="h-3.5 w-3.5" aria-hidden="true" />
                      Koreksi Terverifikasi
                    </div>
                    <p className={`mt-1.5 text-[var(--color-secondary)] ${isJp ? "font-jp" : ""}`}>
                      Kutipan: <del>{corr.originalQuote}</del> →{" "}
                      <strong className="text-[var(--color-on-surface)]">
                        {corr.suggestedFix}
                      </strong>
                    </p>
                    <p className="mt-1 text-[var(--color-on-surface)]">{corr.explanationId}</p>
                  </div>
                ))}
              </Card>
            ))}

            <div className="flex items-center gap-2 rounded-xl bg-[var(--color-surface-mist)]/50 p-3.5 text-xs text-[var(--color-secondary)]">
                    <Lock className="h-4 w-4 shrink-0 text-[var(--color-primary)]" aria-hidden="true" />
              <span>{sample.report.pronunciationCard.noteId}</span>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
