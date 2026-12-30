import type { TurnDTO } from "@/types/interview";

/**
 * Giliran yang sedang menunggu jawaban pengguna.
 *
 * Acuan ini penting: `session.currentTurn` di server bisa sudah naik ke
 * giliran berikutnya sementara giliran barunya belum dibuat, dan
 * `turns[turns.length - 1]` bisa menunjuk giliran yang **sudah**
 * dijawab. Kalau mikrofon salah terikat ke giliran yang sudah terjawab,
 * jawaban berikutnya terkirim ke giliran yang salah dan pertanyaannya
 * terulang terus-menerus.
 *
 * Jadi: giliran berjalan = giliran **terbaru yang belum punya jawaban**.
 */
export function findRunningTurn(
  turns: readonly TurnDTO[] | undefined,
): TurnDTO | null {
  if (!turns || turns.length === 0) return null;
  for (let index = turns.length - 1; index >= 0; index -= 1) {
    const turn = turns[index];
    if (turn && turn.answer === null) return turn;
  }
  return null;
}

/**
 * Daftar giliran yang pertanyaannya sudah dibacakan (audio).
 *
 * Satu giliran hanya boleh dibacakan **satu kali** per sesi. Tanpa ini,
 * pembatalan revisi atau perpindahan giliran akan mengulang pertanyaan
 * yang sama.
 */
export type SpokenTurnRegistry = {
  /** Tandai giliran sebagai sudah dibacakan. */
  mark: (turnNo: number) => void;
  /** Sudah pernah dibacakan? */
  has: (turnNo: number) => boolean;
  /** Lupakan semua (dipakai saat sesi dimulai ulang). */
  clear: () => void;
};

export function createSpokenTurnRegistry(): SpokenTurnRegistry {
  const spoken = new Set<number>();
  return {
    mark: (turnNo) => {
      spoken.add(turnNo);
    },
    has: (turnNo) => spoken.has(turnNo),
    clear: () => spoken.clear(),
  };
}

/** Apa yang harus dilakukan dengan satu segmen rekaman pengguna. */
export type SegmentAction =
  /** Kirim sebagai jawaban giliran berjalan. */
  | "submit"
  /** Kirim sebagai revisi jawaban giliran lama. */
  | "revise"
  /** Buang: segmen dari giliran yang tidak lagi aktif. */
  | "discard"
  /** Tunggu: giliran berjalan belum ada. */
  | "wait";

/**
 * Klasifikasi satu segmen rekaman.
 *
 * Aturan utamanya: segmen hanya boleh dikirim ke giliran yang **menunggu
 * jawaban**. Segmen dari giliran lain (mis. sisa rekaman sebelum pengguna
 * masuk mode revisi) harus dibuang - kalau tidak, jawaban terkirim ke
 * giliran yang salah dan pertanyaannya terulang terus-menerus.
 */
export function classifySegment(params: {
  segmentTurnNo: number;
  runningTurnNo: number | null;
  revisionTurnNo: number | null;
}): SegmentAction {
  const { segmentTurnNo, runningTurnNo, revisionTurnNo } = params;
  // Saat mode revisi aktif, tidak boleh ada segmen yang masuk ke giliran
  // berjalan. Ini juga melindungi dari segmen lama yang transkripsinya baru
  // selesai setelah pengguna sudah memilih pertanyaan untuk direvisi.
  if (revisionTurnNo !== null) {
    return segmentTurnNo === revisionTurnNo ? "revise" : "discard";
  }
  if (runningTurnNo !== null && segmentTurnNo === runningTurnNo) {
    return "submit";
  }
  return runningTurnNo === null ? "wait" : "discard";
}

export type ResumeTurnPlan =
  | { kind: "already_listening"; revealNow: boolean }
  | { kind: "wait_playback"; revealNow: boolean }
  | { kind: "listen_now"; revealNow: true }
  | { kind: "speak" };

/**
 * Tentukan langkah saat `resumeTurn` dipanggil untuk giliran berjalan.
 *
 * Saat `speakTurn` untuk giliran yang sama sedang menunggu/memutar audio,
 * teks pertanyaan **tidak boleh** dibuka lebih dulu (`revealNow: false`) —
 * pembukaan teks diselaraskan dengan `onPlaybackStart` di `speakTurn`.
 */
export function planResumeTurn(params: {
  targetTurnNo: number;
  alreadySpoken: boolean;
  hasPendingPlayback: boolean;
  speakingTurnNo: number | null;
  recorderActive: boolean;
  recorderTurnNo: number;
  pinnedTurnNo: number | null;
}): ResumeTurnPlan {
  const {
    targetTurnNo,
    alreadySpoken,
    hasPendingPlayback,
    speakingTurnNo,
    recorderActive,
    recorderTurnNo,
    pinnedTurnNo,
  } = params;

  const isSameTurnPending =
    hasPendingPlayback && speakingTurnNo === targetTurnNo;

  if (
    alreadySpoken &&
    recorderActive &&
    recorderTurnNo === targetTurnNo &&
    pinnedTurnNo === null
  ) {
    return { kind: "already_listening", revealNow: !isSameTurnPending };
  }

  if (alreadySpoken) {
    if (hasPendingPlayback) {
      return { kind: "wait_playback", revealNow: !isSameTurnPending };
    }
    return { kind: "listen_now", revealNow: true };
  }

  return { kind: "speak" };
}
