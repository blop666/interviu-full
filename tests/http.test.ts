import { describe, expect, it } from "vitest";
import { z } from "zod";

import { ERROR_STATUS, HttpError, zodToHttpError } from "@/lib/http";

describe("peta kode galat", () => {
  it("memetakan kode ke status HTTP yang benar", () => {
    expect(ERROR_STATUS.VALIDATION_ERROR).toBe(400);
    expect(ERROR_STATUS.UNAUTHENTICATED).toBe(401);
    expect(ERROR_STATUS.CONSENT_REQUIRED).toBe(403);
    expect(ERROR_STATUS.NOT_FOUND).toBe(404);
    expect(ERROR_STATUS.SESSION_STATE_INVALID).toBe(409);
    expect(ERROR_STATUS.PAYLOAD_TOO_LARGE).toBe(413);
    expect(ERROR_STATUS.RATE_LIMITED).toBe(429);
    expect(ERROR_STATUS.QUOTA_EXCEEDED).toBe(429);
    expect(ERROR_STATUS.EXTRACTION_FAILED).toBe(422);
    expect(ERROR_STATUS.JOB_FETCH_FAILED).toBe(422);
    expect(ERROR_STATUS.EVALUATION_INVALID_OUTPUT).toBe(502);
    expect(ERROR_STATUS.PROVIDER_UNAVAILABLE).toBe(502);
    expect(ERROR_STATUS.INTERNAL_ERROR).toBe(500);
  });
});

describe("HttpError", () => {
  it("memakai status default dari kode galat", () => {
    const error = new HttpError("NOT_FOUND", "Tidak ditemukan.");
    expect(error.status).toBe(404);
  });

  it("memperbolehkan status khusus", () => {
    const error = new HttpError("INTERNAL_ERROR", "Gagal.", {
      status: 503,
    });
    expect(error.status).toBe(503);
  });
});

describe("zodToHttpError", () => {
  it("mengubah galat Zod menjadi VALIDATION_ERROR", () => {
    const schema = z.object({
      email: z.string().email(),
      umur: z.number().min(1),
    });
    const parsed = schema.safeParse({ umur: 0 });
    expect(parsed.success).toBe(false);

    if (!parsed.success) {
      const error = zodToHttpError(parsed.error);
      expect(error.code).toBe("VALIDATION_ERROR");
      expect(error.status).toBe(400);
      expect(Object.keys(error.fieldErrors ?? {})).toContain("email");
    }
  });
});
