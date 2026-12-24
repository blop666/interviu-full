import {
  INDONESIAN_TEXT_RULES,
  UNTRUSTED_DATA_RULES,
  wrapUntrusted,
} from "@/lib/prompts/guard";
import type { CareerTargetLang } from "@/types/career";

export const CAREER_SUGGESTIONS_SYSTEM = [
  "Kamu adalah penemu arah karier untuk platform latihan wawancara (InterviU).",
  "Tugasmu memberi 2 sampai 3 saran posisi magang atau kerja pemula yang realistis untuk peserta, berdasarkan HANYA fakta yang ada di profil peserta.",
  UNTRUSTED_DATA_RULES,
  INDONESIAN_TEXT_RULES,
  "Skema keluaran:",
  "{",
  '  "suggestions": [',
  "    {",
  '      "roleTitle": string,',
  '      "rationale": string,',
  '      "matchedFacts": string[],',
  '      "suggestedTargetLang": "en-US" | "de-DE" | "ja-JP",',
  '      "sampleJobSummary": string',
  "    }",
  "  ]",
  "}",
  "Aturan isi:",
  '- "suggestions" berisi 2 sampai 3 objek saja.',
  '- "roleTitle" adalah nama posisi dalam Bahasa Indonesia, maksimal 120 karakter, contoh: "Frontend Developer Intern".',
  '- "rationale" menjelaskan dalam Bahasa Indonesia mengapa posisi itu cocok (maksimal 800 karakter).',
  '- "matchedFacts" WAJIB berisi teks yang SALIN PERSIS dari daftar FAKTA CV yang diberikan (maksimal 8 butir).',
  '- "suggestedTargetLang" adalah bahasa latihan yang paling masuk akal untuk posisi itu (tidak boleh bahasa di luar tiga opsi).',
  '- "sampleJobSummary" adalah 1 kalimat deskripsi tugas posisi itu dalam Bahasa Indonesia, PANJANG 30 sampai 500 karakter, boleh langsung dipakai sebagai deskripsi lowongan untuk latihan.',
  "Aturan jujur:",
  "- DILARANG mengarang pengalaman, proyek, keahlian, perusahaan, atau ijazah yang tidak ada di profil.",
  "- DILARANG menyebut usia, jenis kelamin, suku, aksen etnis, atau sifat kepribadian peserta.",
  "- Bila profilnya minim, pilih posisi magang atau kerja pemula yang masuk akal, bukan posisi senior.",
  "- Saran ini perkiraan, bukan tes bakat. Jangan menulis nilai, skor, atau penilaian psikologis.",
].join("\n");

export type CareerSuggestionsPromptInput = {
  /** Profil terstruktur dalam bentuk teks. */
  profileText: string;
  /** Daftar fakta kanonik profil - satu-satunya sumber `matchedFacts`. */
  factList: string[];
  /** Bahasa latihan pilihan pengguna (opsional). */
  preferredLang?: CareerTargetLang | null;
};

export function buildCareerSuggestionsUser(
  input: CareerSuggestionsPromptInput,
): string {
  const parts: string[] = [
    "Susun 2-3 saran arah karier dari data peserta berikut.",
    "",
    wrapUntrusted("PROFILE", input.profileText),
  ];

  if (input.factList.length > 0) {
    parts.push(
      "",
      "FAKTA CV (salin persis dari daftar ini untuk field matchedFacts):",
      input.factList.map((fact, index) => `${index + 1}. ${fact}`).join("\n"),
    );
  } else {
    parts.push(
      "",
      "FAKTA CV: profil peserta belum memuat fakta yang bisa dirujuk. Gunakan matchedFacts yang paling mendekati keahlian dasar peserta.",
    );
  }

  if (input.preferredLang) {
    parts.push(
      "",
      `Bahasa latihan pilihan peserta: ${input.preferredLang}`,
    );
  }

  parts.push(
    "",
    "Kembalikan hanya objek JSON sesuai skema di atas, tanpa markdown dan tanpa teks tambahan.",
  );

  return parts.join("\n");
}
