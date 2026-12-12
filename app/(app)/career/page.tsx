"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button, Card, Skeleton } from "@heroui/react";
import { ArrowRight, Compass, Sparks, WarningTriangle } from "iconoir-react";
import { useMe } from "@/hooks/use-auth";
import { useCareerSuggestions } from "@/hooks/use-career";
import { useAnalyzeJob } from "@/hooks/use-job-posting";
import { useCreateSession } from "@/hooks/use-plan";
import { useProfile } from "@/hooks/use-profile";
import type { CareerSuggestionItem, CareerSuggestionsDTO } from "@/types/career";

export default function CareerPage() {
  const router = useRouter();
  const { data: meData } = useMe();
  const userId = meData?.user.id ?? "";

  const { data: profile, isLoading: profileLoading } = useProfile(userId);
  const suggestCareer = useCareerSuggestions();
  const analyzeJob = useAnalyzeJob();
  const createSession = useCreateSession(userId);

  const [result, setResult] = useState<CareerSuggestionsDTO | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleGenerate = async () => {
    if (!profile) return;
    setErrorMsg(null);
    try {
      const res = await suggestCareer.mutateAsync({ profileId: profile.id });
      setResult(res);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Gagal menyusun saran arah karier."
      );
    }
  };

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

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div>
        <h1 className="font-serif-display text-2xl text-[var(--color-on-surface)] sm:text-3xl">
          Arah Karier dari CV Anda
        </h1>
        <p className="mt-1.5 text-sm text-[var(--color-secondary)]">
          Belum memiliki lowongan target? Dapatkan 2–3 ide posisi magang atau kerja pemula yang
          relevan dengan CV Anda.
        </p>
      </div>

      {errorMsg && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-700"
        >
          <WarningTriangle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {profileLoading ? (
        <Skeleton className="h-44 w-full rounded-2xl" />
      ) : !profile ? (
        <Card className="rounded-2xl border border-dashed border-[var(--color-border)] bg-[var(--color-surface)] p-8 text-center">
          <Compass className="mx-auto h-8 w-8 text-[var(--color-primary)]" />
          <p className="mt-3 text-sm font-medium text-[var(--color-on-surface)]">
            Unggah CV Anda terlebih dahulu
          </p>
          <p className="mt-1 text-xs text-[var(--color-secondary)]">
            Kami membutuhkan fakta dari CV Anda untuk menyarankan posisi yang sesuai.
          </p>
          <Link
            href="/setup"
            className="mt-4 inline-flex min-h-[44px] items-center rounded-full bg-[var(--color-primary)] px-5 text-sm font-medium text-white"
          >
            Unggah CV di Setup
          </Link>
        </Card>
      ) : (
        <div className="space-y-5">
          <Card className="flex flex-col justify-between gap-4 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5 sm:flex-row sm:items-center">
            <div>
              <p className="text-sm font-semibold text-[var(--color-on-surface)]">
                Profil aktif: {profile.headline}
              </p>
              <p className="mt-1 text-xs text-[var(--color-secondary)]">
                Saran disusun hanya dari keahlian dan pengalaman di CV Anda, bukan tes bakat resmi.
              </p>
            </div>
            <Button
              type="button"
              variant="primary"
              isDisabled={suggestCareer.isPending}
              onPress={handleGenerate}
              className="min-h-[44px] shrink-0 rounded-full bg-[var(--color-primary)] px-5 text-sm font-medium text-white"
            >
              <Sparks className="h-4 w-4" />
              {suggestCareer.isPending ? "Menganalisis CV..." : "Lihat Saran Arah Karier"}
            </Button>
          </Card>

          {result && (
            <div className="space-y-4">
              <div className="rounded-xl border border-[var(--color-border-subtle)] bg-[var(--color-surface-mist)]/60 px-4 py-2.5 text-xs text-[var(--color-secondary)]">
                {result.disclaimerId}
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                {result.suggestions.map((item) => (
                  <Card
                    key={item.id}
                    className="flex flex-col justify-between rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5"
                  >
                    <div>
                      <span className="rounded-full bg-[var(--color-surface-tint)] px-2.5 py-0.5 text-xs font-medium text-[var(--color-primary)]">
                        {item.suggestedTargetLang}
                      </span>
                      <h2 className="mt-3 font-serif-display text-lg text-[var(--color-on-surface)]">
                        {item.roleTitle}
                      </h2>
                      <p className="mt-1.5 text-xs leading-relaxed text-[var(--color-secondary)]">
                        {item.rationaleId}
                      </p>
                      <div className="mt-3 flex flex-wrap gap-1.5">
                        {item.matchedFacts.map((fact) => (
                          <span
                            key={fact}
                            className="rounded-full bg-[var(--color-surface-mist)] px-2.5 py-0.5 text-[11px] text-[var(--color-on-surface)]"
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
                      className="mt-5 min-h-[44px] w-full rounded-full border-[var(--color-border)] text-xs font-medium"
                    >
                      <span>
                        {busyId === item.id ? "Menyiapkan Sesi..." : "Latih Posisi Ini"}
                      </span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Button>
                  </Card>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
