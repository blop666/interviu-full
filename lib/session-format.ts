import type { SessionListItemDTO } from "@/types/home";
import type { TargetLang } from "@/types/profile";

/** Label status sesi (dipakai di /practice dan /history). */
export const STATUS_LABELS: Record<SessionListItemDTO["status"], string> = {
  completed: "Selesai",
  in_progress: "Berjalan",
  partial: "Parsial",
  draft: "Draf",
  abandoned: "Dibatalkan",
};

/** Nama bahasa sesi untuk ditampilkan. */
export const LANG_NAME: Record<TargetLang, string> = {
  "en-US": "Wawancara en-US",
  "de-DE": "Wawancara de-DE",
  "ja-JP": "Wawancara ja-JP",
};

/** Nama bahasa target (untuk badge, bukan nama sesi). */
export const LANG_LABEL: Record<TargetLang, string> = {
  "en-US": "English",
  "de-DE": "Deutsch",
  "ja-JP": "日本語",
};

/** Jumlah giliran per sesi latihan. */
export const TOTAL_TURNS = 6;

/** Tanggal pendek gaya Indonesia, mis. "11 Des 2026". */
export function formatShortDate(iso: string) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}
