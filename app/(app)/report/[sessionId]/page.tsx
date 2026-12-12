"use client";

import { use, useState } from "react";
import Link from "next/link";
import { Accordion, Card, ProgressCircle, SearchField, Skeleton } from "@heroui/react";
import { CheckCircle, Plus, ShieldCheck } from "iconoir-react";
import { EvaluationSplitPanel } from "@/components/eval/EvaluationSplitPanel";
import { TtsPlayButton } from "@/components/speech/TtsPlayButton";
import { CopyButton } from "@/components/ui/copy-button";
import { useMe } from "@/hooks/use-auth";
import { useSessionsHistory } from "@/hooks/use-home";
import { useSessionReport } from "@/hooks/use-report";
import type { EvaluationDTO } from "@/types/evaluation";

function scoreLevelLabel(score: number): string {
  if (score >= 85) return "Sangat Baik";
  if (score >= 70) return "Baik";
  if (score >= 55) return "Cukup";
  return "Perlu Latihan";
}

export default function ReportPage({
  params,
}: {
  params: Promise<{ sessionId: string }>;
}) {
  const { sessionId } = use(params);
  const { data: meData } = useMe();
  const userId = meData?.user.id ?? "";

  const { data: report, isLoading } = useSessionReport(sessionId);
  const { data: sessionsData } = useSessionsHistory(userId, {});
  const [search, setSearch] = useState("");

  if (isLoading || !report) {
    return (
      <div className="space-y-4">
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          <Skeleton className="h-60 rounded-2xl lg:col-span-4" />
          <Skeleton className="h-60 rounded-2xl lg:col-span-8" />
        </div>
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          <Skeleton className="h-72 rounded-2xl lg:col-span-6" />
          <Skeleton className="h-72 rounded-2xl lg:col-span-6" />
        </div>
      </div>
    );
  }

  const isJp = report.targetLang === "ja-JP";
  const sessions = (sessionsData?.items ?? []).filter((s) =>
    search.trim()
      ? s.targetLang.toLowerCase().includes(search.toLowerCase()) ||
        s.id.toLowerCase().includes(search.toLowerCase())
      : true
  );

  // Build SVG chart points from actual turnsReview scores
  const chartPoints = report.turnsReview.map((t, idx) => {
    const c = t.evaluation.contentEval?.score ?? 0;
    const l = t.evaluation.languageEval?.score ?? 0;
    return {
      label: `P${t.turnNumber}`,
      score: Math.round((c + l) / 2),
      idx,
    };
  });

  const svgWidth = 520;
  const svgHeight = 160;
  const padX = 28;
  const padY = 18;
  const stepX =
    chartPoints.length > 1
      ? (svgWidth - padX * 2) / (chartPoints.length - 1)
      : 0;

  const polylineCoords = chartPoints
    .map((pt, i) => {
      const x = chartPoints.length === 1 ? svgWidth / 2 : padX + i * stepX;
      const y = svgHeight - padY - (pt.score / 100) * (svgHeight - padY * 2);
      return `${x},${y}`;
    })
    .join(" ");

  const allCorrections = report.turnsReview.flatMap((t) =>
    (t.evaluation.languageEval?.corrections ?? []).map((c) => ({
      ...c,
      turnNumber: t.turnNumber,
    }))
  );

  return (
    <div className="space-y-5">
      {/* Row 1: Session List (Left) + Average Points Chart (Right) */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <Card className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 sm:p-5 lg:col-span-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <h1 className="text-sm font-bold text-[var(--color-on-surface)]">
                Sesi Latihan
              </h1>
              <span className="rounded-full bg-[var(--color-surface-mist)] px-2 py-0.5 text-[11px] font-medium text-[var(--color-secondary)] tabular-nums">
                {sessions.length}
              </span>
            </div>
            <Link
              href="/history"
              className="rounded-full bg-[var(--color-surface-mist)] px-3 py-1 text-[11px] font-medium text-[var(--color-on-surface)] hover:bg-[var(--color-surface-tint)]"
            >
              Lihat Semua
            </Link>
          </div>

          <SearchField
            value={search}
            onChange={setSearch}
            aria-label="Cari sesi"
            className="mt-3"
          >
            <SearchField.Group className="flex items-center rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-mist)]/50 px-2.5 py-1.5">
              <SearchField.SearchIcon className="h-3.5 w-3.5 text-[var(--color-secondary)]" />
              <SearchField.Input
                placeholder="Cari sesi..."
                className="ml-2 w-full bg-transparent text-xs text-[var(--color-on-surface)]"
              />
              <SearchField.ClearButton />
            </SearchField.Group>
          </SearchField>

          <ul className="mt-3 max-h-[150px] space-y-2 overflow-y-auto pr-1 custom-scrollbar">
            {sessions.slice(0, 4).map((s, idx) => (
              <li key={s.id}>
                <Link
                  href={`/report/${s.id}`}
                  className={`flex items-center justify-between gap-2 rounded-xl border p-2.5 transition-colors ${
                    s.id === sessionId
                      ? "border-[var(--color-primary)] bg-[var(--color-surface-tint)]/40"
                      : "border-[var(--color-border-subtle)] bg-[var(--color-surface)] hover:bg-[var(--color-surface-mist)]/50"
                  }`}
                >
                  <div className="flex min-w-0 items-center gap-2.5">
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-[var(--color-border)] text-xs font-bold text-[var(--color-on-surface)] tabular-nums">
                      {String(idx + 1).padStart(2, "0")}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-xs font-semibold text-[var(--color-on-surface)]">
                        {s.targetLang} · {s.mode === "practice" ? "Latihan" : "Simulasi"}
                      </p>
                      <p className="text-[10px] text-[var(--color-secondary)]">
                        {new Date(s.createdAt).toLocaleDateString("id-ID")}
                      </p>
                    </div>
                  </div>
                  {s.contentScore !== null && (
                    <span className="shrink-0 rounded-full bg-[var(--color-surface-mist)] px-2 py-0.5 text-[10px] font-semibold text-[var(--color-on-surface)] tabular-nums">
                      {s.contentScore}
                    </span>
                  )}
                </Link>
              </li>
            ))}
          </ul>
        </Card>

        <Card className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 sm:p-5 lg:col-span-8">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-bold text-[var(--color-on-surface)]">
                Skor per Pertanyaan
              </h2>
              <p className="text-[11px] text-[var(--color-secondary)]">
                Rata-rata skor Isi &amp; Bahasa tiap giliran (estimasi latihan)
              </p>
            </div>
            <div className="flex items-center gap-2">
              {report.isPartial && (
                <span className="rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-[11px] font-medium text-amber-800">
                  Laporan Parsial
                </span>
              )}
              <Link
                href="/setup"
                className="inline-flex min-h-[34px] items-center gap-1 rounded-full bg-[var(--color-primary)] px-3.5 text-xs font-medium text-white hover:bg-[var(--color-primary-hover)]"
              >
                <Plus className="h-3.5 w-3.5" />
                Latihan Lagi
              </Link>
            </div>
          </div>

          <div className="mt-3 w-full overflow-x-auto">
            <svg
              viewBox={`0 0 ${svgWidth} ${svgHeight}`}
              className="h-44 w-full min-w-[320px]"
              role="img"
              aria-label="Grafik skor per pertanyaan"
            >
              {[0, 50, 100].map((val) => {
                const y = svgHeight - padY - (val / 100) * (svgHeight - padY * 2);
                return (
                  <g key={val}>
                    <line
                      x1={padX}
                      y1={y}
                      x2={svgWidth - padX}
                      y2={y}
                      stroke="#e2e8f0"
                      strokeDasharray="3 3"
                    />
                    <text x={4} y={y + 4} fontSize="10" fill="#47457c">
                      {val}
                    </text>
                  </g>
                );
              })}

              {chartPoints.length > 1 && (
                <polyline
                  fill="none"
                  stroke="#2f29a6"
                  strokeWidth="2.5"
                  strokeLinejoin="round"
                  points={polylineCoords}
                />
              )}

              {chartPoints.map((pt, i) => {
                const x = chartPoints.length === 1 ? svgWidth / 2 : padX + i * stepX;
                const y = svgHeight - padY - (pt.score / 100) * (svgHeight - padY * 2);
                return (
                  <g key={pt.label}>
                    <circle cx={x} cy={y} r="4.5" fill="#2f29a6" stroke="#ffffff" strokeWidth="1.5" />
                    <text
                      x={x}
                      y={svgHeight - 2}
                      textAnchor="middle"
                      fontSize="10"
                      fill="#47457c"
                    >
                      {pt.label}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>
        </Card>
      </div>

      {/* Row 2 & 3: Left (Grammar Note + Content Note) | Right (2 ProgressCircle + Summary + Checklist Questions) */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Left Column: Grammar Note + Content Note */}
        <div className="space-y-5 lg:col-span-6">
          <Card className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5">
            <h2 className="text-sm font-bold text-[var(--color-on-surface)]">
              Catatan Bahasa
            </h2>
            {allCorrections.length === 0 ? (
              <p className="mt-2 text-xs text-[var(--color-secondary)]">
                Tidak ada koreksi tata bahasa atau kosakata yang perlu diperbaiki.
              </p>
            ) : (
              <ul className="mt-3 space-y-2.5">
                {allCorrections.map((corr) => (
                  <li
                    key={corr.id}
                    className="rounded-xl border border-[var(--color-border-subtle)] bg-[var(--color-surface-mist)]/50 p-3 text-xs"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1 font-medium text-emerald-800">
                        <CheckCircle className="h-3.5 w-3.5" />
                        P{corr.turnNumber} · Terverifikasi
                      </span>
                      <CopyButton value={corr.suggestedFix} />
                    </div>
                    <p className={`mt-1 break-words text-[var(--color-secondary)] ${isJp ? "font-jp" : ""}`}>
                      <del>{corr.originalQuote}</del> →{" "}
                      <strong className="text-[var(--color-on-surface)]">
                        {corr.suggestedFix}
                      </strong>
                    </p>
                    <p className="mt-1 text-[var(--color-on-surface)]">{corr.explanationId}</p>
                  </li>
                ))}
              </ul>
            )}

            {/* Companion Pronunciation */}
            <div className="mt-4 rounded-xl border border-[var(--color-border-subtle)] bg-[var(--color-surface-tint)]/30 p-3.5">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-[var(--color-on-surface)]">
                <ShieldCheck className="h-4 w-4 text-[var(--color-primary)]" />
                <span>Pengucapan (Pendamping)</span>
              </div>
              {report.pronunciationCard.available ? (
                <div className="mt-2 flex flex-wrap gap-2">
                  {report.pronunciationCard.priorityWords.map((w) => (
                    <div
                      key={w.word}
                      className="inline-flex items-center gap-2 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-[11px] font-medium text-amber-800"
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
                <p className="mt-1 text-[11px] text-[var(--color-secondary)]">
                  {report.pronunciationCard.noteId}
                </p>
              )}
            </div>
          </Card>

          <Card className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5">
            <h2 className="text-sm font-bold text-[var(--color-on-surface)]">
              Catatan Isi Jawaban
            </h2>
            <ul className="mt-3 space-y-2.5">
              {report.turnsReview.map((turn) => (
                <li
                  key={turn.turnNumber}
                  className="rounded-xl border border-[var(--color-border-subtle)] bg-[var(--color-surface-mist)]/40 p-3 text-xs"
                >
                  <p className="font-semibold text-[var(--color-on-surface)]">
                    P{turn.turnNumber} · {turn.topicTitle}
                  </p>
                  <p className="mt-1 leading-relaxed text-[var(--color-secondary)]">
                    {turn.evaluation.contentEval?.feedbackId ?? "Belum dievaluasi."}
                  </p>
                </li>
              ))}
            </ul>
          </Card>
        </div>

        {/* Right Column: 2 ProgressCircle Score Cards + Summary + Checklist Questions */}
        <div className="space-y-5 lg:col-span-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Card className="flex flex-col items-center rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5 text-center">
              <p className="text-xs font-semibold text-[var(--color-secondary)]">
                Skor Isi
              </p>
              <div className="relative my-3 flex items-center justify-center">
                <ProgressCircle
                  aria-label="Skor Isi"
                  value={report.contentScore}
                  size="lg"
                  className="h-24 w-24 text-[var(--color-primary)]"
                >
                  <ProgressCircle.Track>
                    <ProgressCircle.TrackCircle />
                    <ProgressCircle.FillCircle />
                  </ProgressCircle.Track>
                </ProgressCircle>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="font-serif-display text-2xl font-semibold text-[var(--color-on-surface)] tabular-nums">
                    {report.contentScore}
                  </span>
                  <span className="text-[10px] text-[var(--color-secondary)]">
                    {scoreLevelLabel(report.contentScore)}
                  </span>
                </div>
              </div>
              <p className="text-[11px] text-[var(--color-secondary)]">
                Estimasi relevansi &amp; bukti fakta CV
              </p>
            </Card>

            <Card className="flex flex-col items-center rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5 text-center">
              <p className="text-xs font-semibold text-[var(--color-secondary)]">
                Skor Bahasa
              </p>
              <div className="relative my-3 flex items-center justify-center">
                <ProgressCircle
                  aria-label="Skor Bahasa"
                  value={report.languageScore}
                  size="lg"
                  className="h-24 w-24 text-[var(--color-primary)]"
                >
                  <ProgressCircle.Track>
                    <ProgressCircle.TrackCircle />
                    <ProgressCircle.FillCircle />
                  </ProgressCircle.Track>
                </ProgressCircle>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="font-serif-display text-2xl font-semibold text-[var(--color-on-surface)] tabular-nums">
                    {report.languageScore}
                  </span>
                  <span className="text-[10px] text-[var(--color-secondary)]">
                    {scoreLevelLabel(report.languageScore)}
                  </span>
                </div>
              </div>
              <p className="text-[11px] text-[var(--color-secondary)]">
                Estimasi tata bahasa &amp; etiket
              </p>
            </Card>
          </div>

          <Card className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5">
            <h2 className="text-sm font-bold text-[var(--color-on-surface)]">
              Ringkasan &amp; Prioritas
            </h2>
            <p className="mt-2 text-xs leading-relaxed text-[var(--color-secondary)]">
              {report.summaryId}
            </p>
            <ul className="mt-2.5 list-disc space-y-1 pl-4 text-xs text-[var(--color-on-surface)]">
              {report.topPriorities.map((p) => (
                <li key={p}>{p}</li>
              ))}
            </ul>
          </Card>

          <Card className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5">
            <h2 className="mb-3 text-sm font-bold text-[var(--color-on-surface)]">
              Daftar Pertanyaan ({report.turnsReview.length})
            </h2>
            <Accordion className="space-y-2.5">
              {report.turnsReview.map((turn) => (
                <Accordion.Item
                  key={turn.turnNumber}
                  id={`q-${turn.turnNumber}`}
                  className="rounded-xl border border-[var(--color-border-subtle)] bg-[var(--color-surface-mist)]/40 px-3.5 py-2"
                >
                  <Accordion.Heading>
                    <Accordion.Trigger className="flex w-full items-center justify-between py-1 text-left text-xs font-semibold text-[var(--color-on-surface)]">
                      <span>
                        Q{turn.turnNumber}. {turn.topicTitle}
                      </span>
                      <Accordion.Indicator />
                    </Accordion.Trigger>
                  </Accordion.Heading>
                  <Accordion.Panel>
                    <Accordion.Body className="space-y-3 pt-2">
                      <p className={`text-xs font-medium ${isJp ? "font-jp" : ""}`}>
                        Q: &ldquo;{turn.questionText}&rdquo;
                      </p>
                      <p className={`rounded-lg bg-white p-2.5 text-xs text-[var(--color-secondary)] ${isJp ? "font-jp" : ""}`}>
                        A: &ldquo;{turn.answerText}&rdquo;
                      </p>
                      <EvaluationSplitPanel
                        answerId={turn.evaluation.answerId}
                        preloaded={turn.evaluation as EvaluationDTO}
                      />
                    </Accordion.Body>
                  </Accordion.Panel>
                </Accordion.Item>
              ))}
            </Accordion>
          </Card>
        </div>
      </div>
    </div>
  );
}
