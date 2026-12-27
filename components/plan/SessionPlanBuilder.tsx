"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Accordion,
  Button,
  Card,
  Label,
  Modal,
  ProgressBar,
} from "@heroui/react";
import { Microphone, TaskList, Translate, WarningTriangle } from "iconoir-react";
import { useCreateSession, useGeneratePlan } from "@/hooks/use-plan";
import type { PracticeLevel, SessionPlanDTO } from "@/types/plan";
import type { InterviewMode, TargetLang } from "@/types/profile";
import {
  SelectableCard,
  SelectableCardGroup,
} from "@/components/ui/astryx-selectable-card-group";
import {
  AiProcessingPipeline,
  InsightCard,
  SuggestionBanner,
} from "@/components/ui/spectrum-ai";

interface SessionPlanBuilderProps {
  userId: string;
  profileId: string;
  isProfileConfirmed: boolean;
  jobPostingId?: string | null;
  suggestedLang?: TargetLang | null;
  initialSessionId: string;
}

const LANG_OPTIONS: Array<{ value: TargetLang; label: string }> = [
  { value: "en-US", label: "Bahasa Inggris (en-US)" },
  { value: "de-DE", label: "Bahasa Jerman (de-DE)" },
  { value: "ja-JP", label: "Bahasa Jepang (ja-JP)" },
];

const LEVEL_OPTIONS: Array<{ value: PracticeLevel; label: string }> = [
  { value: "beginner", label: "Pemula" },
  { value: "intermediate", label: "Menengah" },
  { value: "advanced", label: "Lanjutan" },
];

export function SessionPlanBuilder({
  userId,
  profileId,
  isProfileConfirmed,
  jobPostingId,
  suggestedLang,
  initialSessionId,
}: SessionPlanBuilderProps) {
  const router = useRouter();
  const [targetLang, setTargetLang] = useState<TargetLang>(suggestedLang ?? "en-US");
  const [level, setLevel] = useState<PracticeLevel>("intermediate");
  const [mode, setMode] = useState<InterviewMode>("practice");
  const [plan, setPlan] = useState<SessionPlanDTO | null>(null);
  // Hasil API ditahan sampai timeline trace selesai ditampilkan. Jangan
  // langsung memasukkannya ke `plan`, karena card hasil akan muncul di bawah
  // trace ketika respons API lebih cepat daripada animasi visual.
  const [pendingPlan, setPendingPlan] = useState<SessionPlanDTO | null>(null);
  const [planModalOpen, setPlanModalOpen] = useState(false);
  const [hasDismissedPlanModal, setHasDismissedPlanModal] = useState(false);
  /**
   * Id sesi aktif.
   *
   * Kalau sesi belum ada (`initialSessionId === "new"`), nilai awal KOSONG -
   * bukan id dummy. Id dummy pernah membuat permintaan rencana dikirim ke
   * `/api/sessions/stub-session-001/plan` yang tidak ada, sehingga muncul
   * "Gagal menyusun rencana wawancara" (FE-EXEC-052).
   */
  const [activeSessionId, setActiveSessionId] = useState(
    initialSessionId === "new" ? "" : initialSessionId,
  );
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [showPlanPipeline, setShowPlanPipeline] = useState(false);

  const createSession = useCreateSession(userId);
  const generatePlan = useGeneratePlan(activeSessionId);
  const isBusy = createSession.isPending || generatePlan.isPending;

  const handleGenerate = async () => {
    setErrorMsg(null);
    setPlan(null);
    setPendingPlan(null);
    setShowPlanPipeline(true);
    try {
      let sid = activeSessionId;
      if (initialSessionId === "new") {
        const created = await createSession.mutateAsync({
          profileId,
          jobPostingId,
          targetLang,
          level,
          mode,
        });
        sid = created.id;
        setActiveSessionId(sid);
      }
      // `sessionId` ikut dikirim di variabel mutasi: id sesi baru dibuat
      // di atas belum dikenal saat hook dipanggil.
      const generated = await generatePlan.mutateAsync({
        sessionId: sid,
        targetLang,
        level,
        mode,
      });
      setPendingPlan(generated);
      setHasDismissedPlanModal(false);
    } catch (err) {
      setShowPlanPipeline(false);
      setErrorMsg(
        err instanceof Error ? err.message : "Gagal menyusun rencana wawancara."
      );
    }
  };

  return (
    <div className="space-y-4">
      <Card className="card-tinted motion-safe:animate-[interviu-ai-enter_420ms_cubic-bezier(.23,1,.32,1)_both] p-5 sm:p-6">
        <h2 className="font-serif-display text-xl text-[var(--color-on-surface)]">
          Konfigurasi &amp; Rencana Wawancara
        </h2>
        <p className="mt-1 text-xs text-[var(--color-secondary)]">
          Pilih bahasa target, tingkat latihan (bukan tes CEFR/JLPT resmi), dan mode wawancara.
        </p>

        {errorMsg && (
          <div
            role="alert"
            className="mt-3 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-700 motion-safe:animate-[interviu-ai-enter_320ms_cubic-bezier(.23,1,.32,1)_both]"
          >
            <WarningTriangle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        <div className="mt-4 space-y-4">
          <div>
            <Label className="text-xs font-medium text-[var(--color-on-surface)]">
              Bahasa Target
            </Label>
            <div className="mt-1.5 grid grid-cols-1 gap-2 sm:grid-cols-3">
              {LANG_OPTIONS.map((opt) => (
                <Button
                  key={opt.value}
                  type="button"
                  variant={targetLang === opt.value ? "primary" : "outline"}
                  onPress={() => setTargetLang(opt.value)}
                  className={`min-h-[44px] rounded-xl text-xs font-medium ${
                    targetLang === opt.value
                      ? "bg-[var(--color-primary)] text-white"
                      : "border-[var(--color-border)] text-[var(--color-secondary)]"
                  }`}
                >
              <Translate className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>{opt.label.split(" ")[1]}</span>
                </Button>
              ))}
            </div>
          </div>

          <div>
            <Label className="text-xs font-medium text-[var(--color-on-surface)]">
              Tingkat Latihan
            </Label>
            <div className="mt-1.5 grid grid-cols-3 gap-2">
              {LEVEL_OPTIONS.map((opt) => (
                <Button
                  key={opt.value}
                  type="button"
                  variant={level === opt.value ? "primary" : "outline"}
                  onPress={() => setLevel(opt.value)}
                  className={`min-h-[40px] rounded-xl text-xs font-medium ${
                    level === opt.value
                      ? "bg-[var(--color-primary)] text-white"
                      : "border-[var(--color-border)] text-[var(--color-secondary)]"
                  }`}
                >
                  {opt.label}
                </Button>
              ))}
            </div>
          </div>

          <SelectableCardGroup
            value={mode}
            onChange={(value) => setMode(value as InterviewMode)}
            label="Mode Wawancara"
            aria-label="Mode wawancara"
            className="space-y-2"
          >
            <SelectableCard
              className="h-full"
              value="practice"
              label="Mode Latihan"
              description="Umpan balik langsung setelah tiap jawaban + kerangka jawaban dari fakta CV."
              icon={<TaskList className="h-3.5 w-3.5" aria-hidden="true" />}
            />
            <SelectableCard
              className="h-full"
              value="simulation"
              label="Mode Simulasi"
              description="Tanpa bantuan di tengah sesi; seluruh skor dan koreksi muncul di laporan akhir."
              icon={<Microphone className="h-3.5 w-3.5" aria-hidden="true" />}
            />
          </SelectableCardGroup>

          {(isBusy || showPlanPipeline) && (
            <div className="pt-2" aria-live="polite">
              <AiProcessingPipeline
                variant="reasoning-trace"
                className="w-full rounded-[20px] !border-[var(--color-border-card)] !bg-[var(--color-surface-mist)] p-4 shadow-[0_18px_38px_-25px_rgba(57,48,184,.45)] sm:p-5"
                isComplete={!isBusy}
                stageIntervalMs={4200}
              onComplete={() => {
                if (pendingPlan) {
                  setPlan(pendingPlan);
                  setPendingPlan(null);
                }
                setShowPlanPipeline(false);
                  // Modal rencana baru dibuka setelah keempat tahap selesai,
                  // supaya proses penyusunan rencana terlihat sampai akhir.
                  setPlanModalOpen(true);
                }}
                stepDetails={[
                  `Sedang memastikan profil yang sudah dikonfirmasi siap dipakai sebagai dasar rencana ${mode === "practice" ? "latihan dengan umpan balik langsung" : "simulasi tanpa bantuan di tengah sesi"}.`,
                  `Sedang membandingkan pengalaman dan keahlian profil dengan konteks lowongan untuk tingkat ${LEVEL_OPTIONS.find((option) => option.value === level)?.label ?? level}.`,
                  `Sedang menentukan fokus pertanyaan dalam ${targetLang === "en-US" ? "Bahasa Inggris" : targetLang === "de-DE" ? "Bahasa Jerman" : "Bahasa Jepang"}, termasuk area kekuatan dan hal yang perlu dilatih.`,
                  "Sedang menyusun enam topik wawancara yang berurutan agar sesi terasa realistis dan setiap pertanyaan tetap punya hubungan dengan profil kandidat.",
                ]}
                steps={[
                  "Profil telah dikonfirmasi",
                  "Mencocokkan pengalaman dengan konteks lowongan",
                  "Menentukan fokus pertanyaan",
                  "Menyusun enam topik wawancara",
                ]}
              />
            </div>
          )}

          <Button
            type="button"
            variant="primary"
            isDisabled={isBusy || showPlanPipeline || !isProfileConfirmed}
            onPress={handleGenerate}
            className="min-h-[44px] w-full rounded-full bg-[var(--color-primary)] text-sm font-medium text-white"
          >
            <TaskList className="h-4 w-4" aria-hidden="true" />
            {isBusy
              ? "Menyusun Rencana 6 Topik..."
              : !isProfileConfirmed
                ? "Konfirmasi Profil Dahulu"
                : "Susun Rencana Wawancara"}
          </Button>
        </div>
      </Card>

      {plan && (
        <Card className="card-flat motion-safe:animate-[interviu-ai-enter_480ms_cubic-bezier(.23,1,.32,1)_both] p-5 sm:p-6">
          <div className="mb-3">
            <span className="rounded-full bg-[var(--color-surface-tint)] px-3 py-1 text-xs font-medium text-[var(--color-primary)]">
              Kecocokan: {plan.matchSummary.level}
            </span>
            <p className="mt-2 text-xs text-[var(--color-secondary)]">
              {plan.matchSummary.note}
            </p>
          </div>

          <h3 className="mt-4 text-sm font-semibold text-[var(--color-on-surface)]">
            Rencana 6 Topik Berbobot
          </h3>
          <ul className="mt-2.5 space-y-2.5">
            {plan.topics.map((topic) => (
            <li
              key={topic.index}
              className="space-y-1 motion-safe:animate-[interviu-ai-enter_360ms_cubic-bezier(.23,1,.32,1)_both]"
              style={{ animationDelay: `${topic.index * 55}ms` }}
            >
                <div className="flex items-center justify-between text-xs">
                  <span className="flex items-center gap-1.5 font-medium text-[var(--color-on-surface)]">
                    <span className="flex size-4 items-center justify-center rounded-full bg-emerald-50 text-[10px] text-emerald-700 motion-safe:animate-[interviu-ai-pop_260ms_cubic-bezier(.23,1,.32,1)_both]">
                      ✓
                    </span>
                    {topic.index}. {topic.title}
                  </span>
                  <span className="text-[var(--color-secondary)] tabular-nums">
                    {Math.round(topic.weight * 100)}%
                  </span>
                </div>
                <ProgressBar
                  value={topic.weight * 100}
                  maxValue={25}
                  aria-label={`Bobot ${topic.title}`}
                />
              </li>
            ))}
          </ul>

          <Accordion className="mt-4">
            <Accordion.Item id="decision-trace">
              <Accordion.Heading>
                <Accordion.Trigger className="flex w-full items-center justify-between rounded-xl bg-[var(--color-surface-mist)]/60 px-3.5 py-2.5 text-left text-xs font-semibold text-[var(--color-on-surface)]">
                  <span>Jejak Keputusan Agent</span>
                  <Accordion.Indicator />
                </Accordion.Trigger>
              </Accordion.Heading>
              <Accordion.Panel>
                <Accordion.Body className="space-y-1.5 px-3.5 pt-2.5 text-xs text-[var(--color-secondary)]">
                  <p>
                    <strong>Fakta CV:</strong> {plan.decisionTrace.cvFactsUsed.join(", ")}
                  </p>
                  <p>
                    <strong>Alasan:</strong> {plan.decisionTrace.rationaleId}
                  </p>
                </Accordion.Body>
              </Accordion.Panel>
            </Accordion.Item>
          </Accordion>

          <Button
            type="button"
            variant="primary"
            onPress={() => router.push(`/briefing/${plan.sessionId}`)}
            className="mt-5 min-h-[44px] w-full rounded-full bg-[var(--color-primary)] text-sm font-medium text-white"
          >
            <span>Lanjut ke Briefing</span>
          </Button>

          {hasDismissedPlanModal && (
            <div className="mt-4">
              <SuggestionBanner
                title="Rencana wawancaramu sudah siap"
                body="Kamu dapat meninjaunya kembali sebelum masuk ke Briefing."
                actionLabel="Buka Rencana"
                onAction={() => setPlanModalOpen(true)}
                secondaryLabel="Lanjut ke Briefing"
                onSecondary={() => router.push(`/briefing/${plan.sessionId}`)}
              />
            </div>
          )}
        </Card>
      )}

      <Modal
        isOpen={planModalOpen}
        onOpenChange={(open) => {
          setPlanModalOpen(open);
          if (!open) setHasDismissedPlanModal(true);
        }}
      >
        <Modal.Backdrop>
          <Modal.Container>
            <Modal.Dialog className="mx-4 max-h-[calc(100dvh-2rem)] max-w-lg overflow-y-auto card-flat motion-safe:animate-[interviu-ai-modal_360ms_cubic-bezier(.23,1,.32,1)_both] p-6">
              <Modal.CloseTrigger />
              <Modal.Header>
                <Modal.Heading className="font-serif-display text-xl text-[var(--color-on-surface)]">
                  Rencana Wawancara Siap
                </Modal.Heading>
                <p className="mt-1 text-xs text-[var(--color-secondary)]">
                  Konteks profilmu sudah dipakai untuk menyusun enam fokus latihan.
                </p>
              </Modal.Header>
              {plan && (
                <Modal.Body className="mt-4 space-y-3">
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div className="rounded-[14px] bg-[var(--color-surface-mist)] p-3">
                      <span className="block text-[var(--color-secondary)]">Bahasa</span>
                      <strong className="mt-1 block text-[var(--color-on-surface)]">{plan.targetLang}</strong>
                    </div>
                    <div className="rounded-[14px] bg-[var(--color-surface-mist)] p-3">
                      <span className="block text-[var(--color-secondary)]">Mode</span>
                      <strong className="mt-1 block text-[var(--color-on-surface)]">
                        {plan.mode === "practice" ? "Latihan" : "Simulasi"}
                      </strong>
                    </div>
                  </div>
                  <InsightCard
                    eyebrow="Kecocokan profil"
                    title={plan.matchSummary.level}
                    body={plan.matchSummary.note}
                    tone="positive"
                  />
                  <div className="rounded-[18px] bg-[var(--color-surface-mist)]/70 p-3.5">
                    <p className="text-xs font-semibold text-[var(--color-on-surface)]">Enam topik yang disiapkan</p>
                    <ol className="mt-2 space-y-1.5 text-xs text-[var(--color-secondary)]">
                      {plan.topics.map((topic) => (
                        <li key={topic.index} className="flex gap-2">
                          <span className="font-semibold text-[var(--color-primary)]">{topic.index}.</span>
                          <span>{topic.title}</span>
                        </li>
                      ))}
                    </ol>
                  </div>
                </Modal.Body>
              )}
              <Modal.Footer className="mt-5 flex flex-col gap-2 sm:flex-row sm:justify-end">
                <Button
                  type="button"
                  variant="outline"
                  onPress={() => {
                    setPlanModalOpen(false);
                    setHasDismissedPlanModal(true);
                  }}
                  className="min-h-[44px] rounded-full border-[var(--color-border)] text-sm font-medium"
                >
                  Kembali
                </Button>
                <Button
                  type="button"
                  variant="primary"
                  onPress={() => plan && router.push(`/briefing/${plan.sessionId}`)}
                  className="min-h-[44px] rounded-full bg-[var(--color-primary)] text-sm font-semibold text-white"
                >
                  Lanjut ke Briefing
                </Button>
              </Modal.Footer>
            </Modal.Dialog>
          </Modal.Container>
        </Modal.Backdrop>
      </Modal>
    </div>
  );
}
