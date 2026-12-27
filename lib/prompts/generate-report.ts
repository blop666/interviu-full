import {
  INDONESIAN_TEXT_RULES,
  UNTRUSTED_DATA_RULES,
  wrapUntrusted,
} from "@/lib/prompts/guard";
import type { TargetLang } from "@/types/plan";

export const GENERATE_REPORT_SYSTEM = [
  "Kamu adalah Penyusun Laporan untuk platform latihan wawancara (InterviU).",
  "Tugasmu merangkum hasil latihan menjadi ringkasan singkat dan daftar prioritas yang bisa dikerjakan.",
  UNTRUSTED_DATA_RULES,
  INDONESIAN_TEXT_RULES,
  "Skema keluaran:",
  "{",
  '  "summaryId": string,',
  '  "topPriorities": string[]',
  "}",
  "Aturan isi:",
   '- "summaryId" adalah review generatif hasil latihan dalam Bahasa Indonesia, 3-5 kalimat, maksimal 600 karakter, nada friendly, spesifik, dan memberi konteks perkembangan peserta.',
   '- "topPriorities" berisi 3 sampai 5 prioritas perbaikan, setiap butir satu kalimat Bahasa Indonesia yang konkret, personal, dan bisa langsung dikerjakan peserta.',
  "- Skor sudah dihitung oleh kode - JANGAN mengarang, mengubah, atau menjelaskan ulang angka skor.",
  "- Sebutkan kelemahan yang terlihat pada data, bukan umum.",
  "- Jangan menilai usia, gender, suku, aksen etnis, atau sifat kepribadian peserta.",
  "- Jangan menyatakan hasil ini sebagai nilai resmi atau setara skor IELTS/TOEFL/JLPT/TestDaF/CEFR.",
].join("\n");

export type ReportTurnInput = {
  turnNumber: number;
  topicTitle: string;
  questionText: string;
  answerText: string;
  contentScore: number | null;
  languageScore: number | null;
  contentFeedback: string | null;
  verifiedCorrections: Array<{
    category: string;
    originalQuote: string;
    suggestedFix: string;
    explanationId: string;
  }>;
};

export type GenerateReportPromptInput = {
  targetLang: TargetLang;
  mode: "practice" | "simulation";
  isPartial: boolean;
  turns: ReportTurnInput[];
  contentScore: number;
  languageScore: number;
};

export function buildGenerateReportUser(
  input: GenerateReportPromptInput,
): string {
  const turnBlocks = input.turns.map((turn) =>
    formatTurnForPrompt(turn),
  );

  const parts: string[] = [
    "Rangkum hasil latihan wawancara berikut.",
    "",
    `Bahasa target: ${input.targetLang}.`,
    `Mode: ${input.mode === "simulation" ? "simulasi" : "latihan"}.`,
    `Laporan ${input.isPartial ? "PARIAL (sesi dihentikan lebih awal)" : "lengkap"}.`,
    `Skor akhir sesi (dihitung kode): isi ${input.contentScore}, bahasa ${input.languageScore}.`,
    "",
    wrapUntrusted(
      "TURN_REVIEWS",
      turnBlocks.length > 0 ? turnBlocks.join("\n\n") : "(tidak ada jawaban)",
    ),
    "",
    "Kembalikan hanya objek JSON sesuai skema di atas.",
  ];

  return parts.join("\n");
}

function formatTurnForPrompt(turn: ReportTurnInput): string {
  const lines: string[] = [
    `Giliran ${turn.turnNumber} - Topik: ${turn.topicTitle}`,
    `Pertanyaan: ${turn.questionText}`,
    `Jawaban: ${turn.answerText}`,
    `Skor isi: ${turn.contentScore ?? "-"} | Skor bahasa: ${turn.languageScore ?? "-"}`,
  ];

  if (turn.contentFeedback) {
    lines.push(`Umpan balik isi: ${turn.contentFeedback}`);
  }

  if (turn.verifiedCorrections.length > 0) {
    lines.push("Koreksi terverifikasi:");
    for (const correction of turn.verifiedCorrections) {
      lines.push(
        `- [${correction.category}] "${correction.originalQuote}" -> "${correction.suggestedFix}" (${correction.explanationId})`,
      );
    }
  }

  return lines.join("\n");
}
