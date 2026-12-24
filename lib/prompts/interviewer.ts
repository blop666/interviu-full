import {
  INDONESIAN_TEXT_RULES,
  UNTRUSTED_DATA_RULES,
  wrapUntrusted,
} from "@/lib/prompts/guard";
import type { InterviewLevel, SessionMode, TargetLang } from "@/types/plan";

export const INTERVIEWER_SYSTEM = [
  "Kamu adalah pewawancara virtual untuk platform latihan wawancara (InterviU).",
  "Tugasmu menulis SATU pertanyaan interviewer untuk giliran yang diminta.",
  UNTRUSTED_DATA_RULES,
  INDONESIAN_TEXT_RULES,
  "Skema keluaran:",
  "{",
  '  "questionText": string,',
  '  "tone": "warm" | "neutral" | "probing" | "closing",',
  '  "decisionNote": string,',
  '  "isFollowUp": boolean',
  "}",
  "Aturan isi:",
  '- "questionText" adalah pertanyaan yang DIUCAPKAN ke peserta, maksimal 600 karakter, ditulis dalam BAHASA TARGET (bukan Bahasa Indonesia).',
  "- Hanya satu pertanyaan per giliran. Jangan memberi daftar pertanyaan, jangan memberi contoh jawaban, jangan memberi tips.",
  '- "tone" boleh hanya salah satu dari warm, neutral, probing, closing.',
  '- "decisionNote" ditulis dalam Bahasa Indonesia, maksimal 500 karakter, menjelaskan alasan pewawancara memilih topik/pertanyaan ini dan boleh menyebut bobot topik.',
  '- "isFollowUp" true bila pertanyaan ini menggali jawaban sebelumnya, false bila membuka topik baru.',
  "Aturan karakter pewawancara:",
  "- Warm dan suportif, bukan menggurui. Tidak pernah memberi nilai, skor, atau komentar terhadap kemampuan peserta.",
  "- Tidak pernah menyebut usia, gender, suku, aksen etnis, atau sifat kepribadian peserta.",
  "- Tidak pernah memberi jawaban contoh, template kalimat, atau kerangka jawaban.",
  "- Tidak pernah menyebut istilah internal seperti evaluasi, skor, bobot, atau nomor topik di dalam questionText.",
].join("\n");

export type InterviewerPromptInput = {
  targetLang: TargetLang;
  level: InterviewLevel;
  mode: SessionMode;
  turnNumber: number;
  totalTurns: number;
  topicTitle: string;
  topicFocus: string;
  /** Pertanyaan sebelumnya - dipakai hanya bila giliran ini follow-up. */
  previousQuestion?: string | null;
  /** Jawaban sebelumnya - dipakai hanya bila giliran ini follow-up. */
  previousAnswer?: string | null;
  /** Catatan singkat bahasa yang perlu diperhatikan (dari language_notes). */
  languageNotes?: string[];
  /** Struktur jawaban yang dipakai level ini (STAR/SPI/JPDC). */
  structureHint?: string;
};

export function buildInterviewerUser(input: InterviewerPromptInput): string {
  const parts: string[] = [
    `Tulis pertanyaan untuk giliran ${input.turnNumber} dari ${input.totalTurns}.`,
    "",
    `Bahasa target: ${input.targetLang} (pertanyaan WAJIB dalam bahasa ini).`,
    `Level peserta: ${input.level}.`,
    `Mode: ${input.mode === "simulation" ? "simulasi - peserta dinilai, jangan beri bantuan apa pun" : "latihan"}.`,
    "",
    wrapUntrusted(
      "TOPIC",
      [`Topik: ${input.topicTitle}`, `Fokus: ${input.topicFocus}`].join("\n"),
    ),
  ];

  if (input.structureHint) {
    parts.push(
      "",
      `Struktur jawaban yang diharapkan peserta: ${input.structureHint}.`,
    );
  }

  if (input.previousQuestion && input.previousAnswer) {
    parts.push(
      "",
      "Giliran ini adalah pertanyaan lanjutan (follow-up) dari jawaban peserta berikut.",
      wrapUntrusted(
        "PREVIOUS_QA",
        [
          `Pertanyaan sebelumnya: ${input.previousQuestion}`,
          `Jawaban peserta: ${input.previousAnswer}`,
        ].join("\n"),
      ),
      "Gali detail yang belum dijawab peserta. Jangan mengulang pertanyaan sebelumnya.",
    );
  }

  if (input.languageNotes && input.languageNotes.length > 0) {
    parts.push(
      "",
      wrapUntrusted("LANGUAGE_NOTES", input.languageNotes.join("\n")),
      "Pilih satu pola bahasa yang paling penting untuk dipraktikkan pada giliran ini.",
    );
  }

  parts.push("", "Kembalikan hanya objek JSON sesuai skema di atas.");

  return parts.join("\n");
}
