# Project Scaffold Tasks

**Spec**: `.specs/features/project-scaffold/spec.md`
**Status**: Done

---

## Execution Plan

### Phase 1: Root Foundation (Sequential)

Must complete before anything else — workspaces and base TS config anchor all packages.

```
T1 → T2
```

### Phase 2: Packages + Code Quality (Parallel)

All independent from each other; all depend on T1 + T2.

```
         ┌→ T3 ──┐
         ├→ T4 ──┤
T2 ──────┼→ T5 ──┼──→ Phase 3
         ├→ T6 ──┤
         └→ T7 ──┘
```

### Phase 3: Server Infrastructure (Sequential)

DB layer must exist before the health endpoint can be written.

```
T5 → T8 → T9
```

### Phase 4: Dev Tooling (Parallel)

All depend only on Phase 2 completing; none depend on each other.

```
                  ┌→ T10 ──┐
T6, T7 complete ──┤        ├──→ Done
T4, T5 complete ──└→  —    ┘
(T10 is the only task in this phase)
```

> Note: Husky (T10) is the only Phase 4 task. Vitest configs are co-located in T4 and T5.

---

## Task Breakdown

### T1: Root package.json with npm workspaces and all root scripts

**What**: Create the root `package.json` declaring workspaces (client, server, shared), all root-level devDependencies, and every root script (dev, build, test, lint, format, format:check, prepare).
**Where**: `package.json`
**Depends on**: None
**Reuses**: None
**Requirement**: SCAF-01, SCAF-04

**Done when**:
- [ ] `"workspaces": ["client", "server", "shared"]` declared
- [ ] `concurrently` listed in root devDependencies
- [ ] Root scripts present: `dev` (concurrently client + server), `build` (sequential client + server), `test` (both workspaces), `lint` (eslint .), `format` (prettier --write .), `format:check` (prettier --check .), `prepare` (husky)
- [ ] `npm install` runs without errors

**Tests**: none
**Gate**: build

**Commit**: `chore(root): init npm workspaces with root scripts`

---

### T2: Root tsconfig.base.json

**What**: Create the shared TypeScript compiler base config that all packages extend.
**Where**: `tsconfig.base.json`
**Depends on**: T1
**Reuses**: None
**Requirement**: SCAF-04, SCAF-08, SCAF-09

**Done when**:
- [ ] `strict: true`, `moduleResolution: bundler` (or `node16`), `target: ES2022`, `esModuleInterop: true` set
- [ ] No TypeScript errors when extended by a child tsconfig

**Tests**: none
**Gate**: build

**Commit**: `chore(root): add base tsconfig`

---

### T3: /shared package scaffold [P]

**What**: Create the `/shared` package with its own `package.json` (name `@budget/shared`), a `tsconfig.json` extending root, and an `src/index.ts` with a single named export (`SHARED_VERSION`) to prove cross-package imports work.
**Where**: `shared/package.json`, `shared/tsconfig.json`, `shared/src/index.ts`
**Depends on**: T1, T2
**Reuses**: `tsconfig.base.json`
**Requirement**: SCAF-08, SCAF-09, SCAF-10

**Done when**:
- [ ] `shared/package.json` declares `name: "@budget/shared"`, `main`, `types` pointing to `dist/`
- [ ] `shared/tsconfig.json` extends `../tsconfig.base.json`
- [ ] `shared/src/index.ts` exports `export const SHARED_VERSION = '1.0.0'`
- [ ] `npm run build -w shared` emits `shared/dist/index.js` and `shared/dist/index.d.ts` without errors

**Tests**: none
**Gate**: build

**Commit**: `chore(shared): scaffold @budget/shared package`

---

### T4: /client package scaffold [P]

**What**: Create the full Vite + React + TypeScript client package, including `vitest.config.ts`, and an `App.tsx` that imports `SHARED_VERSION` from `@budget/shared` to verify the cross-package link.
**Where**: `client/package.json`, `client/tsconfig.json`, `client/vite.config.ts`, `client/vitest.config.ts`, `client/index.html`, `client/src/main.tsx`, `client/src/App.tsx`
**Depends on**: T1, T2
**Reuses**: `tsconfig.base.json`
**Requirement**: SCAF-02, SCAF-10, SCAF-16, SCAF-17

**Done when**:
- [ ] `client/package.json` declares scripts: `dev` (vite), `build` (vite build), `test` (vitest run)
- [ ] `vite.config.ts` includes a `resolve.alias` for `@budget/shared` → `../shared/src` and a proxy for `/api` → `http://localhost:3000`
- [ ] `vitest.config.ts` uses `jsdom` environment, picks up `*.test.tsx?` files
- [ ] `client/src/App.tsx` imports `{ SHARED_VERSION }` from `@budget/shared` without TS errors
- [ ] `npm run build -w client` compiles without TypeScript errors
- [ ] `npm run test -w client` exits 0 (no tests yet, no error)

**Tests**: none
**Gate**: build

**Commit**: `chore(client): scaffold React + Vite + TypeScript client`

---

### T5: /server package scaffold [P]

**What**: Create the Express + TypeScript server package, including `vitest.config.ts` and a basic `src/index.ts` that starts the server on port 3000 and imports `SHARED_VERSION` from `@budget/shared`.
**Where**: `server/package.json`, `server/tsconfig.json`, `server/vitest.config.ts`, `server/src/index.ts`
**Depends on**: T1, T2
**Reuses**: `tsconfig.base.json`
**Requirement**: SCAF-03, SCAF-10, SCAF-16, SCAF-17

**Done when**:
- [ ] `server/package.json` declares scripts: `dev` (tsx watch src/index.ts), `build` (tsc), `test` (vitest run)
- [ ] `server/tsconfig.json` extends `../tsconfig.base.json` with `moduleResolution: node16` and path alias for `@budget/shared`
- [ ] `server/vitest.config.ts` picks up `*.test.ts` files, uses `node` environment
- [ ] `server/src/index.ts` starts an Express app on port 3000 and logs its start
- [ ] `npm run build -w server` compiles without TypeScript errors
- [ ] `npm run test -w server` exits 0

**Tests**: none
**Gate**: build

**Commit**: `chore(server): scaffold Express + TypeScript server`

---

### T6: ESLint configuration at root [P]

**What**: Create `eslint.config.js` at the repo root covering all TypeScript files in client, server, and shared. No changes to `package.json` — the `lint` script was already added in T1.
**Where**: `eslint.config.js`
**Depends on**: T1, T2
**Reuses**: None
**Requirement**: SCAF-11

**Done when**:
- [ ] `eslint.config.js` uses flat config format
- [ ] TypeScript ESLint parser + recommended rules applied to `**/*.{ts,tsx}`
- [ ] `node_modules/`, `dist/` excluded
- [ ] `npm run lint` from root exits 0 on the clean codebase

**Tests**: none
**Gate**: build

**Commit**: `chore(tooling): add ESLint config`

---

### T7: Prettier configuration at root [P]

**What**: Create `.prettierrc` and `.prettierignore` at the repo root. No changes to `package.json` — `format` and `format:check` scripts were already added in T1.
**Where**: `.prettierrc`, `.prettierignore`
**Depends on**: T1, T2
**Reuses**: None
**Requirement**: SCAF-12, SCAF-13

**Done when**:
- [ ] `.prettierrc` declares `printWidth`, `tabWidth`, `singleQuote`, `trailingComma` settings
- [ ] `.prettierignore` excludes `node_modules/`, `dist/`, `.specs/`
- [ ] `npm run format:check` from root exits 0 on the clean codebase

**Tests**: none
**Gate**: build

**Commit**: `chore(tooling): add Prettier config`

---

### T8: Prisma setup in /server

**What**: Add Prisma to the server package: `schema.prisma` configured for SQLite, a `PrismaClient` singleton at `server/src/lib/prisma.ts`, and run the initial migration to create the `dev.db` file.
**Where**: `server/prisma/schema.prisma`, `server/src/lib/prisma.ts`
**Depends on**: T5
**Reuses**: None
**Requirement**: SCAF-06, SCAF-07

**Done when**:
- [ ] `server/prisma/schema.prisma` declares `datasource db { provider = "sqlite", url = "file:./dev.db" }`
- [ ] `npx prisma migrate dev --name init` runs without errors and creates `server/prisma/dev.db`
- [ ] `server/src/lib/prisma.ts` exports a single `PrismaClient` instance
- [ ] `npm run build -w server` still compiles without errors

**Tests**: none
**Gate**: build

**Verify**: `ls server/prisma/dev.db` — file exists

**Commit**: `chore(server): set up Prisma with SQLite`

---

### T9: GET /api/health endpoint + unit test

**What**: Create the health route handler at `server/src/routes/health.ts` (calls `prisma.$queryRaw` to probe the DB), mount it in `server/src/index.ts`, and write a unit test in `server/src/routes/health.test.ts` that mocks Prisma and asserts 200 OK.
**Where**: `server/src/routes/health.ts`, `server/src/routes/health.test.ts`, `server/src/index.ts` (modify)
**Depends on**: T8
**Reuses**: `server/src/lib/prisma.ts`
**Requirement**: SCAF-05

**Done when**:
- [ ] `GET /api/health` returns `{ "status": "ok", "db": "connected" }` with status 200
- [ ] Prisma client is mocked in the unit test (no real DB needed for tests)
- [ ] Unit test asserts: response status 200, body `{ status: "ok", db: "connected" }`
- [ ] `npm run test` from root passes: 1 test, 0 failures
- [ ] `curl http://localhost:3000/api/health` returns `{ "status": "ok", "db": "connected" }` (manual verify with dev server running)

**Tests**: unit
**Gate**: `npm run test`

**Verify**:
```
npm run test
# Expected: 1 passed, 0 failed
```

**Commit**: `feat(server): add GET /api/health endpoint with unit test`

---

### T10: Husky + lint-staged pre-commit hook

**What**: Install Husky, create `.husky/pre-commit` that runs `lint-staged`, and add `lint-staged` config to root `package.json` (runs ESLint + Prettier check on staged `.ts`/`.tsx` files).
**Where**: `.husky/pre-commit`, `package.json` (modify — add lint-staged config)
**Depends on**: T6, T7
**Reuses**: `eslint.config.js`, `.prettierrc`
**Requirement**: SCAF-14, SCAF-15

**Done when**:
- [ ] `npx husky init` runs and `.husky/pre-commit` is created
- [ ] Pre-commit hook calls `npx lint-staged`
- [ ] `lint-staged` config in `package.json` runs `eslint --fix` and `prettier --write` on staged `*.{ts,tsx}` files
- [ ] Staging a file with a lint error and running `git commit` aborts with a non-zero exit code
- [ ] Staging a clean file and running `git commit` proceeds normally

**Tests**: none
**Gate**: build

**Verify**: Stage a file, run `git commit --dry-run` — hook executes without error on clean code.

**Commit**: `chore(tooling): add Husky pre-commit hook with lint-staged`

---

## Parallel Execution Map

```
Phase 1 (Sequential):
  T1 ──→ T2

Phase 2 (Parallel — all start after T2):
  T2 complete, then simultaneously:
    ├── T3 [P]  (@budget/shared scaffold)
    ├── T4 [P]  (client scaffold)
    ├── T5 [P]  (server scaffold)
    ├── T6 [P]  (ESLint)
    └── T7 [P]  (Prettier)

Phase 3 (Sequential — starts after T5):
  T5 ──→ T8 ──→ T9

Phase 4 (Sequential — starts after T6 + T7):
  T6, T7 ──→ T10
```

---

## Task Granularity Check

| Task | Scope | Status |
|------|-------|--------|
| T1: Root package.json | 1 file | ✅ Granular |
| T2: Root tsconfig.base.json | 1 file | ✅ Granular |
| T3: /shared scaffold | 3 files, 1 package | ✅ Cohesive |
| T4: /client scaffold | 7 files, 1 package | ✅ Cohesive (Vite scaffold) |
| T5: /server scaffold | 4 files, 1 package | ✅ Cohesive |
| T6: ESLint config | 1 file | ✅ Granular |
| T7: Prettier config | 2 files | ✅ Granular |
| T8: Prisma setup | 2 files + 1 command | ✅ Cohesive |
| T9: Health endpoint + unit test | 2 files + modify 1 | ✅ Granular (co-located test) |
| T10: Husky + lint-staged | 1 file + modify 1 | ✅ Granular |

---

## Diagram-Definition Cross-Check

| Task | Depends On (task body) | Diagram Shows | Status |
|------|------------------------|---------------|--------|
| T1 | None | None | ✅ Match |
| T2 | T1 | T1 | ✅ Match |
| T3 | T1, T2 | T2 (implies T1) | ✅ Match |
| T4 | T1, T2 | T2 (implies T1) | ✅ Match |
| T5 | T1, T2 | T2 (implies T1) | ✅ Match |
| T6 | T1, T2 | T2 (implies T1) | ✅ Match |
| T7 | T1, T2 | T2 (implies T1) | ✅ Match |
| T8 | T5 | T5 | ✅ Match |
| T9 | T8 | T8 | ✅ Match |
| T10 | T6, T7 | T6, T7 | ✅ Match |

No mismatches. ✅

---

## Test Co-location Validation

User specified: only the health endpoint requires a test. All other tasks are config/scaffold with no testable business logic.

| Task | Code Layer Created | Requires Test | Task Says | Status |
|------|--------------------|---------------|-----------|--------|
| T1 | Config (package.json) | none | none | ✅ OK |
| T2 | Config (tsconfig) | none | none | ✅ OK |
| T3 | Package scaffold | none | none | ✅ OK |
| T4 | Package scaffold | none | none | ✅ OK |
| T5 | Package scaffold | none | none | ✅ OK |
| T6 | Config (eslint) | none | none | ✅ OK |
| T7 | Config (prettier) | none | none | ✅ OK |
| T8 | Prisma config + singleton | none | none | ✅ OK |
| T9 | HTTP route handler | unit | unit ✅ | ✅ OK |
| T10 | Config (husky) | none | none | ✅ OK |

All validations pass. ✅

---

## Requirement Traceability (updated)

| Requirement ID | Story | Covered by | Status |
|---|---|---|---|
| SCAF-01 | Monorepo — concurrent dev command | T1, T4, T5 | Verified |
| SCAF-02 | Client hot reload | T4 | Verified |
| SCAF-03 | Server auto-restart | T5 | Verified |
| SCAF-04 | Build compiles without errors | T1, T2, T3, T4, T5 | Verified |
| SCAF-05 | Health endpoint 200 OK | T9 | Verified |
| SCAF-06 | Prisma creates DB on first run | T8 | Verified |
| SCAF-07 | migrate dev works | T8 | Verified |
| SCAF-08 | Shared package importable from client | T3, T4 | Verified |
| SCAF-09 | Shared package importable from server | T3, T5 | Verified |
| SCAF-10 | Zod schemas usable in both | T3, T4, T5 | Verified |
| SCAF-11 | ESLint runs across all packages | T6 | Verified |
| SCAF-12 | Prettier formats in place | T7 | Verified |
| SCAF-13 | format:check exits non-zero on violation | T7 | Verified |
| SCAF-14 | Husky blocks commit on lint error | T10 | Verified |
| SCAF-15 | Husky blocks commit on format violation | T10 | Verified |
| SCAF-16 | Vitest discovers tests in client + server | T4, T5 | Verified |
| SCAF-17 | Vitest exits 0 with no test files | T4, T5 | Verified |

**Coverage:** 17 requirements, 17 mapped ✅
