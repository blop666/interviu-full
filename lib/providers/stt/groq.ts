import { env, isGroqConfigured } from "@/lib/env";
import { HttpError } from "@/lib/http";
import {
  deriveConfidence,
  needsJapaneseScriptRepair,
  SttProviderError,
  type SpeechToTextProvider,
  type SttRequest,
  type SttResult,
} from "@/lib/providers/stt/types";

const GROQ_TRANSCRIPTION_URL =
  "https://api.groq.com/openai/v1/audio/transcriptions";
const GROQ_MODEL = "whisper-large-v3-turbo";
const GROQ_TIMEOUT_MS = 15_000;

/**
 * Prompt pemandu Whisper untuk meningkatkan kejelasan pengenalan konteks
 * wawancara kerja.
 *
 * PENTING (EXEC-025): prompt ini **tidak boleh menyebut bahasa**.
 * Prompt yang menyebut bahasa target membuat Whisper memaksa keluarannya
 * ke bahasa itu, sehingga jawaban pengguna dalam bahasa lain ikut
 * "diterjemahkan" ke bahasa target. Contoh terverifikasi: jawaban bahasa
 * Inggris saat latihan Alman keluar sebagai "Es wird meine Herz mit der
 * Unschwung unspeakable ..." - bukan transkrip asli.
 *
 * Prompt netral (hanya istilah domain) terbukti aman untuk en/de/ja:
 * bahasa yang terdeteksi tetap sesuai bahasa yang diucapkan.
 */
const WHISPER_GUIDE_PROMPT =
  "Job interview answer about work experience, projects, skills, education, and technical background.";

/**
 * Petunjuk khusus aksara Jepang. Ini bukan instruksi untuk menerjemahkan:
 * bahasa lain tetap harus ditulis dalam bahasa aslinya. Petunjuk ini dipakai
 * pada request repair saja, setelah auto-detect menghasilkan romaji/salah
 * label, supaya jawaban Inggris di sesi Jepang tidak ikut dipaksa ke Jepang.
 */
const JAPANESE_SCRIPT_REPAIR_PROMPT =
  "日本語の面接回答。日本語の発話はひらがな、カタカナ、漢字で書き起こす。英語など日本語以外の発話は翻訳せず、話された言語のまま書き起こす。";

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

    const createForm = (options?: { language?: string; prompt?: string }) => {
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
      form.append("temperature", "0");
      if (options?.language) form.append("language", options.language);
      form.append("prompt", options?.prompt ?? WHISPER_GUIDE_PROMPT);
      return form;
    };

    const sendRequest = async (
      options?: { language?: string; prompt?: string },
      timeoutMs = GROQ_TIMEOUT_MS,
    ) => {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), timeoutMs);
      try {
        const response = await fetch(GROQ_TRANSCRIPTION_URL, {
          method: "POST",
          headers: {
            Authorization: `Bearer ${env.GROQ_API_KEY as string}`,
          },
          body: createForm(options),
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
      let selectedPayload = payload;

      // Whisper kadang mengembalikan romaji dan melabelinya sebagai English
      // untuk ucapan Jepang. Lakukan repair hanya pada kasus mencurigakan;
      // audio pertama tetap dipakai untuk jawaban bahasa lain agar tidak
      // menghidupkan kembali bug pemaksaan bahasa (EXEC-025).
      if (
        request.targetLang === "ja-JP" &&
        needsJapaneseScriptRepair(payload.text, payload.language)
      ) {
        // Keep the repair request auto-detected as well. The prompt asks for
        // Japanese script when the speech is Japanese, but forcing
        // `language=ja` can translate or distort non-Japanese audio recorded
        // during a Japanese practice session.
        const repaired = await sendRequest(
          { prompt: JAPANESE_SCRIPT_REPAIR_PROMPT },
          8_000,
        );

        if (
          repaired.ok &&
          repaired.payload.text &&
          /[\u3040-\u30ff\u3400-\u9fff]/u.test(repaired.payload.text)
        ) {
          selectedPayload = repaired.payload;
        }
      }

      const segments = selectedPayload.segments ?? [];
      const first = segments[0];

      return {
        transcript: (selectedPayload.text ?? "").trim(),
        detectedLanguage: selectedPayload.language ?? request.targetLang,
        confidence: deriveConfidence({
          avgLogprob: first?.avg_logprob,
          noSpeechProb: first?.no_speech_prob,
        }),
        durationSeconds:
          typeof selectedPayload.duration === "number" &&
          Number.isFinite(selectedPayload.duration)
            ? selectedPayload.duration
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
