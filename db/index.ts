import fs from "node:fs";
import path from "node:path";
import Database from "better-sqlite3";
import { drizzle } from "drizzle-orm/better-sqlite3";
import * as schema from "./schema";

// Electron sets TAXNOTE_DB_DIR to the OS user-data folder so the notebook lives
// with the user's other app data, not next to the binary. Schema creation is
// handled by electron/ensure-db.cjs BEFORE this server starts (running it inside
// the Next bundle proved unreliable), so here we only open the connection.
const DATA_DIR = process.env.TAXNOTE_DB_DIR ?? path.join(process.cwd(), "data");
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
