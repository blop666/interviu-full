"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@heroui/react";
import { ArrowLeft, Microscope, Page, Suitcase, Translate } from "iconoir-react";
import { CvUploadPanel } from "@/components/doc/CvUploadPanel";
import { SupportingDocsList } from "@/components/doc/SupportingDocsList";
import { JobInputPanel } from "@/components/job/JobInputPanel";
import { AiProcessingPipeline } from "@/components/ui/spectrum-ai";
import { useMe } from "@/hooks/use-auth";
import { useDocuments } from "@/hooks/use-documents";
import { useExtractProfile } from "@/hooks/use-profile";
import type { JobPostingDTO } from "@/types/job";

const SETUP_STEPS = [
  {
    step: 1,
    title: "Profil & CV",
    subtitle: "Unggah CV atau tempel teks.",
    icon: Page,
  },
  {
    step: 2,
    title: "Target Lowongan",
    subtitle: "Tempel deskripsi atau link.",
    icon: Suitcase,
  },
  {
    step: 3,
    title: "Bahasa & Mode",
    subtitle: "Pilih bahasa dan gaya latihan.",
    icon: Translate,
  },
  {
    step: 4,
    title: "Penilaian AI",
    subtitle: "Umpan balik Isi & Bahasa.",
    icon: Microscope,
  },
];

export default function SetupPage() {
  const router = useRouter();
  const { data: meData } = useMe();
  const userId = meData?.user.id ?? "";

  const [activeStep, setActiveStep] = useState<1 | 2>(1);
  const [analyzedJob, setAnalyzedJob] = useState<JobPostingDTO | null>(null);
  /** Tahap penyusunan profil: idle -> running -> done (atau error). */
  const [profileStage, setProfileStage] = useState<"idle" | "running" | "done" | "error">("idle");
  const [profileError, setProfileError] = useState<string | null>(null);
  const [jobProcessing, setJobProcessing] = useState(false);

  const { data: docsData } = useDocuments(userId);
  const extractProfile = useExtractProfile(userId);

  const docs = docsData?.items ?? [];
  const currentCv = docs.find((d) => d.kind === "cv") ?? null;
  const supportingDocs = docs.filter((d) => d.kind === "supporting");

  const handleContinueToUnderstand = async () => {
    if (!currentCv) {
      setProfileError(
        "CV belum siap. Tunggu sampai unggahan selesai atau tempel teks CV terlebih dahulu.",
      );
      return;
    }
    setProfileError(null);
    setProfileStage("running");
    try {
      await extractProfile.mutateAsync(currentCv.id);
      setProfileStage("done");
    } catch {
      setProfileStage("error");
      setProfileError("Gagal menyusun profil dari CV. Coba lagi sebentar.");
    }
  };

  /** Navigasi baru terjadi setelah keempat tahap AI selesai ditampilkan. */
  const goToUnderstand = () => {
    const jobParam = analyzedJob ? `?jobId=${encodeURIComponent(analyzedJob.id)}` : "";
    router.push(`/understand/new${jobParam}`);
  };

  return (
    <div className="mx-auto max-w-5xl space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 px-1 text-xs text-[var(--color-secondary)]">
        <span className="font-medium text-[var(--color-on-surface)]">
          Persiapan Wawancara
        </span>
        {meData?.user.email && (
          <span>Masuk sebagai {meData.user.email}</span>
        )}
      </div>

      <div className="grid grid-cols-1 gap-6 motion-safe:animate-[interviu-ai-enter_420ms_cubic-bezier(.23,1,.32,1)_both] lg:grid-cols-12">
        {/* Left Dark Indigo Stepper */}
        <aside className="card-indigo p-5 lg:col-span-4 lg:p-6">
          <p className="border-b border-white/15 pb-3 text-[11px] font-semibold tracking-wider text-white/75 uppercase">
            Persiapan Wawancara
          </p>

          <ol className="mt-5 space-y-5">
            {SETUP_STEPS.map((item, idx) => {
              const Icon = item.icon;
              const isCurrent = item.step === activeStep;
              const isDone = item.step < activeStep;
              return (
                <li
                  key={item.step}
                  className="relative flex items-start gap-3.5 motion-safe:animate-[interviu-ai-enter_360ms_cubic-bezier(.23,1,.32,1)_both]"
                  style={{ animationDelay: `${idx * 70}ms` }}
                >
                  {idx < SETUP_STEPS.length - 1 && (
                    <span
                      aria-hidden="true"
                      className="absolute top-10 left-[18px] h-6 border-l border-dashed border-white/25"
                    />
                  )}
                  <div
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full border text-sm transition-[background-color,border-color,color,transform] duration-300 ${
                      isCurrent
                        ? "scale-105 border-white bg-white text-[var(--color-on-surface)] shadow-[0_0_0_5px_rgba(255,255,255,.1)]"
                        : isDone
                          ? "border-emerald-300 bg-emerald-400/20 text-emerald-200"
                          : "border-white/25 bg-white/10 text-white/70"
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                  </div>
                  <div className="min-w-0">
                    <p
                      className={`text-sm font-semibold ${
                        isCurrent ? "text-[var(--color-tertiary)]" : "text-white"
                      }`}
                    >
                      {item.title}
                    </p>
                    <p className="mt-0.5 text-xs text-white/65">{item.subtitle}</p>
                  </div>
                </li>
              );
            })}
          </ol>
        </aside>

        {/* Right Single-Step Content */}
        <section className="card-flat flex flex-col justify-between space-y-5 p-5 sm:p-6 lg:col-span-8">
          {activeStep === 1 ? (
            <div className="space-y-4 motion-safe:animate-[interviu-ai-enter_360ms_cubic-bezier(.23,1,.32,1)_both]">
              <div>
                <p className="text-xs font-semibold tracking-wide text-[var(--color-primary)] uppercase">
                  Langkah 1 dari 4
                </p>
                <h1 className="mt-1 font-serif-display text-2xl text-[var(--color-on-surface)]">
                  Siapkan profil profesional Anda
                </h1>
                <p className="mt-1 text-xs text-[var(--color-secondary)]">
                  Unggah CV agar AI Agent menyesuaikan pertanyaan dengan pengalaman Anda.
                </p>
              </div>

              <CvUploadPanel userId={userId} currentCv={currentCv} />
              <SupportingDocsList userId={userId} items={supportingDocs} />

              <Button
                type="button"
                variant="primary"
                isDisabled={!currentCv}
                onPress={() => setActiveStep(2)}
                className="min-h-[48px] w-full rounded-xl bg-[var(--color-on-surface)] text-sm font-medium text-white hover:bg-[var(--color-primary)]"
              >
                Lanjutkan
              </Button>
            </div>
          ) : (
            <div className="space-y-4 motion-safe:animate-[interviu-ai-enter_360ms_cubic-bezier(.23,1,.32,1)_both]">
              <div>
                <button
                  type="button"
                  onClick={() => setActiveStep(1)}
                  className="mb-2 inline-flex items-center gap-1 text-xs font-medium text-[var(--color-secondary)] hover:text-[var(--color-on-surface)]"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  Kembali ke CV
                </button>
                <p className="text-xs font-semibold tracking-wide text-[var(--color-primary)] uppercase">
                  Langkah 2 dari 4
                </p>
                <h1 className="mt-1 font-serif-display text-2xl text-[var(--color-on-surface)]">
                  Target lowongan (opsional)
                </h1>
                <p className="mt-1 text-xs text-[var(--color-secondary)]">
                  Tempel lowongan atau lewati jika ingin langsung memilih bahasa.
                </p>
              </div>

              <JobInputPanel
                currentJob={analyzedJob}
                onJobAnalyzed={setAnalyzedJob}
                onProcessingChange={setJobProcessing}
              />

              {/* Profil baru disusun setelah user menekan Lanjutkan. Gunakan
                  gaya pipeline CV yang ringkas agar tidak terasa seperti
                  reasoning trace kedua setelah lowongan selesai dianalisis. */}
              {(profileStage === "running" || profileStage === "done") && (
                <AiProcessingPipeline
                  variant="drive"
                  compact
                  isComplete={profileStage === "done"}
                  onComplete={goToUnderstand}
                  steps={[
                    "CV siap diproses",
                    "Mengenali pengalaman dan pendidikan",
                    "Menyiapkan profil karier",
                  ]}
                  stageIntervalMs={7000}
                  stepDetails={[
                    "Memastikan CV yang sudah disiapkan siap dibaca.",
                    "Mengambil pengalaman, pendidikan, dan keahlian utama.",
                    "Merapikan fakta CV menjadi profil untuk sesi wawancara.",
                  ]}
                />
              )}

              {profileError && (
                <p role="alert" className="text-xs text-red-700">
                  {profileError}
                </p>
              )}

              <div className="flex flex-col gap-2.5 sm:flex-row">
                <Button
                  type="button"
                  variant="outline"
                  isDisabled={
                    jobProcessing ||
                    extractProfile.isPending ||
                    profileStage !== "idle" ||
                    !currentCv
                  }
                  onPress={handleContinueToUnderstand}
                  className="min-h-[48px] flex-1 rounded-xl border-[var(--color-border)] bg-[var(--color-surface)] text-sm font-medium text-[var(--color-on-surface)]"
                >
                  Lewati Lowongan
                </Button>
                <Button
                  type="button"
                  variant="primary"
                  isDisabled={
                    jobProcessing ||
                    extractProfile.isPending ||
                    profileStage !== "idle" ||
                    !currentCv
                  }
                  onPress={handleContinueToUnderstand}
                  className="min-h-[48px] flex-1 rounded-xl bg-[var(--color-on-surface)] text-sm font-medium text-white transition-[background-color,transform,box-shadow] duration-200 hover:-translate-y-0.5 hover:bg-[var(--color-primary)] hover:shadow-[0_14px_28px_-18px_rgba(57,48,184,.95)] disabled:translate-y-0"
                >
                  {jobProcessing ? (
                      <>
                        <span className="size-4 rounded-full border-2 border-white/35 border-t-white motion-safe:animate-[interviu-ai-spin_800ms_linear_infinite]" />
                        <span>Menunggu analisis lowongan...</span>
                      </>
                    ) : extractProfile.isPending ? (
                    <>
                      <span className="size-4 rounded-full border-2 border-white/35 border-t-white motion-safe:animate-[interviu-ai-spin_800ms_linear_infinite]" />
                      <span>Menyusun profil...</span>
                    </>
                  ) : (
                    currentCv ? "Lanjutkan" : "Menunggu CV…"
                  )}
                </Button>
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
