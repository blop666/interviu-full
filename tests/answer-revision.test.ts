import { beforeEach, describe, expect, it, vi } from "vitest";

/**
 * Revisi jawaban yang sudah terkirim (fitur "balik ke pertanyaan
 * sebelumnya").
 *
 * Aturan yang dijaga test ini:
 * - jawaban diganti pada giliran yang sama; progres sesi tidak mundur;
 * - evaluasi lama, hasil pengucapan lama, dan laporan lama dibersihkan
 *   supaya tidak ada hasil basi;
 * - sesi yang sudah selesai tidak boleh direvisi (laporan sudah final).
 */

const mocks = vi.hoisted(() => ({
  after: vi.fn((fn: () => unknown) => {
    void fn();
  }),
  requireAuth: vi.fn(),
  loadOwnedSessionWithTurn: vi.fn(),
  evaluateAnswer: vi.fn(),
  linkPronunciationToAnswer: vi.fn(),
  transaction: vi.fn(),
  txSelect: vi.fn(),
  txDelete: vi.fn(),
  txUpdate: vi.fn(),
}));

vi.mock("next/server", async (importOriginal) => {
  const actual = await importOriginal<typeof import("next/server")>();
  return { ...actual, after: mocks.after };
});

vi.mock("@/lib/auth/session", () => ({
  requireAuth: mocks.requireAuth,
}));

vi.mock("@/lib/evaluation/runner", () => ({
  evaluateAnswer: mocks.evaluateAnswer,
}));

vi.mock("@/lib/speech/pronunciation", () => ({
  linkPronunciationToAnswer: mocks.linkPronunciationToAnswer,
}));

vi.mock("@/lib/sessions/service", () => ({
  isValidSessionId: (id: string) =>
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
      id,
    ),
  loadOwnedSessionWithTurn: mocks.loadOwnedSessionWithTurn,
}));

vi.mock("@/lib/db", () => ({
  db: { transaction: mocks.transaction },
  sql: { unsafe: vi.fn() },
}));

import { POST } from "@/app/api/sessions/[sessionId]/turns/[turnNo]/revise/route";

const SESSION_ID = "3f2b7c1e-8a4d-4f2e-9c3b-1d2e3f4a5b6c";
const USER_ID = "b7c1e8a4-4f2e-9c3b-1d2e-3f4a5b6c7d8e";

type Chain = {
  from: () => Chain;
  where: () => Chain;
  limit: () => Chain;
  set: () => Chain;
  returning: () => Chain;
  then: <T>(
    resolve: (value: unknown) => T | PromiseLike<T>,
    reject?: (reason: unknown) => unknown,
  ) => Promise<T>;
};

/** Objek query tiruan: setiap method mengembalikan dirinya, lalu di-resolve. */
function chain(final: unknown): Chain {
  const node = {
    from: () => node,
    where: () => node,
    limit: () => node,
    set: () => node,
    returning: () => node,
    then: (
      resolve: (value: unknown) => unknown,
      reject?: (reason: unknown) => unknown,
    ) => Promise.resolve(final).then(resolve, reject),
  };
  return node as unknown as Chain;
}

function request(body: unknown) {
  return new Request(
    `http://localhost/api/sessions/${SESSION_ID}/turns/2/revise`,
    {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(body),
    },
  );
}

const context = {
  params: Promise.resolve({ sessionId: SESSION_ID, turnNo: "2" }),
};

describe("revisi jawaban", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("menolak id sesi yang bukan uuid tanpa menyentuh database", async () => {
    const res = await POST(
      request({ answerText: "Halo", idempotencyKey: crypto.randomUUID() }),
      { params: Promise.resolve({ sessionId: "bukan-uuid", turnNo: "2" }) },
    );
    expect(res.status).toBe(404);
    expect(mocks.transaction).not.toHaveBeenCalled();
  });

  it("menolak revisi pada sesi yang sudah selesai", async () => {
    mocks.requireAuth.mockResolvedValue({ id: USER_ID });
    mocks.loadOwnedSessionWithTurn.mockResolvedValue({
      session: { id: SESSION_ID, status: "completed", userId: USER_ID },
      turn: { id: "turn-2", turnNumber: 2 },
    });

    const res = await POST(
      request({ answerText: "Halo", idempotencyKey: crypto.randomUUID() }),
      context,
    );

    expect(res.status).toBe(409);
    expect(mocks.transaction).not.toHaveBeenCalled();
  });

  it("menolak revisi saat pertanyaan itu belum terjawab", async () => {
    mocks.requireAuth.mockResolvedValue({ id: USER_ID });
    mocks.loadOwnedSessionWithTurn.mockResolvedValue({
      session: { id: SESSION_ID, status: "in_progress", userId: USER_ID },
      turn: { id: "turn-2", turnNumber: 2 },
    });
    mocks.transaction.mockImplementation(
      async (fn: (tx: unknown) => unknown) =>
        fn({
          select: mocks.txSelect,
          delete: mocks.txDelete,
          update: mocks.txUpdate,
        }),
    );

    mocks.txSelect.mockReturnValue(chain([]));
    mocks.txDelete.mockReturnValue(chain(undefined));
    mocks.txUpdate.mockReturnValue(chain([]));

    const res = await POST(
      request({ answerText: "Halo", idempotencyKey: crypto.randomUUID() }),
      context,
    );

    expect(res.status).toBe(409);
    expect(mocks.evaluateAnswer).not.toHaveBeenCalled();
  });

  it("mengganti jawaban lama dan membersihkan hasil lama", async () => {
    mocks.requireAuth.mockResolvedValue({ id: USER_ID });
    mocks.loadOwnedSessionWithTurn.mockResolvedValue({
      session: { id: SESSION_ID, status: "in_progress", userId: USER_ID },
      turn: { id: "turn-2", turnNumber: 2 },
    });
    mocks.transaction.mockImplementation(
      async (fn: (tx: unknown) => unknown) =>
        fn({
          select: mocks.txSelect,
          delete: mocks.txDelete,
          update: mocks.txUpdate,
        }),
    );
    mocks.txSelect.mockReturnValue(chain([{ id: "answer-1" }]));
    mocks.txDelete.mockReturnValue(chain(undefined));
    mocks.txUpdate.mockReturnValue(chain([{ id: "answer-1" }]));
    mocks.evaluateAnswer.mockResolvedValue(undefined);
    mocks.linkPronunciationToAnswer.mockResolvedValue(undefined);

    const res = await POST(
      request({
        answerText: "Jawaban revisi yang lebih lengkap.",
        inputMode: "voice",
        idempotencyKey: crypto.randomUUID(),
      }),
      context,
    );

    expect(res.status).toBe(200);
    const payload = (await res.json()) as { data: { answerId: string } };
    expect(payload.data.answerId).toBe("answer-1");
    // Evaluasi lama, pengucapan lama, dan laporan lama dibersihkan.
    expect(mocks.txDelete).toHaveBeenCalledTimes(3);
    expect(mocks.evaluateAnswer).toHaveBeenCalledWith("answer-1");
    expect(mocks.linkPronunciationToAnswer).toHaveBeenCalledWith({
      sessionId: SESSION_ID,
      turnNumber: 2,
      answerId: "answer-1",
    });
  });
});
