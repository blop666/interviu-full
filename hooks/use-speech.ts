"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { apiRequest, USE_STUB_BE } from "@/lib/api-client";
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

      const formData = new FormData();
      formData.append("audio", input.audio, "answer.webm");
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
      return apiRequest<Blob>("/api/speech/tts", {
        method: "POST",
        body: JSON.stringify(payload),
      });
    },
  });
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
    async (text: string, targetLang: TargetLang, purpose: TtsRequest["purpose"]) => {
      try {
        const blob = await requestRef.current({ text, targetLang, purpose });
        if (blob) {
          const url = URL.createObjectURL(blob);
          await new Promise<void>((resolve) => {
            const audio = new Audio(url);
            const done = () => {
              setIsPlaying(false);
              resolve();
            };
            audio.onplay = () => setIsPlaying(true);
            audio.onended = done;
            audio.onerror = done;
            void audio.play().catch(done);
          });
          URL.revokeObjectURL(url);
          return;
        }
      } catch {
        // TTS BE gagal → lanjut ke SpeechSynthesis browser.
      }

      if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
      await new Promise<void>((resolve) => {
        const utter = new SpeechSynthesisUtterance(text);
        utter.lang = targetLang;
        utter.onstart = () => setIsPlaying(true);
        const done = () => {
          setIsPlaying(false);
          resolve();
        };
        utter.onend = done;
        utter.onerror = done;
        window.speechSynthesis.cancel();
        window.speechSynthesis.speak(utter);
      });
    },
    [],
  );

  return { speak, isPlaying };
}
