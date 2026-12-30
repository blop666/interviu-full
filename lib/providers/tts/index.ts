import { env } from "@/lib/env";
import { HttpError } from "@/lib/http";
import { azureTtsProvider } from "@/lib/providers/tts/azure";
import { edgeTtsProvider } from "@/lib/providers/tts/edge";
import {
  TtsProviderError,
  type TextToSpeechProvider,
  type TtsSynthesisInput,
  type TtsSynthesisResult,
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
      const reason = error instanceof Error ? error.message : "unknown";
      failures.push(`${provider.name}: ${reason}`);
      console.error("[interviu] penyedia TTS gagal, mencoba cadangan", {
        provider: provider.name,
        reason,
        // Diagnosa aman dari adapter: id endpoint, tahap, dan kode
        // WebSocket. Tidak ada token, cookie, query URL, atau teks
        // pertanyaan di sini.
        ...(error instanceof TtsProviderError ? error.diagnostics : {}),
      });
    }
  }

  console.error("[interviu] seluruh penyedia TTS gagal", { failures });

  throw new HttpError(
    "PROVIDER_UNAVAILABLE",
    "Layanan suara sedang tidak tersedia. Pertanyaan tetap tampil sebagai teks.",
  );
}

export { azureTtsProvider, edgeTtsProvider };
export type { TextToSpeechProvider, TtsSynthesisInput, TtsSynthesisResult };
