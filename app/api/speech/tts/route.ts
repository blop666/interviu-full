import { NextResponse } from "next/server";
import { z } from "zod";

import { requireAuth } from "@/lib/auth/session";
import { handleError, newRequestId, parseJsonBody } from "@/lib/http";
import { assertRateLimit } from "@/lib/rate-limit";
import {
  assertSpeechQuotaAvailable,
  consumeSpeechQuota,
} from "@/lib/speech/quota";
import {
  readTtsCache,
  ttsCacheKey,
  writeTtsCache,
} from "@/lib/speech/tts-cache";
import { synthesizeSpeech } from "@/lib/providers/tts";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";
export const maxDuration = 45;

export const TTS_TEXT_MAX = 1200;
export const TTS_TARGET_LANGS = ["en-US", "de-DE", "ja-JP"] as const;

const ttsRequestSchema = z.object({
  text: z
    .string()
    .trim()
    .min(1, "Teks tidak boleh kosong.")
    .max(TTS_TEXT_MAX, `Teks maksimal ${TTS_TEXT_MAX} karakter.`),
  targetLang: z.enum(TTS_TARGET_LANGS),
  purpose: z.enum(["question", "pronunciation_example"]),
});

/** Batas permintaan per 10 menit per pengguna dan per tujuan. */
const RATE_LIMITS: Record<z.infer<typeof ttsRequestSchema>["purpose"], number> = {
  // SRS API-SPCH-002: 20 permintaan / 10 menit untuk "Dengar contoh".
  pronunciation_example: 20,
  // Satu sesi berisi 6 giliran; longgarkan supaya sesi + putar ulang
  // tidak ikut terpotong.
  question: 60,
};

/**
 * API-SPCH-002 - sintesis suara pertanyaan / contoh kata.
 *
 * Respons berupa **binary `audio/mpeg`**, bukan envelope JSON, supaya
 * bisa langsung dipakai `<audio src>` di browser.
 */
export async function POST(request: Request) {
  const requestId = newRequestId();

  try {
    const user = await requireAuth({ requireConsent: true });
    const body = await parseJsonBody(request, ttsRequestSchema);

    await assertRateLimit({
      key: `speech:tts:${body.purpose}:user:${user.id}`,
      limit: RATE_LIMITS[body.purpose],
      windowMs: 10 * 60 * 1000,
    });

    const cacheKey = ttsCacheKey({
      userId: user.id,
      text: body.text,
      targetLang: body.targetLang,
      purpose: body.purpose,
    });

    const cached = readTtsCache(cacheKey);
    if (cached) {
      return new NextResponse(Buffer.from(cached.audio) as unknown as BodyInit, {
        status: 200,
        headers: buildHeaders({
          requestId,
          audio: cached.audio,
          contentType: cached.contentType,
          provider: cached.provider,
          cacheStatus: "HIT",
          purpose: body.purpose,
        }),
      });
    }

    // Kuota dicek sebelum memanggil penyedia supaya kuota yang sudah habis
    // tidak menyedot kuota penyedia.
    await assertSpeechQuotaAvailable({ userId: user.id });

    const result = await synthesizeSpeech({
      text: body.text,
      targetLang: body.targetLang,
      purpose: body.purpose,
    });

    writeTtsCache(cacheKey, {
      audio: result.audio,
      contentType: result.contentType,
      durationSeconds: result.durationSeconds,
      provider: result.provider,
    });

    // Detik audio hasil sintesis ikut dihitung sebagai pemakaian suara.
    await consumeSpeechQuota({
      userId: user.id,
      seconds: result.durationSeconds,
    });

    return new NextResponse(
      Buffer.from(result.audio) as unknown as BodyInit,
      {
        status: 200,
        headers: buildHeaders({
          requestId,
          audio: result.audio,
          contentType: result.contentType,
          provider: result.provider,
          cacheStatus: "MISS",
          purpose: body.purpose,
        }),
      },
    );
  } catch (error) {
    return handleError(error, requestId);
  }
}

function buildHeaders(params: {
  requestId: string;
  audio: Uint8Array;
  contentType: string;
  provider: string;
  cacheStatus: "HIT" | "MISS";
  purpose: "question" | "pronunciation_example";
}): Headers {
  return new Headers({
    "Content-Type": params.contentType,
    "Content-Length": String(params.audio.byteLength),
    "X-Request-Id": params.requestId,
    "X-Speech-Provider": params.provider,
    // `HIT` = audio diambil dari cache server, `MISS` = penyedia dipanggil.
    "X-Speech-Cache": params.cacheStatus,
    // Rekaman audio TTS bersifat personal: tidak boleh disimpan
    // oleh proxy/CDN bersama.
    "Cache-Control":
      params.purpose === "pronunciation_example"
        ? "private, max-age=3600"
        : "private, no-store",
  });
}
