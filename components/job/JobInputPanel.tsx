"use client";

import { useState } from "react";
import Link from "next/link";
import { Button, Card, Input, Label, Tabs, TextArea, TextField } from "@heroui/react";
import { Check, Compass, Suitcase, WarningTriangle } from "iconoir-react";
import { useAnalyzeJob } from "@/hooks/use-job-posting";
import { ApiClientError } from "@/types/api";
import type { JobPostingDTO } from "@/types/job";
import { AiProcessingPipeline, InsightCard } from "@/components/ui/spectrum-ai";
import { buildJobTraceDetails } from "@/lib/ai-trace";

interface JobInputPanelProps {
  currentJob: JobPostingDTO | null;
  onJobAnalyzed: (job: JobPostingDTO) => void;
  onProcessingChange?: (isProcessing: boolean) => void;
}

export function JobInputPanel({
  currentJob,
  onJobAnalyzed,
  onProcessingChange,
}: JobInputPanelProps) {
  const [activeTab, setActiveTab] = useState<"paste" | "url">("paste");
  const [rawText, setRawText] = useState("");
  const [url, setUrl] = useState("");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [showProcessingPipeline, setShowProcessingPipeline] = useState(false);
  /**
   * Keempat tahap analisis lowongan sudah selesai ditampilkan.
   * Hasil analisis baru muncul setelah tahap terakhir benar-benar tampil,
   * bukan langsung setelah respons pertama diterima.
   */
  const [analysisStagesDone, setAnalysisStagesDone] = useState(true);

  let urlHost = "lowongan";
  if (activeTab === "url" && url.trim()) {
    try {
      urlHost = new URL(url.trim()).hostname;
    } catch {
      urlHost = "halaman yang sedang disiapkan";
    }
  }
  const traceDetails = buildJobTraceDetails({
    rawText,
    sourceType: activeTab,
    sourceLabel: activeTab === "url" ? urlHost : undefined,
  });

  const analyzeJob = useAnalyzeJob();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (activeTab === "paste") {
      const trimmed = rawText.trim();
      if (trimmed.length < 30 || trimmed.length > 30_000) {
        setErrorMsg("Teks lowongan minimal 30 dan maksimal 30.000 karakter.");
        return;
      }
      try {
        setAnalysisStagesDone(false);
        setShowProcessingPipeline(true);
        onProcessingChange?.(true);
        const res = await analyzeJob.mutateAsync({ rawText: trimmed, url: null });
        onJobAnalyzed(res);
      } catch (err) {
        setErrorMsg(
          err instanceof Error ? err.message : "Gagal menganalisis lowongan."
        );
        setShowProcessingPipeline(false);
        setAnalysisStagesDone(true);
        onProcessingChange?.(false);
      }
      return;
    }

    if (!url.trim().startsWith("http")) {
      setErrorMsg("Masukkan URL lowongan yang valid (diawali https://).");
      return;
    }
    try {
      setAnalysisStagesDone(false);
      setShowProcessingPipeline(true);
      onProcessingChange?.(true);
      const res = await analyzeJob.mutateAsync({ url: url.trim(), rawText: null });
      onJobAnalyzed(res);
    } catch (err) {
      if (err instanceof ApiClientError && err.code === "JOB_FETCH_FAILED") {
        setShowProcessingPipeline(false);
        setAnalysisStagesDone(true);
        onProcessingChange?.(false);
        setErrorMsg(
          "Link lowongan tidak dapat dibaca. Silakan salin dan tempel teks lowongannya."
        );
        setActiveTab("paste");
        return;
      }
      setErrorMsg(
        err instanceof Error ? err.message : "Gagal membaca link lowongan."
      );
      setShowProcessingPipeline(false);
      setAnalysisStagesDone(true);
      onProcessingChange?.(false);
    }
  };

  return (
    <Card className="card-flat p-5 sm:p-6">
      <div className="mb-4 flex flex-wrap items-start justify-between gap-2">
        <div>
          <h2 className="font-serif-display text-xl text-[var(--color-on-surface)]">
            2. Target Lowongan (Opsional)
          </h2>
          <p className="mt-1 text-xs text-[var(--color-secondary)]">
            Membantu agent menyusun pertanyaan yang spesifik dengan posisi tujuan Anda.
          </p>
        </div>
        {currentJob && analysisStagesDone && (
          <span className="motion-safe:animate-[interviu-ai-pop_260ms_cubic-bezier(.23,1,.32,1)_both] inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-800">
            <Check className="h-3.5 w-3.5" aria-hidden="true" />
            Teranalisis
          </span>
        )}
      </div>

      {errorMsg && (
        <div
          role="alert"
          className="mb-4 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-700"
        >
          <WarningTriangle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      <Tabs
        selectedKey={activeTab}
        onSelectionChange={(k) => setActiveTab(k as "paste" | "url")}
      >
        <Tabs.ListContainer>
          <Tabs.List aria-label="Metode input lowongan" className="mb-4">
            <Tabs.Tab id="paste">Tempel Teks</Tabs.Tab>
            <Tabs.Tab id="url">Dari Link URL</Tabs.Tab>
          </Tabs.List>
        </Tabs.ListContainer>

        <form onSubmit={handleSubmit} className="space-y-3">
          <Tabs.Panel id="paste">
            <TextField>
              <div className="flex items-center justify-between">
                <Label className="text-xs font-medium text-[var(--color-on-surface)]">
                  Deskripsi / syarat lowongan
                </Label>
                <span className="text-xs text-[var(--color-secondary)] tabular-nums">
                  {rawText.trim().length.toLocaleString("id-ID")} / 30.000
                </span>
              </div>
              <TextArea
                rows={5}
                value={rawText}
                onChange={(e) => setRawText(e.target.value)}
                placeholder="Tempel kualifikasi dan deskripsi posisi yang Anda lamar..."
                disabled={analyzeJob.isPending}
                className="mt-1 w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-3 text-sm"
              />
            </TextField>
          </Tabs.Panel>

          <Tabs.Panel id="url">
            <TextField>
              <Label className="text-xs font-medium text-[var(--color-on-surface)]">
                URL Lowongan Publik
              </Label>
              <Input
                type="url"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="https://perusahaan.com/careers/frontend-intern"
                disabled={analyzeJob.isPending}
                className="mt-1 w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2.5 text-sm"
              />
              <p className="mt-1 text-xs text-[var(--color-secondary)]">
                Pastikan halaman lowongan bersifat publik dan tidak memerlukan login.
              </p>
            </TextField>
          </Tabs.Panel>

          <Button
            type="submit"
            variant="outline"
            isDisabled={analyzeJob.isPending}
            className="min-h-[44px] w-full rounded-full border-[var(--color-border)] text-sm font-medium text-[var(--color-on-surface)] transition-[background-color,border-color,transform,box-shadow] duration-300 hover:-translate-y-0.5 hover:border-[var(--color-primary)] hover:bg-[var(--color-surface-tint)] hover:shadow-[0_12px_24px_-20px_rgba(57,48,184,.8)] disabled:translate-y-0"
          >
            <Suitcase className="h-4 w-4" />
            {analyzeJob.isPending ? (
              <>
                <span className="size-3.5 rounded-full border-2 border-[var(--color-secondary)]/30 border-t-[var(--color-primary)] motion-safe:animate-[interviu-ai-spin_800ms_linear_infinite]" />
                Membaca lowongan...
              </>
            ) : "Analisis Lowongan"}
          </Button>
        </form>
      </Tabs>

      {(analyzeJob.isPending || showProcessingPipeline) && (
        <div className="mt-3" aria-live="polite">
          <AiProcessingPipeline
            variant="reasoning-trace"
            isComplete={!analyzeJob.isPending}
            onComplete={() => {
              setShowProcessingPipeline(false);
              setAnalysisStagesDone(true);
              onProcessingChange?.(false);
            }}
            className="w-full"
            stageIntervalMs={1500}
            stepDetails={traceDetails}
            steps={[
              "Membaca deskripsi lowongan",
              "Mengenali posisi dan perusahaan",
              "Mengambil persyaratan utama",
              "Menyusun ringkasan lowongan",
            ]}
          />
          <div className="relative mt-2 h-1 overflow-hidden rounded-full bg-[var(--color-surface-tint)]" aria-hidden="true">
            <span className="absolute inset-y-0 left-0 w-1/4 rounded-full bg-[var(--color-primary)] motion-safe:animate-[interviu-ai-shimmer_1.15s_ease-in-out_infinite]" />
          </div>
        </div>
      )}

      {currentJob && !analyzeJob.isPending && analysisStagesDone && (
        <div className="mt-4 motion-safe:animate-[interviu-ai-enter_420ms_cubic-bezier(.23,1,.32,1)_both] rounded-[20px] border border-[var(--color-border-subtle)] bg-[var(--color-surface-mist)]/50 p-3.5 shadow-[0_14px_30px_-26px_rgba(57,48,184,.7)]">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-sm font-semibold text-[var(--color-on-surface)]">
              {currentJob.roleTitle}
            </p>
            {currentJob.suggestedTargetLang && (
              <span className="rounded-full bg-[var(--color-surface-tint)] px-2.5 py-0.5 text-xs font-medium text-[var(--color-primary)]">
                Disarankan: {currentJob.suggestedTargetLang}
              </span>
            )}
          </div>
          {currentJob.requirements.length > 0 && (
            <ul className="mt-2 list-disc space-y-1 pl-4 text-xs text-[var(--color-secondary)]">
              {currentJob.requirements.slice(0, 3).map((req) => (
                <li key={req}>{req}</li>
              ))}
            </ul>
          )}
          {currentJob.requirements.length > 0 && (
            <div className="mt-3">
              <InsightCard
                eyebrow="Kecocokan awal"
                title="Lowongan siap menjadi konteks wawancara"
                body={`AI menemukan ${currentJob.requirements.length} persyaratan utama untuk membantu menyusun fokus pertanyaan.`}
                tone="positive"
              />
            </div>
          )}
        </div>
      )}

      <div className="mt-4 border-t border-[var(--color-border-subtle)] pt-3">
        <Link
          href="/career"
          className="inline-flex min-h-[40px] items-center gap-2 text-xs font-medium text-[var(--color-primary)] hover:underline"
        >
          <Compass className="h-4 w-4" />
          Belum punya lowongan? Lihat Arah Karier dari CV
        </Link>
      </div>
    </Card>
  );
}
