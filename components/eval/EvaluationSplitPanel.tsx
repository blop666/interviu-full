"use client";

import { useState } from "react";
import { Button, Card, Modal, ProgressBar, Skeleton, TextArea } from "@heroui/react";
import { Check, Refresh, WarningTriangle } from "iconoir-react";
import { CopyButton } from "@/components/ui/copy-button";
import {
  useAnswerEvaluation,
  useReportCorrection,
  useRetryEvaluation,
} from "@/hooks/use-evaluation";
import type { CorrectionDTO, EvaluationDTO } from "@/types/evaluation";

interface EvaluationSplitPanelProps {
  answerId: string;
  /** Pass preloaded evaluation from ReportDTO when available */
  preloaded?: EvaluationDTO;
}

export function EvaluationSplitPanel({
  answerId,
  preloaded,
}: EvaluationSplitPanelProps) {
  const query = useAnswerEvaluation(preloaded ? null : answerId);
  const retryEval = useRetryEvaluation(answerId);
  const reportCorrection = useReportCorrection(answerId);

  const [reportTarget, setReportTarget] = useState<CorrectionDTO | null>(null);
  const [reason, setReason] = useState("");

  const evaluation = preloaded ?? query.data;

  if (!preloaded && (query.isLoading || evaluation?.status === "pending" || evaluation?.status === "evaluating")) {
    return (
      <Card className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5">
        <p className="mb-3 text-xs font-medium text-[var(--color-secondary)]" aria-live="polite">
          Sedang menilai jawaban Anda (biasanya ≤ 15 detik)...
        </p>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <Skeleton className="h-36 w-full rounded-xl" />
          <Skeleton className="h-36 w-full rounded-xl" />
        </div>
      </Card>
    );
  }

  if (evaluation?.status === "failed") {
    return (
      <Card className="rounded-2xl border border-red-200 bg-red-50/70 p-5">
        <div className="flex items-start gap-2 text-sm text-red-800">
          <WarningTriangle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>Penilaian belum berhasil diproses.</span>
        </div>
        <Button
          type="button"
          variant="outline"
          isDisabled={retryEval.isPending}
          onPress={() => retryEval.mutate()}
          className="mt-3 min-h-[40px] rounded-full border-red-300 bg-white text-xs font-medium text-red-800"
        >
          <Refresh className="h-3.5 w-3.5" />
          {retryEval.isPending ? "Memproses Ulang..." : "Coba Nilai Ulang"}
        </Button>
      </Card>
    );
  }

  if (!evaluation?.contentEval || !evaluation?.languageEval) return null;

  const handleSubmitReport = async () => {
    if (!reportTarget) return;
    await reportCorrection.mutateAsync({
      correctionId: reportTarget.id,
      reason: reason.trim() || undefined,
    });
    setReportTarget(null);
    setReason("");
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {/* Jalur Isi */}
        <Card className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-sm font-semibold text-[var(--color-on-surface)]">
              Jalur Isi (Apa yang Dijawab)
            </h3>
            <span className="font-serif-display text-xl text-[var(--color-primary)] tabular-nums">
              {evaluation.contentEval.score} / 100
            </span>
          </div>

          <div className="mt-3 space-y-2">
            {evaluation.contentEval.aspects.map((asp) => (
              <div key={asp.key} className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="text-[var(--color-secondary)]">{asp.label}</span>
                  <span className="font-medium tabular-nums">{asp.score}</span>
                </div>
                <ProgressBar value={asp.score} maxValue={100} aria-label={asp.label} />
              </div>
            ))}
          </div>

          <p className="mt-4 rounded-xl bg-[var(--color-surface-mist)]/60 p-3 text-xs leading-relaxed text-[var(--color-on-surface)]">
            {evaluation.contentEval.feedbackId}
          </p>
        </Card>

        {/* Jalur Bahasa */}
        <Card className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-sm font-semibold text-[var(--color-on-surface)]">
              Jalur Bahasa (Cara Penyampaian)
            </h3>
            <span className="font-serif-display text-xl text-[var(--color-primary)] tabular-nums">
              {evaluation.languageEval.score} / 100
            </span>
          </div>

          <div className="mt-3 space-y-2">
            {evaluation.languageEval.aspects.map((asp) => (
              <div key={asp.key} className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="text-[var(--color-secondary)]">{asp.label}</span>
                  <span className="font-medium tabular-nums">{asp.score}</span>
                </div>
                <ProgressBar value={asp.score} maxValue={100} aria-label={asp.label} />
              </div>
            ))}
          </div>

          {evaluation.languageEval.corrections.length === 0 ? (
            <p className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50/60 p-3 text-xs text-emerald-800">
              Tidak ada koreksi bahasa yang perlu diperbaiki pada jawaban ini.
            </p>
          ) : (
            <div className="mt-4 space-y-2.5">
              {evaluation.languageEval.corrections.map((corr) => (
                <div
                  key={corr.id}
                  className="rounded-xl border border-[var(--color-border-subtle)] bg-[var(--color-surface-mist)]/45 p-3 text-xs"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1 font-medium text-emerald-800">
                      <Check className="h-3.5 w-3.5" aria-hidden="true" />
                      Kutipan Terverifikasi
                    </span>
                    <CopyButton value={corr.suggestedFix} />
                  </div>

                  <p className="mt-1.5 break-words text-[var(--color-secondary)]">
                    <del>{corr.originalQuote}</del> →{" "}
                    <strong className="text-[var(--color-on-surface)]">
                      {corr.suggestedFix}
                    </strong>
                  </p>
                  <p className="mt-1 leading-relaxed text-[var(--color-on-surface)]">
                    {corr.explanationId}
                  </p>

                  <div className="mt-2">
                    {corr.status === "reported" ? (
                      <span className="inline-block rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-medium text-amber-800">
                        Dilaporkan
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setReportTarget(corr)}
                        className="text-[11px] font-medium text-[var(--color-secondary)] underline underline-offset-2 hover:text-[var(--color-on-surface)]"
                      >
                        Koreksi ini kurang tepat?
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>

      <p className="text-xs text-[var(--color-secondary)]">
        * Skor ini adalah estimasi latihan, bukan hasil tes bahasa resmi (CEFR/JLPT).
      </p>

      <Modal
        isOpen={Boolean(reportTarget)}
        onOpenChange={(open) => !open && setReportTarget(null)}
      >
        <Modal.Backdrop>
          <Modal.Container>
            <Modal.Dialog className="mx-4 max-w-md rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-6">
              <Modal.CloseTrigger />
              <Modal.Header>
                <Modal.Heading className="font-serif-display text-lg text-[var(--color-on-surface)]">
                  Laporkan Koreksi Kurang Tepat
                </Modal.Heading>
              </Modal.Header>
              <Modal.Body className="mt-3 space-y-3 text-sm">
                <p className="text-xs text-[var(--color-secondary)]">
                  Beri tahu kami mengapa saran perbaikan ini dirasa kurang sesuai konteks (opsional).
                </p>
                <TextArea
                  rows={3}
                  maxLength={300}
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder="Contoh: Dalam konteks ini kalimat saya sudah formal..."
                  className="w-full rounded-xl border border-[var(--color-border)] p-3 text-sm"
                />
              </Modal.Body>
              <Modal.Footer className="mt-5 flex flex-col gap-2 sm:flex-row sm:justify-end">
                <Button
                  variant="tertiary"
                  onPress={() => setReportTarget(null)}
                  className="min-h-[40px] rounded-full"
                >
                  Batal
                </Button>
                <Button
                  variant="primary"
                  onPress={handleSubmitReport}
                  isDisabled={reportCorrection.isPending}
                  className="min-h-[40px] rounded-full bg-[var(--color-primary)] text-white"
                >
                  {reportCorrection.isPending ? "Mengirim..." : "Kirim Laporan"}
                </Button>
              </Modal.Footer>
            </Modal.Dialog>
          </Modal.Container>
        </Modal.Backdrop>
      </Modal>
    </div>
  );
}
