import { defineConfig } from "drizzle-kit";
import * as dotenv from "dotenv";

dotenv.config({ path: ".env.local" });

if (!process.env.DATABASE_URL) {
  // drizzle-kit will still load the config; we only fail when a command
  // actually needs the URL. Keep this warning quiet during `generate`.
  if (process.env.DRIZZL_KIT_REQUIRE_DB === "1") {
    throw new Error("DATABASE_URL is not set. Copy .env.example to .env.local.");
  }
}

export default defineConfig({
  schema: "./src/lib/db/schema/index.ts",
  out: "./supabase/migrations/drizzle",
  dialect: "postgresql",
  dbCredentials: {
    url: process.env.DATABASE_URL ?? "postgresql://postgres:postgres@localhost:5432/postgres",
  },
  // Print SQL statements only; do not auto-run interactive prompts.
  strict: true,
  verbose: true,
});
