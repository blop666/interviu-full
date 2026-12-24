"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiRequest, USE_STUB_BE } from "@/lib/api-client";
import { queryKeys } from "@/lib/query-keys";
import type { PaginatedList } from "@/types/api";
import type { LanguageNoteDTO, TargetLang } from "@/types/profile";

let stubNotes: LanguageNoteDTO[] = [
  {
    id: "note-001",
    targetLang: "en-US",
    category: "grammar",
    pattern: "Penggunaan past tense saat menceritakan pengalaman selesai",
    explanationId: "Gunakan verb-2 (worked, built) untuk kejadian lampau saat PKL.",
    frequency: 3,
    isActive: true,
    lastSeenAt: new Date().toISOString(),
    createdAt: new Date().toISOString(),
  },
  {
    id: "note-002",
    targetLang: "de-DE",
    category: "register",
    pattern: "Konsistensi sapaan formal Sie",
    explanationId: "Dalam wawancara kerja Jerman, gunakan Sie dan bukan du kecuali diminta.",
    frequency: 2,
    isActive: true,
    lastSeenAt: new Date().toISOString(),
    createdAt: new Date().toISOString(),
  },
];

export function useLanguageNotes(userId: string, targetLang?: TargetLang) {
  return useQuery({
    queryKey: queryKeys.languageNotes(userId, targetLang),
    enabled: Boolean(userId),
    staleTime: 60_000,
    queryFn: async () => {
      if (USE_STUB_BE) {
        const filtered = targetLang
          ? stubNotes.filter((n) => n.targetLang === targetLang)
          : stubNotes;
        return { items: filtered, nextCursor: null } satisfies PaginatedList<LanguageNoteDTO>;
      }
      const qs = targetLang ? `?targetLang=${encodeURIComponent(targetLang)}` : "";
      return apiRequest<PaginatedList<LanguageNoteDTO>>(`/api/language-notes${qs}`);
    },
  });
}

export function useUpdateLanguageNote(userId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: {
      noteId: string;
      pattern?: string;
      explanationId?: string;
      isActive?: boolean;
    }) => {
      if (USE_STUB_BE) {
        stubNotes = stubNotes.map((n) =>
          n.id === input.noteId ? { ...n, ...input } : n
        );
        return stubNotes.find((n) => n.id === input.noteId)!;
      }
      const { noteId, ...body } = input;
      return apiRequest<LanguageNoteDTO>(`/api/language-notes/${noteId}`, {
        method: "PATCH",
        body: JSON.stringify(body),
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["language-notes", userId] });
    },
  });
}

export function useDeleteLanguageNote(userId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (noteId: string) => {
      if (USE_STUB_BE) {
        stubNotes = stubNotes.filter((n) => n.id !== noteId);
        return { deleted: true, id: noteId };
      }
      return apiRequest<{ deleted: boolean; id: string }>(`/api/language-notes/${noteId}`, {
        method: "DELETE",
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["language-notes", userId] });
    },
  });
}
