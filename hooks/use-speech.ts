"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { apiRequest, apiRequestWithMeta, USE_STUB_BE } from "@/lib/api-client";
import type { TargetLang } from "@/types/profile";
import type { TranscribeResponseDTO, TtsRequest } from "@/types/speech";

export function useTranscribeAudio() {
  return useMutation({
    mutationFn: async (input: {
      audio: Blob;
      targetLang: TargetLang;
      sessionId: string;
      turnNo: number;
      assessPronunciation: boolean;
    }) => {
      if (USE_STUB_BE) {
        return {
          transcript:
            "I worked on a React dashboard project during my internship and improved the layout.",
          language: input.targetLang,
          confidence: 0.92,
          pronunciation: {
            available: true,
            prosodyStatus: input.targetLang === "en-US" ? "available" : "not_available",
            words: [
              { word: "worked", accuracyScore: 88, status: "good" },
              { word: "project", accuracyScore: 65, status: "needs_practice" },
            ],
          },
        } satisfies TranscribeResponseDTO;
      }

      const mime = input.audio.type || "audio/webm";
      let filename = "answer.webm";
      if (mime.includes("mp4") || mime.includes("m4a")) filename = "answer.mp4";
      else if (mime.includes("ogg")) filename = "answer.ogg";
      else if (mime.includes("wav")) filename = "answer.wav";

      const formData = new FormData();
      formData.append("audio", input.audio, filename);
      formData.append("targetLang", input.targetLang);
      formData.append("sessionId", input.sessionId);
      formData.append("turnNo", String(input.turnNo));
      formData.append("assessPronunciation", String(input.assessPronunciation));

      return apiRequest<TranscribeResponseDTO>("/api/speech/transcribe", {
        method: "POST",
        body: formData,
      });
    },
  });
}

export function usePlayTts() {
  return useMutation({
    mutationFn: async (payload: TtsRequest) => {
      if (USE_STUB_BE) {
        return null;
      }
      const response = await apiRequestWithMeta<Blob>("/api/speech/tts", {
        method: "POST",
        body: JSON.stringify(payload),
      });
      return {
        blob: response.data,
        provider: response.headers.get("X-Speech-Provider") ?? "unknown",
        cache: response.headers.get("X-Speech-Cache") ?? "MISS",
      };
    },
  });
}

/** Set referensi global untuk mencegah Garbage Collection memotong pemutaran audio di Chromium/Safari. */
const activeAudioSet = new Set<HTMLAudioElement>();
const activeUtteranceSet = new Set<SpeechSynthesisUtterance>();
let playbackGeneration = 0;

/**
 * Browser fallback hanya dipakai untuk tombol TTS biasa. Pertanyaan
 * interviewer memakai provider server utama agar suara tetap natural.
 *
 * Batas waktu menunggu audio dari server TTS.
 *
 * Nilai lama (1.200 ms) **terlalu pendek** untuk latensi TTS Edge di
 * produksi (4-10 detik), sehingga client selalu menyerah dan jatuh ke
 * `window.speechSynthesis` - suara robot yang报答 suara Edge.
 * Pengukuran produksi (EXEC-024): sukses 6,4-10,4 detik, gagal (502)
 * 4,0-4,3 detik. Batas ini harus **lebih besar** dari budget server
 * (2 host x 12 detik = 24 detik), supaya jawaban natural dari server
 * tidak kalah dari fallback browser yang justru lebih jelek.
 */
const TTS_SERVER_RESPONSE_TIMEOUT_MS = 30_000;

async function withServerResponseTimeout<T>(promise: Promise<T>): Promise<T> {
  let timer: number | undefined;
  try {
    return await Promise.race([
      promise,
      new Promise<T>((_, reject) => {
        timer = window.setTimeout(
          () => reject(new Error("TTS server response timeout")),
          TTS_SERVER_RESPONSE_TIMEOUT_MS,
        );
      }),
    ]);
  } finally {
    if (timer !== undefined) window.clearTimeout(timer);
  }
}

/** Buka izin audio di browser (autoplay unlock) saat tombol ditekan oleh gestur pengguna. */
export function unlockAudioContext() {
  if (typeof window === "undefined") return;
  try {
    const AudioCtx =
      window.AudioContext ??
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (AudioCtx) {
      const ctx = new AudioCtx();
      if (ctx.state === "suspended") {
        void ctx.resume();
      }
      setTimeout(() => {
        void ctx.close();
      }, 500);
    }
  } catch {
    // ignore
  }
}

function stopAllActiveAudio() {
  // Invalidate requests that are still waiting for the TTS server.
  playbackGeneration += 1;
  for (const audio of activeAudioSet) {
    try {
      audio.pause();
      audio.removeAttribute("src");
      audio.load();
    } catch {
      // ignore
    }
  }
  activeAudioSet.clear();

  if (typeof window !== "undefined" && "speechSynthesis" in window) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // ignore
    }
  }
  activeUtteranceSet.clear();
}

/**
 * Hentikan pemutaran suara yang sedang berjalan.
 *
 * Dipakai saat alur interview perlu keluar lebih cepat (mis. pemutaran TTS
 * melewati batas waktu) supaya suara lama tidak ikut tertangkap mikrofon.
 */
export function stopSpeaking() {
  stopAllActiveAudio();
}

/**
 * Memutar teks sebagai suara dan resolve ketika suara selesai.
 * Stub BE → fallback `SpeechSynthesis` browser.
 *
 * Identitas fungsi dijaga stabil (isi diambil dari ref) supaya efek pemanggil
 * tidak restart saat render ulang.
 */
export function useTtsSpeaker() {
  const { mutateAsync } = usePlayTts();
  const requestRef = useRef(mutateAsync);
  useEffect(() => {
    requestRef.current = mutateAsync;
  }, [mutateAsync]);
  const [isPlaying, setIsPlaying] = useState(false);

  const speak = useCallback(
    async (
      text: string,
      targetLang: TargetLang,
      purpose: TtsRequest["purpose"],
      onPlaybackStart?: () => void,
      allowBrowserFallback = true,
    ) => {
      // Jangan pernah mengirim payload kosong ke endpoint TTS. Ini bisa
      // terjadi saat Room berpindah dari countdown ke active sebelum turn
      // pertama selesai dipasang; teks tetap akan muncul lewat fallback Room.
      if (!text.trim()) {
        onPlaybackStart?.();
        return;
      }
      stopAllActiveAudio();
      const generation = playbackGeneration;
      let fallbackGeneration = generation;

      try {
        // Timeout berlaku untuk semua pemanggil: kalau server benar-benar
        // macet, giliran interview tidak boleh tertahan belasan detik.
        const result = await withServerResponseTimeout(
          requestRef.current({ text, targetLang, purpose }),
        );
        if (generation !== playbackGeneration) return;
        if (result?.blob) {
          if (process.env.NODE_ENV !== "production") {
            console.info("[interviu] TTS audio source", {
              provider: result.provider,
              cache: result.cache,
            });
          }
          const blob = result.blob;
          const url = URL.createObjectURL(blob);
          await new Promise<void>((resolve, reject) => {
            const audio = new Audio();
            activeAudioSet.add(audio);

            let settled = false;
            const cleanup = () => {
              if (settled) return;
              settled = true;
              activeAudioSet.delete(audio);
              setIsPlaying(false);
              try {
                audio.removeEventListener("ended", finish);
                audio.removeEventListener("error", handleError);
                audio.removeEventListener("playing", handlePlaying);
              } catch {
                // ignore
              }
              URL.revokeObjectURL(url);
            };
            const finish = () => {
              if (settled) return;
              cleanup();
              resolve();
            };
            const handleError = () => {
              if (settled) return;
              cleanup();
              reject(new Error("Audio playback failed"));
            };

            audio.preload = "auto";
            audio.src = url;
            audio.addEventListener("ended", finish);
            audio.addEventListener("error", handleError);
            const handlePlaying = () => onPlaybackStart?.();
            audio.addEventListener("playing", handlePlaying, { once: true });
            // `pause` juga bisa terjadi spontan pada browser/mobile ketika
            // tab kehilangan fokus. Jangan menganggap itu sebagai audio
            // selesai, kecuali pause memang dipicu stopSpeaking() yang sudah
            // menaikkan playbackGeneration.
            audio.addEventListener("pause", () => {
              if (generation !== playbackGeneration) finish();
            });

            setIsPlaying(true);
            const playPromise = audio.play();
            if (playPromise !== undefined) {
              playPromise.catch(() => {
                // Autoplay dicekal atau decoder gagal → batalkan & fallback ke SpeechSynthesis
                handleError();
              });
            }
          });
          return;
        }
      } catch (error) {
        // Jika playback ini sudah dibatalkan oleh navigasi atau pertanyaan
        // baru, jangan menghidupkan fallback lama. Untuk error/timeout biasa,
        // buat generasi baru agar respons server yang terlambat tidak bisa
        // memulai audio setelah browser fallback sudah berbicara.
        if (generation !== playbackGeneration) return;
        if (!allowBrowserFallback) throw error;
        playbackGeneration += 1;
        fallbackGeneration = playbackGeneration;

        // TTS BE gagal / autoplay dicekal → lanjut ke SpeechSynthesis browser.
        if (process.env.NODE_ENV !== "production") {
          console.warn("[interviu] TTS server/audio playback gagal; memakai browser fallback", {
            reason: error instanceof Error ? error.message : String(error),
          });
        }
      }

      if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
      await new Promise<void>((resolve) => {
        const utter = new SpeechSynthesisUtterance(text);
        activeUtteranceSet.add(utter);
        utter.lang = targetLang;

        let settled = false;
        const finish = () => {
          if (settled) return;
          settled = true;
          activeUtteranceSet.delete(utter);
          setIsPlaying(false);
          resolve();
        };

        utter.onstart = () => {
          if (fallbackGeneration !== playbackGeneration) {
            finish();
            return;
          }
          setIsPlaying(true);
          onPlaybackStart?.();
        };
        utter.onend = finish;
        utter.onerror = finish;

        // Bug Chromium: speechSynthesis bisa terhenti tanpa onend bila teks panjang.
        const resumeInterval = setInterval(() => {
          if (!settled && window.speechSynthesis.speaking) {
            window.speechSynthesis.resume();
          } else {
            clearInterval(resumeInterval);
          }
        }, 3000);

        try {
          window.speechSynthesis.cancel();
          window.speechSynthesis.speak(utter);
        } catch {
          clearInterval(resumeInterval);
          finish();
        }
      });
    },
    [],
  );

  return { speak, isPlaying };
}
