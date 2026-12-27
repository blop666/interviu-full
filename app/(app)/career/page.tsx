"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button, Card, Skeleton } from "@heroui/react";
import {
  Check,
  Compass,
  LightBulb,
  Refresh,
  Suitcase,
  Translate,
  WarningTriangle,
} from "iconoir-react";
import { Mascot } from "@/components/mascot/Mascot";
import {
  AiReasoningTrace,
  type AiBlockStep,
} from "@/components/ui/spectrum-ai-blocks";
import { useMe } from "@/hooks/use-auth";
import {
  useCareerSuggestions,
  useSavedCareerSuggestions,
} from "@/hooks/use-career";
import { useAnalyzeJob } from "@/hooks/use-job-posting";
import { useCreateSession } from "@/hooks/use-plan";
import { useDocuments } from "@/hooks/use-documents";
import { useExtractProfile, useProfile } from "@/hooks/use-profile";
import { buildCareerTraceDetails } from "@/lib/ai-trace";
import { LANG_LABEL } from "@/lib/session-format";
import type { CareerSuggestionItem, CareerSuggestionsDTO } from "@/types/career";

const STEPS = [
  {
    title: "Baca CV Anda",
    body: "Fakta, keahlian, dan pengalaman diambil dari CV, bukan tebakan.",
  },
  {
    title: "Pasangkan dengan posisi",
    body: "2–3 posisi magang atau kerja pemula yang dekat dengan skill Anda.",
  },
  {
    title: "Latih masukannya",
    body: "Pilih satu posisi, lalu latihan wawancara untuk posisi itu.",
  },
];

export default function CareerPage() {
  const router = useRouter();
  const { data: meData } = useMe();
  const userId = meData?.user.id ?? "";

  const { data: profile, isLoading: profileLoading } = useProfile(userId);
  const { data: documentsData, isLoading: documentsLoading } = useDocuments(userId);
  const extractProfile = useExtractProfile(userId);
  const suggestCareer = useCareerSuggestions();
  const savedCareer = useSavedCareerSuggestions(profile?.id ?? "");
  const analyzeJob = useAnalyzeJob();
  const createSession = useCreateSession(userId);

  const [generatedResult, setGeneratedResult] = useState<CareerSuggestionsDTO | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isRegenerating, setIsRegenerating] = useState(false);
  const [careerTraceReady, setCareerTraceReady] = useState(false);
  const [pendingCareerResult, setPendingCareerResult] = useState<CareerSuggestionsDTO | null>(null);

  const currentCv = documentsData?.items.find((document) => document.kind === "cv") ?? null;
  const profilePreparing = documentsLoading || extractProfile.isPending;
  const profileExtractionRef = useRef<string | null>(null);

  // A CV uploaded in Setup is already enough to enter Arah Karier. If its
  // profile has not been extracted yet, reuse that document instead of
  // sending the user back to the upload step.
  useEffect(() => {
    if (
      profile ||
      profileLoading ||
      documentsLoading ||
      !currentCv ||
      extractProfile.isPending ||
      profileExtractionRef.current === currentCv.id
    ) {
      return;
    }

    profileExtractionRef.current = currentCv.id;
    extractProfile.mutate(currentCv.id, {
      onError: (err) => {
        setErrorMsg(
          err instanceof Error
            ? err.message
            : "Gagal menyusun profil dari CV.",
        );
      },
    });
  }, [
    currentCv,
    documentsLoading,
    extractProfile,
    profile,
    profileLoading,
  ]);

  const handleGenerate = async () => {
    if (!profile) return;
    setErrorMsg(null);
    setGeneratedResult(null);
    setPendingCareerResult(null);
    setCareerTraceReady(false);
    setIsRegenerating(true);
    try {
      const res = await suggestCareer.mutateAsync({ profileId: profile.id });
      setPendingCareerResult(res);
      setCareerTraceReady(true);
    } catch (err) {
      setPendingCareerResult(null);
      setCareerTraceReady(false);
      setIsRegenerating(false);
      setErrorMsg(
        err instanceof Error ? err.message : "Gagal menyusun saran arah karier."
      );
    }
  };

  // During regeneration, hide the previous saved result so the user sees the
  // fresh AI trace instead of old cards remaining on screen.
  const result = isRegenerating || careerTraceReady || suggestCareer.isPending
    ? null
    : generatedResult ?? savedCareer.data ?? null;

  /* Alur SRS: profil ada -> gunakan hasil simpan; generate hanya bila belum ada. */
  const autoRunRef = useRef<string | null>(null);
  useEffect(() => {
    if (
      !profile ||
      savedCareer.isLoading ||
      autoRunRef.current === profile.id
    ) return;
    autoRunRef.current = profile.id;
    if (savedCareer.data) return;
    suggestCareer.mutate(
      { profileId: profile.id },
      {
        onSuccess: (nextResult) => {
          setPendingCareerResult(nextResult);
          setCareerTraceReady(true);
        },
        onError: (err) =>
          (() => {
            setIsRegenerating(false);
            setCareerTraceReady(false);
            setErrorMsg(
              err instanceof Error
                ? err.message
                : "Gagal menyusun saran arah karier.",
            );
          })(),
      },
    );
    // Initial generation is an explicit mutation event. Saved results never
    // enter this path; clicking "Susun Ulang" remains the only regeneration.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [profile, savedCareer.data, savedCareer.isLoading]);

  const handleStartFromSuggestion = async (item: CareerSuggestionItem) => {
    if (!profile) return;
    setBusyId(item.id);
    setErrorMsg(null);
    try {
      const job = await analyzeJob.mutateAsync({
        rawText: item.sampleJobSummary,
        url: null,
      });
      const session = await createSession.mutateAsync({
        profileId: profile.id,
        jobPostingId: job.id,
        targetLang: item.suggestedTargetLang,
        level: "intermediate",
        mode: "practice",
      });
      router.push(`/understand/${session.id}?jobId=${encodeURIComponent(job.id)}`);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Gagal membuat sesi dari saran ini."
      );
      setBusyId(null);
    }
  };

  const mascotState = profilePreparing || suggestCareer.isPending
    ? "thinking"
    : result
      ? "happy"
      : "idle";

  const careerTraceDetails = profile ? buildCareerTraceDetails(profile) : [];
  const careerTraceSteps: AiBlockStep[] = [
    {
      id: "facts",
      label: "Membaca fakta CV",
      detail: careerTraceDetails[0],
      status: suggestCareer.isPending ? "success" : "success",
    },
    {
      id: "match",
      label: "Mencocokkan posisi",
      detail: careerTraceDetails[1],
      status: suggestCareer.isPending ? "running" : result ? "success" : "pending",
    },
    {
      id: "prepare",
      label: "Menyiapkan rekomendasi latihan",
      detail: result ? `${result.suggestions.length} posisi siap ditinjau.` : careerTraceDetails[2],
      status: result ? "success" : "pending",
    },
  ];

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      {/* Hero: profil aktif + cara kerja */}
      <div className="grid grid-cols-1 items-stretch gap-4 lg:grid-cols-12">
        <div className="card-flat flex flex-col gap-5 p-5 sm:p-6 lg:col-span-7">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--color-surface-tint)] px-3 py-1 text-xs font-semibold text-[var(--color-primary)]">
              <Compass className="h-3.5 w-3.5" aria-hidden="true" />
              Rekomendasi Posisi
            </span>
            <h1 className="mt-3 font-serif-display text-2xl text-[var(--color-on-surface)] sm:text-3xl">
              Arah Karier dari CV Anda
            </h1>
            <p className="mt-1.5 max-w-lg text-sm text-[var(--color-secondary)]">
              Belum punya lowongan target? Dapatkan 2–3 ide posisi magang atau kerja
              pemula yang relevan dengan isi CV Anda.
            </p>
          </div>

          {profileLoading ? (
            <Skeleton className="h-20 w-full rounded-2xl" />
          ) : profile ? (
            <div className="rounded-2xl bg-[var(--color-surface-mist)]/60 p-4">
              <p className="text-[11px] font-bold uppercase tracking-wide text-[var(--color-secondary)]">
                Profil aktif
              </p>
              <p className="mt-1 text-sm font-semibold text-[var(--color-on-surface)]">
                {profile.headline}
              </p>
              {profile.summary && (
                <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[var(--color-secondary)]">
                  {profile.summary}
                </p>
              )}
              {profile.skills.length > 0 && (
                <div className="mt-2.5 flex flex-wrap gap-1.5">
                  {profile.skills.slice(0, 6).map((skill) => (
                    <span
                      key={skill}
                      className="rounded-full bg-[var(--color-surface)] px-2.5 py-0.5 text-[11px] font-medium text-[var(--color-on-surface)]"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              )}
            </div>
          ) : null}

          <div className="flex flex-wrap items-center gap-3">
            <Button
              type="button"
              variant="primary"
              isDisabled={suggestCareer.isPending || !profile}
              onPress={handleGenerate}
              className="min-h-[44px] rounded-full bg-[var(--color-primary)] px-5 text-sm font-medium text-white"
            >
              <LightBulb className="h-4 w-4" aria-hidden="true" />
              {suggestCareer.isPending
                ? "Menganalisis CV..."
                : result
                  ? "Susun Ulang Saran"
                  : "Lihat Saran Arah Karier"}
            </Button>
            <p className="text-xs text-[var(--color-secondary)]">
              Punya lowongan tertentu? Tempel di Setup untuk latihan yang lebih spesifik.
            </p>
          </div>
        </div>

        {/* Tile cara kerja */}
        <div className="card-cream flex flex-col gap-4 p-5 sm:p-6 lg:col-span-5">
          <div className="flex items-center gap-3">
            <Mascot state={mascotState} size="sm" showLabel={false} />
            <div>
              <p className="text-sm font-semibold text-[var(--color-on-surface)]">
                Cara kerjanya
              </p>
              <p className="text-xs text-[var(--color-secondary)]">
                Tiga langkah, tanpa berkas tambahan.
              </p>
            </div>
          </div>

          <ol className="space-y-3">
            {STEPS.map((step, idx) => (
              <li key={step.title} className="flex gap-3">
                <span
                  aria-hidden="true"
                  className="flex size-6 shrink-0 items-center justify-center rounded-full bg-[var(--color-primary)] text-[11px] font-bold text-white tabular-nums"
                >
                  {idx + 1}
                </span>
                <div>
                  <p className="text-xs font-semibold text-[var(--color-on-surface)]">
                    {step.title}
                  </p>
                  <p className="mt-0.5 text-xs leading-relaxed text-[var(--color-secondary)]">
                    {step.body}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>

      {/* Error */}
      {errorMsg && (
        <div
          role="alert"
          className="flex flex-wrap items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-700"
        >
          <WarningTriangle className="mt-0.5 h-4 w-4 shrink-0" />
          <span className="min-w-0 flex-1">{errorMsg}</span>
          <Button
            type="button"
            variant="ghost"
            onPress={handleGenerate}
            className="min-h-[32px] rounded-full text-xs font-semibold text-red-700"
          >
            <Refresh className="h-3.5 w-3.5" />
            Coba Lagi
          </Button>
        </div>
      )}

      {/* Empty: belum ada CV */}
      {!profileLoading && !profile && !currentCv && !profilePreparing ? (
        <Card className="card-outline p-8 text-center">
          <Compass className="mx-auto h-8 w-8 text-[var(--color-primary)]" />
          <p className="mt-3 text-sm font-medium text-[var(--color-on-surface)]">
            Unggah CV Anda terlebih dahulu
          </p>
          <p className="mx-auto mt-1 max-w-md text-xs text-[var(--color-secondary)]">
            Kami membutuhkan fakta dari CV Anda untuk menyarankan posisi yang sesuai.
          </p>
          <Link
            href="/setup"
            className="mt-4 inline-flex min-h-[44px] items-center rounded-full bg-[var(--color-primary)] px-5 text-sm font-medium text-white"
          >
            Unggah CV di Setup
          </Link>
        </Card>
      ) : null}

      {!profile && profilePreparing ? (
        <Card
          role="status"
          aria-live="polite"
          className="card-outline relative overflow-hidden p-8 text-center"
        >
          <div
            className="relative mx-auto grid size-14 place-items-center rounded-full bg-[var(--color-surface-tint)] text-[var(--color-primary)] shadow-[0_0_0_8px_rgba(239,237,255,.7)]"
            aria-hidden="true"
          >
            <span className="absolute size-14 rounded-full border-2 border-[var(--color-primary)]/20 border-t-[var(--color-primary)] motion-safe:animate-spin" />
            <Compass className="size-7 motion-safe:animate-pulse" />
          </div>
          <p className="mt-5 text-sm font-semibold text-[var(--color-on-surface)]">
            Menyusun dan menyimpan profil CV Anda
          </p>
          <p className="mx-auto mt-1 max-w-md text-xs leading-relaxed text-[var(--color-secondary)]">
            CV sedang dibaca, dirapikan menjadi profil, lalu disimpan untuk membantu
            menyiapkan rekomendasi posisi Anda.
          </p>
          <div className="mx-auto mt-5 flex max-w-xs items-center justify-center gap-2 text-[11px] font-medium text-[var(--color-primary)]">
            <span className="size-1.5 rounded-full bg-[var(--color-primary)] motion-safe:animate-pulse" />
            Mohon tunggu sebentar, proses sedang berjalan...
          </div>
          <div className="mx-auto mt-3 h-1.5 max-w-xs overflow-hidden rounded-full bg-[var(--color-surface-tint)]" aria-hidden="true">
            <span className="block h-full w-2/5 rounded-full bg-[var(--color-primary)] motion-safe:animate-[profile-loading_1.6s_ease-in-out_infinite]" />
          </div>
        </Card>
      ) : null}

      {/* Loading */}
      {profile && (suggestCareer.isPending || isRegenerating || careerTraceReady) && !result && (
        <AiReasoningTrace
          steps={careerTraceSteps}
          activeIndex={0}
          isComplete={careerTraceReady}
          layout="spectrum"
          stageIntervalMs={1400}
          onComplete={() => {
            if (!pendingCareerResult) return;
            setGeneratedResult(pendingCareerResult);
            setPendingCareerResult(null);
            setCareerTraceReady(false);
            setIsRegenerating(false);
          }}
          className="w-full"
        />
      )}

      {/* Saran */}
      {result && (
        <div
          key={result === generatedResult ? "generated-result" : "saved-result"}
          className="space-y-4 motion-safe:animate-[interviu-ai-enter_520ms_cubic-bezier(.22,1,.36,1)_both]"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="card-title-sans text-base">
              {result.suggestions.length} Posisi yang Cocok
            </h2>
            <span className="text-xs text-[var(--color-secondary)]">
              {result.disclaimerId}
            </span>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {result.suggestions.map((item, idx) => (
              <Card
                key={item.id}
                className={
                  `${idx === 0 ? "card-indigo" : "card-tinted"} flex flex-col p-5 motion-safe:animate-[interviu-ai-enter_520ms_cubic-bezier(.22,1,.36,1)_both]`
                }
                style={{ animationDelay: `${idx * 90 + 100}ms` }}
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span
                      className={
                        idx === 0
                          ? "inline-flex items-center gap-1.5 rounded-full bg-white/12 px-2.5 py-0.5 text-[11px] font-semibold text-white"
                          : "inline-flex items-center gap-1.5 rounded-full bg-[var(--color-surface)] px-2.5 py-0.5 text-[11px] font-semibold text-[var(--color-primary)]"
                      }
                    >
                      <Translate className="h-3 w-3" aria-hidden="true" />
                      {LANG_LABEL[item.suggestedTargetLang]} ·{" "}
                      {item.suggestedTargetLang}
                    </span>
                    {idx === 0 && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-400/20 px-2 py-0.5 text-[10px] font-semibold text-emerald-200">
                        <Check className="h-3 w-3" aria-hidden="true" />
                        Paling cocok
                      </span>
                    )}
                  </div>

                   <h3
                    className={
                       idx === 0
                         ? "mt-3 font-serif-display text-lg font-bold text-white"
                         : "mt-3 font-serif-display text-lg font-bold text-[var(--color-on-surface)]"
                    }
                  >
                    {item.roleTitle}
                  </h3>

                  <p
                    className={
                         idx === 0
                           ? "mt-1.5 text-xs font-bold leading-relaxed text-white/80"
                           : "mt-1.5 text-xs font-bold leading-relaxed text-[var(--color-on-surface)]/75"
                    }
                  >
                    {item.rationaleId}
                  </p>

                  <div
                    className={
                         idx === 0
                           ? "mt-3 border-t border-white/20 pt-3"
                           : "mt-3 border-t border-[var(--color-border-subtle)] pt-3"
                    }
                  >
                    <p
                      className={
                        idx === 0
                          ? "flex items-center gap-1.5 text-[11px] font-semibold text-white/85"
                          : "flex items-center gap-1.5 text-[11px] font-semibold text-[var(--color-secondary)]"
                      }
                    >
                        <Suitcase className="h-3.5 w-3.5" aria-hidden="true" />
                        Contoh lowongan
                    </p>
                    <p
                      className={
                        idx === 0
                          ? "mt-1 text-[11px] leading-relaxed text-white/75"
                          : "mt-1 text-[11px] leading-relaxed text-[var(--color-secondary)]"
                      }
                    >
                      {item.sampleJobSummary}
                    </p>
                  </div>

                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {item.matchedFacts.map((fact) => (
                      <span
                        key={fact}
                        className={
                          idx === 0
                            ? "text-[11px] leading-relaxed text-white/85"
                            : "text-[11px] leading-relaxed text-[var(--color-on-surface)]/75"
                        }
                      >
                        {fact}
                      </span>
                    ))}
                  </div>
                </div>

                <Button
                  type="button"
                  variant="outline"
                  isDisabled={busyId !== null}
                  onPress={() => handleStartFromSuggestion(item)}
                  className={
                    idx === 0
                      ? "mt-5 min-h-[44px] w-full rounded-full border-white/35 bg-white/10 text-xs font-medium text-white"
                      : "mt-5 min-h-[44px] w-full rounded-full border-[var(--color-border)] bg-[var(--color-surface)] text-xs font-medium text-[var(--color-on-surface)]"
                  }
                >
                  {busyId === item.id ? "Menyiapkan Sesi..." : "Latih Posisi Ini"}
                </Button>
              </Card>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
