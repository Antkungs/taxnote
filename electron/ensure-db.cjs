// Create/upgrade the SQLite schema BEFORE the Next server starts.
// Runs as plain Node (not through the Next/Turbopack bundle) so the drizzle
// migrator resolves its journal files reliably. Called by electron/main.cjs and
// by the standalone smoke test.
const fs = require("node:fs");
const path = require("node:path");
const Database = require("better-sqlite3");
const { drizzle } = require("drizzle-orm/better-sqlite3");
const { migrate } = require("drizzle-orm/better-sqlite3/migrator");

/** @param {string} dbDir  @param {string} migrationsDir */
function ensureDb(dbDir, migrationsDir) {
  fs.mkdirSync(dbDir, { recursive: true });
  const sqlite = new Database(path.join(dbDir, "taxnote.db"));
  sqlite.pragma("journal_mode = WAL");
  migrate(drizzle(sqlite), { migrationsFolder: migrationsDir });
  sqlite.close();
}

module.exports = { ensureDb };

// Allow standalone invocation: node ensure-db.cjs <dbDir> <migrationsDir>
if (require.main === module) {
  const [, , dbDir, migDir] = process.argv;
  ensureDb(dbDir, migDir);
  console.log("[taxnote] schema ready at", dbDir);
}
