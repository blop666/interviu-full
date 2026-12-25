import { env } from "@/lib/env";
import { HttpError } from "@/lib/http";
import { azureSttProvider } from "@/lib/providers/stt/azure";
import { groqSttProvider } from "@/lib/providers/stt/groq";
import type {
  SpeechToTextProvider,
  SttRequest,
  SttResult,
} from "@/lib/providers/stt/types";

/**
 * Rantai STT (BR-SPCH-001): Groq Whisper -> Azure AI Speech -> `502`.
 *
 * Groq dicoba lebih dulu karena free tier-nya jauh lebih besar dan
 * modelnya multi-bahasa. Azure hanya dipanggil bila Groq gagal, sehingga
 * kuota Azure F0 tidak terpakai pada kondisi normal.
 */
const CHAIN: SpeechToTextProvider[] = [groqSttProvider, azureSttProvider];

export function isSttConfigured(): boolean {
  return CHAIN.some((provider) => provider.isConfigured());
}

export async function transcribeSpeech(request: SttRequest): Promise<SttResult> {
  if (env.DEMO_ONLY) {
    throw new HttpError(
      "PROVIDER_UNAVAILABLE",
      "Mode demo sedang aktif: layanan suara dinonaktifkan sementara. Silakan gunakan Sesi Contoh.",
    );
  }

  if (!env.SPEECH_ENABLED) {
    throw new HttpError(
      "PROVIDER_UNAVAILABLE",
      "Layanan suara sedang tidak aktif. Silakan lanjutkan dengan mode teks.",
    );
  }

  for (const provider of CHAIN) {
    if (!provider.isConfigured()) continue;

    try {
      return await provider.transcribe(request);
    } catch (error) {
      if (error instanceof HttpError) throw error;
      console.error("[interviu] penyedia STT gagal, mencoba cadangan", {
        provider: provider.name,
        reason: error instanceof Error ? error.message : "unknown",
      });
    }
  }

  throw new HttpError(
    "PROVIDER_UNAVAILABLE",
    "Layanan suara sedang tidak tersedia. Anda tetap dapat melanjutkan dengan mode teks.",
  );
}

export { azureSttProvider, groqSttProvider };
export type { SpeechToTextProvider, SttRequest, SttResult };
