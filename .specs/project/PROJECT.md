# Personal Budget Tracker

**Vision:** A personal web app to log and categorize income and expenses, giving a clear picture of where money comes from and where it goes.
**For:** Single user (personal use)
**Solves:** The friction of manually tracking income and expenses across scattered spreadsheets or apps — one focused place to record transactions, categorize them, and view totals.

## Goals

- Log any transaction (income or expense) in under 10 seconds
- See a clear summary of income vs. expenses by category and time period
- Keep all data local and private — no cloud sync required for v1

## Tech Stack

**Core:**

- Frontend: React + TypeScript (Vite)
- Backend: Node.js + Express + TypeScript
- Database: SQLite (file-based, single-user friendly)

**Key dependencies:**
- Prisma (ORM + migrations)
- React Query (server state / data fetching)
- date-fns (date handling)
- Zod (validation, shared between client and server)

## Scope

**v1 includes:**

- Add, edit, and delete transactions (amount, date, category, description)
- Transaction categories (predefined + custom)
- Income vs. expense classification
- Dashboard: monthly summary, totals, and per-category breakdown
- Transaction list with filtering by date range and category

**Explicitly out of scope:**

- Bank sync / Open Banking (manual entry only)
- Multi-currency (single currency)
- Mobile app (web only)
- Investment / portfolio tracking

## Constraints

- Timeline: none specified
- Technical: single-user, no multi-tenancy required; SQLite is sufficient
- Resources: solo developer
