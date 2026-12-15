import { env, isAzureSpeechConfigured } from "@/lib/env";
import {
  notAvailablePronunciation,
  wordStatusFromAccuracy,
  type PronunciationAssessmentProvider,
  type PronunciationRequest,
} from "@/lib/providers/pronunciation/types";
import type { PronunciationResult, PronunciationWord } from "@/types/speech";

const AZURE_TIMEOUT_MS = 20_000;

type AzureWord = {
  Word?: string;
  PronunciationAssessment?: {
    AccuracyScore?: number;
    ErrorType?: string;
  };
};

type AzurePhrase = {
  Words?: AzureWord[];
};

type AzureResponse = {
  NBestPhrases?: AzurePhrase[];
  RecognitionStatus?: string;
};

/**
 * Adapter penilaian pengucapan Azure AI Speech - **hanya `en-US`**
 * (BR-SPCH-001).
 *
 * CATATAN PENTING (keputusan K-1): endpoint Azure untuk Pronunciation
 * Assessment hanya menerima audio WAV PCM 16 kHz, sementara rekaman dari
 * browser (WebM/Opus) tidak bisa dikirim langsung ke sana tanpa
 * pengonversi audio di server. Konversi itu tidak ada di Batch 3, jadi
 * adapter ini **dorman**: begitu Azure terkonfigurasi, jalur ini akan
 * aktif otomatis; sampai itu, hasilnya `not_available` yang jujur.
 */
export const azurePronunciationProvider: PronunciationAssessmentProvider = {
  name: "azure",

  isConfigured() {
    return isAzureSpeechConfigured();
  },

  supports(targetLang) {
    return targetLang === "en-US";
  },

  async assess(request: PronunciationRequest): Promise<PronunciationResult> {
    if (!isAzureSpeechConfigured()) {
      return notAvailablePronunciation();
    }

    // Azure Pronunciation Assessment hanya menerima WAV PCM 16 kHz.
    if (!request.mimeType.includes("wav")) {
      return notAvailablePronunciation();
    }

    const region = env.AZURE_SPEECH_REGION as string;
    const key = env.AZURE_SPEECH_KEY as string;

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), AZURE_TIMEOUT_MS);

    try {
      const response = await fetch(
        `https://${region}.stt.speech.microsoft.com/speech/recognition/conversation/cognitiveservices/v1` +
          `?language=en-US&format=detailed`,
        {
          method: "POST",
          headers: {
            "Ocp-Apim-Subscription-Key": key,
            "Pronunciation-Assessment-Enabled": "true",
            "Content-Type": "audio/wav; codecs=audio/pcm; samplerate=16000",
            Accept: "application/json;text/xml",
            "User-Agent": "InterviU/1.0",
          },
          body: request.audio as unknown as BodyInit,
          signal: controller.signal,
        },
      );

      if (!response.ok) {
        return notAvailablePronunciation();
      }

      const payload = (await response.json()) as AzureResponse;
      const phrase = payload.NBestPhrases?.[0];
      const rawWords = phrase?.Words ?? [];

      const words: PronunciationWord[] = rawWords
        .filter((item) => typeof item.Word === "string" && item.Word.length > 0)
        .map((item) => {
          const accuracy = Math.round(
            Math.min(100, Math.max(0, item.PronunciationAssessment?.AccuracyScore ?? 0)),
          );
          return {
            word: item.Word as string,
            accuracyScore: accuracy,
            status: wordStatusFromAccuracy(accuracy),
          };
        });

      if (words.length === 0) {
        return notAvailablePronunciation();
      }

      return {
        available: true,
        prosodyStatus: "available",
        words,
      };
    } catch {
      return notAvailablePronunciation();
    } finally {
      clearTimeout(timer);
    }
  },
};
