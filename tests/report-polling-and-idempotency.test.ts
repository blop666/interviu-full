import { beforeEach, describe, expect, it, vi } from "vitest";

import { ApiClientError } from "@/types/api";
import {
  getReportRefetchInterval,
  isTerminalReportError,
  shouldRetryReportQuery,
} from "@/hooks/use-report";

const mocks = vi.hoisted(() => ({
  getOwnedSession: vi.fn(),
  runStructuredJson: vi.fn(),
  dbSelect: vi.fn(),
  dbInsert: vi.fn(),
  dbUpdate: vi.fn(),
}));

vi.mock("@/lib/sessions/service", () => ({
  getOwnedSession: mocks.getOwnedSession,
}));

vi.mock("@/lib/providers/llm/gateway", () => ({
  runStructuredJson: mocks.runStructuredJson,
}));

vi.mock("@/lib/env", () => ({
  env: { DEMO_ONLY: false },
}));

vi.mock("@/lib/db", () => ({
  db: {
    select: mocks.dbSelect,
    insert: mocks.dbInsert,
    update: mocks.dbUpdate,
  },
}));

import { buildReport } from "@/lib/report/builder";
import {
  answers,
  corrections,
  evaluations,
  languageNotes,
  pronunciationResults,
  reports,
  turns,
} from "@/lib/db/schema";

const SESSION_ID = "3f2b7c1e-8a4d-4f2e-9c3b-1d2e3f4a5b6c";
const USER_ID = "b7c1e8a4-4f2e-9c3b-1d2e-3f4a5b6c7d8e";

function selectChain(rows: unknown) {
  const node = {
    from: () => node,
    where: () => node,
    orderBy: () => node,
    limit: () => node,
    then: (
      resolve: (value: unknown) => unknown,
      reject?: (reason: unknown) => unknown,
    ) => Promise.resolve(rows).then(resolve, reject),
  };
  return node;
}

function insertChain(rows: unknown) {
  const node = {
    values: () => node,
    onConflictDoNothing: () => node,
    returning: () => node,
    then: (
      resolve: (value: unknown) => unknown,
      reject?: (reason: unknown) => unknown,
    ) => Promise.resolve(rows).then(resolve, reject),
  };
  return node;
}

function makeReportRow(overrides: Record<string, unknown> = {}) {
  return {
    id: "11111111-1111-4111-8111-111111111111",
    sessionId: SESSION_ID,
    userId: USER_ID,
    isPartial: false,
    contentScore: 78,
    languageScore: 80,
    overallScore: "79.00",
    summaryId: "Ringkasan laporan siap.",
    topPriorities: ["Pertajam struktur STAR."],
    decisionTrace: {
      turnsEvaluated: 1,
      verifiedCorrectionsCount: 0,
      droppedCorrectionsCount: 0,
      notesUpdatedCount: 0,
    },
    createdAt: new Date("2026-12-30T10:00:00.000Z"),
    updatedAt: new Date("2026-12-30T10:00:00.000Z"),
    ...overrides,
  };
}

describe("useSessionReport terminal vs transient error handling", () => {
  it("treats 409 SESSION_STATE_INVALID and 4xx terminal statuses as non-retryable", () => {
    const conflictError = new ApiClientError(409, {
      code: "SESSION_STATE_INVALID",
      message: "Laporan hanya bisa dibuat setelah sesi selesai atau dihentikan.",
      requestId: "req_1",
    });
    const notFoundError = new ApiClientError(404, {
      code: "NOT_FOUND",
      message: "Sesi tidak ditemukan.",
      requestId: "req_2",
    });
    const authError = new ApiClientError(401, {
      code: "UNAUTHENTICATED",
      message: "Silakan masuk terlebih dahulu.",
      requestId: "req_3",
    });

    for (const err of [conflictError, notFoundError, authError]) {
      expect(isTerminalReportError(err)).toBe(true);
      expect(shouldRetryReportQuery(0, err)).toBe(false);
      expect(
        getReportRefetchInterval({ state: { data: undefined, error: err } }),
      ).toBe(false);
    }
  });

  it("retries transient 502/network failures and keeps polling until data arrives", () => {
    const transientError = new ApiClientError(502, {
      code: "PROVIDER_UNAVAILABLE",
      message: "Penyedia sibuk.",
      requestId: "req_4",
    });
    const networkError = new Error("Failed to fetch");

    for (const err of [transientError, networkError]) {
      expect(isTerminalReportError(err)).toBe(false);
      expect(shouldRetryReportQuery(0, err)).toBe(true);
      expect(shouldRetryReportQuery(7, err)).toBe(true);
      expect(shouldRetryReportQuery(8, err)).toBe(false);
      expect(
        getReportRefetchInterval({ state: { data: undefined, error: err } }),
      ).toBe(1600);
    }

    expect(
      getReportRefetchInterval({
        state: {
          data: {
            sessionId: SESSION_ID,
            status: "completed",
            isPartial: false,
            isEstimation: true,
            targetLang: "en-US",
            mode: "practice",
            level: "intermediate",
            contentScore: 80,
            languageScore: 80,
            overallScore: 80,
            summaryId: "OK",
            topPriorities: [],
            pronunciationCard: { available: false, priorityWords: [], noteId: "" },
            decisionTrace: {
              turnsEvaluated: 1,
              verifiedCorrectionsCount: 0,
              droppedCorrectionsCount: 0,
              notesUpdatedCount: 0,
            },
            turnsReview: [],
            createdAt: "2026-12-30T10:00:00.000Z",
          },
          error: null,
        },
      }),
    ).toBe(false);
  });
});

describe("buildReport", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("still throws 409 SESSION_STATE_INVALID for genuinely unfinished sessions", async () => {
    mocks.getOwnedSession.mockResolvedValue({
      id: SESSION_ID,
      userId: USER_ID,
      status: "in_progress",
      targetLang: "en-US",
      mode: "practice",
      level: "intermediate",
    });
    mocks.dbSelect.mockImplementation(() => selectChain([]));

    await expect(
      buildReport({ sessionId: SESSION_ID, userId: USER_ID }),
    ).rejects.toMatchObject({
      code: "SESSION_STATE_INVALID",
      status: 409,
    });
    expect(mocks.runStructuredJson).not.toHaveBeenCalled();
  });

  it("coalesces concurrent in-process calls so LLM runs only once", async () => {
    mocks.getOwnedSession.mockResolvedValue({
      id: SESSION_ID,
      userId: USER_ID,
      status: "completed",
      targetLang: "en-US",
      mode: "practice",
      level: "intermediate",
    });

    const savedRow = makeReportRow();
    mocks.dbSelect.mockImplementation((fields?: unknown) => ({
      from: (table: unknown) => {
        if (table === reports) return selectChain([]);
        if (table === turns) return selectChain([]);
        if (table === answers) return selectChain([]);
        if (table === evaluations) return selectChain([]);
        if (table === corrections) return selectChain([]);
        if (table === pronunciationResults) return selectChain([]);
        if (table === languageNotes && fields) return selectChain([]);
        return selectChain([]);
      },
    }));

    mocks.runStructuredJson.mockImplementation(
      () =>
        new Promise((resolve) =>
          setTimeout(
            () =>
              resolve({
                summaryId: "Ringkasan laporan siap.",
                topPriorities: ["Pertajam struktur STAR."],
              }),
            15,
          ),
        ),
    );

    mocks.dbInsert.mockImplementation(() => insertChain([savedRow]));

    const [first, second] = await Promise.all([
      buildReport({ sessionId: SESSION_ID, userId: USER_ID }),
      buildReport({ sessionId: SESSION_ID, userId: USER_ID }),
    ]);

    expect(mocks.runStructuredJson).toHaveBeenCalledTimes(1);
    expect(first.summaryId).toBe("Ringkasan laporan siap.");
    expect(second.summaryId).toBe("Ringkasan laporan siap.");
  });

  it("handles cross-instance insert conflicts idempotently without updating language_notes twice", async () => {
    mocks.getOwnedSession.mockResolvedValue({
      id: SESSION_ID,
      userId: USER_ID,
      status: "completed",
      targetLang: "en-US",
      mode: "practice",
      level: "intermediate",
    });

    let reportSelectCount = 0;
    const winnerRow = makeReportRow({
      summaryId: "Laporan pemenang race.",
    });

    mocks.dbSelect.mockImplementation(() => ({
      from: (table: unknown) => {
        if (table === reports) {
          reportSelectCount += 1;
          return selectChain(reportSelectCount === 1 ? [] : [winnerRow]);
        }
        return selectChain([]);
      },
    }));

    mocks.runStructuredJson.mockResolvedValue({
      summaryId: "Ringkasan cadangan.",
      topPriorities: ["Fokus pada contoh nyata."],
    });

    // Simulate another worker winning the unique constraint on reports.session_id
    mocks.dbInsert.mockImplementation((table: unknown) => {
      if (table === reports) return insertChain([]);
      return insertChain([]);
    });

    const result = await buildReport({ sessionId: SESSION_ID, userId: USER_ID });

    expect(result.summaryId).toBe("Laporan pemenang race.");
    expect(mocks.dbUpdate).not.toHaveBeenCalled();
  });
});
