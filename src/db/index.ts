import Database from "better-sqlite3";
import { drizzle } from "drizzle-orm/better-sqlite3";
import * as schema from "./schema";

// DB_FILE lets tests point at a throwaway database (see vitest.config.ts).
const sqlite = new Database(process.env.DB_FILE ?? "local.db");
sqlite.pragma("foreign_keys = ON");
export const db = drizzle(sqlite, { schema });
