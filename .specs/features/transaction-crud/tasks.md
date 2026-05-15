# Transaction CRUD Tasks

**Spec**: `.specs/features/transaction-crud/spec.md`
**Status**: Approved

---

## Execution Plan

### Phase 1: Shared Schema (Sequential)

Foundation — client and server both depend on these types.

```
T1 → T2
```

### Phase 2: Backend (Sequential)

DB first, then API layer on top.

```
T2 → T3 → T4
```

### Phase 3: Frontend (Parallel after T4)

Components are independent of each other once the API layer exists.

```
         ┌→ T5 ──┐
T4 ──────┼→ T6 ──┼──→ T9 → T10
         └→ T7 ──┘
              ↑
             T8 (depends on T6)
```

### Phase 4: Integration + Page wiring (Sequential)

```
T5, T6, T7, T8 complete → T9 → T10
```

---

## Task Breakdown

### T1: Add Zod schema and types to /shared

**What**: Add `CATEGORIES`, `transactionSchema`, and `TransactionInput` type to `shared/src/index.ts`. Install `zod` in the shared package.
**Where**: `shared/src/index.ts`, `shared/package.json`
**Depends on**: None
**Reuses**: Existing `SHARED_VERSION` export pattern
**Requirement**: TXN-03, TXN-04

**Done when**:
- [ ] `zod` listed in `shared/dependencies`
- [ ] `CATEGORIES` array exported as `const`
- [ ] `transactionSchema` validates amount (positive), date (string), description (optional string), category (enum), type (enum `income | expense`)
- [ ] `TransactionInput` type exported
- [ ] `npm run build -w shared` compiles without errors

**Tests**: none
**Gate**: build (`npm run build -w shared`)

**Commit**: `feat(shared): add transaction Zod schema and types`

---

### T2: Add Transaction model to Prisma schema and migrate

**What**: Add the `Transaction` model to `server/prisma/schema.prisma` and run `prisma migrate dev --name add-transaction`.
**Where**: `server/prisma/schema.prisma`
**Depends on**: T1
**Reuses**: Existing Prisma setup (`server/src/lib/prisma.ts`)
**Requirement**: TXN-02, TXN-07, TXN-10

**Done when**:
- [ ] `Transaction` model added with fields: `id`, `amount` (Float), `date` (DateTime), `description` (String?), `category` (String), `type` (String), `createdAt`, `updatedAt`
- [ ] `npx prisma migrate dev --name add-transaction` runs without errors
- [ ] `prisma generate` regenerates the client with the new model
- [ ] `npm run build -w server` still compiles

**Tests**: none
**Gate**: build (`npm run build -w server`)

**Commit**: `chore(server): add Transaction Prisma model and migration`

---

### T3: Implement transaction API route handlers

**What**: Create `server/src/routes/transactions.ts` with GET (list), POST (create), PUT (update), DELETE handlers. Mount at `/api/transactions` in `server/src/index.ts`. Validate request bodies with `transactionSchema` from `@budget/shared`.
**Where**: `server/src/routes/transactions.ts`, `server/src/index.ts` (modify)
**Depends on**: T2
**Reuses**: `server/src/lib/prisma.ts`, `server/src/routes/health.ts` pattern
**Requirement**: TXN-02, TXN-07, TXN-10, TXN-12

**Done when**:
- [ ] `GET /api/transactions` returns `{ data: Transaction[] }` ordered by `date DESC`
- [ ] `POST /api/transactions` validates body with `transactionSchema`, saves to DB, returns `{ data: Transaction }`
- [ ] `PUT /api/transactions/:id` validates body, updates record, returns `{ data: Transaction }`
- [ ] `DELETE /api/transactions/:id` deletes record, returns `{ success: true }`
- [ ] Invalid body returns `400` with validation errors
- [ ] Unknown `:id` returns `404`
- [ ] `npm run build -w server` compiles

**Tests**: unit (mock Prisma)
**Gate**: `npm run test`

**Commit**: `feat(server): add transaction CRUD API endpoints`

---

### T4: Add API client functions to /client

**What**: Create `client/src/api/transactions.ts` with typed fetch functions: `getTransactions`, `createTransaction`, `updateTransaction`, `deleteTransaction`. Use the shared `TransactionInput` type for request payloads.
**Where**: `client/src/api/transactions.ts`
**Depends on**: T3
**Reuses**: `@budget/shared` types
**Requirement**: TXN-02, TXN-07, TXN-10, TXN-14

**Done when**:
- [ ] All four functions are typed with `TransactionInput` / `Transaction` return types
- [ ] Each function calls the correct endpoint and method
- [ ] Errors are propagated (not swallowed)
- [ ] `npm run build -w client` compiles without TS errors

**Tests**: none
**Gate**: build (`npm run build -w client`)

**Commit**: `feat(client): add transaction API client`

---

### T5: Build TransactionList component [P]

**What**: Create `client/src/components/TransactionList.tsx` — renders a list of transactions as a table/list with columns: date, description, category, type badge, amount. Each row has an Edit button and a Delete button. Shows empty state when list is empty.
**Where**: `client/src/components/TransactionList.tsx`
**Depends on**: T4
**Reuses**: `@budget/shared` types (Transaction shape)
**Requirement**: TXN-12, TXN-13

**Done when**:
- [ ] Renders all transactions passed via props
- [ ] Each row shows: date (formatted), description, category, type (styled as income/expense badge), amount (formatted as currency)
- [ ] Each row has "Edit" and "Delete" buttons that call `onEdit(transaction)` and `onDelete(transaction.id)` callbacks
- [ ] Empty state renders when `transactions` prop is empty array
- [ ] `npm run build -w client` compiles

**Tests**: none
**Gate**: build

**Commit**: `feat(client): add TransactionList component`

---

### T6: Build TransactionForm component [P]

**What**: Create `client/src/components/TransactionForm.tsx` — a controlled form with fields for all transaction inputs. Validates with `transactionSchema` on submit. Accepts optional `initialValues` prop (for edit mode). Calls `onSubmit(data)` on valid submit.
**Where**: `client/src/components/TransactionForm.tsx`
**Depends on**: T4
**Reuses**: `@budget/shared` `transactionSchema`, `CATEGORIES`, `TransactionInput`
**Requirement**: TXN-01, TXN-03, TXN-04, TXN-05, TXN-06

**Done when**:
- [ ] Fields: amount (number input), date (date input, defaults to today), description (text, optional), category (select from `CATEGORIES`), type (radio or select: income/expense)
- [ ] Submitting with missing required field shows inline error, does not call `onSubmit`
- [ ] Submitting with amount ≤ 0 shows inline error
- [ ] When `initialValues` is provided, all fields are pre-filled
- [ ] `onSubmit` is called with validated `TransactionInput` data
- [ ] `npm run build -w client` compiles

**Tests**: none
**Gate**: build

**Commit**: `feat(client): add TransactionForm component`

---

### T7: Build TransactionModal component [P]

**What**: Create `client/src/components/TransactionModal.tsx` — a modal dialog wrapping `TransactionForm`. Accepts `mode: 'add' | 'edit'`, optional `transaction` (for edit), `onClose`, and `onSave` callbacks. Closes on Escape key and ✕ button.
**Where**: `client/src/components/TransactionModal.tsx`
**Depends on**: T4
**Reuses**: `TransactionForm` (imported once T6 is done — dependency noted)
**Requirement**: TXN-01, TXN-05, TXN-06, TXN-08

**Note**: T7 creates the modal shell (overlay, header, close button, keyboard handler). It imports `TransactionForm` which is created in T6. If implementing in parallel, stub `TransactionForm` and wire up after T6 completes.

**Done when**:
- [ ] Modal renders as an overlay with a centered dialog
- [ ] Title shows "Add transaction" or "Edit transaction" based on `mode`
- [ ] ✕ button calls `onClose`
- [ ] Pressing Escape calls `onClose`
- [ ] `onSave(data)` is called when the inner form submits
- [ ] `npm run build -w client` compiles

**Tests**: none
**Gate**: build

**Commit**: `feat(client): add TransactionModal component`

---

### T8: Add delete confirmation to TransactionList

**What**: Add a confirmation step to the Delete button in `TransactionList.tsx`. Use `window.confirm()` for simplicity. Only calls `onDelete` if confirmed.
**Where**: `client/src/components/TransactionList.tsx` (modify)
**Depends on**: T6 (T5 must be complete first)
**Reuses**: Existing `onDelete` callback in T5
**Requirement**: TXN-09, TXN-11

**Done when**:
- [ ] Clicking Delete shows `window.confirm('Delete this transaction?')`
- [ ] `onDelete(id)` is called only when the user confirms
- [ ] Cancelling leaves the row untouched
- [ ] `npm run build -w client` compiles

**Tests**: none
**Gate**: build

**Commit**: `feat(client): add delete confirmation to TransactionList`

---

### T9: Build TransactionsPage and wire up all components

**What**: Create `client/src/pages/TransactionsPage.tsx` — fetches transactions from the API, renders `TransactionList`, handles add/edit/delete via `TransactionModal`, and refreshes the list after each mutation.
**Where**: `client/src/pages/TransactionsPage.tsx`
**Depends on**: T5, T6, T7, T8
**Reuses**: `client/src/api/transactions.ts`, all three components
**Requirement**: TXN-01, TXN-02, TXN-06, TXN-07, TXN-09, TXN-10, TXN-13, TXN-14

**Done when**:
- [ ] On mount, fetches transactions and renders `TransactionList`
- [ ] "Add transaction" button opens `TransactionModal` in `add` mode
- [ ] Clicking a row's Edit button opens `TransactionModal` in `edit` mode with that transaction
- [ ] Clicking a row's Delete button triggers confirmation then calls the delete API; list refreshes
- [ ] After any successful mutation (add/edit/delete) the list re-fetches without full page reload
- [ ] API errors display an error message (not a crash)
- [ ] `npm run build -w client` compiles

**Tests**: none
**Gate**: build

**Commit**: `feat(client): add TransactionsPage wiring add/edit/delete`

---

### T10: Add /transactions route and navigation link

**What**: Wire `TransactionsPage` into the React app — add a `/transactions` route in `App.tsx` (using React Router or a simple conditional), add a nav link, and set it as the default route.
**Where**: `client/src/App.tsx` (modify), `client/package.json` (add react-router-dom)
**Depends on**: T9
**Reuses**: `client/src/pages/TransactionsPage.tsx`
**Requirement**: TXN-01, TXN-12

**Done when**:
- [ ] `react-router-dom` installed in client
- [ ] `/transactions` route renders `TransactionsPage`
- [ ] App redirects from `/` to `/transactions`
- [ ] `npm run build -w client` compiles
- [ ] `npm run test` still passes (1 test, 0 failures — server health check)

**Tests**: none
**Gate**: `npm run test` + build

**Commit**: `feat(client): add /transactions route and navigation`

---

## Pre-Approval Checks

### Task Granularity Check

| Task | Scope | Status |
|------|-------|--------|
| T1: Shared Zod schema | 1 file (+ package.json) | ✅ Granular |
| T2: Prisma model + migration | 1 schema file + 1 command | ✅ Granular |
| T3: API route handlers | 1 file (all 4 endpoints) | ✅ Cohesive (one resource) |
| T4: API client functions | 1 file (4 functions) | ✅ Granular |
| T5: TransactionList component | 1 component file | ✅ Granular |
| T6: TransactionForm component | 1 component file | ✅ Granular |
| T7: TransactionModal component | 1 component file | ✅ Granular |
| T8: Delete confirmation | modify 1 file | ✅ Granular |
| T9: TransactionsPage | 1 page file | ✅ Granular |
| T10: Route wiring | modify 1 file + install 1 package | ✅ Granular |

### Diagram-Definition Cross-Check

| Task | Depends On (body) | Diagram Shows | Status |
|------|-------------------|---------------|--------|
| T1 | None | None | ✅ |
| T2 | T1 | T1 | ✅ |
| T3 | T2 | T2 | ✅ |
| T4 | T3 | T3 | ✅ |
| T5 | T4 | T4 | ✅ |
| T6 | T4 | T4 | ✅ |
| T7 | T4 | T4 | ✅ |
| T8 | T5 (T6 complete) | T6 | ✅ |
| T9 | T5, T6, T7, T8 | T5+T6+T7+T8 | ✅ |
| T10 | T9 | T9 | ✅ |

### Test Co-location Validation

User specified: only the API route handlers (T3) need unit tests (mock Prisma).

| Task | Code Layer | Requires Test | Task Says | Status |
|------|-----------|---------------|-----------|--------|
| T1 | Shared types/schemas | none | none | ✅ |
| T2 | DB migration | none | none | ✅ |
| T3 | HTTP route handlers | unit | unit ✅ | ✅ |
| T4-T10 | React components / page | none | none | ✅ |

All checks pass. ✅

---

## Requirement Traceability (updated)

| Requirement ID | Story | Covered by | Status |
|---|---|---|---|
| TXN-01 | Add — modal opens empty | T7, T9 | Pending |
| TXN-02 | Add — save persists and list updates | T3, T4, T9 | Pending |
| TXN-03 | Add — required field validation | T1, T6 | Pending |
| TXN-04 | Add — amount > 0 validation | T1, T6 | Pending |
| TXN-05 | Add — close discards changes | T7 | Pending |
| TXN-06 | Edit — modal opens pre-filled | T7, T9 | Pending |
| TXN-07 | Edit — save updates list | T3, T4, T9 | Pending |
| TXN-08 | Edit — close without save preserves data | T7 | Pending |
| TXN-09 | Delete — confirmation prompt | T8, T9 | Pending |
| TXN-10 | Delete — confirm removes row | T3, T4, T9 | Pending |
| TXN-11 | Delete — cancel preserves row | T8 | Pending |
| TXN-12 | List — date descending | T3, T5, T10 | Pending |
| TXN-13 | List — empty state | T5, T9 | Pending |
| TXN-14 | List — refreshes without reload | T4, T9 | Pending |

**Coverage:** 14 requirements, 14 mapped ✅
