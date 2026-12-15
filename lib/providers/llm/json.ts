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

export function extractJsonPayload(raw: string): unknown {
  if (typeof raw !== "string") return undefined;

  const withoutReasoning = stripReasoning(raw).trim();
  if (!withoutReasoning) return undefined;

  const fenced = withoutReasoning.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const candidate = (fenced?.[1] ?? withoutReasoning).trim();

  try {
    return JSON.parse(candidate);
  } catch {
    // Bukan JSON utuh - lanjut ke pencarian objek JSON di dalam teks.
  }

  return findJsonPayload(candidate);
}
