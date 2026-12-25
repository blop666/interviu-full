"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useTtsSpeaker, useTranscribeAudio } from "@/hooks/use-speech";
import { IDLE_VAD, MIN_SEGMENT_MS, stepVad, type VadState } from "@/lib/live-audio";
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
}

interface LiveCallOptions {
  enabled: boolean;
  muted: boolean;
  /** Saat mati, interviewer tidak membacakan pertanyaan dengan suara. */
  speakerEnabled: boolean;
  sessionId: string;
  targetLang: TargetLang;
  question: string;
  turnNo: number;
  /** Balasan: giliran berikutnya, atau `null` bila sesi selesai. */
  onSegment: (segment: LiveSegment) => Promise<LiveTurn | null>;
  onError: (message: string | null) => void;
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
  sessionId,
  targetLang,
  question,
  turnNo,
  onSegment,
  onError,
}: LiveCallOptions) {
  const [phase, setPhase] = useState<LivePhase>("idle");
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
    onError,
    muted,
    speakerEnabled,
  });
  useEffect(() => {
    opts.current = {
      sessionId,
      targetLang,
      question,
      turnNo,
      onSegment,
      onError,
      muted,
      speakerEnabled,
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

  const startRecorder = useCallback((nextTurnNo: number) => {
    const rec = recorderRef.current;
    if (!rec || rec.state !== "inactive") return;
    chunksRef.current = [];
    segmentTurnRef.current = nextTurnNo;
    vadRef.current = IDLE_VAD;
    segmentMsRef.current = 0;
    // Timeslice 250ms: audio masuk dalam potongan, jadi mute benar-benar
    // membuang rekaman (bukan hanya menahan buffer di akhir).
    rec.start(250);
  }, []);

  useEffect(() => {
    segmentTurnRef.current = turnNo;
  }, [turnNo]);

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
        rec.stop();
      }
    } else if (aliveRef.current && (!rec || rec.state === "inactive")) {
      startRecorder(segmentTurnRef.current);
    }
  }, [muted, startRecorder]);

  const handleSegmentStop = useCallback(async () => {
    if (!aliveRef.current) return;
    const rec = recorderRef.current;
    const chunks = chunksRef.current;
    chunksRef.current = [];
    const duration = segmentMsRef.current;
    segmentMsRef.current = 0;
    vadRef.current = IDLE_VAD;
    cuttingRef.current = false;

    const blob = new Blob(chunks, { type: rec?.mimeType || "audio/webm" });

    // Terlalu pendek bukan jawaban; lanjut mendengarkan.
    if (blob.size === 0 || duration < MIN_SEGMENT_MS) {
      startRecorder(segmentTurnRef.current);
      setPhase("listening");
      return;
    }

    setPhase("processing");
    const spokenTurnNo = segmentTurnRef.current;

    // Langkah 1: Transkripsi audio ke teks (STT)
    let res: TranscribeResponseDTO;
    try {
      res = await transcribeRef.current({
        audio: blob,
        targetLang: opts.current.targetLang,
        sessionId: opts.current.sessionId,
        turnNo: spokenTurnNo,
        assessPronunciation: true,
      });
      // Berhasil transkripsi: bersihkan pesan peringatan sebelumnya
      opts.current.onError(null);
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : "Layanan suara sedang tidak tersedia. Percakapan dapat dilanjutkan lewat panel obrolan teks.";
      opts.current.onError(msg);
      if (!aliveRef.current) return;
      startRecorder(segmentTurnRef.current);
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
      });
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : "Gagal memproses jawaban. Silakan coba lagi.";
      opts.current.onError(msg);
      if (!aliveRef.current) return;
      startRecorder(segmentTurnRef.current);
      setPhase("listening");
      return;
    }

    if (!aliveRef.current) return;

    // Langkah 3: Giliran berikutnya siap -> bacakan dengan TTS (bila aktif)
    if (next) {
      setPhase("speaking");
      if (opts.current.speakerEnabled) {
        try {
          await speak(next.question, opts.current.targetLang, "question");
        } catch {
          // Kegagalan audio TTS tidak boleh memblokir jalannya giliran;
          // teks pertanyaan sudah tampil di panggung dan panel obrolan.
        }
      }
      if (!aliveRef.current) return;
      startRecorder(next.turnNo);
    }
    setPhase("listening");
  }, [speak, startRecorder]);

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

      // Mikrofon bisu: jangan potong segmen.
      if (opts.current.muted) {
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
      if (typeof navigator === "undefined" || !navigator.mediaDevices?.getUserMedia) {
        setMicError("Browser tidak mendukung akses mikrofon.");
        setPhase("error");
        return;
      }

      let stream: MediaStream;
      try {
        stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      } catch {
        setMicError("Izin mikrofon ditolak atau mikrofon tidak tersedia.");
        setPhase("error");
        opts.current.onError("Izin mikrofon ditolak atau mikrofon tidak tersedia.");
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

      try {
        const rec = new MediaRecorder(stream);
        rec.ondataavailable = (e) => {
          if (e.data.size > 0 && !opts.current.muted) {
            chunksRef.current.push(e.data);
          }
        };
        rec.onstop = () => {
          void handleSegmentStop();
        };
        recorderRef.current = rec;
      } catch {
        setMicError("Perekam suara tidak tersedia di browser ini.");
        setPhase("error");
        opts.current.onError("Perekam suara tidak tersedia di browser ini.");
        return;
      }

      aliveRef.current = true;
      setPhase("speaking");
      if (opts.current.speakerEnabled) {
        await speak(opts.current.question, opts.current.targetLang, "question");
      }
      if (cancelled || !aliveRef.current) return;
      startRecorder(opts.current.turnNo);
      startLoop();
      setPhase("listening");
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
    };
  }, [enabled, handleSegmentStop, speak, startLoop, startRecorder]);

  return { phase, level, voice, micError };
}
