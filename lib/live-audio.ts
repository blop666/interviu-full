/** RMS di atas nilai ini dianggap suara manusia, bukan noise latar (responsif terhadap suara lembut/pemula). */
export const SPEECH_RMS = 0.025;
/** Diam selama ini membuat segmen jawaban dipotong dan dikirim (2.2 detik agar tidak memotong jeda berpikir alami). */
export const SILENCE_MS = 2200;
/** Segmen lebih pendek dari ini dibuang (bukan jawaban). */
export const MIN_SEGMENT_MS = 1000;
/** Segmen lebih panjang dari ini dipotong otomatis. */
export const MAX_SEGMENT_MS = 45000;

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
