import { describe, expect, it } from "vitest";

import { extractJsonPayload } from "@/lib/providers/llm/json";

describe("extractJsonPayload", () => {
  it("membaca objek JSON langsung", () => {
    expect(extractJsonPayload('{"a":1}')).toEqual({ a: 1 });
  });

  it("membuang markdown fence", () => {
    const raw = '```json\n{"a":1}\n```';
    expect(extractJsonPayload(raw)).toEqual({ a: 1 });
  });

  it("membuang fence tanpa penanda json", () => {
    const raw = '```\n{"a":1}\n```';
    expect(extractJsonPayload(raw)).toEqual({ a: 1 });
  });

  it("mengambil JSON dari teks berantakan", () => {
    const raw = 'Berikut hasilnya: {"a":1} — selamat!';
    expect(extractJsonPayload(raw)).toEqual({ a: 1 });
  });

  it("mengembalikan undefined untuk keluasan bukan JSON", () => {
    expect(extractJsonPayload("maaf, saya tidak bisa")).toBeUndefined();
    expect(extractJsonPayload("")).toBeUndefined();
  });

  it("tidak memalsukan JSON yang rusak", () => {
    expect(extractJsonPayload("{a:1,}")).toBeUndefined();
  });

  it("membuang blok penalaran model sebelum membaca JSON", () => {
    const raw = [
      "<think>",
      'Perlu cek ["Membuat landing page untuk UMKM lokal"] dulu.',
      "</think>",
      "",
      '{"headline":"Freelance Web Developer","skills":["HTML"]}',
    ].join("\n");

    expect(extractJsonPayload(raw)).toEqual({
      headline: "Freelance Web Developer",
      skills: ["HTML"],
    });
  });

  it("membuang blok penalaran dengan tag lain", () => {
    const raw = '<reasoning>["a"]</reasoning>{"ok":true}';
    expect(extractJsonPayload(raw)).toEqual({ ok: true });
  });

  it("membuang blok penalaran yang tidak ditutup", () => {
    const raw = '<think> masih berpikir {"a":1}';
    expect(extractJsonPayload(raw)).toBeUndefined();
  });

  it("membuang blok penalaran lalu membaca markdown fence", () => {
    const raw = '<think>["x"]</think>\n```json\n{"a":1}\n```';
    expect(extractJsonPayload(raw)).toEqual({ a: 1 });
  });

  it("memilih objek JSON, bukan array yang muncul lebih dulu", () => {
    const raw = 'Catatan [1, 2] lalu jawabannya {"a":1}';
    expect(extractJsonPayload(raw)).toEqual({ a: 1 });
  });

  it("tidak salah potong kurung di dalam string", () => {
    const raw = '{"note":"sebuah } kurung","a":1}';
    expect(extractJsonPayload(raw)).toEqual({ note: "sebuah } kurung", a: 1 });
  });

  it("membaca JSON yang punya newline mentah di dalam string", () => {
    // Model sering menulis newline mentah di dalam nilai string.
    // Secara teknis JSON tidak valid, dan `JSON.parse` menolak dengan
    // `Bad control character in string literal`. Dulu kegagalan itu
    // membuat ekstraktor mengambil objek PERTAMA DI DALAM JSON (satu
    // topik), sehingga keluaran ditolak `SCHEMA_MISMATCH` dan gateway
    // memanggil LLM kedua (EXEC-018).
    const raw = '{"topics":[{"title":"Perkenalan","focus":"baris 1\nbaris 2"}]}';

    expect(extractJsonPayload(raw)).toEqual({
      topics: [{ title: "Perkenalan", focus: "baris 1\nbaris 2" }],
    });
  });

  it("membaca objek luar utuh walau ada karakter kontrol di dalam", () => {
    const raw = [
      "{",
      '  "topics": [',
      '    { "title": "A", "focus": "satu\ttab" },',
      '    { "title": "B", "focus": "dua\r\nbaris" }',
      "  ],",
      '  "matchSummary": { "level": "umum" }',
      "}",
    ].join("\n");

    const parsed = extractJsonPayload(raw) as {
      topics: Array<{ title: string; focus: string }>;
      matchSummary: { level: string };
    };

    expect(Object.keys(parsed)).toEqual(["topics", "matchSummary"]);
    expect(parsed.topics).toHaveLength(2);
    expect(parsed.topics[0].focus).toBe("satu\ttab");
    expect(parsed.topics[1].focus).toBe("dua\r\nbaris");
  });

  it("memperbaiki escape JSON yang tidak dikenal", () => {
    // Model kadang menulis `\l` atau `\k` - bukan escape JSON yang sah.
    // `JSON.parse` menolak dengan "Bad escaped character in JSON".
    const raw = '{"a":"ialect\\leftrightarrow keputusan"}';

    expect(extractJsonPayload(raw)).toEqual({
      a: "ialectleftrightarrow keputusan",
    });
  });

  it("mempertahankan escape JSON yang sah", () => {
    const raw = '{"a":"tab\\there\\nnewline \\u00e9 \\\\ backslash"}';

    expect(extractJsonPayload(raw)).toEqual({
      a: "tab\there\nnewline \u00e9 \\ backslash",
    });
  });

  it("tidak mengarang isi saat escape rusak dan JSON tetap tidak utuh", () => {
    const raw = '{"a":"truncated \\l here';

    expect(extractJsonPayload(raw)).toBeUndefined();
  });

  it("tetap menolak JSON yang rusak secara nyata", () => {
    expect(extractJsonPayload('{"a":1,,}')).toBeUndefined();
    expect(extractJsonPayload('{"a":"tidak ditutup}')).toBeUndefined();
  });
});
