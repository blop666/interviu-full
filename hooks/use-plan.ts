"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiRequest, USE_STUB_BE } from "@/lib/api-client";
import { queryKeys } from "@/lib/query-keys";
import type {
  BriefingDTO,
  EtiquetteTipDTO,
  PracticeLevel,
  SessionPlanDTO,
  SessionSummaryDTO,
} from "@/types/plan";
import type { InterviewMode, TargetLang } from "@/types/profile";

const BRIEFING_TIPS: Record<TargetLang, { tips: string[]; opening: string }> = {
  "en-US": {
    tips: [
      "Gunakan struktur STAR (Situation, Task, Action, Result) saat menjawab pertanyaan proyek.",
      "Mulai dengan kalimat pembuka yang ringkas sebelum masuk ke detail teknis.",
      "Jaga nada suara ramah dan profesional; hindari jawaban satu kata.",
    ],
    opening: "Hello! Thank you for having me today. I am excited to share my experience.",
  },
  "de-DE": {
    tips: [
      "Selalu gunakan sapaan formal 'Sie' dan 'Ihnen' (hindari 'du' kecuali diminta).",
      "Jawab secara terstruktur, langsung ke inti, dan jujur tentang pengalaman Anda.",
      "Siapkan satu kalimat penutup sopan untuk mengucapkan terima kasih.",
    ],
    opening: "Guten Tag! Vielen Dank für die Einladung zu diesem Gespräch.",
  },
  "ja-JP": {
    tips: [
      "Gunakan bentuk sopan (desu/masu) atau keigo dasar secara konsisten.",
      "Awali jawaban penting dengan kesimpulan singkat terlebih dahulu.",
      "Sampaikan motivasi belajar dan kerja sama tim dengan rendah hati.",
    ],
    opening: "本日はお時間をいただき、ありがとうございます。よろしくお願いいたします。",
  },
};

/**
 * Fixture etiket untuk mode stub.
 *
 * BE mengirim `EtiquetteTipDTO[]` (objek: id, title, body, contoh).
 * Fixture lokal harus persis mengikuti DTO yang sama (00_CODEBASE.md §3.2
 * aturan 4) supaya perpindahan ke API live tidak mengubah render.
 */
function toEtiquetteTips(tips: string[]): EtiquetteTipDTO[] {
  return tips.map((body, index) => ({
    id: `tip-${index + 1}`,
    title: `Etiket ${index + 1}`,
    body,
  }));
}

let stubPlan: SessionPlanDTO = {
  sessionId: "stub-session-001",
  targetLang: "en-US",
  level: "intermediate",
  mode: "practice",
  matchSummary: {
    level: "Cocok Cukup Kuat",
    matchedSkills: ["React", "TypeScript"],
    gaps: ["Pengalaman testing otomatis"],
    note: "Fokus wawancara akan menggali proyek React dan kolaborasi PKL Anda.",
  },
  topics: [
    { index: 1, title: "Perkenalan & Motivasi", weight: 0.1, focus: "Latar belakang SMK" },
    { index: 2, title: "Proyek Teknis Utama", weight: 0.2, focus: "Komponen React" },
    { index: 3, title: "Pemecahan Masalah", weight: 0.2, focus: "Debugging UI" },
    { index: 4, title: "Kolaborasi Tim", weight: 0.2, focus: "Kerja tim PKL" },
    { index: 5, title: "Adaptasi & Belajar", weight: 0.15, focus: "Teknologi baru" },
    { index: 6, title: "Pertanyaan Penutup", weight: 0.15, focus: "Kesiapan magang" },
  ],
  decisionTrace: {
    cvFactsUsed: ["PKL PT Contoh Digital", "Skill React & TypeScript"],
    jobRequirementsUsed: ["Dasar React dan TypeScript"],
    languageNotesApplied: ["Penggunaan past tense saat cerita pengalaman"],
    rationaleId:
      "Topik 2 dan 3 diberi bobot 20% karena lowongan menekankan praktik langsung React.",
  },
};

export function useCreateSession(userId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: {
      profileId: string;
      jobPostingId?: string | null;
      targetLang: TargetLang;
      level: PracticeLevel;
      mode: InterviewMode;
    }) => {
      if (USE_STUB_BE) {
        return {
          id: "stub-session-001",
          status: "draft",
          targetLang: input.targetLang,
          level: input.level,
          mode: input.mode,
          currentTurn: 0,
          createdAt: new Date().toISOString(),
        } satisfies SessionSummaryDTO;
      }
      return apiRequest<SessionSummaryDTO>("/api/sessions", {
        method: "POST",
        body: JSON.stringify(input),
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.quota(userId) });
    },
  });
}

export function useGeneratePlan(sessionId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: {
      /**
       * Id sesi tujuan.
       *
       * Boleh diisi saat pemanggilan (wajib, kalau sesi dibuat barusan).
       * Kalau kosong, memakai id yang fungsi ini terima - dipakai kalau
       * pemanggil sudah tahu id sesi sejak awal.
       *
       * Kenapa opsional: `useGeneratePlan(sessionId)` mengikat id pada
       * saat hook dipanggil. Kalau sesi baru dibuat di dalam handler
       * tombol, id itu belum ada saat hook dipanggil - sehingga
       * permintaan dikirim ke id yang salah (bug: rencana gagal 500).
       */
      sessionId?: string;
      targetLang: TargetLang;
      level: PracticeLevel;
      mode: InterviewMode;
    }) => {
      const targetSessionId = input.sessionId ?? sessionId;

      if (USE_STUB_BE) {
        stubPlan = {
          ...stubPlan,
          targetLang: input.targetLang,
          level: input.level,
          mode: input.mode,
          sessionId: targetSessionId,
        };
        return stubPlan;
      }
      return apiRequest<SessionPlanDTO>(
        `/api/sessions/${targetSessionId}/plan`,
        {
          method: "POST",
          body: JSON.stringify({
            targetLang: input.targetLang,
            level: input.level,
            mode: input.mode,
          }),
        },
      );
    },
    onSuccess: (data, variables) => {
      queryClient.setQueryData(
        queryKeys.session(variables.sessionId ?? sessionId),
        data,
      );
    },
  });
}

export function useBriefing(sessionId: string) {
  return useQuery({
    queryKey: queryKeys.briefing(sessionId),
    enabled: Boolean(sessionId),
    staleTime: 60_000,
    queryFn: async () => {
      if (USE_STUB_BE) {
        const lang = stubPlan.targetLang;
        const info = BRIEFING_TIPS[lang];
        return {
          sessionId,
          targetLang: lang,
          level: stubPlan.level,
          mode: stubPlan.mode,
          plan: stubPlan,
          etiquetteTips: toEtiquetteTips(info.tips),
          openingPhraseExample: info.opening,
          closingPhraseExample: info.opening,
          structureHint: "STAR",
          interviewerTone: "warm",
          expectedAnswerSeconds: { min: 60, max: 120 },
        } satisfies BriefingDTO;
      }
      return apiRequest<BriefingDTO>(`/api/sessions/${sessionId}/briefing`);
    },
  });
}
