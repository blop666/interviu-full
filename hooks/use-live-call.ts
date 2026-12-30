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
  /** Balasan: giliran berikutnya, atau `null` bila sesi selesai. */
  onSegment: (segment: LiveSegment) => Promise<LiveTurn | null>;
  /** Reveal question text after TTS finishes, with text fallback if needed. */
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
  const playedQuestionTurnRef = useRef<number | null>(null);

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
      let next: LiveTurn | null = null;
      try {
        next = await opts.current.onSegment({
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

      // Langkah 3: Giliran berikutnya siap -> bacakan dengan TTS (bila aktif)
      if (next) {
        setPhase("speaking");
        const nextTurnNo = next.turnNo;
        if (playedQuestionTurnRef.current === nextTurnNo) {
          startRecorderRef.current(nextTurnNo);
          setPhase("listening");
          return;
        }
        playedQuestionTurnRef.current = nextTurnNo;
        try {
          if (opts.current.speakerEnabled) {
            const played = await withTimeout(
              speak(next.question, opts.current.targetLang, "question", () => {
                // Teks muncul begitu Visi mulai bicara, bukan setelah audio
                // selesai - pengguna bisa langsung membaca pertanyaannya.
                opts.current.onQuestionAudioReady?.(nextTurnNo);
              }, false),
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
          // Teks pertanyaan WAJIB tampil: audio sukses, gagal, atau timeout.
          opts.current.onQuestionAudioReady?.(nextTurnNo);
        }
        if (!aliveRef.current) return;
        startRecorderRef.current(nextTurnNo);
      } else if (aliveRef.current) {
        // If the background turn did not arrive before the polling deadline,
        // keep the recorder alive on the same turn instead of entering a
        // listening phase with no recorder attached.
        //
        // Target perekaman adalah giliran BERJALAN, bukan giliran spoken:
        // segmen dari giliran lama bisa saja arrives setelah pengguna
        // selesai merevisi jawaban pertanyaan sebelumnya.
        startRecorderRef.current(opts.current.turnNo);
      }
      setPhase("listening");
    },
    [speak, setPhase],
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

  /** Mulai segmen baru untuk revisi jawaban yang sudah lewat. */
  const restartForTurn = useCallback(
    (nextTurnNo: number) => {
      if (!aliveRef.current || opts.current.muted || opts.current.speakerBusy) return;
      const oldRec = recorderRef.current;
      if (oldRec && oldRec.state !== "inactive") {
        oldRec.onstop = null;
        oldRec.ondataavailable = null;
        try {
          oldRec.stop();
        } catch {
          // Abaikan; recorder baru tetap dicoba.
        }
      }
      recorderRef.current = null;
      segmentTurnRef.current = nextTurnNo;
      setPhase("listening");
      startRecorder(nextTurnNo);
    },
    [setPhase, startRecorder],
  );

  useEffect(() => {
    startRecorderRef.current = startRecorder;
  }, [startRecorder]);

  useEffect(() => {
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
      const bootSpeech = opts.current.speakerEnabled
        ? speak(
            opts.current.question,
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
      // Pertanyaan boot sudah dibacakan; tandai supaya tidak diulang
      // ketika pengguna merevisi jawaban dan flow kembali ke giliran ini.
      playedQuestionTurnRef.current = bootTurnNo;
      startRecorder(opts.current.turnNo);
      startLoop();
    };

    void boot();

    return () => {
      cancelled = true;
      aliveRef.current = false;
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

  return { phase, level, voice, micError, restartForTurn };
}
