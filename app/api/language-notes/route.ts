import { and, desc, eq, lt, or } from "drizzle-orm";

import { requireAuth } from "@/lib/auth/session";
import { db } from "@/lib/db";
import { languageNotes } from "@/lib/db/schema";
import {
  languageNoteInputSchema,
  languageNoteQuerySchema,
} from "@/lib/domain/profile";
import { fail, handleError, newRequestId, ok, parseJsonBody } from "@/lib/http";
import type {
  LanguageNoteDTO,
  LanguageNoteListResponse,
} from "@/types/profile";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

type NoteRow = typeof languageNotes.$inferSelect;

export function toNoteDto(row: NoteRow): LanguageNoteDTO {
  return {
    id: row.id,
    targetLang: row.targetLang as LanguageNoteDTO["targetLang"],
    category: row.category as LanguageNoteDTO["category"],
    pattern: row.pattern,
    explanationId: row.explanationId,
    frequency: row.frequency,
    isActive: row.isActive,
    lastSeenAt: row.lastSeenAt.toISOString(),
    createdAt: row.createdAt.toISOString(),
  };
}

export async function GET(request: Request) {
  const requestId = newRequestId();

  try {
    const user = await requireAuth();
    const url = new URL(request.url);

    const parsed = languageNoteQuerySchema.safeParse({
      targetLang: url.searchParams.get("targetLang") ?? undefined,
      activeOnly: url.searchParams.get("activeOnly") ?? undefined,
      cursor: url.searchParams.get("cursor") ?? undefined,
      limit: url.searchParams.get("limit") ?? undefined,
    });

    if (!parsed.success) {
      return fail("VALIDATION_ERROR", "Parameter query tidak valid.", {
        requestId,
      });
    }

    const filters = [eq(languageNotes.userId, user.id)];

    if (parsed.data.targetLang) {
      filters.push(eq(languageNotes.targetLang, parsed.data.targetLang));
    }

    if (parsed.data.activeOnly !== undefined) {
      filters.push(eq(languageNotes.isActive, parsed.data.activeOnly));
    }

    if (parsed.data.cursor) {
      const cursorRows = await db
        .select({ createdAt: languageNotes.createdAt })
        .from(languageNotes)
        .where(eq(languageNotes.id, parsed.data.cursor))
        .limit(1);

      const cursor = cursorRows[0];
      if (cursor) {
        filters.push(
          or(
            lt(languageNotes.createdAt, cursor.createdAt),
            and(
              eq(languageNotes.createdAt, cursor.createdAt),
              lt(languageNotes.id, parsed.data.cursor),
            ),
          )!,
        );
      }
    }

    const rows = await db
      .select()
      .from(languageNotes)
      .where(and(...filters))
      .orderBy(desc(languageNotes.createdAt), desc(languageNotes.id))
      .limit(parsed.data.limit + 1);

    const hasMore = rows.length > parsed.data.limit;
    const page = hasMore ? rows.slice(0, parsed.data.limit) : rows;

    const response: LanguageNoteListResponse = {
      items: page.map(toNoteDto),
      nextCursor: hasMore ? (page[page.length - 1]?.id ?? null) : null,
    };

    return ok(response, { requestId });
  } catch (error) {
    return handleError(error, requestId);
  }
}

export async function POST(request: Request) {
  const requestId = newRequestId();

  try {
    const user = await requireAuth();
    const body = await parseJsonBody(request, languageNoteInputSchema);

    const inserted = await db
      .insert(languageNotes)
      .values({
        userId: user.id,
        targetLang: body.targetLang,
        category: body.category,
        pattern: body.pattern,
        explanationId: body.explanationId ?? null,
      })
      .returning();

    const row = inserted[0];
    if (!row) {
      throw new Error("Gagal menyimpan catatan bahasa.");
    }

    return ok(toNoteDto(row), { status: 201, requestId });
  } catch (error) {
    return handleError(error, requestId);
  }
}
