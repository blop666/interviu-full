import { env } from "@/lib/env";
import { HttpError } from "@/lib/http";
import { azureTtsProvider } from "@/lib/providers/tts/azure";
import { edgeTtsProvider } from "@/lib/providers/tts/edge";
import type {
  TextToSpeechProvider,
  TtsSynthesisInput,
  TtsSynthesisResult,
} from "@/lib/providers/tts/types";

/**
 * Rantai TTS (BR-SPCH-002): Azure Neural -> Edge TTS -> `502`.
 *
 * Urutan ini sengaja: Azure punya kualitas suara lebih baik dan kuota
 * karakter officially, Edge adalah cadangan tanpa kuota. Fallback tidak
 * menggandakan biaya pada kondisi normal karena Azure hanya dipanggil
 * bila memang terkonfigurasi, dan Edge hanya dipanggil bila Azure gagal.
 */
const CHAIN: TextToSpeechProvider[] = [azureTtsProvider, edgeTtsProvider];

export function isTtsConfigured(): boolean {
  return CHAIN.some((provider) => provider.isConfigured());
}

export async function synthesizeSpeech(
  input: TtsSynthesisInput,
): Promise<TtsSynthesisResult> {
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

  const failures: string[] = [];

  for (const provider of CHAIN) {
    if (!provider.isConfigured()) continue;

    try {
      return await provider.synthesize(input);
    } catch (error) {
      failures.push(
        `${provider.name}: ${error instanceof Error ? error.message : "unknown"}`,
      );
      console.error("[interviu] penyedia TTS gagal, mencoba cadangan", {
        provider: provider.name,
        reason: error instanceof Error ? error.message : "unknown",
      });
    }
  }

  throw new HttpError(
    "PROVIDER_UNAVAILABLE",
    "Layanan suara sedang tidak tersedia. Pertanyaan tetap tampil sebagai teks.",
  );
}

export { azureTtsProvider, edgeTtsProvider };
export type { TextToSpeechProvider, TtsSynthesisInput, TtsSynthesisResult };
