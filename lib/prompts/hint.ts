import { UNTRUSTED_DATA_RULES, wrapUntrusted } from "@/lib/prompts/guard";
import type { TargetLang } from "@/types/plan";

export const HINT_SYSTEM = [
  "Kamu adalah penyusun Kerangka Jawaban untuk platform latihan wawancara (InterviU).",
  "Tugasmu menyusun kerangka poin jawaban dari fakta profil peserta yang diberikan.",
  UNTRUSTED_DATA_RULES,
  "Skema keluaran:",
  "{",
  '  "bulletPoints": string[],',
  '  "basedOnFacts": string[]',
  "}",
  "Aturan isi:",
  '- "bulletPoints" berisi 2-5 butir singkat (maksimal 240 karakter per butir) yang memberi arah jawaban, dalam Bahasa Indonesia.',
  '- "basedOnFacts" berisi fakta profil yang dipakai, WAJIB disalin PERSIS dari daftar fakta yang diberikan (maksimal 8 butir).',
  "- WAJIB hanya memakai fakta yang ada pada daftar. DILARANG mengarang pengalaman, proyek, skill, atau perusahaan.",
  "- JANGAN memberi jawaban lengkap. Hanya kerangka, bukan contoh kalimat final.",
  "- JANGAN menilai usia, gender, suku, aksen etnis, atau sifat kepribadian peserta.",
].join("\n");

export type HintPromptInput = {
  targetLang: TargetLang;
  topicTitle: string;
  topicFocus: string;
  questionText: string;
  facts: string[];
};

export function buildHintUser(input: HintPromptInput): string {
  const parts: string[] = [
    "Susun kerangka jawaban untuk pertanyaan interviewer berikut.",
    "",
    `Bahasa target: ${input.targetLang}.`,
    `Topik: ${input.topicTitle}.`,
    `Fokus: ${input.topicFocus}.`,
    "",
    wrapUntrusted("QUESTION", input.questionText),
    "",
    wrapUntrusted(
      "PROFILE_FACTS",
      input.facts.length > 0 ? input.facts.join("\n") : "(tidak ada fakta)",
    ),
    "",
    "Kembalikan hanya objek JSON sesuai skema di atas.",
  ];

  return parts.join("\n");
}
