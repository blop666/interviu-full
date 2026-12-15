import { env } from "@/lib/env";
import { azurePronunciationProvider } from "@/lib/providers/pronunciation/azure";
import {
  notAvailablePronunciation,
  type PronunciationAssessmentProvider,
  type PronunciationRequest,
} from "@/lib/providers/pronunciation/types";
import type { PronunciationResult, SpeechTargetLang } from "@/types/speech";

const CHAIN: PronunciationAssessmentProvider[] = [azurePronunciationProvider];

export function isPronunciationConfigured(): boolean {
  return (
    env.PRONUNCIATION_ENABLED &&
    CHAIN.some((provider) => provider.isConfigured())
  );
}

/**
 * Nilai pengucapan.
 *
 * Hasil yang **tidak** tersedia selalu dikembalikan sebagai
 * `not_available` - bukan `0` dan bukan error. Dengan begitu laporan
 * bisa jujur menampilkan "tidak tersedia" untuk `de-DE` dan `ja-JP`
 * (BR-SPCH-001) dan untuk seluruh bahasa sampai Azure dikonfigurasi.
 */
export async function assessPronunciation(
  request: PronunciationRequest,
): Promise<PronunciationResult> {
  if (!env.PRONUNCIATION_ENABLED) {
    return notAvailablePronunciation();
  }
  for (const provider of CHAIN) {
    if (!provider.isConfigured()) continue;
    if (!provider.supports(request.targetLang)) continue;
    const result = await provider.assess(request);
    if (result.available) return result;
  }
  return notAvailablePronunciation();
}

/** `true` bila bahasa target punya penilaian pengucapan yang bisa dihitung. */
export function supportsPronunciation(targetLang: SpeechTargetLang): boolean {
  return CHAIN.some(
    (provider) => provider.isConfigured() && provider.supports(targetLang),
  );
}

export { azurePronunciationProvider, notAvailablePronunciation };
export type { PronunciationAssessmentProvider, PronunciationRequest };
