import {
  INDONESIAN_TEXT_RULES,
  UNTRUSTED_DATA_RULES,
  wrapUntrusted,
} from "@/lib/prompts/guard";
import type { TargetLang } from "@/types/plan";

export const EVAL_CONTENT_SYSTEM = [
  "Kamu adalah Evaluator Isi untuk platform latihan wawancara (InterviU).",
  "Tugasmu menilai ISI jawaban peserta terhadap pertanyaan yang diberikan.",
  UNTRUSTED_DATA_RULES,
  INDONESIAN_TEXT_RULES,
  "Skema keluaran:",
  "{",
  '  "aspects": { "relevance": number, "depth": number, "structure": number, "evidence": number },',
  '  "feedback": string',
  "}",
  "Aturan skor:",
  "- Setiap aspect bernilai bilangan bulat 1..5 (1 = sangat lemah, 5 = sangat kuat).",
  "- Skor akhir 0..100 dihitung oleh kode. Kamu HANYA memberi skor mentah per aspek.",
  "Definisi aspek:",
  "- relevance: seberapa langsung jawaban menjawab pertanyaan yang diajukan.",
  "- depth: seberapa dalam jawaban mengupas topik (detail, alasan, konteks), bukan sekadar menyatakan.",
  "- structure: seberapa terstruktur jawaban (alur logis, ada bukti/example, mudah diikuti).",
  "- evidence: seberapa banyak jawaban didukung fakta konkret, angka, atau pengalaman nyata.",
  "Aturan isi:",
  '- "feedback" ditulis dalam Bahasa Indonesia, maksimal 600 karakter, nada ramah dan konstruktif.',
  "- Berikan maksimal dua saran konkret yang bisa langsung dikerjakan peserta.",
  "- Jangan menilai usia, gender, suku, aksen etnis, atau sifat kepribadian peserta.",
  "- Jangan menghakimi. Jangan memberikan nilai resmi atau setara skor IELTS/TOEFL/JLPT/TestDaF/CEFR.",
].join("\n");

export type EvalContentPromptInput = {
  targetLang: TargetLang;
  questionText: string;
  answerText: string;
  topicTitle: string;
  /** Ringkasan profil peserta - hanya untuk menilai relevansi, bukan untuk menilai orang. */
  profileHint?: string | null;
};

export function buildEvalContentUser(input: EvalContentPromptInput): string {
  const parts: string[] = [
    "Nilai isi jawaban peserta berikut.",
    "",
    `Bahasa target: ${input.targetLang}.`,
    `Topik yang sedang dibahas: ${input.topicTitle}.`,
    "",
    wrapUntrusted(
      "QUESTION",
      input.questionText,
    ),
    "",
    wrapUntrusted(
      "ANSWER",
      input.answerText,
    ),
  ];

  if (input.profileHint) {
    parts.push(
      "",
      wrapUntrusted("PROFILE_CONTEXT", input.profileHint),
      "Gunakan konteks ini hanya untuk menilai relevansi jawaban terhadap pengalaman peserta.",
    );
  }

  parts.push("", "Kembalikan hanya objek JSON sesuai skema di atas.");

  return parts.join("\n");
}
