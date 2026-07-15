<div align="center">

[🇹🇭 ภาษาไทย](./README.md) &nbsp;·&nbsp; **🇬🇧 English**

</div>

> GitHub renders READMEs as static documents (no JavaScript), so a real
> click-to-toggle language button isn't possible — the links above are the
> language switcher. Click "ภาษาไทย" for the Thai version.

# TaxNote — an income & tax notebook 🧾

Jot income down line by line like writing on paper, and instantly see how much
tax you owe this year — Thai personal income tax (tax year 2568/2025), computed
by bracket, with allowances and withholding-tax credits.

Calm "paper notebook" theme · Thai UI · open source

## Two ways to run it

| Mode | Best for | Accounts | Data stored |
|---|---|---|---|
| **Web** | a hosted site many people sign up to | real register / login | the server you deploy to |
| **Desktop** | running offline on your own machine | none — just open it | the user's machine (SQLite) |

## Data privacy

**Everyone's income/tax data is fully separate and never travels with the code** —
database files (`*.db`) and secrets (`.env`) are `.gitignore`d and never pushed.
Whoever clones the repo gets only the code; each person keeps their own data.

- Desktop (macOS): `~/Library/Application Support/taxnote/db/taxnote.db`
- Desktop (Windows): `%APPDATA%\taxnote\db\taxnote.db`

## Getting started (web mode)

Requires **Node ≥ 20** and **pnpm** (`npm i -g pnpm`)

```bash
pnpm install
cp .env.example .env.local           # then add your own secret (below)
pnpm db:push                          # create the database tables
pnpm dev                             # opens http://localhost:3100
```

Generate your own `AUTH_SECRET` in `.env.local`:

```bash
echo "AUTH_SECRET=$(openssl rand -base64 32)" >> .env.local
```

## Building the desktop app (offline, no login)

⚠️ Build on the OS you'll run it on — better-sqlite3 is a native module and
cannot be cross-compiled.

| To produce | Run on | Command |
|---|---|---|
| `.dmg` (macOS) | a Mac | `pnpm desktop:mac` |
| `.exe` installer (Windows) | a Windows PC | `pnpm desktop:win` |

Output lands in `dist-desktop/` — share it for others to install (Google Drive /
USB / GitHub Release). More detail: [`docs/DESKTOP-BUILD.md`](./docs/DESKTOP-BUILD.md)

## Features

- Record 8 income categories (Section 40(1)–(8)) + withholding tax + CSV export
- Live tax calc: standard expenses → allowances (all caps enforced) → brackets → WHT credit
- Per-bracket breakdown of exactly what's taxed where + refund / amount due
- Warns when income approaches the VAT registration threshold (1.8M THB)

## Tech

Next.js 16 (App Router) · Tailwind CSS v4 · Drizzle ORM + SQLite · Auth.js v5 ·
Electron (desktop) · Vitest + Playwright

```bash
pnpm test           # tax-engine tests (18 hand-computed cases)
```

## Note

Tax figures follow tax-year 2568/2025 rates (kept in a single file,
`lib/tax/year2568.ts`). For **estimation** only — not official tax advice.

---

<div align="center">
🐕‍🦺 Built with help from Ant Oracle (AI)
</div>
