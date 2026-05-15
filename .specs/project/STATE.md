# Project State

## Decisions

- **Stack chosen:** React + TypeScript + Vite (frontend), Node.js + Express + TypeScript (backend), SQLite + Prisma (database). Rationale: simple, file-based DB suits single-user personal app with no cloud sync requirement.
- **Single user:** No authentication system required for v1; app is assumed to run locally.
- **Prisma 5 (not 7):** Prisma 7 requires driver adapters for all providers including SQLite; Prisma 5 supports native SQLite with zero adapter setup. Pinned to `^5.22.0`.
- **Test files excluded from tsc:** `server/tsconfig.json` excludes `*.test.ts` — Vitest processes them via esbuild (supports top-level await); tsc targets CommonJS which does not.
- **DB URL resolves from schema dir:** `DATABASE_URL=file:./dev.db` resolves relative to `server/prisma/`, so the DB lands at `server/prisma/dev.db`.

## Blockers

_None_

## Todos

- Next feature: Transaction CRUD (v1 feature 2)

## Deferred Ideas

- Bank sync / Open Banking
- Multi-currency support
- Mobile app (React Native)
- Investment / portfolio tracking
- Recurring transaction templates

## Lessons

_None yet_

## Preferences

_None yet_
