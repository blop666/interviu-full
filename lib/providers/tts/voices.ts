import type { SpeechTargetLang } from "@/types/speech";

/**
 * Voice interviewer per bahasa.
 *
 * Satu jenis kelamin konsisten lintas bahasa (BR-SPCH-002).
 *
 * CATATAN (K-2): katalog Edge TTS **tidak** menyediakan
 * `ja-JP-DaichiNeural`; Edge memakai `ja-JP-KeitaNeural`. Azure tetap
 * memakai `ja-JP-DaichiNeural` (katalog Azure lengkap).
 */
export const EDGE_VOICES: Record<SpeechTargetLang, string> = {
  "en-US": "en-US-AndrewNeural",
  "de-DE": "de-DE-ConradNeural",
  "ja-JP": "ja-JP-KeitaNeural",
};

export const AZURE_VOICES: Record<SpeechTargetLang, string> = {
  "en-US": "en-US-AndrewNeural",
  "de-DE": "de-DE-ConradNeural",
  "ja-JP": "ja-JP-DaichiNeural",
};

/**
 * Nada interviewer: sedikit lebih lambat dan sedikit lebih rendah supaya
 * tidak terdengar robot (BR-SPCH-002).
 */
export const INTERVIEWER_PROSODY = {
  rate: "+5%",
  pitch: "0%",
} as const;

const LANGUAGE_RATE: Record<SpeechTargetLang, string> = {
  "en-US": INTERVIEWER_PROSODY.rate,
  "de-DE": "+8%",
  "ja-JP": "+8%",
};

export function escapeSsmlText(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

/**
 * Bangun SSML untuk sintesis suara.
 *
 * SSML yang sama dipakai Azure dan Edge supaya nada interviewer konsisten
 * memakai penyedia mana pun.
 */
export function buildInterviewerSsml(
  text: string,
  voice: string,
  targetLang: SpeechTargetLang,
): string {
  return (
    "<speak version='1.0' xmlns='http://www.w3.org/2001/10/synthesis' " +
    `xml:lang='${targetLang}'>` +
    `<voice name='${voice}'>` +
      `<prosody pitch='${INTERVIEWER_PROSODY.pitch}' rate='${LANGUAGE_RATE[targetLang]}' volume='+0%'>` +
    `${escapeSsmlText(text)}` +
    "</prosody></voice></speak>"
  );
}

/**
 * Estimasi durasi MP3 CBR.
 *
 * Kedua penyedia mengembalikan MP3 CBR 48 kbps mono, sehingga
 * `durasi = byte * 8 / 48000` eksak (bukan perkiraan kasar).
 */
export const MP3_BITRATE_BPS = 48_000;

export function estimateMp3DurationSeconds(byteLength: number): number {
  if (byteLength <= 0) return 0;
  return Math.round((byteLength * 8) / MP3_BITRATE_BPS);
}
