/**
 * Ekstraksi objek JSON dari keluaran model.
 *
 * Model bahasa kadang membungkus JSON dengan markdown fence, menulis prosa
 * di sekitarnya, atau - yang paling sering terjadi di provider kita -
 * menyisipkan blok penalaran internal (`<think>...</think>`) sebelum
 * jawaban. Blok penalaran itu boleh memuat tanda kurung siku, sehingga
 * pencarian "kurung pertama" akan menemukan posisi yang salah dan JSON
 * yang benar tidak pernah terbaca.
 *
 * Fungsi ini membersihkan keluaran tersebut TANPA pernah memalsukan isi:
 * bila JSON tidak dapat dibaca, fungsi mengembalikan `undefined` agar
 * caller bisa mencoba repair-prompt atau model fallback.
 */

/** Tag penalaran internal yang pernah dipakai model. */
const REASONING_TAGS = ["think", "thinking", "reasoning", "scratchpad"] as const;

const CLOSERS: Record<string, string> = { "{": "}", "[": "]" };

/**
 * Buang blok penalaran internal.
 *
 * Dua bentuk ditangani: yang ditutup dengan benar, dan yang TIDAK ditutup
 * (keluaran model terpotong) - pada kasus terakhir isi setelah tag dibuang
 * semua karena memang tidak ada JSON yang bisa dipercaya setelahnya.
 */
function stripReasoning(text: string): string {
  let result = text;

  for (const tag of REASONING_TAGS) {
    result = result.replace(new RegExp(`<${tag}>[\\s\\S]*?</${tag}>`, "gi"), "");
    result = result.replace(new RegExp(`<${tag}>[\\s\\S]*$`, "gi"), "");
  }

  return result;
}

/**
 * Potong substring JSON yang seimbang mulai dari `start`.
 *
 * Tanda kurung di dalam string tidak dihitung, dan hanya pasangan dengan
 * jenis yang sama yang dihitung, jadi `{"a": [1, 2]}` terpotong utuh.
 */
function sliceBalanced(text: string, start: number): string | undefined {
  const open = text[start];
  const close = CLOSERS[open];
  if (!close) return undefined;

  let depth = 0;
  let inString = false;
  let escaped = false;

  for (let i = start; i < text.length; i += 1) {
    const ch = text[i];

    if (inString) {
      if (escaped) {
        escaped = false;
        continue;
      }
      if (ch === "\\") {
        escaped = true;
        continue;
      }
      if (ch === '"') inString = false;
      continue;
    }

    if (ch === '"') {
      inString = true;
      continue;
    }
    if (ch === open) {
      depth += 1;
      continue;
    }
    if (ch === close) {
      depth -= 1;
      if (depth === 0) return text.slice(start, i + 1);
    }
  }

  return undefined;
}

/**
 * Cari JSON di dalam teks bebas.
 *
 * Objek (`{`) dicek lebih dulu daripada array (`[`), karena seluruh skema
 * di aplikasi ini berupa objek. Setiap posisi kandidat dicoba satu per satu
 * sampai ada yang benar-benar bisa di-parse.
 */
function findJsonPayload(candidate: string): unknown {
  for (const opener of ["{", "["]) {
    for (let i = 0; i < candidate.length; i += 1) {
      if (candidate[i] !== opener) continue;

      const slice = sliceBalanced(candidate, i);
      if (!slice) continue;

      try {
        return JSON.parse(slice);
      } catch {
        // Posisi ini bukan JSON - coba posisi berikutnya.
      }
    }
  }

  return undefined;
}

/** Karakter yang boleh mengikuti `\` di dalam string JSON. */
const VALID_ESCAPES = new Set(['"', "\\", "/", "b", "f", "n", "r", "t"]);

const HEX_PATTERN = /^[0-9a-fA-F]{4}$/;

/**
 * Normalisasi teks JSON yang rusak secara mekanis.
 *
 * Dua kelas kerusakan yang paling sering muncul dari model:
 *
 * 1. **Karakter kontrol mentah di dalam string.** Model menulis newline/tab
 *    mentah (mis. `"focus": "baris 1
 *    baris 2"`). Secara teknis itu JSON tidak valid dan `JSON.parse`
 *    menolak dengan `Bad control character in string literal`. Dulu
 *    kegagalan itu membuat ekstraktor jatuh ke pencarian "kurung pertama",
 *    sehingga yang diambil adalah objek PERTAMA DI DALAM JSON (mis. satu
 *    topik) - bukan objek luarnya. Akibatnya keluaran ditolak sebagai
 *    `SCHEMA_MISMATCH`, gateway mencoba model lagi, dan satu permintaan
 *    berubah jadi dua panggilan LLM (latensi +10 sampai +30 detik).
 * 2. **Escape yang tidak dikenal.** Model menulis `\l` atau `\k` (bukan
 *    escape JSON yang sah), dan `JSON.parse` menolak dengan `Bad escaped
 *    character in JSON`.
 *
 * Perbaikannya HANYA mekanis: newline -> `\n`, tab -> `\t`, dan escape
 * tak dikenal -> karakternya saja (tanpa backslash). Isi teks tidak pernah
 * diubah atau dikarang, jadi tidak ada data yang dipalsukan.
 */
function normalizeJsonText(text: string): string {
  let result = "";
  let inString = false;

  for (let i = 0; i < text.length; i += 1) {
    const char = text[i];
    const code = char.codePointAt(0) ?? 0;

    if (inString) {
      if (char === "\\") {
        const next = text[i + 1];

        if (next === undefined) {
          // Backslash di ujung teks - tidak ada yang bisa dipulihkan.
          break;
        }

        if (next === "u") {
          const hex = text.slice(i + 2, i + 6);
          if (HEX_PATTERN.test(hex)) {
            result += `\\u${hex}`;
            i += 5;
            continue;
          }
          // `\u` tanpa 4 digit hex: pertahankan hurufnya saja.
          result += "u";
          i += 1;
          continue;
        }

        if (VALID_ESCAPES.has(next)) {
          result += `\\${next}`;
          i += 1;
          continue;
        }

        // Escape tak dikenal: simpan karakternya, buang backslashnya.
        result += next;
        i += 1;
        continue;
      }

      if (char === '"') {
        result += char;
        inString = false;
        continue;
      }

      if (code < 0x20) {
        if (char === "\n") result += "\\n";
        else if (char === "\r") result += "\\r";
        else if (char === "\t") result += "\\t";
        else if (char === "\b") result += "\\b";
        else if (char === "\f") result += "\\f";
        else result += `\\u${code.toString(16).padStart(4, "0")}`;
        continue;
      }

      result += char;
      continue;
    }

    if (char === '"') {
      result += char;
      inString = true;
      continue;
    }

    // Di luar string, karakter kontrol selain spasi putih tidak valid
    // di JSON - buang saja. Newline/tab/spasi tetap dibiarkan karena
    // di luar string they are whitespace JSON yang sah.
    if (code < 0x20 && char !== "\n" && char !== "\r" && char !== "\t") {
      continue;
    }

    result += char;
  }

  return result;
}

export function extractJsonPayload(raw: string): unknown {
  if (typeof raw !== "string") return undefined;

  const withoutReasoning = stripReasoning(raw).trim();
  if (!withoutReasoning) return undefined;

  const fenced = withoutReasoning.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const candidate = (fenced?.[1] ?? withoutReasoning).trim();

  const sanitized = normalizeJsonText(candidate);

  try {
    return JSON.parse(sanitized);
  } catch {
    // Bukan JSON utuh - lanjut ke pencarian objek JSON di dalam teks.
  }

  return findJsonPayload(sanitized);
}
