import { requireAuth } from "@/lib/auth/session";
import { db } from "@/lib/db";
import { pronunciationResults } from "@/lib/db/schema";
import { turnNumberSchema } from "@/lib/domain/interview";
import { fail, handleError, newRequestId, ok } from "@/lib/http";
import { assessPronunciation } from "@/lib/providers/pronunciation";
import { transcribeSpeech } from "@/lib/providers/stt";
import {
  isLanguageMismatch,
  looksLikeSttPromptLeak,
  normalizeLanguageCode,
} from "@/lib/providers/stt/types";
import { assertRateLimit } from "@/lib/rate-limit";
import {
  assertAudioAcceptable,
  detectAudioMimeType,
  estimateAudioDurationSeconds,
  isAllowedAudioMimeType,
  MAX_AUDIO_BYTES,
  normalizeAudioMimeType,
  readWavDurationSeconds,
} from "@/lib/speech/audio";
import {
  assertSpeechQuotaAvailable,
  consumeSpeechQuota,
} from "@/lib/speech/quota";
import { findTurn, getOwnedSession } from "@/lib/sessions/service";
import type {
  PronunciationResult,
  SpeechTargetLang,
  TranscribeResponseDTO,
} from "@/types/speech";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";
export const maxDuration = 40;

/**
 * API-SPCH-001 - transkrip suara jawaban (opsional penilaian pengucapan).
 *
 * Prinsip yang tidak boleh dilanggar (BR-SPCH-004):
 * - Audio hanya dibaca ke memori, **tidak pernah** ditulis ke disk,
 *   object storage, atau database.
 * - Kegagalan penyedia -> `502 PROVIDER_UNAVAILABLE` supaya FE turun
 *   ke mode teks tanpa membatalkan sesi wawancara.
 */
export async function POST(request: Request) {
  const requestId = newRequestId();

  try {
    const user = await requireAuth({ requireConsent: true });

    await assertRateLimit({
      key: `speech:stt:user:${user.id}`,
      limit: 60,
      windowMs: 10 * 60 * 1000,
    });

    const form = await request.formData();
    const audioEntry = form.get("audio");
    const rawSessionId = form.get("sessionId");
    const targetLang = String(form.get("targetLang") ?? "");
    const rawTurnNo = form.get("turnNo");
    const assessPronunciationRequested =
      String(form.get("assessPronunciation") ?? "false") === "true";

    if (!(audioEntry instanceof File)) {
      return fail(
        "VALIDATION_ERROR",
        "Berkas audio tidak ditemukan. Silakan ulangi rekaman atau ketik jawabanmu.",
        { requestId },
      );
    }

    const hasSessionContext =
      typeof rawSessionId === "string" && rawSessionId.trim().length > 0;
    let validatedSessionId: string | null = null;
    let turnNoValue: number | null = null;

    if (hasSessionContext) {
      const trimmedSessionId = rawSessionId.trim();
      if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(trimmedSessionId)) {
        return fail("VALIDATION_ERROR", "sessionId tidak valid.", { requestId });
      }
      validatedSessionId = trimmedSessionId;

      const turnNo = turnNumberSchema.safeParse(rawTurnNo);
      if (!turnNo.success) {
        return fail(
          "VALIDATION_ERROR",
          "Nomor giliran tidak valid.",
          { requestId, fieldErrors: { turnNo: turnNo.error.issues.map((i) => i.message) } },
        );
      }
      turnNoValue = turnNo.data;

      // Isolasi tenant: sesi milik orang lain harus `404`, bukan `403`.
      const session = await getOwnedSession(validatedSessionId, user.id);
      if (!session) {
        return fail("NOT_FOUND", "Sesi tidak ditemukan.", { requestId });
      }

      const turn = await findTurn(validatedSessionId, turnNoValue);
      if (!turn) {
        return fail("NOT_FOUND", "Giliran tidak ditemukan.", { requestId });
      }
    }

    if (!["en-US", "de-DE", "ja-JP"].includes(targetLang)) {
      return fail("VALIDATION_ERROR", "targetLang tidak valid.", { requestId });
    }
    const lang = targetLang as SpeechTargetLang;

    const initialMimeType = normalizeAudioMimeType(
      audioEntry.type || "application/octet-stream",
    );

    // Ukuran diketahui dari metadata multipart, jadi tetap ditolak sebelum
    // buffer dibaca. MIME generic/keliru perlu dibaca lebih dulu agar format
    // sebenarnya dapat diverifikasi dari magic bytes.
    if (audioEntry.size > MAX_AUDIO_BYTES && isAllowedAudioMimeType(initialMimeType)) {
      assertAudioAcceptable({
        mimeType: initialMimeType,
        byteLength: audioEntry.size,
      });
    }

    const audio = new Uint8Array(await audioEntry.arrayBuffer());

    // Container asli menjadi sumber MIME final, sehingga header generic atau
    // ekstensi file yang salah dari browser tidak membuat audio valid ditolak.
    const detectedMime = detectAudioMimeType(audio);
    const mimeType = detectedMime ?? initialMimeType;

    assertAudioAcceptable({
      mimeType,
      byteLength: audioEntry.size,
    });

    // Kuota dicek sebelum memanggil penyedia (lihat `lib/speech/quota.ts`).
    await assertSpeechQuotaAvailable({ userId: user.id });

    const result = await transcribeSpeech({
      audio,
      mimeType,
      targetLang: lang,
    });

    if (result.transcript.length === 0) {
      return fail(
        "VALIDATION_ERROR",
        "Suara tidak terdengar, silakan ulangi atau ketik teks.",
        { requestId },
      );
    }

    if (looksLikeSttPromptLeak(result.transcript)) {
      return fail(
        "VALIDATION_ERROR",
        "Suara belum terbaca jelas. Silakan ulangi jawaban dengan menunggu sampai pertanyaan selesai.",
        { requestId },
      );
    }

    // Durasi dari penyedia kalau ada; kalau tidak, pakai header WAV atau
    // perkiraan bitrate. Tidak ada audio yang dibaca ulang.
    const wavDuration = mimeType.includes("wav")
      ? readWavDurationSeconds(audio)
      : null;
    const durationSeconds =
      result.durationSeconds > 0
        ? result.durationSeconds
        : (wavDuration ?? estimateAudioDurationSeconds(audio.length, mimeType));

    await consumeSpeechQuota({
      userId: user.id,
      seconds: durationSeconds,
    });

    const pronunciation: PronunciationResult = assessPronunciationRequested
      ? await assessPronunciation({
          audio,
          mimeType,
          targetLang: lang,
          referenceText: result.transcript,
        })
      : { available: false, prosodyStatus: "not_available" as const, words: [] };

    // Hanya metadata kata yang disimpan - tidak ada audio (BR-SPCH-004).
    if (pronunciation.available && validatedSessionId && turnNoValue !== null) {
      await db.insert(pronunciationResults).values({
        sessionId: validatedSessionId,
        userId: user.id,
        turnNumber: turnNoValue,
        provider: "azure",
        locale: lang,
        targetLang,
        status: "available",
        prosodyStatus: pronunciation.prosodyStatus,
        words: pronunciation.words.map((word) => ({
          word: word.word,
          score: word.accuracyScore,
          errorType: word.status,
        })),
      });
    }

    const response: TranscribeResponseDTO = {
      transcript: result.transcript,
      language: lang,
      // Bahasa hasil deteksi, bukan bahasa target: transkrip harus
      // jujur mengikuti apa yang diucapkan pengguna (EXEC-025).
      detectedLanguage: normalizeLanguageCode(result.detectedLanguage),
      languageMismatch: isLanguageMismatch(
        result.detectedLanguage,
        lang,
        result.transcript,
      ),
      confidence: result.confidence,
      pronunciation,
    };

    return ok(response, { requestId });
  } catch (error) {
    return handleError(error, requestId);
  }
}
