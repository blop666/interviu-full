/**
 * Shared vocabulary for the AI activity UI.
 *
 * These are operational messages only. They describe the known application
 * stage and never expose hidden model reasoning or change evaluation rules.
 */

export type AiTraceContext =
  | "cv-upload"
  | "profile-extraction"
  | "job-analysis"
  | "session-plan"
  | "interview-prep"
  | "answer-analysis"
  | "report"
  | "career";

export type AiTraceVariant =
  | "tracker"
  | "drive"
  | "orbit"
  | "reasoning"
  | "agent"
  | "plan"
  | "dots";

/** Spectrum-inspired block selected for each product context. */
export const AI_TRACE_MATRIX: Record<
  AiTraceContext,
  { variant: AiTraceVariant; label: string }
> = {
  "cv-upload": { variant: "drive", label: "Menyiapkan CV" },
  "profile-extraction": { variant: "reasoning", label: "Menyusun profil" },
  "job-analysis": { variant: "agent", label: "Membaca lowongan" },
  "session-plan": { variant: "plan", label: "Menyusun rencana" },
  "interview-prep": { variant: "tracker", label: "Menyiapkan sesi" },
  "answer-analysis": { variant: "agent", label: "Menganalisis jawaban" },
  report: { variant: "tracker", label: "Menyusun laporan" },
  career: { variant: "orbit", label: "Mencari arah karier" },
};

export function traceDetail(
  context: AiTraceContext,
  facts: Record<string, string | number | undefined> = {},
): string {
  switch (context) {
    case "cv-upload":
      return facts.input === "paste"
        ? "Membaca teks CV yang ditempel dan menyiapkan profil..."
        : "Memvalidasi format berkas lalu mengekstrak teks CV...";
    case "profile-extraction":
      return `Menyusun profil dari ${facts.characters ?? "isi CV"} karakter${facts.skills ? ` dan ${facts.skills} keahlian` : ""}...`;
    case "job-analysis":
      return facts.input === "url"
        ? "Mengambil halaman lowongan publik dan mengenali persyaratannya..."
        : "Membaca deskripsi lowongan yang ditempel dan mengenali persyaratannya...";
    case "session-plan":
      return `Mencocokkan profil dengan konteks ${facts.language ?? "wawancara"} untuk ${facts.topics ?? 6} topik...`;
    case "interview-prep":
      return "Memuat konteks profil dan menyiapkan pertanyaan pertama...";
    case "answer-analysis":
      return "Memproses transkrip jawaban dan menyiapkan giliran berikutnya...";
    case "report":
      return `Memverifikasi evaluasi dari ${facts.answers ?? "jawaban"} jawaban sebelum laporan tampil...`;
    case "career":
      return `Mencocokkan ${facts.skills ?? "keahlian CV"} dengan posisi pemula yang relevan...`;
  }
}
