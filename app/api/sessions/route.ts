import { and, eq } from "drizzle-orm";

import { requireAuth } from "@/lib/auth/session";
import { db } from "@/lib/db";
import { jobPostings, profiles, sessions } from "@/lib/db/schema";
import { normalizeLimit } from "@/lib/domain/pagination";
import { createSessionSchema } from "@/lib/domain/plan";
import {
  fail,
  handleError,
  HttpError,
  newRequestId,
  ok,
  parseJsonBody,
} from "@/lib/http";
import { consumeSessionQuota } from "@/lib/quota/usage";
import { markAbandonedSessions } from "@/lib/sessions/abandon";
import { listSessions } from "@/lib/sessions/list";
import { toSessionSummary } from "@/lib/sessions/service";
import type { SessionStatus, TargetLang } from "@/types/plan";
import type { SessionSummaryDTO } from "@/types/plan";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function POST(request: Request) {
  const requestId = newRequestId();

  try {
    const user = await requireAuth({ requireConsent: true });
    const body = await parseJsonBody(request, createSessionSchema);

    const profileRows = await db
      .select({ id: profiles.id })
      .from(profiles)
      .where(and(eq(profiles.id, body.profileId), eq(profiles.userId, user.id)))
      .limit(1);

    if (!profileRows[0]) {
      return fail("NOT_FOUND", "Profil karier tidak ditemukan.", { requestId });
    }

    if (body.jobPostingId) {
      const jobRows = await db
        .select({ id: jobPostings.id })
        .from(jobPostings)
        .where(
          and(
            eq(jobPostings.id, body.jobPostingId),
            eq(jobPostings.userId, user.id),
          ),
        )
        .limit(1);

      if (!jobRows[0]) {
        return fail("NOT_FOUND", "Lowongan kerja tidak ditemukan.", { requestId });
      }
    }

    await consumeSessionQuota(user.id);

    const inserted = await db
      .insert(sessions)
      .values({
        userId: user.id,
        targetLang: body.targetLang,
        level: body.level,
        mode: body.mode,
        status: "draft",
        currentTurn: 0,
        profileId: body.profileId,
        jobPostingId: body.jobPostingId ?? null,
      })
      .returning();

    const row = inserted[0];
    if (!row) {
      throw new Error("Gagal membuat sesi.");
    }

    const dto: SessionSummaryDTO = toSessionSummary(row);

    return ok(dto, { status: 201, requestId });
  } catch (error) {
    return handleError(error, requestId);
  }
}

export async function GET(request: Request) {
  const requestId = newRequestId();

  try {
    const user = await requireAuth();
    const url = new URL(request.url);

    // VR-HOME-001: limit 1..30 (default 10), cursor base64 `createdAt|id`,
    // filter opsional `targetLang` & `status`.
    const limit = normalizeLimit(url.searchParams.get("limit"));
    const cursor = url.searchParams.get("cursor");
    const targetLangRaw = url.searchParams.get("targetLang");
    const statusRaw = url.searchParams.get("status");

    const targetLang = parseTargetLang(targetLangRaw);
    const status = parseSessionStatus(statusRaw);

    // Lazy check: sesi `in_progress` yang idle > 2 jam ditandai `abandoned`
    // SEBELUM query daftar (BR-INT-005).
    await markAbandonedSessions(user.id);

    const page = await listSessions(user.id, {
      cursor,
      limit,
      targetLang,
      status,
    });

    return ok(page, { requestId, nextCursor: page.nextCursor });
  } catch (error) {
    return handleError(error, requestId);
  }
}

const TARGET_LANGS: TargetLang[] = ["en-US", "de-DE", "ja-JP"];
const SESSION_STATUSES: SessionStatus[] = [
  "draft",
  "in_progress",
  "completed",
  "partial",
  "abandoned",
];

function parseTargetLang(raw: string | null): TargetLang | null {
  if (raw === null || raw === "") return null;

  const value = raw as TargetLang;
  if (!TARGET_LANGS.includes(value)) {
    throw new HttpError(
      "VALIDATION_ERROR",
      "Filter targetLang harus salah satu dari en-US, de-DE, atau ja-JP.",
    );
  }

  return value;
}

function parseSessionStatus(raw: string | null): SessionStatus | null {
  if (raw === null || raw === "") return null;

  const value = raw as SessionStatus;
  if (!SESSION_STATUSES.includes(value)) {
    throw new HttpError(
      "VALIDATION_ERROR",
      "Filter status harus salah satu dari draft, in_progress, completed, partial, atau abandoned.",
    );
  }

  return value;
}
