export type DocumentKindDto = "cv" | "supporting";
export type DocumentSourceTypeDto = "pdf" | "docx" | "txt" | "paste";
export type DocumentStatusDto = "uploaded" | "extracting" | "extracted" | "failed";

export type DocumentDTO = {
  id: string;
  kind: DocumentKindDto;
  title: string;
  sourceType: DocumentSourceTypeDto;
  charCount: number;
  previewText: string;
  status: DocumentStatusDto;
  sessionId: string | null;
  createdAt: string;
};

export type DocumentListResponse = {
  items: DocumentDTO[];
  nextCursor: string | null;
};

/** Permintaan tempel teks CV / dokumen tambahan (API-DOC-001). */
export type CreateDocumentPasteRequest = {
  kind: DocumentKindDto;
  title?: string;
  rawText: string;
  sessionId?: string;
};
