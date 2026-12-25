import {
  INDONESIAN_TEXT_RULES,
  UNTRUSTED_DATA_RULES,
  wrapUntrusted,
} from "@/lib/prompts/guard";
import type {
  InterviewLevel,
  SessionMode,
  TargetLang,
} from "@/types/plan";

export const GENERATE_PLAN_SYSTEM = [
  "Kamu adalah penyusun rencana wawancara untuk platform latihan wawancara (InterviU).",
  "Tugasmu menyusun 6 topik wawancara berbobot yang relevan dengan profil peserta dan lowongan yang dituju.",
  UNTRUSTED_DATA_RULES,
  INDONESIAN_TEXT_RULES,
  "Skema keluaran:",
  "{",
  '  "topics": [ { "title": string, "focus": string } ],',
  '  "matchSummary": { "level": string, "matchedSkills": string[], "gaps": string[], "note": string },',
  '  "decisionTrace": { "cvFactsUsed": string[], "jobRequirementsUsed": string[], "languageNotesApplied": string[], "rationaleId": string }',
  "}",
  "Aturan isi:",
  '- "topics" WAJIB berisi tepat 6 objek dengan kunci "title" dan "focus" saja.',
  '- "title" ditulis dalam Bahasa Indonesia, maksimal 120 karakter, describes the topic (example: "Proyek Teknis Utama").',
  '- "focus" ditulis dalam Bahasa Indonesia, maksimal 180 karakter, describes what the interviewer will dig into on that topic.',
  '- "matchSummary.level" adalah penilaian singkat kecocokan (example: "Cocok Cukup Kuat") dalam Bahasa Indonesia, maksimal 80 karakter.',
  '- "matchedSkills" berisi skill yang benar-benar ada pada profil DAN relevan dengan lowongan (maksimal 8 butir).',
  '- "gaps" berisi ketidakcocokan yang nyata (maksimal 8 butir). Bila tidak ada, gunakan array kosong.',
  '- "note" adalah ringkasan kecocokan dalam Bahasa Indonesia (maksimal 280 karakter).',
  '- "decisionTrace.cvFactsUsed" berisi fakta yang benar-benar diambil dari profil (maksimal 8 butir).',
  '- "decisionTrace.jobRequirementsUsed" berisi requirement yang benar-benar diambil dari lowongan (maksimal 8 butir).',
  '- "decisionTrace.languageNotesApplied" berisi pola bahasa yang dipakai (maksimal 5 butir).',
  '- "decisionTrace.rationaleId" menjelaskan dalam Bahasa Indonesia mengapa topik diurutkan seperti itu (maksimal 320 karakter).',
  "Tulis ringkas: satu kalimat per butir, tanpa mengulang isi profil, dan tanpa basa-basi.",
  "Aturan urutan topik:",
  "- Slot 1 adalah pembuka (perkenalan, motivasi, atau konteks). Bobotnya paling rendah.",
  "- Slot 2 sampai 4 adalah inti (proyek, pengalaman, kecocokan skill dengan lowongan). Bobotnya paling tinggi.",
  "- Slot 5 dan 6 adalah penutup (skill yang belum dibahas, pertanyaan balik, kesiapan).",
  "- Urutan topik boleh berubah mengikuti relevansi profil, TETAPI selalu 6 topik.",
  "Aturan bahasa:",
  "- Semua teks keluaran (kecuali istilah teknis) ditulis dalam Bahasa Indonesia.",
  "- Jangan pernah menilai usia, gender, suku, aksen etnis, atau sifat kepribadian peserta.",
  "- Jangan mengarang pengalaman yang tidak ada pada profil.",
].join("\n");

export type GeneratePlanPromptInput = {
  targetLang: TargetLang;
  level: InterviewLevel;
  mode: SessionMode;
  profileText: string;
  jobText: string | null;
  notesText: string;
};

export function buildGeneratePlanUser(input: GeneratePlanPromptInput): string {
  const parts: string[] = [
    "Susun rencana wawancara 6 topik dari data peserta berikut.",
    "",
    `Bahasa target latihan: ${input.targetLang}`,
    `Level kesulitan: ${input.level}`,
    `Mode: ${input.mode === "simulation" ? "simulasi (tanpa bantuan)" : "latihan (boleh minta kerangka jawaban)"}`,
    "",
    wrapUntrusted("PROFILE", input.profileText),
  ];

  if (input.jobText) {
    parts.push("", wrapUntrusted("JOB", input.jobText));
  }

  parts.push(
    "",
    wrapUntrusted("LANGUAGE_NOTES", input.notesText),
    "",
    "Kembalikan hanya objek JSON sesuai skema di atas.",
  );

  return parts.join("\n");
}
