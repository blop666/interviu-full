import {
  randomBytes,
  scrypt as scryptCallback,
  timingSafeEqual,
} from "node:crypto";

const KEY_LENGTH = 64;
const SALT_LENGTH = 16;

/** Parameter scrypt: 16 MB memori per hash, aman untuk serverless kecil. */
const SCRYPT_OPTIONS = {
  N: 16384,
  r: 8,
  p: 1,
  maxmem: 64 * 1024 * 1024,
};

function scryptAsync(
  password: string,
  salt: Buffer,
  keyLength: number,
): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    scryptCallback(
      password,
      salt,
      keyLength,
      SCRYPT_OPTIONS,
      (error, derivedKey) => {
        if (error) {
          reject(error);
          return;
        }
        resolve(derivedKey);
      },
    );
  });
}

/**
 * Hash password dengan crypto.scrypt bawaan Node (tanpa library pihak ketiga).
 * Format tersimpan: `scrypt$<saltB64>$<hashB64>`.
 */
export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(SALT_LENGTH);
  const derived = await scryptAsync(password, salt, KEY_LENGTH);
  return `scrypt$${salt.toString("base64")}$${derived.toString("base64")}`;
}

/** Verifikasi password dengan perbandingan timing-safe. */
export async function verifyPassword(
  password: string,
  stored: string,
): Promise<boolean> {
  const parts = stored.split("$");
  if (parts.length !== 3) return false;

  const [scheme, saltPart, hashPart] = parts;
  if (scheme !== "scrypt" || !saltPart || !hashPart) return false;

  let salt: Buffer;
  let expected: Buffer;
  try {
    salt = Buffer.from(saltPart, "base64");
    expected = Buffer.from(hashPart, "base64");
  } catch {
    return false;
  }

  if (expected.length !== KEY_LENGTH || salt.length === 0) return false;

  const derived = await scryptAsync(password, salt, expected.length);
  return (
    derived.length === expected.length && timingSafeEqual(derived, expected)
  );
}

let dummyHashPromise: Promise<string> | null = null;

/**
 * Jalankan hashing palsu saat email tidak ditemukan.
 * Gunanya: waktu respons login tidak membocorkan keberadaan akun (BR-AUTH-002).
 */
export async function burnPasswordVerification(password: string): Promise<void> {
  if (!dummyHashPromise) {
    dummyHashPromise = hashPassword("interviu-timing-equalizer");
  }
  const dummy = await dummyHashPromise;
  await verifyPassword(password, dummy);
}
