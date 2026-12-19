"use client";

import { useId, useState } from "react";
import { Check } from "iconoir-react";
import { cn } from "@/lib/utils";

export interface FeedbackPayload {
  rating: number;
  reasons: string[];
  comment: string;
}

export interface FeedbackRatingCardProps {
  title?: string;
  subtitle?: string;
  maxCommentLength?: number;
  onSubmit?: (feedback: FeedbackPayload) => void;
  className?: string;
}

const RATINGS = [
  { value: 1, label: "Kurang" },
  { value: 2, label: "Cukup" },
  { value: 3, label: "Baik" },
  { value: 4, label: "Sangat Baik" },
  { value: 5, label: "Luar Biasa" },
];

const REASONS: Record<"low" | "mid" | "high", { prompt: string; chips: string[] }> = {
  low: {
    prompt: "Apa yang perlu diperbaiki?",
    chips: ["Terlalu cepat", "Pertanyaan kurang relevan", "Audio/teks lambat", "Umpan balik kurang jelas"],
  },
  mid: {
    prompt: "Bagian mana yang bisa ditingkatkan?",
    chips: ["Kedalaman pertanyaan", "Koreksi tata bahasa", "Contoh jawaban", "Alur percakapan"],
  },
  high: {
    prompt: "Apa yang paling membantu?",
    chips: ["Pertanyaan relevan", "Umpan balik akurat", "Koreksi mudah dipahami", "Nyaman digunakan"],
  },
};

const bucketFor = (r: number) => (r <= 2 ? "low" : r === 3 ? "mid" : "high");

export function FeedbackRatingCard({
  title = "Evaluasi Pengalaman Sesi",
  subtitle = "Bantu kami menyesuaikan tingkat kesulitan dan kualitas umpan balik sesi berikutnya.",
  maxCommentLength = 240,
  onSubmit,
  className,
}: FeedbackRatingCardProps) {
  const uid = useId();
  const [rating, setRating] = useState<number | null>(null);
  const [reasons, setReasons] = useState<string[]>([]);
  const [comment, setComment] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const pick = (value: number) => {
    if (rating === null || bucketFor(rating) !== bucketFor(value)) {
      setReasons([]);
    }
    setRating(value);
  };

  const toggleReason = (chip: string) => {
    setReasons((prev) =>
      prev.includes(chip) ? prev.filter((x) => x !== chip) : [...prev, chip],
    );
  };

  const handleSubmit = () => {
    if (rating === null) return;
    setSubmitted(true);
    onSubmit?.({ rating, reasons, comment: comment.trim() });
  };

  const bucket = rating !== null ? REASONS[bucketFor(rating)] : null;
  const selectedLabel = RATINGS.find((r) => r.value === rating)?.label;

  if (submitted) {
    return (
      <div
        className={cn(
          "rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5 text-center",
          className,
        )}
        role="status"
      >
        <span className="mx-auto flex size-10 items-center justify-center rounded-full bg-emerald-50 text-emerald-700">
          <Check className="h-5 w-5" aria-hidden="true" />
        </span>
        <p className="mt-3 text-sm font-semibold text-[var(--color-on-surface)]">
          Terima kasih atas ulasan Anda
        </p>
        <p className="mt-1 text-xs text-[var(--color-secondary)]">
          Penilaian {rating}/5 ({selectedLabel}) tercatat untuk kalibrasi latihan berikutnya.
        </p>
        <button
          type="button"
          onClick={() => {
            setSubmitted(false);
            setRating(null);
            setReasons([]);
            setComment("");
          }}
          className="mt-4 rounded-full border border-[var(--color-border)] px-4 py-1.5 text-xs font-medium text-[var(--color-on-surface)] hover:bg-[var(--color-surface-mist)]"
        >
          Ubah ulasan
        </button>
      </div>
    );
  }

  return (
    <div
      className={cn(
        "rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 sm:p-5",
        className,
      )}
    >
      <h2 className="text-sm font-bold text-[var(--color-on-surface)]">{title}</h2>
      <p className="mt-0.5 text-xs text-[var(--color-secondary)]">{subtitle}</p>

      {/* Numeric scale 1–5 (tanpa emoticon) */}
      <div
        role="radiogroup"
        aria-label="Penilaian sesi 1 sampai 5"
        className="mt-3.5 grid grid-cols-5 gap-2"
      >
        {RATINGS.map((r) => {
          const selected = rating === r.value;
          return (
            <button
              key={r.value}
              type="button"
              role="radio"
              aria-checked={selected}
              onClick={() => pick(r.value)}
              className={cn(
                "flex flex-col items-center justify-center rounded-xl border py-2 text-center transition-colors",
                "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-primary)]",
                selected
                  ? "border-[var(--color-primary)] bg-[var(--color-primary)] text-white"
                  : "border-[var(--color-border-subtle)] bg-[var(--color-surface-mist)]/55 text-[var(--color-on-surface)] hover:bg-[var(--color-surface-tint)]/60",
              )}
            >
              <span className="text-sm font-bold tabular-nums">{r.value}</span>
              <span
                className={cn(
                  "mt-0.5 text-[10px] font-medium",
                  selected ? "text-white/85" : "text-[var(--color-secondary)]",
                )}
              >
                {r.label}
              </span>
            </button>
          );
        })}
      </div>

      {bucket && (
        <div className="mt-3.5 space-y-2">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-[var(--color-secondary)]">
            {bucket.prompt}
          </p>
          <div className="flex flex-wrap gap-1.5">
            {bucket.chips.map((chip) => {
              const active = reasons.includes(chip);
              return (
                <button
                  key={chip}
                  type="button"
                  aria-pressed={active}
                  onClick={() => toggleReason(chip)}
                  className={cn(
                    "inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-xs font-medium transition-colors",
                    active
                      ? "border-[var(--color-on-surface)] bg-[var(--color-on-surface)] text-white"
                      : "border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-secondary)] hover:bg-[var(--color-surface-mist)]",
                  )}
                >
                  {active && <Check className="h-3 w-3" aria-hidden="true" />}
                  {chip}
                </button>
              );
            })}
          </div>
        </div>
      )}

      <div className="mt-3">
        <label htmlFor={`${uid}-comment`} className="sr-only">
          Catatan tambahan
        </label>
        <textarea
          id={`${uid}-comment`}
          rows={2}
          value={comment}
          maxLength={maxCommentLength}
          onChange={(e) => setComment(e.target.value)}
          placeholder="Catatan tambahan (opsional)..."
          className="w-full resize-none rounded-xl border border-[var(--color-border-subtle)] bg-[var(--color-surface-mist)]/45 px-3 py-2 text-xs text-[var(--color-on-surface)] placeholder:text-[var(--color-secondary)]/70 focus:border-[var(--color-primary)] focus:bg-[var(--color-surface)] focus:outline-none"
        />
      </div>

      <button
        type="button"
        disabled={rating === null}
        onClick={handleSubmit}
        className="mt-3 inline-flex min-h-[38px] w-full items-center justify-center rounded-full bg-[var(--color-primary)] px-4 text-xs font-semibold text-white transition-colors hover:bg-[var(--color-primary-hover)] disabled:cursor-not-allowed disabled:opacity-45"
      >
        Kirim Ulasan
      </button>
    </div>
  );
}

export default FeedbackRatingCard;
