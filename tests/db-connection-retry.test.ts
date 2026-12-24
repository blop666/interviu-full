import { describe, expect, it } from "vitest";

import {
  createRetryableClient,
  isRetryableConnectionError,
} from "@/lib/db";

/**
 * Pelindung koneksi terputus (EXEC-018).
 *
 * Supavisor (pooler transaksi Supabase) sesekali memutus koneksi yang
 * menganggur. Saat query berikutnya dikirim ke koneksi yang sudah mati,
 * postgres.js gagal dengan `write CONNECTION_CLOSED ...` (cause
 * `read ECONNRESET`) dan request berakhir jadi HTTP 500 - padahal tidak
 * ada masalah pada data.
 *
 * Aturan baru: query yang gagal karena koneksi terputus dicoba ulang
 * SATU kali di koneksi yang baru.
 */

type FakePending = {
  then: (
    onFulfilled?: (value: unknown) => unknown,
    onRejected?: (reason: unknown) => unknown,
  ) => Promise<unknown>;
  catch: (onRejected?: (reason: unknown) => unknown) => Promise<unknown>;
  finally: (onFinally?: () => void) => Promise<unknown>;
  values: () => Promise<unknown>;
};

function pending(result: unknown, error?: unknown): FakePending {
  const make = () => (error ? Promise.reject(error) : Promise.resolve(result));

  return {
    then: (onFulfilled, onRejected) => make().then(onFulfilled, onRejected),
    catch: (onRejected) => make().catch(onRejected),
    finally: (onFinally) => make().finally(onFinally),
    values: () => make().then(() => result),
  };
}

function connectionClosed(): Error {
  const cause = Object.assign(new Error("read ECONNRESET"), {
    code: "ECONNRESET",
    errno: -4077,
  });

  return Object.assign(
    new Error(
      "write CONNECTION_CLOSED aws-0-ap-southeast-2.pooler.supabase.com:6543",
    ),
    { code: "CONNECTION_CLOSED", cause },
  );
}

function fakeClient(behaviour: (attempt: number) => FakePending) {
  let attempts = 0;

  const client = {
    unsafe: () => {
      attempts += 1;
      return behaviour(attempts);
    },
    options: { parsers: {} },
  };

  return {
    client,
    attempts: () => attempts,
  };
}

type ClientArg = Parameters<typeof createRetryableClient>[0];

describe("deteksi galat koneksi", () => {
  it("mengenali connection closed dan rpc reset", () => {
    expect(isRetryableConnectionError(connectionClosed())).toBe(true);
    expect(
      isRetryableConnectionError(
        Object.assign(new Error("x"), { code: "EPIPE" }),
      ),
    ).toBe(true);
    expect(
      isRetryableConnectionError(
        Object.assign(new Error("x"), { code: "57P01" }),
      ),
    ).toBe(true);
  });

  it("tidak mengenali galat data maupun galat biasa", () => {
    expect(
      isRetryableConnectionError(
        Object.assign(new Error("duplicate key"), { code: "23505" }),
      ),
    ).toBe(false);
    expect(isRetryableConnectionError(new Error("boom"))).toBe(false);
    expect(isRetryableConnectionError(undefined)).toBe(false);
    expect(isRetryableConnectionError(null)).toBe(false);
    expect(isRetryableConnectionError("bukan objek")).toBe(false);
  });
});

describe("percobaan ulang saat koneksi terputus", () => {
  it("mencoba ulang query yang gagal karena koneksi terputus", async () => {
    const { client, attempts } = fakeClient((attempt) =>
      attempt === 1 ? pending(null, connectionClosed()) : pending([{ ok: 1 }]),
    );

    const retryable = createRetryableClient(client as unknown as ClientArg);
    const rows = await retryable.unsafe("select 1", []);

    expect(rows).toEqual([{ ok: 1 }]);
    expect(attempts()).toBe(2);
  });

  it("mencoba ulang pada jalur .values() (dipakai Drizzle)", async () => {
    const { client, attempts } = fakeClient((attempt) =>
      attempt === 1 ? pending(null, connectionClosed()) : pending([{ ok: 1 }]),
    );

    const retryable = createRetryableClient(client as unknown as ClientArg);
    const rows = await retryable.unsafe("select 1", []).values();

    expect(rows).toEqual([{ ok: 1 }]);
    expect(attempts()).toBe(2);
  });

  it("tidak mencoba ulang galat data", async () => {
    const dataError = Object.assign(new Error("duplicate key"), {
      code: "23505",
    });
    const { client, attempts } = fakeClient(() => pending(null, dataError));

    const retryable = createRetryableClient(client as unknown as ClientArg);

    await expect(
      retryable.unsafe("insert into t values (1)", []),
    ).rejects.toThrow("duplicate key");
    expect(attempts()).toBe(1);
  });

  it("berhenti setelah satu kali percobaan ulang", async () => {
    const { client, attempts } = fakeClient(() =>
      pending(null, connectionClosed()),
    );

    const retryable = createRetryableClient(client as unknown as ClientArg);

    await expect(retryable.unsafe("select 1", [])).rejects.toThrow(
      /CONNECTION_CLOSED/,
    );
    expect(attempts()).toBe(2);
  });

  it("meneruskan properti lain milik client apa adanya", () => {
    const { client } = fakeClient(() => pending([]));
    const retryable = createRetryableClient(client as unknown as ClientArg);

    expect(retryable.options).toBe(client.options);
  });
});
