"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  stopSpeaking,
  useTtsSpeaker,
  useTranscribeAudio,
} from "@/hooks/use-speech";
import {
  canRecordAnswer,
  IDLE_VAD,
  MIN_SEGMENT_BYTES,
  MIN_SEGMENT_MS,
  stepVad,
  type VadState,
} from "@/lib/live-audio";
import {
  createSpokenTurnRegistry,
  planResumeTurn,
} from "@/lib/interview/turn-flow";
import type { TargetLang } from "@/types/profile";
import type { TranscribeResponseDTO } from "@/types/speech";

export type LivePhase =
  | "idle"
  | "requesting"
  | "speaking"
  | "listening"
  | "processing"
  | "error";

/** Ampuhan suara: bisu / lembut / keras. Dipakai untuk look orb. */
export type VoiceLevel = "silent" | "soft" | "loud";

/** Satu giliran yang siap dibacakan interviewer. */
export interface LiveTurn {
  turnNo: number;
  question: string;
}

/** Hasil satu segmen suara pengguna. */
export interface LiveSegment {
  turnNo: number;
  transcript: string;
  confidence: number;
  pronunciation: TranscribeResponseDTO["pronunciation"];
  /** Bahasa yang terdeteksi dari audio (ISO-639-1), bila ada. */
  detectedLanguage?: string;
  /** `true` bila jawaban terdengar dalam bahasa selain bahasa latihan. */
  languageMismatch?: boolean;
}

/**
 * Hasil pemrosesan satu segmen suara.
 *
 * Prefix ini penting: "giliran berikutnya belum siap" (tunggu) dan
 * "pengiriman gagal" (rekam ulang) terlihat sama kalau cuma `null`,
 * padahal akibatnya sangat berbeda - mikrofon harus mati atau
 * harus merekam giliran yang sama lagi.
 */
export type LiveSegmentResult =
  /** Jawaban tersimpan, giliran berikutnya siap (nomor + teks pertanyaan). */
 | { kind: "next"; turn: LiveTurn }
  /** Jawaban tersimpan, giliran berikutnya belum siap - tunggu di server. */
  | { kind: "wait" }
  /** Segmen basi dibuang, lalu perekam dilanjutkan tanpa TTS. */
  | { kind: "resume"; turn: LiveTurn }
  /** Pengiriman gagal - rekam ulang giliran yang sama. */
  | { kind: "retry" };

interface LiveCallOptions {
  enabled: boolean;
  muted: boolean;
  /** Saat mati, interviewer tidak membacakan pertanyaan dengan suara. */
  speakerEnabled: boolean;
  /**
   * True ketika ada suara lain yang sedang berbunyi (mis. tombol "Putar
   * ulang" di panel obrolan). Recorder dijeda supaya suara AI tidak
   * tertangkap mikrofon dan dianalisis sebagai jawaban pengguna.
   */
  speakerBusy?: boolean;
  sessionId: string;
  targetLang: TargetLang;
  question: string;
  turnNo: number;
  /** Balasan: giliran berikutnya, atau keadaan lain (tunggu / rekam ulang). */
  onSegment: (segment: LiveSegment) => Promise<LiveSegmentResult>;
  /** Notify the room when audio starts or a text-only fallback is selected. */
  onQuestionAudioReady?: (turnNo: number) => void;
  onError: (message: string | null) => void;
}

/**
 * Batas waktu pemutaran TTS sebelum alur tetap dilanjutkan (ms).
 *
 * Pemutaran audio di browser bisa menggantung (audio tidak pernah memicu
 * `ended`). Tanpa batas ini, giliran berikutnya tidak pernah dimulai dan
 * teks pertanyaan tetap tertahan di placeholder.
 */
/**
 * Batas gabungan request sintesis + pemutaran. Jangan memakai 15 detik tetap:
 * pertanyaan panjang bisa berhasil disintesis tetapi audionya masih berbunyi
 * ketika timeout lama tercapai, lalu stopSpeaking() memotongnya di tengah.
 */
const TTS_PLAYBACK_TIMEOUT_MS = 60_000;

/** Jalankan promise dengan batas waktu; `null` bila melewati batas. */
async function withTimeout<T>(
  promise: Promise<T>,
  timeoutMs: number,
): Promise<T | null> {
  let timer: number | undefined;
  try {
    return await Promise.race([
      promise,
      new Promise<null>((resolve) => {
        timer = window.setTimeout(() => resolve(null), timeoutMs);
      }),
    ]);
  } finally {
    if (timer !== undefined) window.clearTimeout(timer);
  }
}

/**
 * Mode panggilan: mikrofon terus menyala, jenjang diam memotong jawaban,
 * transkrip dikirim otomatis, lalu interviewer membacakan pertanyaan berikutnya.
 * Tidak ada tombol kirim — pengguna bicara seperti pada panggilan biasa.
 */
export function useLiveCall({
  enabled,
  muted,
  speakerEnabled,
  speakerBusy = false,
  sessionId,
  targetLang,
  question,
  turnNo,
  onSegment,
  onQuestionAudioReady,
  onError,
}: LiveCallOptions) {
  const [phase, setPhaseState] = useState<LivePhase>("idle");
  const phaseRef = useRef<LivePhase>("idle");
  const setPhase = useCallback((next: LivePhase) => {
    phaseRef.current = next;
    setPhaseState(next);
  }, []);

  const [level, setLevel] = useState(0);
  const [voice, setVoice] = useState<VoiceLevel>("silent");
  const [micError, setMicError] = useState<string | null>(null);
  const voiceRef = useRef<VoiceLevel>("silent");
  const envRef = useRef(0);

  const { mutateAsync } = useTranscribeAudio();
  const transcribeRef = useRef(mutateAsync);
  useEffect(() => {
    transcribeRef.current = mutateAsync;
  }, [mutateAsync]);
  const { speak } = useTtsSpeaker();

  const opts = useRef({
    sessionId,
    targetLang,
    question,
    turnNo,
    onSegment,
    onQuestionAudioReady,
    onError,
    muted,
    speakerEnabled,
    speakerBusy,
  });
  useEffect(() => {
    opts.current = {
      sessionId,
      targetLang,
      question,
      turnNo,
      onSegment,
      onQuestionAudioReady,
      onError,
      muted,
      speakerEnabled,
      speakerBusy,
    };
  });

  const streamRef = useRef<MediaStream | null>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const ctxRef = useRef<AudioContext | null>(null);
  const rafRef = useRef(0);
  const chunksRef = useRef<Blob[]>([]);
  const segmentTurnRef = useRef(turnNo);
  const vadRef = useRef<VadState>(IDLE_VAD);
  const segmentMsRef = useRef(0);
  const cuttingRef = useRef(false);
  const aliveRef = useRef(false);
  const startRecorderRef = useRef<(nextTurnNo: number) => void>(() => {});
  /** Giliran yang pertanyaannya sudah dibacakan (audio). */
  const spokenTurnsRef = useRef(createSpokenTurnRegistry());
  /**
   * Giliran yang dikunci (mode revisi): perekam merekam giliran lama,
   * bukan giliran berjalan. Efek penyelarasan giliran tidak boleh
   * menimpanya selama mode revisi aktif.
   */
  const pinnedTurnRef = useRef<number | null>(null);
  /** `true` setelah boot selesai: perekam siap menangkap jawaban. */
  const readyRef = useRef(false);
  /** Promise playback yang sedang berjalan (biar mikrofon tidak menangkapnya). */
  const speakPromiseRef = useRef<Promise<void> | null>(null);
  /** Giliran yang audionya sedang disiapkan/diputar di `speakPromiseRef`. */
  const speakingTurnRef = useRef<number | null>(null);

  /** Hentikan perekam tanpa memicu transkripsi segmen. */
  const stopRecorder = useCallback(() => {
    const rec = recorderRef.current;
    recorderRef.current = null;
    if (rec && rec.state !== "inactive") {
      rec.onstop = null;
      rec.ondataavailable = null;
      try {
        rec.stop();
      } catch {
        // Abaikan; recorder baru tetap dicoba.
      }
    }
  }, []);

  /**
   * Bacakan pertanyaan satu giliran - **hanya sekali** per giliran.
   *
   * Pertanyaan yang sudah pernah dibacakan tidak diulang. Ini yang
   * mencegah audio berulang-ulang: setelah pembatalan revisi atau
   * perpindahan giliran, giliran yang sama tidak dibacakan dua kali.
   */
  const speakTurn = useCallback(
    async (targetTurnNo: number, text: string) => {
      if (spokenTurnsRef.current.has(targetTurnNo)) {
        // Pertanyaan ini sudah pernah dibacakan: JANGAN ulangi. Tapi
        // kalau audio-nya masih berjalan, tunggu dulu - kalau tidak,
        // mikrofon merekam suara Visi dan salah jadi jawaban.
        const pending = speakPromiseRef.current;
        if (pending) {
          await pending;
        } else {
          opts.current.onQuestionAudioReady?.(targetTurnNo);
        }
        return;
      }
      spokenTurnsRef.current.mark(targetTurnNo);

      const content = text.trim();
      if (!content) {
        opts.current.onQuestionAudioReady?.(targetTurnNo);
        return;
      }

      // Jeda rekaman supaya suara Visi tidak tertangkap sebagai jawaban.
      stopRecorder();
      setPhase("speaking");
      const playback = (async () => {
        try {
          if (opts.current.speakerEnabled) {
            const played = await withTimeout(
              speak(
                content,
                opts.current.targetLang,
                "question",
                () => {
                  opts.current.onQuestionAudioReady?.(targetTurnNo);
                },
                false,
              ),
              TTS_PLAYBACK_TIMEOUT_MS,
            );
            // Timeout: suara lama bisa saja masih berbunyi dan ikut
            // tertangkap mikrofon, jadi hentikan sebelum lanjut.
            if (played === null) stopSpeaking();
          }
        } catch {
          // Kegagalan audio TTS tidak boleh memblokir jalannya giliran;
          // teks pertanyaan sudah tampil di panggung dan panel obrolan.
        } finally {
          // Teks pertanyaan WAJIB tampil: audio sukses, gagal, atau dilewati.
          opts.current.onQuestionAudioReady?.(targetTurnNo);
        }
      })();
      speakPromiseRef.current = playback;
      speakingTurnRef.current = targetTurnNo;
      try {
        await playback;
      } finally {
        if (speakPromiseRef.current === playback) {
          speakPromiseRef.current = null;
          speakingTurnRef.current = null;
        }
      }
    },
    [speak, setPhase, stopRecorder],
  );

  const handleSegmentStop = useCallback(
    async (chunks: Blob[], spokenTurnNo: number, duration: number) => {
      if (!aliveRef.current) return;
      const rec = recorderRef.current;

      const mime = rec?.mimeType || "audio/webm";
      const blob = new Blob(chunks, { type: mime });

      // Terlalu pendek bukan jawaban; lanjut mendengarkan.
      if (blob.size < MIN_SEGMENT_BYTES || duration < MIN_SEGMENT_MS) {
        // Jangan hidupkan recorder bila suara lain (mis. "Putar ulang")
        // sedang berbunyi - rekaman baru akan dibuat setelah suara selesai.
        if (!opts.current.speakerBusy) {
          startRecorderRef.current(segmentTurnRef.current);
          setPhase("listening");
        }
        return;
      }

      setPhase("processing");

      // Langkah 1: Transkripsi audio ke teks (STT)
      let res: TranscribeResponseDTO;
      try {
        res = await transcribeRef.current({
          audio: blob,
          targetLang: opts.current.targetLang,
          sessionId: opts.current.sessionId,
          turnNo: spokenTurnNo,
            // Pronunciation assessment saat ini hanya tersedia untuk en-US;
            // bahasa lain tidak perlu melewati jalur assessment tambahan.
            assessPronunciation: opts.current.targetLang === "en-US",
        });
        // Berhasil transkripsi: bersihkan pesan peringatan sebelumnya
        opts.current.onError(null);
      } catch (err) {
        const msg =
          err instanceof Error
            ? err.message
            : "Layanan suara sedang tidak tersedia. Percakapan dapat dilanjutkan lewat panel obrolan teks.";
        // Audio bukan alasan untuk menahan pertanyaan atau mematikan sesi.
        // Teks pertanyaan sudah dibuka oleh Room; tampilkan error hanya sebagai
        // konteks agar user bisa beralih ke input teks.
        opts.current.onError(msg);
        if (!aliveRef.current) return;
        startRecorderRef.current(segmentTurnRef.current);
        setPhase("listening");
        return;
      }

      // Langkah 2: Kirim jawaban dan dapatkan giliran berikutnya
      let outcome: LiveSegmentResult;
      try {
        outcome = await opts.current.onSegment({
          turnNo: spokenTurnNo,
          transcript: res.transcript,
          confidence: res.confidence,
          pronunciation: res.pronunciation,
          detectedLanguage: res.detectedLanguage,
          languageMismatch: res.languageMismatch,
        });
      } catch (err) {
        const msg =
          err instanceof Error
            ? err.message
            : "Gagal memproses jawaban. Silakan coba lagi.";
        opts.current.onError(msg);
        if (!aliveRef.current) return;
        startRecorderRef.current(segmentTurnRef.current);
        setPhase("listening");
        return;
      }

      if (!aliveRef.current) return;

      // Segmen basi (mis. rekaman giliran berjalan yang selesai setelah user
      // masuk mode revisi) tidak boleh memutus mode yang sedang aktif. Resume
      // recorder pada target yang benar tanpa membacakan atau mengirim apa pun.
      if (outcome.kind === "resume") {
        segmentTurnRef.current = outcome.turn.turnNo;
        startRecorderRef.current(outcome.turn.turnNo);
        setPhase("listening");
        return;
      }

      // Pengiriman gagal: rekam ulang giliran yang sama supaya jawaban
      // tidak hilang. Mikrofon harus hidup kembali di giliran ini.
      if (outcome.kind === "retry") {
        startRecorderRef.current(spokenTurnNo);
        setPhase("listening");
        return;
      }

      // Jawaban tersimpan tapi giliran berikutnya belum siap. Mikrofon
      // **tidak** dinyalakan: kalau dinyalakan, pengguna akan menjawab
      // giliran yang sudah terjawab dan pertanyaannya terulang terus.
      // Halaman Room yang menyiapkan giliran berikutnya lalu menyalakan
      // mikrofon lagi (lihat `resumeTurn`).
      if (outcome.kind === "wait") {
        setPhase("processing");
        return;
      }

      // Langkah 3: Giliran berikutnya siap -> bacakan dengan TTS (bila aktif)
      const nextTurnNo = outcome.turn.turnNo;
      // Mode revisi berakhir di sini: giliran yang dikunci dilepas.
      pinnedTurnRef.current = null;
      segmentTurnRef.current = nextTurnNo;
      await speakTurn(nextTurnNo, outcome.turn.question);
      if (!aliveRef.current) return;
      startRecorderRef.current(nextTurnNo);
      setPhase("listening");
    },
    [speakTurn, setPhase],
  );

  const startRecorder = useCallback(
    (nextTurnNo: number) => {
      if (!streamRef.current || !aliveRef.current) return;
      // Saat suara lain berbunyi (mis. "Putar ulang"), rekaman harus dijeda
      // supaya suara AI tidak dianggap sebagai jawaban pengguna.
      if (
        !canRecordAnswer({
          muted: opts.current.muted,
          speakerBusy: opts.current.speakerBusy,
        })
      )
        return;

      // Pastikan recorder lama dihentikan bersih jika masih aktif
      const oldRec = recorderRef.current;
      if (oldRec && oldRec.state !== "inactive") {
        oldRec.onstop = null;
        oldRec.ondataavailable = null;
        try {
          oldRec.stop();
        } catch {
          // Abaikan
        }
      }

      chunksRef.current = [];
      segmentTurnRef.current = nextTurnNo;
      vadRef.current = IDLE_VAD;
      segmentMsRef.current = 0;
      cuttingRef.current = false;

      // Buat MediaRecorder baru per rekaman segmen agar selalu menginisialisasi
      // EBML container header WebM yang valid dan utuh
      let rec: MediaRecorder;
      try {
        const preferredMime = MediaRecorder.isTypeSupported("audio/webm;codecs=opus")
          ? "audio/webm;codecs=opus"
          : MediaRecorder.isTypeSupported("audio/webm")
            ? "audio/webm"
            : "";
        rec = preferredMime
          ? new MediaRecorder(streamRef.current, { mimeType: preferredMime })
          : new MediaRecorder(streamRef.current);
      } catch {
        rec = new MediaRecorder(streamRef.current);
      }

      rec.ondataavailable = (e) => {
        if (
          e.data.size > 0 &&
          canRecordAnswer({
            muted: opts.current.muted,
            speakerBusy: opts.current.speakerBusy,
          })
        ) {
          chunksRef.current.push(e.data);
        }
      };
      rec.onstop = () => {
        const capturedChunks = chunksRef.current;
        const capturedTurn = segmentTurnRef.current;
        const capturedDuration = segmentMsRef.current;
        chunksRef.current = [];
        segmentMsRef.current = 0;
        vadRef.current = IDLE_VAD;
        cuttingRef.current = false;
        void handleSegmentStop(capturedChunks, capturedTurn, capturedDuration);
      };

      recorderRef.current = rec;
      rec.start(250);
    },
    [handleSegmentStop],
  );

  /**
   * Ikat perekam ke satu giliran tanpa membacakan apa pun.
   *
   * Dipakai untuk mode revisi: pengguna menjawab ulang pertanyaan yang
   * sudah lewat, jadi pertanyaan itu **tidak boleh** dibacakan ulang.
   */
  const captureTurn = useCallback(
    (targetTurnNo: number) => {
      if (!aliveRef.current || opts.current.muted || opts.current.speakerBusy) return;
      stopRecorder();
      pinnedTurnRef.current = targetTurnNo;
      segmentTurnRef.current = targetTurnNo;
      setPhase("listening");
      startRecorder(targetTurnNo);
    },
    [setPhase, startRecorder, stopRecorder],
  );

  /**
   * Kembali ke giliran berjalan: mikrofon merekam giliran itu dan
   * pertanyaannya dibacakan **hanya kalau belum pernah dibacakan**.
   *
   * Inilah jalur yang dipakai saat pembatalan revisi dan saat giliran
   * berikutnya siap: pertanyaan yang sama tidak diulang.
   */
  const resumeTurn = useCallback(
    (targetTurnNo: number, questionText?: string) => {
      if (!aliveRef.current || !readyRef.current) return;
      const rec = recorderRef.current;
      const pending = speakPromiseRef.current;
      const plan = planResumeTurn({
        targetTurnNo,
        alreadySpoken: spokenTurnsRef.current.has(targetTurnNo),
        hasPendingPlayback: Boolean(pending),
        speakingTurnNo: speakingTurnRef.current,
        recorderActive: Boolean(rec && rec.state !== "inactive"),
        recorderTurnNo: segmentTurnRef.current,
        pinnedTurnNo: pinnedTurnRef.current,
      });

      if (plan.kind === "already_listening") {
        if (plan.revealNow) opts.current.onQuestionAudioReady?.(targetTurnNo);
        if (!opts.current.muted) setPhase("listening");
        return;
      }

      pinnedTurnRef.current = null;
      segmentTurnRef.current = targetTurnNo;
      const text = questionText ?? opts.current.question;

      // Pertanyaan ini sudah pernah dibacakan: JANGAN ulangi. Pastikan
      // saja mikrofon merekam giliran ini.
      if (plan.kind === "wait_playback") {
        if (plan.revealNow) opts.current.onQuestionAudioReady?.(targetTurnNo);
        // Masih ada audio yang berjalan: tunggu dulu. Kalau mikrofon
        // menyala sekarang, suara Visi tertangkap sebagai jawaban.
        if (pending) {
          void pending.then(() => {
            if (!aliveRef.current) return;
            startRecorder(targetTurnNo);
            if (!opts.current.muted) setPhase("listening");
          });
        }
        return;
      }

      if (plan.kind === "listen_now") {
        if (plan.revealNow) opts.current.onQuestionAudioReady?.(targetTurnNo);
        startRecorder(targetTurnNo);
        if (!opts.current.muted) setPhase("listening");
        return;
      }

      void speakTurn(targetTurnNo, text).then(() => {
        if (!aliveRef.current) return;
        startRecorder(targetTurnNo);
        // Mikrofon mati: fase tetap "processing" supaya UI tidak
        // menyuruh user bicara padahal mikrofonnya off.
        if (!opts.current.muted) setPhase("listening");
      });
    },
    [setPhase, speakTurn, startRecorder],
  );

  useEffect(() => {
    startRecorderRef.current = startRecorder;
  }, [startRecorder]);

  useEffect(() => {
    // Mode revisi mengunci giliran sendiri; jangan timpa.
    if (pinnedTurnRef.current !== null) return;
    segmentTurnRef.current = turnNo;
  }, [turnNo]);

  /**
   * Jeda rekaman ketika ada suara lain yang berbunyi ("Putar ulang").
   *
   * Tanpa jeda ini, suara Visi ikut tertangkap mikrofon dan dianalisis
   * sebagai jawaban pengguna - bukan sekadar suara yang harus diabaikan.
   */
  useEffect(() => {
    if (speakerBusy) {
      const rec = recorderRef.current;
      chunksRef.current = [];
      vadRef.current = IDLE_VAD;
      segmentMsRef.current = 0;
      cuttingRef.current = false;
      if (rec && rec.state !== "inactive") {
        // Matikan handler supaya segmen yang dibuang tidak memicu transkripsi.
        rec.onstop = null;
        rec.ondataavailable = null;
        try {
          rec.stop();
        } catch {
          // Abaikan
        }
      }
      recorderRef.current = null;
      return;
    }

    if (!aliveRef.current || opts.current.muted) return;
    const rec = recorderRef.current;
    if (!rec || rec.state === "inactive") {
      // Jangan menyalakan mikrofon saat giliran berikutnya sedang
      // disiapkan - suara pengguna akan terpotong jadi jawaban giliran lama.
      if (phaseRef.current !== "listening") return;
      startRecorder(segmentTurnRef.current);
    }
  }, [speakerBusy, startRecorder]);

  useEffect(() => {
    if (streamRef.current) {
      streamRef.current.getAudioTracks().forEach((track) => {
        track.enabled = !muted;
      });
    }
    const rec = recorderRef.current;
    if (muted) {
      chunksRef.current = [];
      vadRef.current = IDLE_VAD;
      if (rec && rec.state !== "inactive") {
        rec.onstop = null;
        rec.ondataavailable = null;
        rec.stop();
      }
      recorderRef.current = null;
    } else if (aliveRef.current && (!rec || rec.state === "inactive")) {
      // Mikrofon hanya hidup saat fase mendengarkan.
      if (phaseRef.current !== "listening") return;
      startRecorder(segmentTurnRef.current);
    }
  }, [muted, startRecorder]);

  const cut = useCallback(() => {
    if (cuttingRef.current) return;
    const rec = recorderRef.current;
    if (!rec || rec.state === "inactive") return;
    cuttingRef.current = true;
    segmentMsRef.current = vadRef.current.speechMs;
    rec.stop();
  }, []);

  /**
   * Jaring pengaman: begitu fase kembali ke "mendengarkan", pastikan
   * mikrofon benar-benar merekam giliran berjalan.
   *
   * Tanpa ini, mikrofon bisa tetap mati (mis. user baru menyalakan
   * mikrofon saat giliran berikutnya sedang disiapkan) dan jawaban
   * berikutnya tidak pernah terekam.
   */
  useEffect(() => {
    if (phase !== "listening") return;
    if (!aliveRef.current || opts.current.muted || opts.current.speakerBusy) return;
    const rec = recorderRef.current;
    if (!rec || rec.state === "inactive") {
      startRecorder(segmentTurnRef.current);
    }
  }, [phase, startRecorder]);

  const startLoop = useCallback(() => {
    const ctx = ctxRef.current;
    const stream = streamRef.current;
    if (!ctx || !stream) return;
    const analyser = ctx.createAnalyser();
    analyser.fftSize = 1024;
    analyser.smoothingTimeConstant = 0.7;
    ctx.createMediaStreamSource(stream).connect(analyser);
    const buf = new Uint8Array(analyser.fftSize);
    let lastUi = 0;
    let lastTick = performance.now();

    const tick = () => {
      rafRef.current = requestAnimationFrame(tick);
      analyser.getByteTimeDomainData(buf);
      let sum = 0;
      for (let i = 0; i < buf.length; i++) {
        const v = (buf[i] - 128) / 128;
        sum += v * v;
      }
      const rms = Math.sqrt(sum / buf.length);
      const now = performance.now();
      const elapsed = now - lastTick;
      lastTick = now;
      if (now - lastUi > 90) {
        lastUi = now;
        // Amplop: naik cepat, turun pelan — supaya look orb tidak berkedip.
        const env = rms > envRef.current ? rms : envRef.current * 0.7 + rms * 0.3;
        envRef.current = env;
        setLevel(env);
        // Histeresis: ambang naik lebih tinggi dari ambang turun.
        const prev = voiceRef.current;
        const next: VoiceLevel =
          env >= 0.045
            ? "loud"
            : prev === "loud" && env >= 0.018
              ? "loud"
              : env >= 0.015
                ? "soft"
                : prev !== "silent" && env >= 0.008
                  ? "soft"
                  : "silent";
        if (next !== prev) {
          voiceRef.current = next;
          setVoice(next);
        }
      }

      // Mikrofon bisu, sedang tidak dalam fase mendengarkan (misal saat
      // interviewer berbicara atau backend memproses), atau ada suara lain
      // yang berbunyi (tombol "Putar ulang").
      if (
        !canRecordAnswer({
          muted: opts.current.muted,
          speakerBusy: opts.current.speakerBusy,
        }) ||
        phaseRef.current !== "listening"
      ) {
        vadRef.current = IDLE_VAD;
        return;
      }

      const step = stepVad(vadRef.current, rms, elapsed);
      vadRef.current = step.state;
      if (step.cut) {
        cut();
      }
    };
    rafRef.current = requestAnimationFrame(tick);
  }, [cut]);

  useEffect(() => {
    if (!enabled) return;
    let cancelled = false;

    const boot = async () => {
      setPhase("requesting");
      setMicError(null);

      // Mulai sintesis bersamaan dengan permission microphone. Sebelumnya
      // TTS baru dimulai setelah getUserMedia selesai, sehingga pertanyaan
      // pertama selalu terasa terlambat ketika browser menampilkan prompt mic.
      const bootTurnNo = opts.current.turnNo;
      // Tandai giliran boot sebagai "sudah dibacakan" sejak awal: kalau
      // alur kembali ke giliran ini (mis. pembatalan revisi), pertanyaannya
      // tidak boleh diulang.
      spokenTurnsRef.current.mark(bootTurnNo);
      // Pertanyaan kosong = giliran berjalan belum siap (mis. sesi dibuka
      // tepat setelah jawaban terkirim). Tidak ada yang perlu dibacakan.
      const bootText = opts.current.question.trim();
      const bootSpeech = opts.current.speakerEnabled && bootText
        ? speak(
            bootText,
            opts.current.targetLang,
            "question",
            () => {
              opts.current.onQuestionAudioReady?.(bootTurnNo);
            },
            false,
          )
        : Promise.resolve();
      // Tetap pasang rejection handler untuk jalur permission/browser yang
      // berhenti sebelum sempat menunggu promise TTS di bawah.
      void bootSpeech.catch(() => undefined);

      if (typeof navigator === "undefined" || !navigator.mediaDevices?.getUserMedia) {
        stopSpeaking();
        setMicError("Browser tidak mendukung akses mikrofon.");
        setPhase("error");
        opts.current.onQuestionAudioReady?.(bootTurnNo);
        return;
      }

      let stream: MediaStream;
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          audio: {
            echoCancellation: true,
            noiseSuppression: true,
            autoGainControl: true,
          },
        });
      } catch {
        stopSpeaking();
        setMicError("Izin mikrofon ditolak atau mikrofon tidak tersedia.");
        setPhase("error");
        opts.current.onError("Izin mikrofon ditolak atau mikrofon tidak tersedia.");
        opts.current.onQuestionAudioReady?.(bootTurnNo);
        return;
      }
      if (cancelled) {
        stream.getTracks().forEach((t) => t.stop());
        return;
      }

      streamRef.current = stream;
      const AudioCtx =
        window.AudioContext ??
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (AudioCtx) {
        const ctx = new AudioCtx();
        ctxRef.current = ctx;
      }

      if (typeof window === "undefined" || typeof MediaRecorder === "undefined") {
        stream.getTracks().forEach((track) => track.stop());
        streamRef.current = null;
        setMicError("Perekam suara tidak tersedia di browser ini.");
        setPhase("error");
        opts.current.onError("Perekam suara tidak tersedia di browser ini.");
        opts.current.onQuestionAudioReady?.(bootTurnNo);
        return;
      }

      aliveRef.current = true;
      setPhase("speaking");
      try {
        if (opts.current.speakerEnabled) {
          const played = await withTimeout(
            bootSpeech,
            TTS_PLAYBACK_TIMEOUT_MS,
          );
          if (played === null) stopSpeaking();
        }
      } catch {
        // Kegagalan TTS tidak boleh memblokir masuknya ke ruang wawancara.
      } finally {
        // Tanpa TTS, teks pertanyaan menjadi fallback utama dan harus
        // selalu dibuka agar Room tidak tertahan pada state loading.
        opts.current.onQuestionAudioReady?.(bootTurnNo);
      }
      if (cancelled || !aliveRef.current) return;
      setPhase("listening");
      startRecorder(opts.current.turnNo);
      readyRef.current = true;
      startLoop();
    };

    void boot();

    return () => {
      cancelled = true;
      aliveRef.current = false;
      readyRef.current = false;
      cancelAnimationFrame(rafRef.current);
      const rec = recorderRef.current;
      if (rec && rec.state !== "inactive") {
        rec.onstop = null;
        rec.stop();
      }
      recorderRef.current = null;
      streamRef.current?.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
      void ctxRef.current?.close();
      ctxRef.current = null;
      chunksRef.current = [];
      stopSpeaking();
    };
  }, [enabled, speak, startLoop, startRecorder, setPhase]);

  return { phase, level, voice, micError, captureTurn, resumeTurn };
}
