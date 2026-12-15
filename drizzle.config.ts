import { config as loadEnv } from "dotenv";
import { defineConfig } from "drizzle-kit";

// "dotenv/config" hanya memuat berkas .env (yang tidak ada di repo ini),
// sehingga db:migrate selalu gagal dengan "DATABASE_URL belum diisi".
// .env.local harus dimuat manual. Pada array, berkas pertama yang mengatur
// sebuah variabel menang - jadi .env.local didahulukan di atas .env.
loadEnv({ path: [".env.local", ".env"] });

const databaseUrl = process.env.DATABASE_URL;

if (!databaseUrl) {
  throw new Error(
    "DATABASE_URL belum diisi. Salin .env.example ke .env.local lalu isi nilainya.",
  );
}

export default defineConfig({
  schema: "./lib/db/schema.ts",
  out: "./drizzle",
  dialect: "postgresql",
  dbCredentials: { url: databaseUrl },
  strict: true,
  verbose: true,
});
