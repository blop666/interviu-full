"use client";

import { Xmark } from "iconoir-react";
import { AiMessageActions } from "@/components/ui/spectrum-ai";
import { cn } from "@/lib/utils";
import type { TargetLang } from "@/types/profile";
import type { TranscribeResponseDTO } from "@/types/speech";

interface RoomChatPanelProps {
  topicTitle: string;
  question: string;
  targetLang: TargetLang;
  /** Jawaban terakhir yang sudah terkirim (suara atau ketik). */
  answer: string | null;
  pronunciation: TranscribeResponseDTO["pronunciation"]["words"];
  isJp?: boolean;
  speakerEnabled: boolean;
  questionReady?: boolean;
  onSpeakingChange?: (speaking: boolean) => void;
  /** Cadangan mengetik: tampil hanya saat mikrofon tidak aktif. */
  showTextFallback: boolean;
  textValue: string;
  onTextChange: (value: string) => void;
  onTextSubmit: () => void;
  reviseTurns?: Array<{ turnNumber: number; questionText: string }>;
  revisionTurnNo?: number | null;
  /**
   * Target revisi yang sedang aktif: pertanyaan + jawaban lama.
   *
   * Disimpan terpisah dari daftar giliran supaya panel tetap menampilkan
   * pertanyaan sebelumnya walau state sesi sedang disegarkan.
   */
  revisionTarget?: {
    turnNumber: number;
    questionText: string;
    topicTitle: string;
    answerText: string;
  } | null;
  onRevise?: (turnNo: number) => void;
  onCancelRevise?: () => void;
  textPending?: boolean;
  /** Rekaman baru selesai; STT sedang menulis jawaban ke teks. */
  isProcessing?: boolean;
  isAdvancing?: boolean;
  advancingStatus?: string | null;
  onClose: () => void;
}

/**
 * Panel obrolan di sudut kanan bawah panggilan. Menampung tiga hal saja:
 * pertanyaan, jawaban kita, dan hasil pengucapan. Non-modal — panggung
 * panggilan tetap terlihat seperti panggilan video biasa.
 */
export function RoomChatPanel({
  topicTitle,
  question,
  targetLang,
  answer,
  pronunciation,
  isJp = false,
  speakerEnabled,
  questionReady = true,
  onSpeakingChange,
  showTextFallback,
  textValue,
  onTextChange,
  onTextSubmit,
  reviseTurns = [],
  revisionTurnNo = null,
  revisionTarget = null,
  onRevise,
  onCancelRevise,
  textPending = false,
  isProcessing = false,
  isAdvancing = false,
  advancingStatus = null,
  onClose,
}: RoomChatPanelProps) {
  const isBusy = textPending || isProcessing || isAdvancing;

  return (
    <div className="card-flat flex w-[min(420px,calc(100vw-2rem))] max-h-[min(62dvh,560px)] overflow-y-auto sm:w-[min(460px,calc(100vw-2rem))] flex-col gap-3.5 p-4 shadow-[0_24px_70px_-32px_rgba(30,27,75,.5)] sm:p-5">
      <div className="flex items-center justify-between gap-2">
        <span className="font-serif-display text-base text-[var(--color-on-surface)]">
          Obrolan
        </span>
        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup obrolan"
          className="inline-flex size-7 items-center justify-center rounded-full text-[var(--color-secondary)] transition-colors hover:bg-[var(--color-surface-mist)] hover:text-[var(--color-on-surface)]"
        >
          <Xmark className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      {/* Pertanyaan - mode revisi menampilkan pertanyaan sebelumnya */}
      {revisionTarget ? (
        <section>
          <h3 className="text-xs font-semibold uppercase tracking-wide text-[var(--color-primary)]">
            Mode revisi
          </h3>
          <div className="mt-2 rounded-[16px] border border-dashed border-[var(--color-primary)]/50 bg-[var(--color-surface-tint)] p-3.5 sm:p-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-[var(--color-primary)]">
              Pertanyaan sebelumnya
            </p>
            <p className="mt-1 text-xs font-medium text-[var(--color-secondary)]">
              {revisionTarget.topicTitle}
            </p>
            <p
              aria-live="polite"
              className={cn(
                "mt-1.5 text-base sm:text-[17px] font-medium leading-relaxed text-[var(--color-on-surface)]",
                isJp && "font-jp",
              )}
            >
              {revisionTarget.questionText}
            </p>
            <div className="mt-3 border-t border-[var(--color-border-card)]/70 pt-2.5">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-[var(--color-secondary)]">
                Jawaban sebelumnya
              </p>
              <p
                className={cn(
                  "mt-1 text-sm leading-relaxed text-[var(--color-on-surface)]",
                  isJp && "font-jp",
                )}
              >
                {revisionTarget.answerText}
              </p>
            </div>
          </div>
        </section>
      ) : (
        <section>
          <h3 className="text-xs font-semibold uppercase tracking-wide text-[var(--color-secondary)]">
            Pertanyaan
          </h3>
          <div className="mt-2 rounded-[16px] bg-[var(--color-surface-mist)] p-3.5 sm:p-4">
            <p className="text-xs font-medium text-[var(--color-secondary)]">
              {topicTitle}
            </p>
            <p
              aria-live="polite"
              className={cn(
                "mt-1.5 text-base sm:text-[17px] font-medium leading-relaxed text-[var(--color-on-surface)]",
                isJp && "font-jp",
              )}
            >
              {question}
            </p>
          </div>
          <div className="mt-2">
            <AiMessageActions
              text={question}
              targetLang={targetLang}
              speakerEnabled={speakerEnabled}
              isReady={questionReady}
              onSpeakingChange={onSpeakingChange}
            />
          </div>
        </section>
      )}

      {/* Jawaban kita */}
      <section>
        <h3 className="text-xs font-semibold uppercase tracking-wide text-[var(--color-secondary)]">
          Jawaban kita
        </h3>
        {answer ? (
          <div>
            <p className="mt-2 rounded-[16px] bg-[var(--color-surface-tint)] p-3.5 sm:p-4 text-sm sm:text-[15px] leading-relaxed text-[var(--color-on-surface)]">
              {answer}
            </p>
            {(isProcessing || isAdvancing) && (
              <div className="mt-1 flex items-center gap-1.5 px-1 text-[11px] text-[var(--color-primary)]">
                <span className="size-1.5 rounded-full bg-[var(--color-primary)] animate-ping" />
                <span>
                  {isProcessing && !isAdvancing
                    ? "Menulis jawaban Anda…"
                    : advancingStatus ?? "Sedang dianalisis oleh Visi…"}
                </span>
              </div>
            )}
          </div>
        ) : (
          <p className="mt-1.5 text-xs text-[var(--color-secondary)]">
            {isProcessing
              ? "Menulis jawaban Anda…"
              : isAdvancing
                ? (advancingStatus ?? "Sedang memproses rekaman suara…")
              : "Belum ada jawaban yang terkirim."}
          </p>
        )}

        {showTextFallback && (
          <>
            <textarea
              rows={3}
              value={textValue}
              onChange={(e) => onTextChange(e.target.value)}
              placeholder={
                isBusy
                  ? "Tunggu Visi selesai menyiapkan pertanyaan berikutnya…"
                  : "Ketik jawaban Anda di sini…"
              }
              disabled={isBusy}
              maxLength={4000}
              aria-label="Kolom jawaban teks"
              className={cn(
                "mt-2 w-full resize-none rounded-[14px] border border-[var(--color-border)] bg-white p-2.5 text-sm leading-relaxed disabled:opacity-60",
                isJp && "font-jp",
              )}
            />
            <div className="mt-1.5 flex items-center justify-between gap-2">
              <span className="text-[11px] text-[var(--color-secondary)]">
                {textValue.trim().length} / 4.000
              </span>
              <button
                type="button"
                onClick={onTextSubmit}
                disabled={isBusy || textValue.trim().length === 0}
                className="rounded-full bg-[var(--color-primary)] px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[var(--color-primary-hover)] disabled:opacity-40"
              >
                {isBusy ? "Memproses…" : "Kirim jawaban"}
              </button>
            </div>
          </>
        )}
        {revisionTurnNo !== null && onCancelRevise && (
          <div className="mt-3 rounded-[14px] border border-[var(--color-primary)]/40 bg-[var(--color-surface-tint)] p-3">
            <p className="text-xs font-semibold text-[var(--color-primary)]">
              Menjawab ulang pertanyaan {revisionTurnNo}
            </p>
            <p className="mt-1 text-[11px] text-[var(--color-secondary)]">
              Jawab ulang lewat suara atau ketik di kolom jawaban. Jawaban
              lama diganti dan dinilai ulang. Pertanyaan yang sedang berjalan
              tidak dibacakan ulang.
            </p>
            <button
              type="button"
              onClick={onCancelRevise}
              disabled={isBusy}
              className="mt-2 rounded-full border border-[var(--color-primary)] px-3 py-1.5 text-xs font-semibold text-[var(--color-primary)] transition-colors hover:bg-[var(--color-primary)] hover:text-white disabled:opacity-40"
            >
              Kembali ke pertanyaan sekarang
            </button>
          </div>
        )}

        {reviseTurns.length > 0 && onRevise && revisionTurnNo === null && (
          <div className="mt-3 rounded-[14px] border border-dashed border-[var(--color-border-card)] bg-[var(--color-surface-mist)] p-3">
            <p className="text-xs font-semibold text-[var(--color-on-surface)]">
              Pertanyaan sebelumnya
            </p>
            <p className="mt-1 text-[11px] text-[var(--color-secondary)]">
              Ada jawaban yang ingin diperbaiki? Pilih salah satu. Jawaban
              lama akan diganti dan dinilai ulang.
            </p>
            <div className="mt-2 space-y-1.5">
              {reviseTurns.map((turn) => (
                <button
                  key={turn.turnNumber}
                  type="button"
                  onClick={() => onRevise(turn.turnNumber)}
                  disabled={isBusy || revisionTurnNo !== null}
                  className={cn(
                    "block w-full rounded-[10px] border bg-white/80 px-3 py-2 text-left text-xs transition-colors disabled:opacity-40",
                    revisionTurnNo === turn.turnNumber
                      ? "border-[var(--color-primary)] bg-[var(--color-surface-tint)] text-[var(--color-primary)]"
                      : "border-[var(--color-border-card)] hover:border-[var(--color-primary)] hover:text-[var(--color-primary)]",
                  )}
                >
                  <span className="font-semibold">
                    Pertanyaan sebelumnya {turn.turnNumber}
                  </span>
                  <span className="mt-0.5 block truncate text-[11px] text-[var(--color-secondary)]">
                    {turn.questionText}
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* Pengucapan */}
      <section>
        <h3 className="text-xs font-semibold uppercase tracking-wide text-[var(--color-secondary)]">
          Pengucapan
        </h3>
        {pronunciation.length > 0 ? (
          <ul className="mt-1.5 space-y-1.5">
            {pronunciation.map((word) => (
              <li key={word.word} className="flex items-center gap-2 text-xs">
                <span className="w-20 shrink-0 truncate font-medium">
                  {word.word}
                </span>
                <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-[var(--color-surface-mist)]">
                  <span
                    className={cn(
                      "block h-full rounded-full",
                      word.status === "good"
                        ? "bg-[var(--color-primary)]"
                        : "bg-amber-500",
                    )}
                    style={{ width: `${word.accuracyScore}%` }}
                  />
                </span>
                <span className="w-12 shrink-0 text-right tabular-nums text-[var(--color-secondary)]">
                  {word.accuracyScore}/100
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-1.5 text-xs text-[var(--color-secondary)]">
            Belum ada jawaban yang dianalisis.
          </p>
        )}
      </section>
    </div>
  );
}
