/**
 * Pembuat token `Sec-MS-GEC` versi 2 untuk layanan TTS Edge.
 *
 * Endpoint TTS Edge bersifat **unofficial** (protokol hasil reverse
 * engineering, lihat `rany2/edge-tts`). Layanan menolak koneksi tanpa
 * token `Sec-MS-GEC` yang valid, jadi token harus dihitung dengan cara
 * yang persis sama seperti implementasi upstream.
 *
 * Format token v2: "<CS64 16 hex>-<SHA256 64 hex>".
 *
 * Catatan penting: fungsi SHA-256 di bawah **bukan** SHA-256 standar.
 * Modul upstream memakai varian yang sengaja diubah (permutasi register
 * di dalam blok 8 ronde dan penambahan konstanta khusus). Karena itu
 * implementasi ini transliterasi **harus persis** dari upstream -
 * mengganti ronde dengan SHA-256 standar akan menghasilkan token yang
 * ditolak layanan.
 *
 * Semua perkalian 32-bit memakai `Math.imul` agar tidak kehilangan
 * presisi (perkalian `number` biasa mulai salah di atas 2^53).
 */

const TRUSTED_CLIENT_TOKEN = "6A5AA1D4EAFF4E9FB37E23D68491D6F4";
const WIN_EPOCH = 11_644_473_600;
const S_TO_NS = 1e9;
const U32 = 0xffffffff;

const SHA256_INITIAL = [
  0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c,
  0x1f83d9ab, 0x5be0cd19,
];

const SHA256_STATE = [
  0xfd9fbea2, 0x91243ce7, 0xbe499094, 0xcd2e1e0a, 0x6c006f49, 0x04bd35ab,
  0xfeb0a7e4, 0x03effbd2,
];

const SHA256_SCHEDULE = [
  0xeb24bf9e, 0x1558691f, 0xa0c09ee2, 0x0cfa32ba, 0xa622ee8c, 0xd1dd9491,
  0xc0dd25a0, 0xf9e70ab6, 0xf0c31573, 0x7058ce4e, 0x7188e606, 0x00e5ab33,
  0xd258b060, 0x72766564,
];

const SHA256_ROUND_CONSTANTS = [
  0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1,
  0x923f82a4, 0xab1c5ed5, 0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3,
  0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174, 0xe49b69c1, 0xefbe4786,
  0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
  0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147,
  0x06ca6351, 0x14292967, 0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13,
  0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85, 0xa2bfe8a1, 0xa81a664b,
  0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
  0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a,
  0x5b9cca4f, 0x682e6ff3, 0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208,
  0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
];

const SHA256_ADJUSTMENT = 0xc9dc06a7;
const SHA256_BLOCK_CONSTANTS = [
  ...SHA256_ROUND_CONSTANTS.slice(0, 14),
  SHA256_ADJUSTMENT,
  ...SHA256_ROUND_CONSTANTS.slice(15),
];
const SHA256_SIGMA0_ADJUSTMENT = 0x059c0b80;
const SHA256_SIGMA1_ADJUSTMENT = 0x000b92c0;

const CS64_COEFFICIENTS: ReadonlyArray<readonly [number, number]> = [
  [0xe82e91b1, 0xb32700d0],
  [0x44de24c6, 0x88dff51d],
  [0x3beb65bc, 0x29514038],
  [0xc89c5933, 0xb328cbdf],
  [0x8d1ec211, 0xd405b4d5],
  [0x314ef5d5, 0x26e55f3c],
  [0xe92491b1, 0x607801c6],
  [0xf0a5b9d5, 0x82b2c1fb],
  [0x06064cf3, 0xfa51a3da],
  [0xda79fa60, 0x207cc464],
  [0xbed20560, 0x3c3c74f3],
  [0x89f9c9f8, 0xd2d14b61],
  [0x35fa38c6, 0xbb04a2c1],
  [0xcb49e3c6, 0xc5626167],
];

const CS64_FACTOR = 0x82893933;
const CS64_ADJUSTMENT0 = 0xf2f90b1a;
const CS64_ADJUSTMENT1 = 0x0b1a0000;

const rotr = (value: number, bits: number): number =>
  (((value >>> bits) | (value << (32 - bits))) >>> 0) & U32;

const rol16 = (value: number): number =>
  ((((value << 16) >>> 0) | (value >>> 16)) >>> 0) & U32;

const sigma0 = (value: number): number =>
  ((value >>> 7) ^
    ((value << 25) >>> 0) ^
    (value >>> 18) ^
    ((value << 14) >>> 0) ^
    (value >>> 3)) >>>
  0;

const sigma1 = (value: number): number =>
  ((value >>> 17) ^
    ((value << 15) >>> 0) ^
    (value >>> 19) ^
    ((value << 13) >>> 0) ^
    (value >>> 10)) >>>
  0;

function expandSchedule(words: number[], firstWord: number): void {
  for (let index = firstWord; index < 64; index += 1) {
    const x = words[index - 2];
    const y = words[index - 15];
    words[index] =
      (sigma1(x) + words[index - 7] + sigma0(y) + words[index - 16]) >>> 0;
  }
}

/**
 * Ronde SHA-256 versi upstream.
 *
 * `firstRound = 14` melanjutkan dari state khusus blok pertama; ronde 14-15
 * memakai `SHA256_BLOCK_CONSTANTS`. Setelah itu blok 8 ronde dijalankan
 * dengan pergantian nama register (a->b->c->d->e->f->g->h) sesuai upstream.
 */
function sha256Rounds(
  state: readonly number[],
  words: readonly number[],
  firstRound: number,
): number[] {
  let a = state[0];
  let b = state[1];
  let c = state[2];
  let d = state[3];
  let e = state[4];
  let f = state[5];
  let g = state[6];
  let h = state[7];

  const constants =
    firstRound === 14 ? SHA256_BLOCK_CONSTANTS : SHA256_ROUND_CONSTANTS;
  const aligned = Math.min(64, Math.floor((firstRound + 7) / 8) * 8);

  for (let index = firstRound; index < aligned; index += 1) {
    const s1 = (rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25)) >>> 0;
    const s0 = (rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22)) >>> 0;
    const t1 =
      (h + s1 + (g ^ (e & (f ^ g))) + constants[index] + words[index]) >>> 0;
    const t2 = (s0 + ((a & b) | (c & (a | b)))) >>> 0;
    const nextA = (t1 + t2) >>> 0;
    const nextE = (d + t1) >>> 0;

    h = g;
    g = f;
    f = e;
    e = nextE;
    d = c;
    c = b;
    b = a;
    a = nextA;
  }

  for (let index = aligned; index < 64; index += 8) {
    let t1 =
      (h +
        (rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25)) +
        (g ^ (e & (f ^ g))) +
        constants[index] +
        words[index]) >>>
      0;
    d = (d + t1) >>> 0;
    h =
      (t1 +
        (rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22)) +
        ((a & b) | (c & (a | b)))) >>>
      0;

    t1 =
      (g +
        (rotr(d, 6) ^ rotr(d, 11) ^ rotr(d, 25)) +
        (f ^ (d & (e ^ f))) +
        constants[index + 1] +
        words[index + 1]) >>>
      0;
    c = (c + t1) >>> 0;
    g =
      (t1 +
        (rotr(h, 2) ^ rotr(h, 13) ^ rotr(h, 22)) +
        ((h & a) | (b & (h | a)))) >>>
      0;

    t1 =
      (f +
        (rotr(c, 6) ^ rotr(c, 11) ^ rotr(c, 25)) +
        (e ^ (c & (d ^ e))) +
        constants[index + 2] +
        words[index + 2]) >>>
      0;
    b = (b + t1) >>> 0;
    f =
      (t1 +
        (rotr(g, 2) ^ rotr(g, 13) ^ rotr(g, 22)) +
        ((g & h) | (a & (g | h)))) >>>
      0;

    t1 =
      (e +
        (rotr(b, 6) ^ rotr(b, 11) ^ rotr(b, 25)) +
        (d ^ (b & (c ^ d))) +
        constants[index + 3] +
        words[index + 3]) >>>
      0;
    a = (a + t1) >>> 0;
    e =
      (t1 +
        (rotr(f, 2) ^ rotr(f, 13) ^ rotr(f, 22)) +
        ((f & g) | (h & (f | g)))) >>>
      0;

    t1 =
      (d +
        (rotr(a, 6) ^ rotr(a, 11) ^ rotr(a, 25)) +
        (c ^ (a & (b ^ c))) +
        constants[index + 4] +
        words[index + 4]) >>>
      0;
    h = (h + t1) >>> 0;
    d =
      (t1 +
        (rotr(e, 2) ^ rotr(e, 13) ^ rotr(e, 22)) +
        ((e & f) | (g & (e | f)))) >>>
      0;

    t1 =
      (c +
        (rotr(h, 6) ^ rotr(h, 11) ^ rotr(h, 25)) +
        (b ^ (h & (a ^ b))) +
        constants[index + 5] +
        words[index + 5]) >>>
      0;
    g = (g + t1) >>> 0;
    c =
      (t1 +
        (rotr(d, 2) ^ rotr(d, 13) ^ rotr(d, 22)) +
        ((d & e) | (f & (d | e)))) >>>
      0;

    t1 =
      (b +
        (rotr(g, 6) ^ rotr(g, 11) ^ rotr(g, 25)) +
        (a ^ (g & (h ^ a))) +
        constants[index + 6] +
        words[index + 6]) >>>
      0;
    f = (f + t1) >>> 0;
    b =
      (t1 +
        (rotr(c, 2) ^ rotr(c, 13) ^ rotr(c, 22)) +
        ((c & d) | (e & (c | d)))) >>>
      0;

    t1 =
      (a +
        (rotr(f, 6) ^ rotr(f, 11) ^ rotr(f, 25)) +
        (h ^ (f & (g ^ h))) +
        constants[index + 7] +
        words[index + 7]) >>>
      0;
    e = (e + t1) >>> 0;
    a =
      (t1 +
        (rotr(b, 2) ^ rotr(b, 13) ^ rotr(b, 22)) +
        ((b & c) | (d & (b | c)))) >>>
      0;
  }

  return [a, b, c, d, e, f, g, h];
}

function sha256Init(data7: Uint8Array): number[] {
  const words = new Array<number>(64).fill(0);
  words[14] =
    ((data7[0] << 16) | (data7[1] << 8) | data7[2]) >>> 0;
  words[15] =
    ((data7[3] << 24) | (data7[4] << 16) | (data7[5] << 8) | data7[6]) >>> 0;

  for (let index = 16; index < 30; index += 1) {
    let value = SHA256_SCHEDULE[index - 16] >>> 0;
    value +=
      (index === 16
        ? (sigma1(words[index - 2]) ^ SHA256_SIGMA1_ADJUSTMENT)
        : sigma1(words[index - 2])) >>>
      0;
    if (index - 7 >= 14) value += words[index - 7] >>> 0;
    if (index - 15 >= 14) {
      value +=
        (index === 29
          ? (sigma0(words[index - 15]) ^ SHA256_SIGMA0_ADJUSTMENT)
          : sigma0(words[index - 15])) >>>
        0;
    }
    words[index] = value >>> 0;
  }

  words[30] =
    (sigma1(words[28]) +
      words[23] +
      sigma0(words[15]) +
      words[14] +
      SHA256_ADJUSTMENT -
      SHA256_ROUND_CONSTANTS[14]) >>>
    0;

  expandSchedule(words, 31);
  const working = sha256Rounds(SHA256_STATE, words, 14);
  return SHA256_INITIAL.map((value, index) => (value + working[index]) >>> 0);
}

function sha256Digest(data: Uint8Array): Uint8Array {
  const length = 57 + data.length;
  const padLength = (((55 - length) % 64) + 64) % 64;
  const body = data.subarray(7);
  const padded = new Uint8Array(body.length + 1 + padLength + 8);
  padded.set(body, 0);
  padded[body.length] = 0x80;

  const bitLength = BigInt(length) * 8n;
  for (let index = 0; index < 8; index += 1) {
    padded[padded.length - 8 + index] = Number(
      (bitLength >> BigInt(8 * (7 - index))) & 0xffn,
    );
  }

  let state = sha256Init(data.subarray(0, 7));

  for (let offset = 0; offset < padded.length; offset += 64) {
    const words = new Array<number>(64).fill(0);
    for (let index = 0; index < 16; index += 1) {
      const at = offset + index * 4;
      words[index] =
        ((padded[at] << 24) |
          (padded[at + 1] << 16) |
          (padded[at + 2] << 8) |
          padded[at + 3]) >>>
        0;
    }
    expandSchedule(words, 16);
    const working = sha256Rounds(state, words, 0);
    state = state.map((value, index) => (value + working[index]) >>> 0);
  }

  const out = new Uint8Array(32);
  state.forEach((value, index) => {
    out[index * 4] = (value >>> 24) & 0xff;
    out[index * 4 + 1] = (value >>> 16) & 0xff;
    out[index * 4 + 2] = (value >>> 8) & 0xff;
    out[index * 4 + 3] = value & 0xff;
  });
  return out;
}

function wordsLe4Even(data: Uint8Array): number[] {
  const padded = new Uint8Array(data.length + (((-data.length % 4) + 4) % 4));
  padded.set(data);
  const words: number[] = [];
  for (let index = 0; index < padded.length; index += 4) {
    const word =
      (padded[index] |
        (padded[index + 1] << 8) |
        (padded[index + 2] << 16) |
        (padded[index + 3] << 24)) >>>
      0;
    words.push(word);
  }
  if (words.length % 2) words.push(0);
  return words;
}

function cs64Digest(data: Uint8Array, digest: Uint8Array): number[] {
  let keyA =
    (digest[0] | (digest[1] << 8) | (digest[2] << 16) | (digest[3] << 24)) >>> 0;
  let keyB =
    (digest[4] | (digest[5] << 8) | (digest[6] << 16) | (digest[7] << 24)) >>> 0;
  keyA = (keyA | 1) >>> 0;
  keyB = (keyB | 1) >>> 0;

  const factors = [
    Math.imul(keyA, CS64_FACTOR) >>> 0,
    Math.imul(keyB, CS64_FACTOR) >>> 0,
  ];

  const terms: number[] = [];
  const offsets: number[] = [];

  CS64_COEFFICIENTS.forEach(([coefficient, offset], index) => {
    terms.push(Math.imul(coefficient, factors[index % 2]) >>> 0);
    offsets.push(offset >>> 0);
  });

  const prefix = new Uint8Array(data.length + 1);
  prefix.set(data, 1);

  wordsLe4Even(prefix).forEach((word, index) => {
    let term = Math.imul(word, index % 2 === 0 ? keyA : keyB);
    let offset = Math.imul(
      rol16(word),
      index % 2 === 0 ? 0xef0569fb : 0xc31713db,
    );
    if (index === 0) {
      term += Math.imul(CS64_ADJUSTMENT0, factors[0]);
      offset += CS64_ADJUSTMENT1;
    }
    terms.push(term >>> 0);
    offsets.push(offset >>> 0);
  });

  let swapAcc = 0;
  let swapLast = 0;
  let state = 0;
  let acc = 0;

  for (let index = 0; index < terms.length; index += 2) {
    const x = terms[index];
    const y = terms[index + 1];

    let t = rol16((offsets[index] + x) >>> 0);
    let q = Math.imul(t, 0x76f50f34) >>> 0;
    swapAcc =
      (swapAcc + ((Math.imul(rol16(q), 0xc3efea97) >>> 0) + q)) >>> 0;

    t = rol16((offsets[index + 1] + y) >>> 0);
    q = Math.imul(t, 0x1881ce3c) >>> 0;
    swapLast = ((Math.imul(rol16(q), 0x35bd1ec9) >>> 0) + q) >>> 0;
    swapAcc = (swapAcc + swapLast) >>> 0;

    state = (Math.imul(state, keyA) + x) >>> 0;
    state = Math.imul(rol16(state), 0xcf98b111) >>> 0;
    state = Math.imul(rol16(state), 0x87085b9f) >>> 0;
    state = Math.imul(rol16(state), 0x12ceb96d) >>> 0;
    state = Math.imul(rol16(state), 0x257e1d83) >>> 0;
    acc = (acc + state) >>> 0;

    t = (Math.imul(state, keyB) + y) >>> 0;
    t = Math.imul(rol16(t), 0xa27416f5) >>> 0;
    t = Math.imul(rol16(t), 0xd38396ff) >>> 0;
    state = Math.imul(rol16(Math.imul(rol16(t), 0x7c932b89) >>> 0), 0xbfa49f69) >>> 0;
    acc = (acc + state) >>> 0;
  }

  return [(swapLast ^ state) >>> 0, (swapAcc ^ acc) >>> 0];
}

function toHexUpper(bytes: Uint8Array): string {
  return Array.from(bytes)
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("")
    .toUpperCase();
}

function toLittleEndianHex(value: number): string {
  return [value & 0xff, (value >>> 8) & 0xff, (value >>> 16) & 0xff, (value >>> 24) & 0xff]
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("")
    .toUpperCase();
}

/** String salt yang di-hash: ticks Windows (100 ns) + token klien tepercaya. */
export function buildEdgeTokenSalt(unixSeconds: number): string {
  let ticks = unixSeconds + WIN_EPOCH;
  ticks -= ticks % 300;
  ticks *= S_TO_NS / 100;
  return `${ticks.toFixed(0)}${TRUSTED_CLIENT_TOKEN}`;
}

/**
 * Hitung token `Sec-MS-GEC` v2.
 *
 * @param unixSeconds Waktu Unix (detik, pecahan). Default: sekarang.
 */
export function generateSecMsGecV2(unixSeconds: number = Date.now() / 1000): string {
  const salt = new TextEncoder().encode(buildEdgeTokenSalt(unixSeconds));
  const digest = sha256Digest(salt);
  const [first, second] = cs64Digest(salt, digest);
  return `${toLittleEndianHex(first)}${toLittleEndianHex(second)}-${toHexUpper(digest)}`;
}

export const EDGE_TRUSTED_CLIENT_TOKEN = TRUSTED_CLIENT_TOKEN;
