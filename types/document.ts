export type DocumentKind = "cv" | "supporting";
export type DocumentSourceType = "pdf" | "docx" | "txt" | "paste";

export interface DocumentDTO {
  id: string;
  kind: DocumentKind;
  title: string;
  sourceType: DocumentSourceType;
  charCount: number;
  previewText: string;
  status: "extracted" | "failed";
  createdAt: string;
}

export interface CreateDocumentPasteRequest {
  kind: DocumentKind;
  title?: string;
  rawText: string;
  sessionId?: string;
}
