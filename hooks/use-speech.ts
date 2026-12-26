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
    ) => {
      stopAllActiveAudio();

      try {
        const result = await requestRef.current({ text, targetLang, purpose });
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
            const finish = () => {
              if (settled) return;
              settled = true;
              activeAudioSet.delete(audio);
              setIsPlaying(false);
              try {
                audio.removeEventListener("ended", finish);
                audio.removeEventListener("error", finish);
              } catch {
                // ignore
              }
              URL.revokeObjectURL(url);
              resolve();
            };

            audio.preload = "auto";
            audio.src = url;
            audio.addEventListener("ended", finish);
            audio.addEventListener("error", finish);
            audio.addEventListener("pause", () => {
              if (audio.ended || audio.currentTime === 0) finish();
            });

            setIsPlaying(true);
            const playPromise = audio.play();
            // Reveal a question at the moment the browser starts playback,
            // rather than when the TTS request merely returns a blob.
            onPlaybackStart?.();
            if (playPromise !== undefined) {
              playPromise.catch(() => {
                // Autoplay dicekal atau decoder gagal → batalkan & fallback ke SpeechSynthesis
                activeAudioSet.delete(audio);
                setIsPlaying(false);
                URL.revokeObjectURL(url);
                reject(new Error("Audio playback failed or autoplay blocked"));
              });
            }
          });
          return;
        }
      } catch (error) {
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
