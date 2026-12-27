/**
 * RMS di atas nilai ini dianggap suara manusia, bukan noise latar.
 *
 * Nilainya sengaja dibuat dekat dengan ambang "suara lembut" pada indikator
 * mikrofon (0.015 di `use-live-call`). Sebelumnya ambang VAD (0.025) jauh lebih
 * tinggi daripada ambang indikator, sehingga suara pelan terlihat "berbicara"
 * di orb tapi tidak pernah terdeteksi VAD -> pengguna harus mengulang jawaban.
 */
export const SPEECH_RMS = 0.016;
/**
 * Jeda alami untuk berpikir. 1,6 detik terlalu agresif untuk jawaban
 * wawancara; jeda napas atau mencari kata langsung mengirim segmen.
 */
export const SILENCE_MS = 2600;
/** Segmen lebih pendek dari ini dibuang (bukan jawaban). */
export const MIN_SEGMENT_MS = 700;
/** Rekaman di bawah ukuran ini dianggap kosong (bukan suara pengguna). */
export const MIN_SEGMENT_BYTES = 1000;
/** Segmen lebih panjang dari ini dipotong otomatis sebagai safety net. */
export const MAX_SEGMENT_MS = 90000;

/**
 * Gate perekaman jawaban.
 *
 * Audio hanya boleh masuk ke segmen jawaban bila mikrofon hidup dan tidak
 * ada suara lain yang berbunyi. Tanpa aturan ini, suara Visi yang diputar
 * ulang lewat tombol "Putar ulang" ikut tertangkap mikrofon lalu dianalisis
 * sebagai jawaban pengguna.
 */
export function canRecordAnswer(params: {
  muted: boolean;
  speakerBusy: boolean;
}): boolean {
  return !params.muted && !params.speakerBusy;
}

export interface VadState {
  /** Sedang ada suara manusia. */
  speaking: boolean;
  /** Total waktu bersuara (ms). 0 = belum ada jawaban. */
  speechMs: number;
  /** Durasi diam sejak suara terakhir (ms). */
  silentMs: number;
}

export const IDLE_VAD: VadState = { speaking: false, speechMs: 0, silentMs: 0 };

export interface VadStep {
  state: VadState;
  /** Segmen jawaban sudah cukup lama → rekaman boleh dipotong. */
  cut: boolean;
}

/**
 * Satu langkah deteksi aktivitas suara. Murni: tanpa Web Audio, tanpa timer,
 * sehingga aturan potong-segmen bisa diuji terpisah dari browser.
 *
 * `elapsedMs` = waktu sejak langkah sebelumnya.
 */
export function stepVad(state: VadState, rms: number, elapsedMs: number): VadStep {
  if (rms > SPEECH_RMS) {
    const speechMs = state.speechMs + elapsedMs;
    if (speechMs >= MAX_SEGMENT_MS) {
      return {
        state: { speaking: false, speechMs, silentMs: 0 },
        cut: true,
      };
    }
    return {
      state: {
        speaking: true,
        speechMs,
        silentMs: 0,
      },
      cut: false,
    };
  }

  if (!state.speaking) {
    return { state: { ...state, silentMs: 0 }, cut: false };
  }

  const speechMs = state.speechMs;
  const silentMs = state.silentMs + elapsedMs;
  if (silentMs >= SILENCE_MS || speechMs >= MAX_SEGMENT_MS) {
    return {
      state: { speaking: false, speechMs, silentMs: 0 },
      cut: true,
    };
  }
  return { state: { speaking: true, speechMs, silentMs }, cut: false };
}
