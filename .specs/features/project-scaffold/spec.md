# Project Scaffold Specification

## Problem Statement

There is no code yet. Before any feature can be built, the project needs a working monorepo structure with a running frontend, a running backend, a database layer, shared types, and developer tooling in place. This spec defines what "scaffold done" looks like so it can be verified before feature development begins.

## Goals

- [ ] A single `npm run dev` at the repo root starts both client and server concurrently
- [ ] Client and server can share TypeScript types and Zod schemas via the `/shared` package
- [ ] The database layer (SQLite + Prisma) is connected and a `health` endpoint proves it
- [ ] Code quality gates (ESLint, Prettier, Husky) run automatically on commit

## Out of Scope

| Feature | Reason |
|---|---|
| Any application feature (transactions, categories, dashboard) | Scaffold only — no business logic |
| Authentication | Out of scope for the entire v1 |
| Production build pipeline / CI | Post-scaffold concern |
| Docker / containerization | Not needed for a local personal app |

---

## User Stories

### P1: Working monorepo with one dev command ⭐ MVP

**User Story**: As a developer, I want to run one command from the repo root and have both the React client and Express server start with hot reload, so I don't have to manage two terminals.

**Why P1**: Nothing else can be built until the dev environment works.

**Acceptance Criteria**:

1. WHEN `npm run dev` is run at the repo root THEN both the Vite dev server (client) and the Express server (server) SHALL start concurrently
2. WHEN a file in `client/src` is saved THEN the browser SHALL hot-reload without a full page refresh
3. WHEN a file in `server/src` is saved THEN the Express server SHALL restart automatically (via nodemon or tsx watch)
4. WHEN `npm run build` is run at the repo root THEN both client and server SHALL compile to their respective `dist/` folders without TypeScript errors

**Independent Test**: Run `npm run dev`, open `http://localhost:5173`, see the React app. Edit a component — browser updates. Edit a server file — server restarts in the terminal.

---

### P1: Health endpoint confirms server + DB are connected ⭐ MVP

**User Story**: As a developer, I want a `GET /api/health` endpoint that queries the database, so I can confirm the full server-to-DB connection works before building features.

**Why P1**: A scaffold with a broken database connection is not a working scaffold.

**Acceptance Criteria**:

1. WHEN `GET /api/health` is called THEN the server SHALL respond `200 OK` with `{ "status": "ok", "db": "connected" }`
2. WHEN the SQLite database file does not exist THEN Prisma SHALL create it automatically on first run
3. WHEN `npx prisma migrate dev` is run THEN the migration SHALL apply without errors

**Independent Test**: `curl http://localhost:3000/api/health` returns `{ "status": "ok", "db": "connected" }`.

---

### P1: Shared package for types and Zod schemas ⭐ MVP

**User Story**: As a developer, I want a `/shared` package that both client and server can import, so types and validation schemas are defined once and never duplicated.

**Why P1**: Duplicated types diverge immediately. Shared types are foundational to the entire app.

**Acceptance Criteria**:

1. WHEN `import { SomeSchema } from '@budget/shared'` is used in `client/src` THEN TypeScript SHALL resolve it without errors
2. WHEN `import { SomeSchema } from '@budget/shared'` is used in `server/src` THEN TypeScript SHALL resolve it without errors
3. WHEN the shared package exports a Zod schema THEN both client (for form validation) and server (for request validation) SHALL be able to use it

**Independent Test**: Add a dummy export in `shared/src/index.ts`, import it in both `client/src/main.tsx` and `server/src/index.ts` — `npm run build` passes with no type errors.

---

### P2: ESLint + Prettier configured for all packages

**User Story**: As a developer, I want consistent linting and formatting enforced across the monorepo, so code style is never a manual concern.

**Why P2**: Important for maintainability but doesn't block feature development.

**Acceptance Criteria**:

1. WHEN `npm run lint` is run at the root THEN ESLint SHALL check `client/`, `server/`, and `shared/` and report any violations
2. WHEN `npm run format` is run at the root THEN Prettier SHALL format all `.ts`, `.tsx`, and `.json` files in place
3. WHEN a file has a formatting violation THEN `npm run format:check` SHALL exit non-zero

**Independent Test**: Introduce a deliberate style violation (wrong indent), run `npm run lint` — it reports the error. Run `npm run format` — it fixes it.

---

### P2: Husky pre-commit hook runs lint and format check

**User Story**: As a developer, I want a pre-commit hook that blocks commits with lint errors or formatting violations, so bad code never lands in git history.

**Why P2**: Prevents technical debt from accumulating silently.

**Acceptance Criteria**:

1. WHEN `git commit` is run with a lint error in a staged file THEN the commit SHALL be aborted with a clear error message
2. WHEN `git commit` is run with a formatting violation in a staged file THEN the commit SHALL be aborted
3. WHEN all staged files pass lint and format checks THEN the commit SHALL proceed normally

**Independent Test**: Stage a file with a lint error, run `git commit` — it fails. Fix the error, stage again, commit — it succeeds.

---

### P2: Vitest configured for client and server

**User Story**: As a developer, I want Vitest set up for both client and server so I can write tests immediately when building features.

**Why P2**: Scaffold should be test-ready, but no tests exist yet to write.

**Acceptance Criteria**:

1. WHEN `npm run test` is run at the root THEN Vitest SHALL discover and run test files in `client/` and `server/`
2. WHEN no test files exist THEN the command SHALL exit `0` (no error — nothing to run)
3. WHEN a `.test.ts` file is added THEN Vitest SHALL pick it up automatically without config changes

**Independent Test**: Create `server/src/health.test.ts` with a trivial passing test. Run `npm run test` — it passes.

---

## Edge Cases

- WHEN `npm run dev` is run and port 5173 or 3000 is already in use THEN the process SHALL fail with a clear port-in-use error (not silently hang)
- WHEN `shared/` is modified THEN TypeScript SHALL reflect the change in both client and server without restarting the dev server manually
- WHEN `npx prisma studio` is run THEN it SHALL open the Prisma GUI connected to the correct SQLite file

---

## Requirement Traceability

| Requirement ID | Story | Status |
|---|---|---|
| SCAF-01 | P1: Monorepo — concurrent dev command | Pending |
| SCAF-02 | P1: Monorepo — client hot reload | Pending |
| SCAF-03 | P1: Monorepo — server auto-restart | Pending |
| SCAF-04 | P1: Monorepo — build compiles without errors | Pending |
| SCAF-05 | P1: Health endpoint — 200 OK with db status | Pending |
| SCAF-06 | P1: Health endpoint — Prisma creates DB on first run | Pending |
| SCAF-07 | P1: Health endpoint — migrate dev works | Pending |
| SCAF-08 | P1: Shared package — client can import | Pending |
| SCAF-09 | P1: Shared package — server can import | Pending |
| SCAF-10 | P1: Shared package — Zod schemas usable in both | Pending |
| SCAF-11 | P2: ESLint runs across all packages | Pending |
| SCAF-12 | P2: Prettier formats in place | Pending |
| SCAF-13 | P2: format:check exits non-zero on violation | Pending |
| SCAF-14 | P2: Husky blocks commit on lint error | Pending |
| SCAF-15 | P2: Husky blocks commit on format violation | Pending |
| SCAF-16 | P2: Vitest discovers tests in client and server | Pending |
| SCAF-17 | P2: Vitest exits 0 with no test files | Pending |

**Coverage:** 17 requirements, 0 mapped to tasks, 17 unmapped ⚠️

---

## Success Criteria

- [ ] `npm run dev` starts both client and server in one command
- [ ] `http://localhost:5173` shows the React app; `http://localhost:3000/api/health` returns `{ "status": "ok", "db": "connected" }`
- [ ] A Zod schema exported from `/shared` can be imported in both client and server with no TS errors
- [ ] `npm run lint` and `npm run format:check` pass on the clean codebase
- [ ] `git commit` with a lint error is blocked by Husky
- [ ] `npm run test` exits 0 with the scaffold in place
