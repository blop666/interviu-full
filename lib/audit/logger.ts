import { db } from "@/lib/db";
import { auditEvents } from "@/lib/db/schema";

/**
 * Kunci yang isinya tidak boleh masuk audit_events (BR-OPS-003).
 * Nilai diganti penanda, bukan dihapus, agar jejak tetap terbaca.
 */
const REDACTED_KEYS = new Set([
  "answer",
  "answerText",
  "apiKey",
  "body",
  "content",
  "cv",
  "cvText",
  "email",
  "extractedText",
  "password",
  "prompt",
  "rawText",
  "secret",
  "text",
  "token",
  "transcript",
]);

const MAX_VALUE_LENGTH = 200;

export function redactMetadata(
  input: Record<string, unknown>,
): Record<string, unknown> {
  const output: Record<string, unknown> = {};

  for (const [key, value] of Object.entries(input)) {
    if (REDACTED_KEYS.has(key)) {
      output[key] = "[redacted]";
      continue;
    }

    if (typeof value === "string") {
      output[key] =
        value.length > MAX_VALUE_LENGTH
          ? `${value.slice(0, MAX_VALUE_LENGTH)}…`
          : value;
      continue;
    }

    if (typeof value === "number" || typeof value === "boolean" || value === null) {
      output[key] = value;
      continue;
    }

    output[key] = "[redacted]";
  }

  return output;
}

export type AuditEventInput = {
  actorId?: string | null;
  action: string;
  resourceType: string;
  resourceId?: string | null;
  metadata?: Record<string, unknown>;
};

/**
 * Catat event kritis ke audit_events.
 * Kegagalan pencatatan tidak boleh menggagalkan aksi pengguna — error
 * dicatat ke log server (tanpa isi sensitif) dan request tetap lanjut.
 */
export async function recordAuditEvent(input: AuditEventInput): Promise<void> {
  try {
    await db.insert(auditEvents).values({
      actorId: input.actorId ?? null,
      action: input.action,
      resourceType: input.resourceType,
      resourceId: input.resourceId ?? null,
      metadata: redactMetadata(input.metadata ?? {}),
    });
  } catch (error) {
    console.error("[interviu] gagal menulis audit event", {
      action: input.action,
      reason: error instanceof Error ? error.message : "unknown",
    });
  }
}
