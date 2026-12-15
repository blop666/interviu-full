import { sql } from "drizzle-orm";

import { withTimeout } from "@/lib/async";
import { db } from "@/lib/db";
import { env } from "@/lib/env";
import {
  fail,
  getClientIp,
  handleError,
  newRequestId,
  ok,
} from "@/lib/http";
import { assertRateLimit } from "@/lib/rate-limit";
import { isPronunciationConfigured } from "@/lib/providers/pronunciation";
import { isSttConfigured } from "@/lib/providers/stt";
import { isTtsConfigured } from "@/lib/providers/tts";
import type { HealthDTO, ProviderState } from "@/types/health";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const DB_PING_TIMEOUT_MS = 2_000;

async function pingDatabase(): Promise<boolean> {
  try {
    await withTimeout(db.execute(sql`SELECT 1`), DB_PING_TIMEOUT_MS);
    return true;
  } catch {
    return false;
  }
}

function providerState(configured: boolean): ProviderState {
  return configured ? "configured" : "not_configured";
}

export async function GET(request: Request) {
  const requestId = newRequestId();

  try {
    // Rate limit dicebut best-effort: bila DB mati, health check tetap
    // harus melaporkan kondisi sebenarnya, bukan 500.
    try {
      await assertRateLimit({
        key: `health:ip:${getClientIp(request)}`,
        limit: 60,
        windowMs: 60_000,
      });
    } catch {
      // diabaikan dengan sengaja
    }

    const databaseUp = await pingDatabase();

    const health: HealthDTO = {
      status: databaseUp ? "ok" : "degraded",
      database: databaseUp ? "up" : "down",
      demoOnly: env.DEMO_ONLY,
      providers: {
        llm: providerState(Boolean(env.LLM_API_KEY)),
        // STT terkonfigurasi bila ada Groq **atau** Azure (STT chain).
        stt: providerState(env.SPEECH_ENABLED && isSttConfigured()),
        // TTS terkonfigurasi bila ada Azure **atau** Edge (Edge tidak
        // butuh kunci, jadi selalu tersedia saat `SPEECH_ENABLED`).
        tts: providerState(env.SPEECH_ENABLED && isTtsConfigured()),
        // Penilaian pengucapan hanya bisa lewat Azure.
        pronunciation: providerState(isPronunciationConfigured()),
      },
      timestamp: new Date().toISOString(),
    };

    if (!databaseUp) {
      return fail(
        "INTERNAL_ERROR",
        "Layanan sedang tidak tersedia sementara.",
        { status: 503, requestId },
      );
    }

    return ok(health, { requestId });
  } catch (error) {
    return handleError(error, requestId);
  }
}
