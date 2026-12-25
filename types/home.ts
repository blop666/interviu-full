import type {
  InterviewLevel,
  SessionMode,
  SessionStatus,
  TargetLang,
} from "@/types/plan";

/** Sesi aktif yang bisa dilanjutkan pengguna (tombol "Lanjutkan"). */
export type HomeActiveSessionDTO = {
  id: string;
  status: SessionStatus;
  targetLang: TargetLang;
  mode: SessionMode;
  currentTurn: number;
  updatedAt: string;
};

/**
 * Satu titik tren perkembangan skor (F-HOME-03).
 *
 * Skor boleh `null` untuk sesi parsial yang belum sempat dinilai.
 */
export type HomeScoreTrendItemDTO = {
  sessionId: string;
  date: string;
  targetLang: TargetLang;
  contentScore: number | null;
  languageScore: number | null;
};

/** Ringkasan kuota harian WIB (OPS). */
export type HomeQuotaDTO = {
  dateWib: string;
  sessionsUsed: number;
  sessionsLimit: number;
  aiCallsUsed: number;
  aiCallsLimit: number;
  /** Detik audio suara yang terpakai hari ini (Batch 3). */
  speechSecondsUsed: number;
  speechSecondsLimit: number;
};

/** Satu hari riwayat aktivitas latihan (F-HOME-01). */
export type HomeStudyDayDTO = {
  date: string;
  minutes: number;
};

export type HomeSummaryDTO = {
  activeSession: HomeActiveSessionDTO | null;
  scoreTrend: HomeScoreTrendItemDTO[];
  topLanguageNotesCount: number;
  quota: HomeQuotaDTO;
  /** Riwayat aktivitas 26 minggu (182 hari) terakhir untuk heatmap konsistensi. */
  studyDays?: HomeStudyDayDTO[];
};

/**
 * Satu baris riwayat sesi (API-HOME-002).
 *
 * Superset dari `SessionSummaryDTO`: field lama tidak berubah, ditambah
 * skor isi & bahasa supaya FE tidak perlu request kedua.
 */
export type SessionListItemDTO = {
  id: string;
  targetLang: TargetLang;
  level: InterviewLevel;
  mode: SessionMode;
  status: SessionStatus;
  currentTurn: number;
  contentScore: number | null;
  languageScore: number | null;
  createdAt: string;
};
