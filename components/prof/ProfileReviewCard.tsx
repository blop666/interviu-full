"use client";

import { useState } from "react";
import { Button, Card, Input, Label, Tag, TagGroup, TextArea, TextField } from "@heroui/react";
import { Check, Plus, WarningTriangle } from "iconoir-react";
import { useUpdateProfile } from "@/hooks/use-profile";
import type { ProfileDTO } from "@/types/profile";
import { ApprovalCard, InsightCard } from "@/components/ui/spectrum-ai";

interface ProfileReviewCardProps {
  userId: string;
  profile: ProfileDTO;
  onConfirmed?: () => void;
}

export function ProfileReviewCard({
  userId,
  profile,
  onConfirmed,
}: ProfileReviewCardProps) {
  // headline & summary nullable di kontrak BE (profil baru hasil ekstraksi
  // bisa belum terisi) -> dinormalisasi ke string kosong saat form.
  const [headline, setHeadline] = useState(profile.headline ?? "");
  const [summary, setSummary] = useState(profile.summary ?? "");
  const [skills, setSkills] = useState<string[]>(profile.skills);
  const [newSkill, setNewSkill] = useState("");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const updateProfile = useUpdateProfile(userId);

  const handleAddSkill = () => {
    const trimmed = newSkill.trim();
    if (!trimmed) return;
    if (skills.length >= 40) {
      setErrorMsg("Maksimal 40 keahlian.");
      return;
    }
    if (!skills.includes(trimmed)) {
      setSkills((prev) => [...prev, trimmed]);
    }
    setNewSkill("");
    setErrorMsg(null);
  };

  const handleConfirm = async () => {
    setErrorMsg(null);
    if (headline.trim().length > 140) {
      setErrorMsg("Judul profil maksimal 140 karakter.");
      return;
    }
    if (summary.trim().length > 1000) {
      setErrorMsg("Ringkasan maksimal 1.000 karakter.");
      return;
    }
    try {
      await updateProfile.mutateAsync({
        headline: headline.trim(),
        summary: summary.trim(),
        skills,
        isConfirmed: true,
      });
      onConfirmed?.();
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Gagal menyimpan konfirmasi profil."
      );
    }
  };

  return (
    <Card className="card-flat motion-safe:animate-[interviu-ai-enter_420ms_cubic-bezier(.23,1,.32,1)_both] p-5 sm:p-6">
      <div className="mb-4 flex flex-wrap items-start justify-between gap-2">
        <div>
          <h2 className="font-serif-display text-xl text-[var(--color-on-surface)]">
            Profil Hasil Ekstraksi CV
          </h2>
          <p className="mt-1 text-xs text-[var(--color-secondary)]">
            Pastikan seluruh fakta sesuai CV Anda. AI tidak akan mengarang pengalaman di luar ini.
          </p>
        </div>
        <span
          className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium ${
            profile.isConfirmed
              ? "border-emerald-200 bg-emerald-50 text-emerald-800"
              : "border-amber-200 bg-amber-50 text-amber-800"
          }`}
        >
          <Check className="h-3.5 w-3.5" aria-hidden="true" />
          {profile.isConfirmed ? "Terkonfirmasi" : "Perlu Konfirmasi"}
        </span>
      </div>

      {errorMsg && (
          <div
            role="alert"
            className="mb-4 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-700 motion-safe:animate-[interviu-ai-enter_320ms_cubic-bezier(.23,1,.32,1)_both]"
        >
          <WarningTriangle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      <form onSubmit={(e) => { e.preventDefault(); void handleConfirm(); }} className="space-y-4">
        <TextField>
          <Label className="text-xs font-medium text-[var(--color-on-surface)]">
            Judul / Status Saat Ini
          </Label>
          <Input
            type="text"
            value={headline}
            onChange={(e) => setHeadline(e.target.value)}
            maxLength={140}
            className="mt-1 w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2 text-sm"
          />
        </TextField>

        <TextField>
          <Label className="text-xs font-medium text-[var(--color-on-surface)]">
            Ringkasan Profil
          </Label>
          <TextArea
            rows={3}
            value={summary}
            onChange={(e) => setSummary(e.target.value)}
            maxLength={1000}
            className="mt-1 w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-3 text-sm"
          />
        </TextField>

        <div>
          <TagGroup
            aria-label="Daftar keahlian"
            onRemove={(keys) => {
              const removed = new Set(Array.from(keys).map(String));
              setSkills((prev) => prev.filter((s) => !removed.has(s)));
            }}
          >
            <Label className="text-xs font-medium text-[var(--color-on-surface)]">
              Keahlian ({skills.length}/40)
            </Label>
            <TagGroup.List className="mt-2 flex flex-wrap gap-2">
              {skills.map((skill) => (
                <Tag
                  key={skill}
                  id={skill}
                  textValue={skill}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[var(--color-border)] bg-[var(--color-surface-mist)] px-3 py-1 text-xs font-medium text-[var(--color-on-surface)] transition-[background-color,border-color,transform] duration-200 hover:-translate-y-0.5 hover:border-[var(--color-primary)] hover:bg-[var(--color-surface-tint)]"
                >
                  <span>{skill}</span>
                  <Tag.RemoveButton aria-label={`Hapus keahlian ${skill}`} />
                </Tag>
              ))}
            </TagGroup.List>
          </TagGroup>

          <div className="mt-2.5 flex gap-2">
            <Input
              type="text"
              value={newSkill}
              onChange={(e) => setNewSkill(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  handleAddSkill();
                }
              }}
              placeholder="Tambah keahlian baru..."
              className="min-w-0 flex-1 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2 text-sm"
            />
            <Button
              type="button"
              variant="outline"
              onPress={handleAddSkill}
              className="min-h-[40px] shrink-0 rounded-full border-[var(--color-border)] px-4 text-xs"
            >
              <Plus className="h-4 w-4" />
              Tambah
            </Button>
          </div>
        </div>

        {profile.experiences.length > 0 && (
              <div className="space-y-2 rounded-xl bg-[var(--color-surface-mist)]/40 p-3.5 motion-safe:animate-[interviu-ai-enter_360ms_cubic-bezier(.23,1,.32,1)_both]">
            <p className="text-xs font-semibold text-[var(--color-on-surface)]">
              Pengalaman &amp; Proyek Terdeteksi
            </p>
            <ul className="space-y-1.5 text-xs text-[var(--color-secondary)]">
              {profile.experiences.map((exp, idx) => (
                <li key={`${exp.role}-${idx}`}>
                  <strong className="text-[var(--color-on-surface)]">{exp.role}</strong> ·{" "}
                  {exp.organization} ({exp.period})
                </li>
              ))}
            </ul>
          </div>
        )}

        {!profile.isConfirmed ? (
          <ApprovalCard
            isPending={updateProfile.isPending}
            onConfirm={() => void handleConfirm()}
          />
        ) : (
          <InsightCard
            eyebrow="Profil terverifikasi"
            title="Konteks wawancara siap digunakan"
            body="Kamu masih dapat meninjau isi profil ini sebelum membuka kembali rencana wawancara."
            tone="positive"
          />
        )}
      </form>
    </Card>
  );
}
