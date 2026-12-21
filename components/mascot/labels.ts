import type { MascotAppState } from "@/hooks/use-mascot-state";

/** Teks status maskot. Dibagikan oleh kedua render (maskot robot & Visi). */
export const STATE_LABEL: Record<MascotAppState, string> = {
  idle: "Siap membantu",
  listening: "Mendengarkan jawaban",
  thinking: "Sedang memproses",
  speaking: "Interviewer berbicara",
  probing: "Menggali lebih dalam",
  happy: "Siap / selesai",
  error: "Gangguan koneksi atau suara",
  offline: "Mode offline / contoh",
};
