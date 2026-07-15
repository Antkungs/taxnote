# TaxNote — Desktop build (Electron, local-only)

The desktop app runs TaxNote fully offline with **no login** (LOCAL_MODE): one
machine = one notebook. All data lives in a SQLite file inside the OS user-data
folder, next to the app's other data — nothing leaves the machine.

- macOS: `~/Library/Application Support/taxnote/db/taxnote.db`
- Windows: `%APPDATA%\taxnote\db\taxnote.db`

## Why you must build each OS on that OS

The app uses **better-sqlite3**, a native module. Its binary must be compiled
for (a) the target operating system and (b) Electron's exact ABI. `electron-rebuild`
compiles it for the **host** OS only — you cannot produce a working Windows
binary from a Mac. The build refuses to cross-compile (afterPack throws) so a
broken installer is never produced by accident.

| To produce | Run on | Command |
|---|---|---|
| `TaxNote-*.dmg` (macOS) | a Mac | `pnpm desktop:mac` |
| `TaxNote Setup *.exe` (Windows) | a Windows PC | `pnpm desktop:win` |

Output lands in `dist-desktop/`.

## Prerequisites (both OS)

- Node ≥ 20 and `pnpm` (`npm i -g pnpm`)
- `pnpm install`
- Windows also needs the build toolchain for native modules:
  `npm i -g windows-build-tools` **or** install "Desktop development with C++"
  from the Visual Studio Build Tools.

## What the build does (see package.json `desktop:*`)

1. `next build` — produces the standalone Next server (Node ABI).
2. `electron-rebuild -w better-sqlite3` — recompiles the native module for
   Electron's ABI on this OS.
3. `scripts/prepare-standalone.cjs` — copies static assets + DB migrations into
   the bundle and dereferences the pnpm symlinks (electron-builder won't follow
   them).
4. `electron-builder` — packages the app; `electron/after-pack.cjs` places the
   server's `node_modules` and forces the Electron-ABI `better_sqlite3.node` into
   every location.
5. `pnpm rebuild better-sqlite3` — restores the Node-ABI binary so `pnpm dev` /
   tests keep working afterwards.

## Verifying a build

Launch the app; on first run it creates the DB, seeds the single local user, and
opens the notebook at the dashboard. To confirm from a terminal after launching:

```
sqlite3 "<user-data>/db/taxnote.db" "SELECT id,name FROM users;"   # -> 1|เครื่องนี้
```
