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
  | "reasoning-trace"
  | "agent"
  | "plan"
  | "dots";

import type { ProfileDTO } from "@/types/profile";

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

function cleanTraceValue(value: string | null | undefined, fallback: string): string {
  const cleaned = value?.trim().replace(/\s+/g, " ");
  return cleaned || fallback;
}

/**
 * Builds operational Career trace copy from the profile that is actually
 * being used. This is intentionally derived from stored profile facts, not
 * hidden model reasoning.
 */
export function buildCareerTraceDetails(profile: ProfileDTO): string[] {
  const headline = cleanTraceValue(profile.headline, "profil profesional ini");
  const skills = profile.skills.slice(0, 3).map((skill) => skill.trim()).filter(Boolean);
  const skillFocus = skills.length > 0 ? skills.join(", ") : "keahlian yang tersedia";
  const experience = profile.experiences.find((item) => item.role.trim())?.role.trim();
  const experienceFocus = experience ? ` Pengalaman ${experience} juga ikut dipertimbangkan.` : "";
  const education = profile.education.find((item) => item.degreeOrMajor?.trim())?.degreeOrMajor?.trim();
  const educationFocus = education ? ` Latar ${education} dipakai sebagai konteks tambahan.` : "";

  return [
    `Sedang membaca CV dengan profil ${headline}. Sistem sedang merangkum ${skillFocus} sebagai fondasi untuk mencari arah posisi yang masuk akal.${experienceFocus}`,
    `Sedang mencari posisi yang sejalan dengan fokus ${skillFocus}. Sistem membandingkan pola pekerjaan pemula dengan bukti pengalaman${experience ? ` di bidang ${experience}` : ""}, bukan hanya mencocokkan kata kunci jabatan.`,
    `Sedang menyaring pilihan berdasarkan kombinasi ${skillFocus}${education ? ` serta latar ${education}` : ""}. Posisi yang terlalu jauh dari kemampuan yang terlihat di CV akan dipisahkan dari rekomendasi utama.`,
    `Sedang menyiapkan rekomendasi latihan untuk profil ${headline}. Setiap pilihan akan dilengkapi alasan kecocokan dan contoh arah wawancara yang bisa langsung dilatih.${educationFocus}`,
  ];
}

function detectJobFocus(text: string): string {
  const normalized = text.toLowerCase();
  const focusSignals: Array<[string, string[]]> = [
    ["DevOps dan cloud infrastructure", ["devops", "kubernetes", "docker", "terraform", "jenkins", "aws", "azure", "gcp"]],
    ["frontend dan pengembangan antarmuka", ["frontend", "front-end", "react", "vue", "angular", "next.js", "css"]],
    ["backend dan pengembangan API", ["backend", "back-end", "api", "node.js", "nestjs", "laravel", "django", "microservice"]],
    ["data dan analitik", ["data analyst", "data engineer", "machine learning", "python", "sql", "tableau", "power bi"]],
    ["quality assurance dan pengujian", ["quality assurance", "qa engineer", "software tester", "testing", "automation test"]],
    ["produk dan project management", ["product manager", "project manager", "scrum", "agile", "product owner"]],
    ["desain produk dan pengalaman pengguna", ["ui/ux", "ux designer", "ui designer", "product designer", "figma"]],
  ];

  return focusSignals.find(([, signals]) => signals.some((signal) => normalized.includes(signal)))?.[0] ?? "posisi yang sedang ditinjau";
}

/** Builds contextual job-analysis copy from the submitted job source. */
export function buildJobTraceDetails({
  rawText,
  sourceType,
  sourceLabel,
}: {
  rawText?: string;
  sourceType: "paste" | "url";
  sourceLabel?: string;
}): string[] {
  const focus = detectJobFocus(rawText ?? sourceLabel ?? "");
  const source = sourceType === "url"
    ? `halaman publik ${cleanTraceValue(sourceLabel, "lowongan tersebut")}`
    : `teks lowongan sepanjang ${(rawText?.trim().length ?? 0).toLocaleString("id-ID")} karakter`;

  return [
    `Sedang membaca ${source} untuk memahami konteks ${focus}. Sistem memisahkan isi lowongan dari navigasi, footer, dan elemen halaman yang tidak berkaitan dengan posisi.`,
    `Sedang menganalisis cara lowongan ${focus} ini menjelaskan jabatan, perusahaan, lokasi, dan bentuk pekerjaan. Sinyal tersebut dipakai agar konteks wawancara tidak berhenti pada nama posisi saja.`,
    `Sedang mengelompokkan persyaratan untuk ${focus}: kemampuan teknis, pengalaman, bahasa, serta kualifikasi tambahan. Sistem menyusun kelompok ini dari informasi yang benar-benar tertulis di lowongan.`,
    `Sedang merapikan ringkasan ${focus} menjadi konteks latihan wawancara. Hasilnya akan membantu pertanyaan berikutnya lebih dekat dengan tanggung jawab dan kebutuhan posisi yang kamu pilih.`,
  ];
}
