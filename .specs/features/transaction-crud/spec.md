# Transaction CRUD Specification

## Problem Statement

There is no way to record money movement yet. This feature delivers the core loop of the app: log a transaction, see it in the list, fix a mistake by editing, remove one that was entered by error. Without this, nothing else in the budget tracker is useful.

## Goals

- [ ] Any transaction (income or expense) can be created in under 10 seconds
- [ ] The full list of transactions is visible on one screen
- [ ] Any transaction can be edited or deleted without leaving the page

## Out of Scope

| Feature | Reason |
|---|---|
| Custom categories | Feature 3 — categories are a hardcoded list here |
| Filtering / sorting | Feature 5 |
| Dashboard totals | Feature 6 |
| Bulk delete | Not in v1 |

---

## Data Model

**Transaction fields:**
| Field | Type | Required | Notes |
|---|---|---|---|
| `id` | integer | auto | Primary key |
| `amount` | float | yes | Always positive; type determines direction |
| `date` | datetime | yes | Date of the transaction |
| `description` | string | no | Free text note |
| `category` | enum string | yes | One of the hardcoded list |
| `type` | enum string | yes | `"income"` or `"expense"` |
| `createdAt` | datetime | auto | |
| `updatedAt` | datetime | auto | |

**Hardcoded categories:** Food, Transport, Housing, Health, Entertainment, Other

---

## User Stories

### P1: Add a transaction ⭐ MVP

**User Story**: As a user, I want to fill in a form and save a transaction so that it appears in my list immediately.

**Why P1**: The entire feature depends on being able to create transactions.

**Acceptance Criteria**:

1. WHEN the user clicks "Add transaction" THEN a modal SHALL open with an empty form
2. WHEN the user submits a valid form THEN the transaction SHALL be saved and appear at the top of the list without a page reload
3. WHEN the user submits with a missing required field THEN the form SHALL show an inline validation error and NOT submit
4. WHEN the user submits with amount ≤ 0 THEN the form SHALL show a validation error
5. WHEN the modal is closed (Escape or ✕ button) THEN unsaved changes SHALL be discarded

**Independent Test**: Click "Add transaction", fill all fields, save — row appears in list.

---

### P1: Edit a transaction ⭐ MVP

**User Story**: As a user, I want to click on a transaction in the list and edit any of its fields so that I can correct mistakes.

**Why P1**: Data entry errors are inevitable; edit is essential.

**Acceptance Criteria**:

1. WHEN the user clicks a transaction row THEN the modal SHALL open pre-filled with that transaction's current values
2. WHEN the user changes fields and saves THEN the list SHALL reflect the updated values immediately
3. WHEN the user opens edit and closes without saving THEN the transaction SHALL remain unchanged

**Independent Test**: Click a row, change the amount, save — list shows the new amount.

---

### P1: Delete a transaction ⭐ MVP

**User Story**: As a user, I want to delete a transaction so that incorrectly entered records are removed.

**Why P1**: Without delete, errors accumulate permanently.

**Acceptance Criteria**:

1. WHEN the user clicks the delete button on a transaction row THEN a confirmation prompt SHALL appear
2. WHEN the user confirms deletion THEN the transaction SHALL be removed from the list immediately
3. WHEN the user cancels the confirmation THEN the transaction SHALL remain in the list

**Independent Test**: Delete a row, confirm — row disappears from list.

---

### P1: View transaction list ⭐ MVP

**User Story**: As a user, I want to see all my transactions in a list ordered by date (newest first) so that I have an overview of recent activity.

**Why P1**: The list is the primary UI surface; without it nothing is visible.

**Acceptance Criteria**:

1. WHEN the transactions page loads THEN all saved transactions SHALL be displayed, newest date first
2. WHEN there are no transactions THEN the page SHALL show an empty state message and the "Add transaction" button
3. WHEN a transaction is added or edited THEN the list SHALL refresh without a full page reload

**Independent Test**: Navigate to the page — existing transactions appear, ordered by date descending.

---

## Edge Cases

- WHEN amount is entered with more than 2 decimal places THEN the API SHALL round to 2 decimal places before saving
- WHEN the API returns an error on save THEN the form SHALL display the error message and remain open
- WHEN the delete API call fails THEN the row SHALL remain in the list and an error SHALL be shown
- WHEN date field is left blank THEN validation SHALL default to today's date (not block submission)

---

## API Contract

All endpoints under `/api/transactions`.

**GET /api/transactions**
- Response: `{ data: Transaction[] }` ordered by `date DESC`

**POST /api/transactions**
- Body: `{ amount, date, description?, category, type }`
- Response: `{ data: Transaction }`

**PUT /api/transactions/:id**
- Body: same as POST
- Response: `{ data: Transaction }`

**DELETE /api/transactions/:id**
- Response: `{ success: true }`

**Shared Zod schema** (`@budget/shared`):
```typescript
export const CATEGORIES = ['Food', 'Transport', 'Housing', 'Health', 'Entertainment', 'Other'] as const
export const transactionSchema = z.object({
  amount: z.number().positive(),
  date: z.string(),
  description: z.string().optional(),
  category: z.enum(CATEGORIES),
  type: z.enum(['income', 'expense']),
})
export type TransactionInput = z.infer<typeof transactionSchema>
```

---

## Requirement Traceability

| Requirement ID | Story | Status |
|---|---|---|
| TXN-01 | P1: Add — modal opens empty | Pending |
| TXN-02 | P1: Add — save persists and list updates | Pending |
| TXN-03 | P1: Add — required field validation | Pending |
| TXN-04 | P1: Add — amount > 0 validation | Pending |
| TXN-05 | P1: Add — close discards unsaved changes | Pending |
| TXN-06 | P1: Edit — modal opens pre-filled | Pending |
| TXN-07 | P1: Edit — save updates list | Pending |
| TXN-08 | P1: Edit — close without save preserves data | Pending |
| TXN-09 | P1: Delete — confirmation prompt | Pending |
| TXN-10 | P1: Delete — confirm removes row | Pending |
| TXN-11 | P1: Delete — cancel preserves row | Pending |
| TXN-12 | P1: List — ordered by date descending | Pending |
| TXN-13 | P1: List — empty state message | Pending |
| TXN-14 | P1: List — refreshes without full reload | Pending |

**Coverage:** 14 requirements, 0 mapped to tasks ⚠️

---

## Success Criteria

- [ ] `GET /api/transactions` returns all transactions ordered by date DESC
- [ ] A transaction can be created, edited, and deleted entirely from the UI
- [ ] Form validates required fields and amount > 0 before submitting
- [ ] List updates immediately after any CRUD operation (no full page reload)
- [ ] Empty state is shown when no transactions exist
