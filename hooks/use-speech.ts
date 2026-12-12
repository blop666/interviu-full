"use client";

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
