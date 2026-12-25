import { z } from "zod";

const booleanish = z
  .union([z.boolean(), z.string()])
  .transform((value) => {
    if (typeof value === "boolean") return value;
    return ["1", "true", "yes", "on"].includes(value.trim().toLowerCase());
  });

const optionalText = z
  .string()
  .optional()
  .transform((value) => {
    const trimmed = value?.trim();
    return trimmed && trimmed.length > 0 ? trimmed : undefined;
  });

const emptyToUndefined = (value: unknown): unknown =>
  typeof value === "string" && value.trim() === "" ? undefined : value;

const optionalPositiveInt = z.preprocess(
  emptyToUndefined,
  z.coerce.number().int().positive().optional(),
);

const serverEnvSchema = z.object({
  NODE_ENV: z
    .enum(["development", "test", "production"])
    .default("development"),
  DATABASE_URL: z.string().min(1, "wajib diisi (PostgreSQL Supabase)"),
  AUTH_SECRET: z
    .string()
    .min(32, "minimal 32 karakter acak (openssl rand -base64 48)"),
  AUTH_SESSION_TTL_DAYS: z.coerce.number().int().min(1).max(365).default(30),
  LLM_BASE_URL: z
    .string()
    .url("harus berupa URL absolut")
    .default("https://cgapi.aerolink.lat/v1"),
  LLM_API_KEY: z.string().min(1, "wajib diisi"),
  /**
   * Model utama.
   *
   * `gpt-6.1-terra` dipilih sebagai default karena diukur paling cepat
   * DAN paling andal di antara model yang tersedia: benchmark 14 ronde
   * (prompt aplikasi asli) -> 14/14 keluaran valid, rata-rata 8,7 detik.
   * Kecepatan itu yang dirasakan pengguna saat menyusun rencana
   * (EXEC-018/EXEC-019).
   *
   * Env di platform deploy HARUS ikut diubah agar sama dengan default ini.
   */
  LLM_MODEL_PRIMARY: z.string().min(1).default("gpt-6.1-terra"),
  /**
   * Model cadangan.
   *
   * `gpt-5.6-luna`: keluarga 5.6 - keluaran token-nya paling irit di
   * antara kandidat cadangan, dan panggilannya muat di budget 30 detik
   * percobaan kedua (rata-rata 10,6 detik).
   *
   * `gpt-6-luna` (lama) dan `gpt-6.2-astra` (percobaan) **tidak dipakai**:
   * `gpt-6-luna` hanya sukses 3 dari 20 permintaan `generate-plan` di
   * produksi (14 `PROVIDER_ERROR`), sedangkan `gpt-6.2-astra` paling boros
   * - total 2.586 token per rencana vs 665 token untuk `gpt-6.1-terra`
   * (EXEC-019).
   */
  LLM_MODEL_FALLBACK: z.string().min(1).default("gpt-5.6-luna"),
  LLM_PROVIDER_MODE: z.enum(["live", "stub"]).default("live"),
  LLM_TIMEOUT_MS: z.coerce
    .number()
    .int()
    .min(1000)
    .max(300_000)
    .default(45_000),
  /**
   * Batas total waktu lintas seluruh percobaan LLM.
   *
   * Default 55.000 ms (EXEC-018/EXEC-019). Dipecah jadi 25 detik untuk
   * percobaan pertama (model utama `gpt-6.1-terra`, rata-rata 8,7 detik)
   * dan 30 detik untuk percobaan kedua (model cadangan `gpt-5.6-luna`,
   * rata-rata 10,6 detik). Sebelumnya percobaan kedua hanya kebagian
   * 20 detik sehingga model cadangan hampir selalu gagal dan pengguna
   * berakhir memakai rencana cadangan yang generik.
   */
  LLM_TOTAL_TIMEOUT_MS: z.coerce
    .number()
    .int()
    .min(3000)
    .max(300_000)
    .default(55_000),
  /**
   * Tingkat penalaran yang dikirim ke penyedia LLM.
   *
   * Model penalaran (gpt-6-luna) membutuhkan 50-70 detik pada `medium`
   * sehingga melewati batas timeout server. `low` memangkas latensi menjadi
   * +/- 15 detik dengan hasil yang tetap valid untuk keluaran JSON pendek
   * yang kita butuhkan. Kosongkan bila penyedia menolak parameter ini.
   */
  LLM_REASONING_EFFORT: z
    .enum(["minimal", "low", "medium", "high"])
    .default("low"),
  LLM_MAX_OUTPUT_TOKENS: optionalPositiveInt,
  GROQ_API_KEY: optionalText,
  AZURE_SPEECH_KEY: optionalText,
  AZURE_SPEECH_REGION: optionalText,
  SPEECH_ENABLED: booleanish.default(false),
  PRONUNCIATION_ENABLED: booleanish.default(false),
  QUOTA_SESSIONS_PER_DAY: z.coerce.number().int().min(1).max(1000).default(3),
  QUOTA_AI_CALLS_PER_DAY: z.coerce
    .number()
    .int()
    .min(1)
    .max(10_000)
    .default(40),
  QUOTA_GLOBAL_TOKENS_PER_DAY: z.coerce
    .number()
    .int()
    .min(1000)
    .default(10_000_000),
  QUOTA_GLOBAL_SPEECH_SECONDS_PER_DAY: z.coerce
    .number()
    .int()
    .min(60)
    .default(28_800),
  /**
   * Batas detik audio suara per pengguna per hari.
   *
   * Tanpa batas per pengguna, satu akun bisa menghabiskan seluruh
   * kuota global harian penyedia (Groq free tier).
   */
  QUOTA_USER_SPEECH_SECONDS_PER_DAY: z.coerce
    .number()
    .int()
    .min(10)
    .default(900),
  QUOTA_SPEECH_SECONDS_PER_MONTH: z.coerce
    .number()
    .int()
    .min(60)
    .default(18_000),
  DEMO_ONLY: booleanish.default(false),
  DEMO_JUDGE_ENABLED: booleanish.default(false),
  DEMO_JUDGE_EMAIL: optionalText.default("demo@interviu.local"),
  RATE_LIMIT_ENABLED: booleanish.default(true),
});

export type ServerEnv = z.infer<typeof serverEnvSchema>;

let cachedEnv: ServerEnv | null = null;

function loadEnv(): ServerEnv {
  const parsed = serverEnvSchema.safeParse(process.env);

  if (!parsed.success) {
    const details = parsed.error.issues
      .map((issue) => {
        const name = issue.path.join(".") || "(root)";
        return `${name}: ${issue.message}`;
      })
      .join("\n- ");

    throw new Error(
      `Konfigurasi environment tidak valid:\n- ${details}\n\n` +
        "Isi nilainya di .env.local (lihat .env.example). Nilai rahasia tidak pernah dicetak.",
    );
  }

  return parsed.data;
}

function resolveEnv(): ServerEnv {
  if (!cachedEnv) {
    cachedEnv = loadEnv();
  }
  return cachedEnv;
}

/**
 * Environment server tervalidasi.
 *
 * Validasi sengaja LAZY (saat property pertama kali diakses), bukan saat
 * module di-import. Alasannya: `next build` mengimpor modul route tanpa
 * environment runtime, sehingga validasi saat import membuat build gagal
 * walau seluruh env var sudah benar di runtime. Dengan validasi lazy,
 * kesalahan baru muncul ketika nilainya benar-benar dipakai - dengan pesan
 * yang sama seperti sebelumnya.
 *
 * Import modul ini HANYA dari server. Jangan pernah mengimpornya di
 * komponen client — nilai rahasia akan ikut terbundel ke browser.
 */
export const env: ServerEnv = new Proxy({} as ServerEnv, {
  get(_target, prop, receiver) {
    return Reflect.get(resolveEnv(), prop, receiver);
  },
  has(_target, prop) {
    return Reflect.has(resolveEnv(), prop);
  },
  ownKeys() {
    return Reflect.ownKeys(resolveEnv());
  },
  getOwnPropertyDescriptor(_target, prop) {
    return Reflect.getOwnPropertyDescriptor(resolveEnv(), prop);
  },
});

export function isGroqConfigured(): boolean {
  return Boolean(env.GROQ_API_KEY);
}

export function isAzureSpeechConfigured(): boolean {
  return Boolean(env.AZURE_SPEECH_KEY && env.AZURE_SPEECH_REGION);
}
