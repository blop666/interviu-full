import { env, isAzureSpeechConfigured } from "@/lib/env";
import {
  deriveConfidence,
  STT_LANGUAGE_CODES,
  SttProviderError,
  type SpeechToTextProvider,
  type SttRequest,
  type SttResult,
} from "@/lib/providers/stt/types";

const AZURE_TIMEOUT_MS = 15_000;

type AzurePhrase = {
  confidence?: number;
  phrase?: string;
};

type AzureResponse = {
  NBestPhrases?: AzurePhrase[];
  TopNBestPhrases?: AzurePhrase[];
  DurationInTicks?: number;
  RecognitionStatus?: string;
};

/** Satu tick Azure = 100 nanodetik. */
const AZURE_TICKS_PER_SECOND = 10_000_000;

/**
 * Adapter STT Azure AI Speech - fallback (BR-SPCH-001).
 *
 * Memakai REST pendek (audio <= 25 MB) sehingga tidak perlu SDK.
 * Adapter ini **dorman** selama kunci Azure kosong.
 */
export const azureSttProvider: SpeechToTextProvider = {
  name: "azure",

  isConfigured() {
    return isAzureSpeechConfigured();
  },

  async transcribe(request: SttRequest): Promise<SttResult> {
    if (!isAzureSpeechConfigured()) {
      throw new SttProviderError("azure", "Kunci Azure Speech belum diisi.");
    }

    const region = env.AZURE_SPEECH_REGION as string;
    const key = env.AZURE_SPEECH_KEY as string;
    const language = STT_LANGUAGE_CODES[request.targetLang];

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), AZURE_TIMEOUT_MS);

    try {
      const response = await fetch(
        `https://${region}.stt.speech.microsoft.com/speech/recognition/conversation/cognitiveservices/v1` +
          `?language=${language}&format=detailed`,
        {
          method: "POST",
          headers: {
            "Ocp-Apim-Subscription-Key": key,
            "Content-Type": azureContentType(request.mimeType),
            Accept: "application/json;text/xml",
            "User-Agent": "InterviU/1.0",
          },
          body: request.audio as unknown as BodyInit,
          signal: controller.signal,
        },
      );

      if (!response.ok) {
        throw new SttProviderError(
          "azure",
          `Layanan menolak permintaan (HTTP ${response.status}).`,
        );
      }

      const payload = (await response.json()) as AzureResponse;
      const phrase =
        payload.NBestPhrases?.[0] ?? payload.TopNBestPhrases?.[0];
      const ticks = payload.DurationInTicks ?? 0;

      // Azure mengirim keyakinan langsung (0..1) - tidak perlu turunan.
      const confidence =
        typeof phrase?.confidence === "number" &&
        Number.isFinite(phrase.confidence)
          ? Math.round(Math.min(1, Math.max(0, phrase.confidence)) * 1000) / 1000
          : deriveConfidence({ avgLogprob: null, noSpeechProb: null });

      return {
        transcript: (phrase?.phrase ?? "").trim(),
        detectedLanguage: request.targetLang,
        confidence,
        durationSeconds: ticks / AZURE_TICKS_PER_SECOND,
        provider: "azure",
      };
    } catch (error) {
      if (error instanceof SttProviderError) throw error;
      const reason =
        error instanceof Error ? error.message : "Kesalahan tidak diketahui.";
      throw new SttProviderError("azure", reason);
    } finally {
      clearTimeout(timer);
    }
  },
};

/** Azure menerima audio terkompresi lewat parameter `codecs`. */
function azureContentType(mimeType: string): string {
  if (mimeType.includes("webm")) return "audio/webm; codecs=opus";
  if (mimeType.includes("ogg")) return "audio/ogg; codecs=opus";
  return mimeType;
}
