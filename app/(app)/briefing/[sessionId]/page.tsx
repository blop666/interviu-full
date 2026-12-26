"use client";

import { use, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button, Card, Skeleton } from "@heroui/react";
import {
  ArrowLeft,
  Check,
  Microphone,
  MicrophoneSpeaking,
  WarningTriangle,
} from "iconoir-react";
import { useBriefing } from "@/hooks/use-plan";
import { AiProcessingPipeline } from "@/components/ui/spectrum-ai";

export default function BriefingPage({
  params,
}: {
  params: Promise<{ sessionId: string }>;
}) {
  const { sessionId } = use(params);
  const router = useRouter();
  const { data: briefing, isLoading } = useBriefing(sessionId);

  const [micStatus, setMicStatus] = useState<"idle" | "ready" | "denied">("idle");
  /**
   * Id sesi yang keempat tahap briefnya sudah selesai ditampilkan.
   * Disimpan per sesi supaya pindah sesi selalu memulai pipeline dari awal.
   */
  const [briefingStagesDoneFor, setBriefingStagesDoneFor] = useState<string | null>(null);
  const briefingStagesDone = briefingStagesDoneFor === sessionId;

  const handleCheckMic = async () => {
    if (!navigator.mediaDevices?.getUserMedia) {
      setMicStatus("denied");
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      stream.getTracks().forEach((t) => t.stop());
      setMicStatus("ready");
    } catch {
      setMicStatus("denied");
    }
  };

  if (isLoading || !briefing || !briefingStagesDone) {
    return (
      <div className="mx-auto max-w-3xl space-y-4 motion-safe:animate-[interviu-ai-enter_360ms_cubic-bezier(.23,1,.32,1)_both]">
        <Skeleton className="h-10 w-56 rounded-xl" />
        <AiProcessingPipeline
          variant="reasoning"
          compact
          isComplete={Boolean(briefing)}
          onComplete={() => setBriefingStagesDoneFor(sessionId)}
          steps={[
            "Memuat ringkasan rencana",
            "Menyiapkan briefing etiket",
            "Mengecek kesiapan ruang",
          ]}
        />
      </div>
    );
  }

  const isJp = briefing.targetLang === "ja-JP";

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="motion-safe:animate-[interviu-ai-enter_360ms_cubic-bezier(.23,1,.32,1)_both]">
        <Link
          href={`/understand/${sessionId}`}
          className="inline-flex min-h-[40px] items-center gap-1.5 text-xs font-medium text-[var(--color-secondary)] hover:text-[var(--color-on-surface)]"
        >
          <ArrowLeft className="h-4 w-4" />
          Kembali ke Rencana
        </Link>
        <h1 className="mt-1 font-serif-display text-2xl text-[var(--color-on-surface)] sm:text-3xl">
          Briefing Etiket &amp; Kesiapan
        </h1>
      </div>

    <Card className="card-tinted motion-safe:animate-[interviu-ai-enter_420ms_cubic-bezier(.23,1,.32,1)_both] p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-serif-display text-lg text-[var(--color-on-surface)]">
            Etiket Budaya ({briefing.targetLang})
          </h2>
          <span className="rounded-full bg-[var(--color-surface-tint)] px-3 py-1 text-xs font-medium text-[var(--color-primary)]">
            {briefing.mode === "practice" ? "Mode Latihan" : "Mode Simulasi"}
          </span>
        </div>

        <ul className="mt-3 list-disc space-y-2 pl-5 text-sm text-[var(--color-secondary)]">
          {briefing.etiquetteTips.map((tip) => (
            <li key={tip.id} className="motion-safe:animate-[interviu-ai-enter_320ms_cubic-bezier(.23,1,.32,1)_both]" style={{ animationDelay: `${tip.id.length * 8}ms` }}>
              <span className="font-medium text-[var(--color-on-surface)]">
                {tip.title}
              </span>
              <span className="block">{tip.body}</span>
              {tip.example ? (
                <span className="block text-xs italic">{tip.example}</span>
              ) : null}
              {tip.avoid ? (
                <span className="block text-xs">Hindari: {tip.avoid}</span>
              ) : null}
            </li>
          ))}
        </ul>

        <div className="mt-4 rounded-xl bg-[var(--color-surface-mist)]/60 p-4">
          <p className="text-xs font-medium text-[var(--color-secondary)]">
            Contoh kalimat pembuka yang baik:
          </p>
          <p
            className={`mt-1.5 text-sm font-medium text-[var(--color-on-surface)] ${
              isJp ? "font-jp" : ""
            }`}
          >
            &ldquo;{briefing.openingPhraseExample}&rdquo;
          </p>
        </div>

        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          <div className="rounded-xl bg-[var(--color-surface-mist)]/60 p-4">
            <p className="text-xs font-medium text-[var(--color-secondary)]">
              Contoh kalimat penutup:
            </p>
            <p
              className={`mt-1.5 text-sm font-medium text-[var(--color-on-surface)] ${
                isJp ? "font-jp" : ""
              }`}
            >
              &ldquo;{briefing.closingPhraseExample}&rdquo;
            </p>
          </div>
          <div className="rounded-xl bg-[var(--color-surface-mist)]/60 p-4">
            <p className="text-xs font-medium text-[var(--color-secondary)]">
              Kerangka jawaban yang diharapkan
            </p>
            <p className="mt-1.5 text-sm font-medium text-[var(--color-on-surface)]">
              {briefing.structureHint}
            </p>
            <p className="mt-1 text-xs text-[var(--color-secondary)]">
              Gaya interviewer: {briefing.interviewerTone}. Durasi jawaban:{" "}
              {briefing.expectedAnswerSeconds.min}-
              {briefing.expectedAnswerSeconds.max} detik.
            </p>
          </div>
        </div>
      </Card>

      <Card className="card-flat motion-safe:animate-[interviu-ai-enter_420ms_cubic-bezier(.23,1,.32,1)_both] p-5 sm:p-6">
        <h2 className="font-serif-display text-lg text-[var(--color-on-surface)]">
          Pengecekan Mikrofon (Opsional)
        </h2>
        <p className="mt-1 text-xs text-[var(--color-secondary)]">
          Anda dapat menjawab dengan suara atau mengetik teks. Rekaman suara tidak pernah disimpan.
        </p>

        <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center">
          <Button
            type="button"
            variant="outline"
            onPress={handleCheckMic}
            className="min-h-[44px] rounded-full border-[var(--color-border)] text-sm font-medium transition-[background-color,border-color,transform] duration-200 hover:-translate-y-0.5 hover:border-[var(--color-primary)] hover:bg-[var(--color-surface-mist)]"
          >
            <Microphone className="h-4 w-4" />
            Uji Mikrofon
          </Button>

          {micStatus === "ready" && (
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-800">
              <Check className="h-4 w-4 motion-safe:animate-[interviu-ai-pop_260ms_cubic-bezier(.23,1,.32,1)_both]" aria-hidden="true" />
              Mikrofon siap digunakan.
            </span>
          )}
          {micStatus === "denied" && (
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-amber-800">
              <WarningTriangle className="h-4 w-4" />
              Mikrofon tidak diizinkan/tersedia — Mode Teks aktif.
            </span>
          )}
        </div>
      </Card>

      <div className="flex flex-col gap-2.5 sm:flex-row sm:justify-end">
        <Button
          type="button"
          variant="outline"
          onPress={() => router.push(`/room/${sessionId}?input=text`)}
          className="min-h-[48px] rounded-full border-[var(--color-border)] px-6 text-sm font-medium transition-[background-color,border-color,transform] duration-200 hover:-translate-y-0.5 hover:border-[var(--color-primary)] hover:bg-[var(--color-surface-mist)]"
        >
          Mulai dalam Mode Teks
        </Button>
        <Button
          type="button"
          variant="primary"
          onPress={() => router.push(`/room/${sessionId}`)}
          className="min-h-[48px] rounded-full bg-[var(--color-primary)] px-6 text-sm font-medium text-white transition-[background-color,transform,box-shadow] duration-200 hover:-translate-y-0.5 hover:bg-[var(--color-primary-hover)] hover:shadow-[0_14px_28px_-18px_rgba(57,48,184,.95)]"
        >
          <MicrophoneSpeaking className="h-4 w-4" aria-hidden="true" />
          Mulai Wawancara
        </Button>
      </div>
    </div>
  );
}
