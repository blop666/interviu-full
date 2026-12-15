import { env, isAzureSpeechConfigured } from "@/lib/env";
import {
  AZURE_VOICES,
  buildInterviewerSsml,
  estimateMp3DurationSeconds,
} from "@/lib/providers/tts/voices";
import {
  TtsProviderError,
  type TextToSpeechProvider,
  type TtsSynthesisInput,
  type TtsSynthesisResult,
} from "@/lib/providers/tts/types";

const AZURE_OUTPUT_FORMAT = "audio-24khz-48kbitrate-mono-mp3";
const AZURE_TIMEOUT_MS = 15_000;

/**
 * Adapter TTS Azure AI Speech Neural - primer resmi (BR-SPCH-002).
 *
 * memakai REST biasa (bukan SDK) supaya tidak menambah dependensi dan
 * supaya kunci tetap hanya di server.
 *
 * Adapter ini **dorman** selama `AZURE_SPEECH_KEY` /
 * `AZURE_SPEECH_REGION` kosong. Mengaktifkannya cukup mengisi dua
 * environment variable tersebut - tidak ada perubahan kode.
 */
export const azureTtsProvider: TextToSpeechProvider = {
  name: "azure",

  isConfigured() {
    return isAzureSpeechConfigured();
  },

  async synthesize(input: TtsSynthesisInput): Promise<TtsSynthesisResult> {
    if (!isAzureSpeechConfigured()) {
      throw new TtsProviderError("azure", "Kunci Azure Speech belum diisi.");
    }

    const region = env.AZURE_SPEECH_REGION as string;
    const key = env.AZURE_SPEECH_KEY as string;
    const voice = AZURE_VOICES[input.targetLang];
    const ssml = buildInterviewerSsml(input.text, voice, input.targetLang);

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), AZURE_TIMEOUT_MS);

    try {
      const response = await fetch(
        `https://${region}.tts.speech.microsoft.com/cognitiveservices/v1`,
        {
          method: "POST",
          headers: {
            "Ocp-Apim-Subscription-Key": key,
            "Content-Type": "application/ssml+xml",
            "X-Microsoft-OutputFormat": AZURE_OUTPUT_FORMAT,
            "User-Agent": "InterviU/1.0",
          },
          body: ssml,
          signal: controller.signal,
        },
      );

      if (!response.ok) {
        throw new TtsProviderError(
          "azure",
          `Layanan menolak permintaan (HTTP ${response.status}).`,
        );
      }

      const audio = new Uint8Array(await response.arrayBuffer());
      if (audio.length === 0) {
        throw new TtsProviderError("azure", "Layanan tidak mengirim audio.");
      }

      return {
        audio,
        contentType: "audio/mpeg",
        durationSeconds: estimateMp3DurationSeconds(audio.length),
        provider: "azure",
      };
    } catch (error) {
      if (error instanceof TtsProviderError) throw error;
      const reason =
        error instanceof Error ? error.message : "Kesalahan tidak diketahui.";
      throw new TtsProviderError("azure", reason);
    } finally {
      clearTimeout(timer);
    }
  },
};
