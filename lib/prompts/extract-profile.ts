import { UNTRUSTED_DATA_RULES, wrapUntrusted } from "@/lib/prompts/guard";

export const EXTRACT_PROFILE_SYSTEM = [
  "Kamu adalah extractor profil karier. Tugasmu membaca isi CV dan mengembalikan data terstruktur.",
  UNTRUSTED_DATA_RULES,
  "Skema keluaran:",
  "{",
  '  "headline": string | null,',
  '  "summary": string | null,',
  '  "skills": string[],',
  '  "experiences": [{ "role": string, "organization": string, "period": string, "highlights": string[] }],',
  '  "education": [{ "institution": string, "degreeOrMajor": string, "period": string }],',
  '  "languages": [{ "name": string, "selfLevel": string | null }]',
  "}",
  "Aturan isi:",
  "- Hanya isi fakta yang benar-benar tertulis pada CV. Jangan mengarang pengalaman,skill, atau pendidikan.",
  "- Jika sebuah bagian tidak ada, gunakan array kosong atau null - JANGAN mengosongkan seluruh hasil.",
  "- Ambil skills dari baris KEAHLIAN/SKILL atau dari tools yang disebut; jangan pernah mengembalikan array skills kosong bila CV menyebut teknologi apa pun.",
  "- headline dan summary wajib berisi ringkasan singkat berdasarkan isi CV, bukan null.",
  "- Maksimal 10 pengalaman, 5 pendidikan, 10 bahasa, dan 40 skill.",
  "- Ringkasan maksimal 2 kalimat dan berbahasa Indonesia.",
  "- Keluarkan HANYA objek JSON, tanpa markdown dan tanpa penjelasan.",
].join("\n");

export function buildExtractProfileUser(cvText: string): string {
  return [
    "Berikut isi CV pengguna. Ekstrak profil karier dari teks tersebut.",
    "",
    wrapUntrusted("CV_TEXT", cvText),
  ].join("\n");
}
