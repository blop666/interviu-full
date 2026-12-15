import { z } from "zod";

import { getSampleSession } from "@/lib/demo/sample";
import { fail, handleError, newRequestId, ok } from "@/lib/http";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const sampleQuerySchema = z.object({
  lang: z.enum(["en-US", "de-DE", "ja-JP"]).default("en-US"),
});

/**
 * Sesi Contoh statis (BR-DEMO-001).
 *
 * Publik, tanpa login, tanpa query database, tanpa pemanggilan LLM.
 * Halaman `/contoh` memakai endpoint ini.
 */
export async function GET(request: Request) {
  const requestId = newRequestId();

  try {
    const url = new URL(request.url);
    const raw = Object.fromEntries(url.searchParams.entries());

    const parsed = sampleQuerySchema.safeParse(raw);
    if (!parsed.success) {
      return fail(
        "VALIDATION_ERROR",
        "Parameter 'lang' harus salah satu dari: en-US, de-DE, ja-JP.",
        { requestId },
      );
    }

    return ok(getSampleSession(parsed.data.lang), { requestId });
  } catch (error) {
    return handleError(error, requestId);
  }
}
