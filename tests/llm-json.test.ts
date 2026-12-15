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
});
