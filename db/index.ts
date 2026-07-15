import fs from "node:fs";
import path from "node:path";
import Database from "better-sqlite3";
import { drizzle } from "drizzle-orm/better-sqlite3";
import * as schema from "./schema";

const DATA_DIR = path.join(process.cwd(), "data");
fs.mkdirSync(DATA_DIR, { recursive: true });

/* Next dev hot-reloads modules — keep one connection on globalThis. */
const g = globalThis as unknown as { __taxnoteDb?: ReturnType<typeof createDb> };

function createDb() {
  const sqlite = new Database(path.join(DATA_DIR, "taxnote.db"));
  sqlite.pragma("journal_mode = WAL");
  return drizzle(sqlite, { schema });
}

export const db = g.__taxnoteDb ?? (g.__taxnoteDb = createDb());
export * from "./schema";
