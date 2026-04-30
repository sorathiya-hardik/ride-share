import { defineConfig } from "@prisma/config";
import { loadEnvFile } from "node:process";

try {
  loadEnvFile(".env.local");
} catch {
  try {
    loadEnvFile(".env");
  } catch {
    // Neither .env nor .env.local found — safe to ignore
  }
}

const databaseUrl = process.env.DATABASE_URL;
if (!databaseUrl) {
  throw new Error("DATABASE_URL environment variable is not set");
}

export default defineConfig({
  datasource: {
    url: databaseUrl,
  },
  migrations: {
    seed: "tsx ./prisma/seed.ts",
  },
});
