"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiRequest, USE_STUB_BE } from "@/lib/api-client";
import { queryKeys } from "@/lib/query-keys";
import type { PaginatedList } from "@/types/api";
import type { CreateDocumentPasteRequest, DocumentDTO } from "@/types/document";

let stubDocuments: DocumentDTO[] = [];

export function useDocuments(userId: string) {
  return useQuery({
    queryKey: queryKeys.documents(userId),
    enabled: Boolean(userId),
    staleTime: 60_000,
    queryFn: async () => {
      if (USE_STUB_BE) {
        return { items: stubDocuments, nextCursor: null } satisfies PaginatedList<DocumentDTO>;
      }
      return apiRequest<PaginatedList<DocumentDTO>>("/api/documents");
    },
  });
}

export function useUploadDocument(userId: string) {
  void userId;
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: { file: File; kind: "cv" | "supporting" }) => {
      if (USE_STUB_BE) {
        const ext = input.file.name.split(".").pop()?.toLowerCase();
        const sourceType = ext === "pdf" || ext === "docx" || ext === "txt" ? ext : "pdf";
        const created: DocumentDTO = {
          id: `doc-${Date.now()}`,
          kind: input.kind,
          title: input.file.name,
          sourceType,
          charCount: 1840,
          previewText:
            "Rani Putri — Siswi SMK Rekayasa Perangkat Lunak. Pengalaman PKL membangun dashboard React & TypeScript.",
          status: "extracted",
          sessionId: null,
          createdAt: new Date().toISOString(),
        };
        if (input.kind === "cv") {
          stubDocuments = [created, ...stubDocuments.filter((d) => d.kind !== "cv")];
        } else {
          stubDocuments = [...stubDocuments, created];
        }
        return created;
      }

      const formData = new FormData();
      formData.append("file", input.file);
      formData.append("kind", input.kind);
      return apiRequest<DocumentDTO>("/api/documents", {
        method: "POST",
        body: formData,
      });
    },
    onSuccess: (created) => {
      queryClient.setQueriesData<PaginatedList<DocumentDTO>>(
        { queryKey: ["documents"] },
        (current) => {
          const items = current?.items ?? [];
          const nextItems =
            created.kind === "cv"
              ? [created, ...items.filter((item) => item.kind !== "cv")]
              : [created, ...items];
          return { items: nextItems, nextCursor: current?.nextCursor ?? null };
        },
      );
      queryClient.invalidateQueries({ queryKey: ["documents"] });
    },
  });
}

export function usePasteDocument(userId: string) {
  void userId;
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: CreateDocumentPasteRequest) => {
      if (USE_STUB_BE) {
        const created: DocumentDTO = {
          id: `doc-${Date.now()}`,
          kind: payload.kind,
          title: payload.title?.trim() || "CV Tempel",
          sourceType: "paste",
          charCount: payload.rawText.trim().length,
          previewText: payload.rawText.trim().slice(0, 140),
          status: "extracted",
          sessionId: payload.sessionId ?? null,
          createdAt: new Date().toISOString(),
        };
        if (payload.kind === "cv") {
          stubDocuments = [created, ...stubDocuments.filter((d) => d.kind !== "cv")];
        } else {
          stubDocuments = [...stubDocuments, created];
        }
        return created;
      }

      return apiRequest<DocumentDTO>("/api/documents", {
        method: "POST",
        body: JSON.stringify(payload),
      });
    },
    onSuccess: (created) => {
      queryClient.setQueriesData<PaginatedList<DocumentDTO>>(
        { queryKey: ["documents"] },
        (current) => {
          const items = current?.items ?? [];
          const nextItems =
            created.kind === "cv"
              ? [created, ...items.filter((item) => item.kind !== "cv")]
              : [created, ...items];
          return { items: nextItems, nextCursor: current?.nextCursor ?? null };
        },
      );
      queryClient.invalidateQueries({ queryKey: ["documents"] });
    },
  });
}

export function useDeleteDocument(userId: string) {
  void userId;
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (documentId: string) => {
      if (USE_STUB_BE) {
        stubDocuments = stubDocuments.filter((d) => d.id !== documentId);
        return { deleted: true, id: documentId };
      }
      return apiRequest<{ deleted: boolean; id: string }>(`/api/documents/${documentId}`, {
        method: "DELETE",
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["documents"] });
    },
  });
}
