import { env, isGroqConfigured } from "@/lib/env";
import { HttpError } from "@/lib/http";
import {
  deriveConfidence,
  STT_LANGUAGE_CODES,
  SttProviderError,
  type SpeechToTextProvider,
  type SttRequest,
  type SttResult,
} from "@/lib/providers/stt/types";

const GROQ_TRANSCRIPTION_URL =
  "https://api.groq.com/openai/v1/audio/transcriptions";
const GROQ_MODEL = "whisper-large-v3-turbo";
const GROQ_TIMEOUT_MS = 15_000;

/** Prompt pemandu Whisper untuk meningkatkan kejelasan pengenalan konteks wawancara kerja. */
const WHISPER_PROMPTS: Record<string, string> = {
  "en-US":
    "Job interview response in English, discussion of work experience, projects, skills, education, and technical background.",
  "de-DE":
    "Vorstellungsgespräch auf Deutsch, Berufserfahrung, Projekte, Fähigkeiten und Ausbildung.",
  "ja-JP":
    "日本語での面接の回答、職務経験、プロジェクト、スキル、自己PR。",
};

type GroqSegment = {
  avg_logprob?: number;
  no_speech_prob?: number;
};

type GroqVerboseResponse = {
  text?: string;
  language?: string;
  duration?: number;
  segments?: GroqSegment[];
};

function extensionForMime(mimeType: string): string {
  if (mimeType.includes("webm")) return "webm";
  if (mimeType.includes("ogg")) return "ogg";
  if (mimeType.includes("wav")) return "wav";
  if (mimeType.includes("mp4")) return "mp4";
  if (mimeType.includes("m4a")) return "m4a";
  if (mimeType.includes("mpeg")) return "mp3";
  return "bin";
}

/**
 * Adapter STT Groq Whisper - primer tanpa biaya (BR-SPCH-001).
 *
 * Audio dikirim sebagai multipart dan **tidak pernah** ditulis ke disk
 * atau database (BR-SPCH-004).
 */
export const groqSttProvider: SpeechToTextProvider = {
  name: "groq",

  isConfigured() {
    return isGroqConfigured();
  },

  async transcribe(request: SttRequest): Promise<SttResult> {
    if (!isGroqConfigured()) {
      throw new SttProviderError("groq", "Kunci Groq belum diisi.");
    }

    const ext = extensionForMime(request.mimeType);
    const form = new FormData();
    form.append(
      "file",
      new File([request.audio as unknown as BlobPart], `rekaman.${ext}`, {
        type: request.mimeType,
      }),
      `rekaman.${ext}`,
    );
    form.append("model", GROQ_MODEL);
    form.append("response_format", "verbose_json");
    form.append("language", STT_LANGUAGE_CODES[request.targetLang]);
    form.append("temperature", "0");
    const guidePrompt = WHISPER_PROMPTS[request.targetLang];
    if (guidePrompt) {
      form.append("prompt", guidePrompt);
    }

    const sendRequest = async () => {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), GROQ_TIMEOUT_MS);
      try {
        const response = await fetch(GROQ_TRANSCRIPTION_URL, {
          method: "POST",
          headers: {
            Authorization: `Bearer ${env.GROQ_API_KEY as string}`,
          },
          body: form,
          signal: controller.signal,
        });

        if (!response.ok) {
          const rawError = await response.text().catch(() => "");
          let parsedMessage = "";
          try {
            const errJson = JSON.parse(rawError);
            parsedMessage = errJson?.error?.message ?? rawError;
          } catch {
            parsedMessage = rawError;
          }

          console.error("[interviu] Groq STT gagal:", {
            status: response.status,
            message: parsedMessage,
          });

          return { ok: false as const, status: response.status, message: parsedMessage };
        }

        const payload = (await response.json()) as GroqVerboseResponse;
        return { ok: true as const, payload };
      } finally {
        clearTimeout(timer);
      }
    };

    try {
      let res = await sendRequest();

      // Retry 1x untuk galat sementara (429 rate limit atau 5xx server error)
      if (!res.ok && (res.status === 429 || res.status >= 500)) {
        await new Promise((r) => setTimeout(r, 750));
        res = await sendRequest();
      }

      if (!res.ok) {
        // Bedakan file media tidak valid (desah/noise) dari kegagalan server
        if (
          res.status === 400 ||
          res.message.includes("valid media file") ||
          res.message.includes("audio_too_short")
        ) {
          throw new HttpError(
            "VALIDATION_ERROR",
            "Suara tidak terdengar jelas, silakan ulangi jawaban Anda.",
          );
        }

        throw new SttProviderError(
          "groq",
          `Layanan menolak permintaan (HTTP ${res.status}): ${res.message}`,
        );
      }

      const payload = res.payload;
      const segments = payload.segments ?? [];
      const first = segments[0];

      return {
        transcript: (payload.text ?? "").trim(),
        detectedLanguage: payload.language ?? request.targetLang,
        confidence: deriveConfidence({
          avgLogprob: first?.avg_logprob,
          noSpeechProb: first?.no_speech_prob,
        }),
        durationSeconds:
          typeof payload.duration === "number" &&
          Number.isFinite(payload.duration)
            ? payload.duration
            : 0,
        provider: "groq",
      };
    } catch (error) {
      if (error instanceof HttpError || error instanceof SttProviderError) throw error;
      const reason =
        error instanceof Error ? error.message : "Kesalahan tidak diketahui.";
      throw new SttProviderError("groq", reason);
    }
  },
};
