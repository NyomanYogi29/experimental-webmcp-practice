# PRD — CatatUang (Personal Expense Tracker · WebMCP Prototype)

> **Primary Constraint:** This document describes a **Prototype / Learning Experiment**, **not** a production-grade system. Its primary goal is to validate **WebMCP** architecture (Imperative Tools + Declarative Form + Human-in-the-Loop + Non-WebMCP Fallback) inside a `SvelteKit` + `Express (TypeScript)` monorepo in a lightweight, clear, and testable way.

---

# Part A — Core Product PRD

## A.1 Project Header & Metadata

| Field | Value |
| --- | --- |
| **Product Name** | CatatUang — Personal Expense Tracker (Experimental WebMCP) |
| **Project Type** | Prototype / Proof of Concept (Non-Production) |
| **Owner (PM / Design / Eng)** | Solo Developer (`nyomanyogi29`) |
| **Document Status** | `v0.1 — Implemented (Prototype)` |
| **Target Release** | `v0.1.0-prototype` (Local demo + optional lightweight deploy) |
| **Monorepo Tech Stack** | `pnpm` workspace · `@webmcp/shared` (Types & Zod v4) · `@webmcp/backend` (Express 5, TypeScript, `tsyringe`, in-memory store) · `@webmcp/frontend` (SvelteKit 3, Svelte 5, Tailwind CSS v4, `shadcn-svelte` `mira` preset) |
| **Reference Notes** | [webmcp-gdg-notes.txt](../webmcp-gdg-notes.txt) |

### Change History

| Version | Date | Author | Summary |
| --- | --- | --- | --- |
| `0.1` | 2026-12-27 | Solo Developer | Initial PRD covering Core Product (A), Technical & API Contracts (B), and WebMCP Tool Contract (C). |
| `0.2` | 2026-12-27 | Solo Developer | Translated to English and synced with implemented details (`@webmcp/shared`, `toToolInputSchema()`, MCP tool result shape, `tsyringe` ISP layering, `shadcn-svelte` UI). |

---

## A.2 Overview & Problem Statement

### Problem
Modern websites are no longer visited only by humans—they are increasingly visited by **AI Agents** inside the browser (for example via browser agent extensions). Without a structured interface, AI Agents fall back to *screenshot → guess DOM elements → click → screenshot again*, which is:
1. **Slow** and token-expensive.
2. **Error-prone** (misclicks, invalid inputs, endless loops).
3. **Hard to control** because there is no explicit boundary between read-only and destructive actions.

On the other hand, shipping a separate MCP Server per website forces users to install and authenticate each server individually.

### Solution — CatatUang with WebMCP
**CatatUang** is a lightweight personal expense tracker that exposes its capabilities directly to the browser via **WebMCP** (like giving a food stall a clear menu for AI Agents):
- **Imperative Tools** (`add_expense`, `list_expenses`, `get_monthly_summary`, `set_budget_limit`, `delete_expense`) demonstrate fast, validated state manipulation while respecting human confirmation guardrails.
- **Declarative Form** (`add_expense_form` HTML `<form>` with WebMCP attributes) demonstrates how a standard UI form can be understood and filled by an AI Agent without duplicating business logic.

### Experiment Goals
1. Validate wrapping shared frontend/backend services so human UI and WebMCP tools share a **single source of truth**.
2. Demonstrate **fine-grained tools** (many small, focused tools instead of one monolithic tool).
3. Enforce **Human-in-the-Loop** confirmation on destructive mutations (`delete_expense`) while keeping the app 100% usable in non-WebMCP browsers.

---

## A.3 Success Metrics (Prototype Scope)

| # | Metric | Prototype Target | How to Measure |
| --- | --- | --- | --- |
| M1 | **Tool Discoverability** | 5/5 Imperative Tools + 1/1 Declarative Form detected cleanly in Chrome WebMCP extension (or Debug Panel). | Inspect WebMCP extension & built-in Debug Panel. |
| M2 | **Task Completion via AI** | 100% of the 4 core scenarios (add, list/filter, summary/budget, delete) succeed via tool calls without DOM scraping. | Manual test via WebMCP extension / Simulator. |
| M3 | **Real-Time UI Sync** | UI state (expense list, monthly totals, budget bar) updates in `< 300ms` after an AI tool call without page reload. | Observe UI during tool invocation. |
| M4 | **Guardrail Safety** | 100% of `delete_expense` calls show an explicit user confirmation modal and cancel safely when declined; the declarative form never auto-submits. | Test both accept and cancel flows. |
| M5 | **Non-WebMCP Resilience** | 0 runtime errors in standard browsers (without `navigator.modelContext` / `document.modelContext`) and all manual features work normally. | Test in a browser without WebMCP enabled. |

---

## A.4 Target Users / Personas & User Scenarios

### Personas

1. **Human User (Individual / Developer Tester)**
   - **Needs:** Quickly record daily expenses, review monthly spending by category, monitor budget limits, and test/demo WebMCP behavior.
   - **Expectations:** Clean, responsive UI, transparent feedback (including an `AI Agent` badge when AI modifies data), and no accidental deletions.

2. **AI Agent (Browser Agent via WebMCP)**
   - **Needs:** Discover available tools and explicit JSON schemas, invoke actions with structured inputs, receive deterministic JSON outputs, and learn cleanly when validation fails or a user declines confirmation.
   - **Expectations:** Concise tool descriptions, strict validation, and structured error messages.

### End-to-End User Scenarios

- **Scenario 1 — Manual Recording by Human:**
  User opens CatatUang → sees seeded monthly summary & transactions → fills out the Add Expense form ("Iced latte", `28000`, `food`, today) → clicks **Save Expense** → item appears at the top, totals & remaining budget update immediately.
- **Scenario 2 — Fast Manipulation by AI Agent (Imperative):**
  User asks: *"Log lunch 45k today and ojek 18k, then tell me my remaining budget for this month."* → Agent calls `add_expense` twice (UI shows toast feedback & updates live), then calls `get_monthly_summary` → Agent answers with accurate remaining budget.
- **Scenario 3 — Assisted Form Filling (Declarative Form):**
  User asks: *"Fill in the expense form for internet bill 350k under bills, don't submit yet."* → Agent populates `add_expense_form` → User reviews the fields and clicks **Save Expense** manually.
- **Scenario 4 — Sensitive Deletion with Confirmation (Human-in-the-Loop):**
  User asks: *"Delete the iced latte I just logged by mistake."* → Agent calls `list_expenses` to find the `id`, then calls `delete_expense({ id })` → Confirmation modal shows title, amount, and date → Accept deletes the record and returns `{ ok: true, deleted }`; Cancel keeps the record and returns `{ ok: false, cancelled: true }`.

---

## A.5 Prioritized Requirements / User Stories (MoSCoW)

### Must Have (M)

| ID | User Story | Expected Behavior |
| --- | --- | --- |
| **US-01** | As a user / AI Agent, I want to add a new expense (`title`, `amount`, `category`, `date?`, `notes?`). | Available via UI Form (also declarative WebMCP `add_expense_form`) and imperative tool `add_expense`. Saved to backend in-memory store and immediately refreshes UI. |
| **US-02** | As a user / AI Agent, I want to list and filter expenses by month (`YYYY-MM`) and/or category. | Available via UI table with category dropdown & month picker and imperative tool `list_expenses`, sorted newest first. |
| **US-03** | As a user / AI Agent, I want a monthly summary (total spent, category breakdown, budget limit, remaining budget, over-budget flag). | Available via summary cards & progress bar and imperative tool `get_monthly_summary`. |
| **US-04** | As a user / AI Agent, I want to set or clear a monthly budget limit. | Available via inline budget edit in UI and imperative tool `set_budget_limit`. |
| **US-05** | As a user / AI Agent, I want to delete an expense by ID with explicit user confirmation. | Both UI and imperative tool `delete_expense` trigger a confirmation modal showing item details before sending `DELETE`. |
| **US-06** | As a user on a non-WebMCP browser (or developer demoing), I want full manual usability plus a WebMCP Debug & Simulator Panel. | No errors without `modelContext`; Debug Drawer shows detection status, registered tools/schemas, simulator invoker, execution log, and demo reset. |

### Should Have (S)

| ID | User Story | Expected Behavior |
| --- | --- | --- |
| **US-07** | As a user, I want toast notifications when an AI Agent mutates data. | Toast appears with an `AI Agent` badge for `add_expense`, `set_budget_limit`, and `delete_expense`. |
| **US-08** | As a presenter/tester, I want a one-click reset back to seed data. | **Reset Demo Data** button in the Debug Drawer calling `POST /api/dev/reset`. |

### Could Have (C)

| ID | User Story | Expected Behavior |
| --- | --- | --- |
| **US-09** | As a user, I want to export the current month's expenses as CSV. | Optional client-side CSV download. |

---

## A.6 User Interaction & Design

### Main Page Wireframe

```text
+-------------------------------------------------------------------------+
|  CatatUang  [Month: 2026-12 v]      [WebMCP: Active / Fallback] [Debug] |
+-------------------------------------------------------------------------+
|  MONTHLY SUMMARY                                                        |
|  +----------------------+ +----------------------+ +------------------+ |
|  | Total Spent          | | Budget Limit  [Edit] | | Remaining Budget | |
|  | Rp 581.000           | | Rp 1.500.000         | | Rp 919.000       | |
|  +----------------------+ +----------------------+ +------------------+ |
|  [==============>-----------------------] 38.7% used · Within budget    |
|  Bills: Rp 350.000 · Shopping: Rp 85.000 · Entertainment: Rp 65.000 ... |
+-------------------------------------------------------------------------+
|  ADD EXPENSE (Declarative WebMCP Form: toolname="add_expense_form")     |
|  [Title: Iced latte    ] [Amount (IDR): 28000] [Category: Food v]       |
|  [Date: 2026-12-27     ] [Notes (optional)   ] [ + Save Expense ]       |
+-------------------------------------------------------------------------+
|  EXPENSES                    Category: [All Categories v]  (6 items)    |
|  ---------------------------------------------------------------------  |
|  14 Des 2026 | Langganan streaming | Entertainment | Rp 65.000  | [Del] |
|  12 Des 2026 | Mouse pad meja kerja| Shopping      | Rp 85.000  | [Del] |
|  ...                                                                    |
+-------------------------------------------------------------------------+
|  [Toast bottom-right: "AI Agent · Added Iced latte (Rp 28.000)"]        |
|  [Confirm Delete Modal centered when delete is triggered]               |
|  [Non-blocking right slide-over WebMCP Debug & Simulator Drawer]        |
+-------------------------------------------------------------------------+
```

### Interaction Sequence (UI & AI Agent via Shared Store/Service)

```mermaid
sequenceDiagram
    actor User
    actor Agent as AI Agent (Browser)
    participant UI as SvelteKit UI + Stores
    participant WMCP as WebMCP Adapter
    participant Svc as expenseService (Axios)
    participant API as Express Backend (In-Memory)

    Note over UI,API: Flow 1: Direct Mutation (add_expense)
    Agent->>WMCP: invoke add_expense(args)
    WMCP->>UI: expenseStore.addExpense(args, { source: 'agent' })
    UI->>Svc: createExpense(args)
    Svc->>API: POST /api/expenses
    API-->>Svc: 201 Created ({ item })
    Svc-->>UI: Refresh store + Toast ("AI Agent")
    WMCP-->>Agent: { content, structuredContent: { ok: true, expense } }

    Note over UI,API: Flow 2: Destructive Mutation (delete_expense)
    Agent->>WMCP: invoke delete_expense({ id })
    WMCP->>UI: Open ConfirmDeleteModal(expense)
    UI->>User: Confirm delete?
    alt User accepts
        User-->>UI: Click "Delete"
        UI-->>WMCP: confirmed = true
        WMCP->>UI: expenseStore.deleteExpense(id, { source: 'agent' })
        UI->>Svc: deleteExpense(id)
        Svc->>API: DELETE /api/expenses/:id
        API-->>Svc: 200 OK ({ deleted })
        WMCP-->>Agent: { content, structuredContent: { ok: true, deleted } }
    else User cancels
        User-->>UI: Click "Cancel"
        UI-->>WMCP: confirmed = false
        WMCP-->>Agent: { content, structuredContent: { ok: false, cancelled: true } }
    end
```

---

## A.7 Assumptions, Open Questions & Key Decisions

### Assumptions
1. **Single-User & Local:** One active user at a time; no multi-user concurrency.
2. **Currency:** All amounts are **IDR** positive integers (no decimal cents).
3. **Volatile Storage:** Backend in-memory store resets to seed data on server restart—acceptable for a prototype.
4. **Experimental WebMCP Spec:** Browser APIs (`navigator.modelContext` / `document.modelContext`) may evolve, so integration is isolated inside `apps/frontend/src/lib/webmcp/`.

### Key Decisions

| ID | Decision | Rationale |
| --- | --- | --- |
| **KD-01** | Keep PRD in a single file `docs/prd.md`. | Concise and easy for both developers and AI agents to read end-to-end. |
| **KD-02** | Shared `@webmcp/shared` package with TypeScript contracts + Zod v4 schemas + `toToolInputSchema()`. | Single source of truth across backend validation, frontend form validation, and WebMCP `inputSchema`. |
| **KD-03** | Express 5 backend uses `tsyringe` with **Interface Segregation** (flat `repository/`, `service/`, `controller/`, 1 action = 1 interface + 1 class) and in-memory store + dynamic seed data. | Clean separation and fast unit testing with Vitest via fake interfaces & child containers. |
| **KD-04** | `add_expense` executes directly with validation + toast feedback; `delete_expense` requires explicit confirmation; `add_expense_form` omits `toolautosubmit`. | Highlights the UX contrast between fast mutations, assisted form filling, and destructive guardrails. |
| **KD-05** | Frontend uses SvelteKit 3 + Svelte 5 + Tailwind v4 + `shadcn-svelte` (`mira` preset) and Axios client wrapped in `src/lib/utils/axios.ts`. | Clean, rapid UI prototyping with consistent error normalization. |

### Open Questions
1. **Public Demo Hosting:** Keep local-only (`localhost:5173` / `localhost:3000`) or deploy publicly over HTTPS later?
2. **Browser Extension Compatibility:** Confirm exact `requestUserInteraction` behavior with the latest Chrome WebMCP extension version.

---

## A.8 Out of Scope

- Authentication, user accounts, and multi-tenant data isolation.
- Persistent databases (PostgreSQL/SQLite) and migrations.
- Editing existing expenses (`PATCH /api/expenses/:id`).
- Custom user-defined categories.
- Multi-currency conversion or income tracking.
- Receipt OCR, bank sync, or payment integrations.
- Production hardening (distributed rate limiting, full observability, multi-stage CI/CD).

---

## A.9 Milestones

| Milestone | Scope | Status |
| --- | --- | --- |
| **M0 — Foundation & PRD** | `pnpm` monorepo setup + `docs/prd.md`. | Done |
| **M1 — Shared Package (`@webmcp/shared`)** | Types, DTOs, Zod v4 schemas, `toToolInputSchema()`. | Done |
| **M2 — Backend API (`@webmcp/backend`)** | Express 5 + `tsyringe` ISP architecture, in-memory store + seed data, Vitest unit tests (12/12). | Done |
| **M3 — Frontend UI & WebMCP (`@webmcp/frontend`)** | Svelte 5 stores, `shadcn-svelte` UI, declarative form, 5 imperative tools, confirmation modal, Debug/Simulator Drawer. | Done |
| **M4 — E2E Verification & Demo** | Manual testing with Chrome WebMCP extension & non-WebMCP fallback browser (plus optional HTTPS demo deploy). | Next |

---

# Part B — Technical Companion

## B.1 Acceptance Criteria (per User Story)

### US-01: Add Expense (`add_expense` & Form UI)
- **Given** valid `{ title, amount, category, date?, notes? }`
  **When** sent to `POST /api/expenses`
  **Then** server responds `201` with `{ item }`, defaults `date` to today if omitted, and UI displays it immediately.
- **Given** blank `title`, `amount <= 0` or non-integer, invalid `category`, or invalid calendar `date`
  **When** submitted
  **Then** server responds `400` with `VALIDATION_ERROR` and field `details`; UI preserves form inputs on API/network failure.

### US-02: List & Filter Expenses (`list_expenses`)
- **Given** expenses across multiple months and categories
  **When** calling `GET /api/expenses?month=YYYY-MM&category=food`
  **Then** returns `200` with matching items sorted by `date` desc, then `createdAt` desc (or `items: []` when empty).
- **Given** invalid `month` format (e.g. `2026-13`)
  **When** requested
  **Then** returns `400 VALIDATION_ERROR`.

### US-03: Monthly Summary (`get_monthly_summary`)
- **Given** expenses totaling `425000` and budget `1500000`
  **When** calling `GET /api/summary?month=2026-12`
  **Then** returns `totalSpent: 425000`, `budgetLimit: 1500000`, `remainingBudget: 1075000`, `usagePercent: 28.3`, `isOverBudget: false`, and `byCategory` sorted by `total` desc (only categories with `count > 0`).
- **Given** missing budget or budget set to `0`
  **When** summary is computed
  **Then** `budgetLimit`, `remainingBudget`, and `usagePercent` are `null`, and `isOverBudget` is `false`.

### US-04: Set Budget Limit (`set_budget_limit`)
- **Given** `{ month: "2026-12", limit: 2000000 }`
  **When** calling `PUT /api/budget`
  **Then** responds `200` with `{ budget }` and UI recalculates remaining budget and progress bar.
- **Given** `limit < 0` or non-integer
  **When** requested
  **Then** responds `400 VALIDATION_ERROR`.

### US-05: Delete Expense with Confirmation (`delete_expense`)
- **Given** an existing expense ID
  **When** invoked via UI button or AI Agent tool `delete_expense`
  **Then** `ConfirmDeleteModal` displays title, formatted IDR amount, and date.
- **Given** user clicks **Delete** → `DELETE /api/expenses/:id` returns `200 { deleted }` and tool returns `{ ok: true, deleted }`.
- **Given** user clicks **Cancel** → no `DELETE` request is sent and tool returns `{ ok: false, cancelled: true }`.
- **Given** an unknown ID → backend responds `404 EXPENSE_NOT_FOUND`.

### US-06: Non-WebMCP Fallback & Debug Drawer
- **Given** a browser without `navigator.modelContext` or `document.modelContext`
  **When** the page loads
  **Then** zero uncaught exceptions occur, badge displays `WebMCP: Fallback`, all manual CRUD flows work, and the Debug Drawer simulator can still execute all 5 imperative tools.

---

## B.2 Data Model & REST API Contract

### Core Data Types (`@webmcp/shared`)

```ts
export const EXPENSE_CATEGORIES = [
  'food',
  'transport',
  'bills',
  'shopping',
  'entertainment',
  'other'
] as const;

export type ExpenseCategory = (typeof EXPENSE_CATEGORIES)[number];

export interface Expense {
  id: string;                 // e.g. "exp_9f3c2a1b"
  title: string;              // 1..100 chars
  amount: number;             // positive integer (IDR)
  category: ExpenseCategory;
  date: string;               // "YYYY-MM-DD"
  notes?: string;             // optional, max 250 chars
  createdAt: string;          // ISO-8601 timestamp
}

export interface BudgetConfig {
  month: string;              // "YYYY-MM"
  limit: number;              // integer >= 0 (0 clears limit)
  updatedAt: string;          // ISO-8601 timestamp
}

export interface CategoryBreakdown {
  category: ExpenseCategory;
  total: number;
  count: number;
}

export interface MonthlySummary {
  month: string;
  totalSpent: number;
  transactionCount: number;
  budgetLimit: number | null;
  remainingBudget: number | null;
  usagePercent: number | null; // rounded to 1 decimal
  isOverBudget: boolean;
  byCategory: CategoryBreakdown[];
}

export interface ApiError {
  error: {
    code: 'VALIDATION_ERROR' | 'EXPENSE_NOT_FOUND' | 'INTERNAL_ERROR';
    message: string;
    details?: Record<string, string>;
  };
}
```

### REST Endpoints (`@webmcp/backend`, default `http://localhost:3000`)

| Method | Path | Description | Query / Body | Success | Errors |
| --- | --- | --- | --- | --- | --- |
| `GET` | `/api/health` | Backend health check | — | `200` `{ status: "ok", service: "webmcp-backend" }` | — |
| `GET` | `/api/expenses` | List expenses (newest first) | Query: `month?`, `category?`, `limit?` | `200` `{ items, totalCount }` | `400` |
| `POST` | `/api/expenses` | Create an expense | Body: `{ title, amount, category, date?, notes? }` | `201` `{ item }` | `400` |
| `DELETE` | `/api/expenses/:id` | Delete an expense by ID | Path param: `id` | `200` `{ deleted }` | `400`, `404` |
| `GET` | `/api/summary` | Monthly spending & budget summary | Query: `month?` | `200` `{ summary }` | `400` |
| `PUT` | `/api/budget` | Set or clear monthly budget limit | Body: `{ month, limit }` | `200` `{ budget }` | `400` |
| `POST` | `/api/dev/reset` | Reset in-memory store to seed data | — | `200` `{ ok: true, seededCount }` | — |

---

## B.3 Non-Functional Requirements (Prototype Scale)

| Concern | Requirement |
| --- | --- |
| **Auth / Authorization** | None (single-user local prototype). |
| **Server-Side Validation** | Required on every endpoint via shared Zod v4 schemas from `@webmcp/shared`. |
| **Security & CORS** | Express CORS restricted to `FRONTEND_ORIGIN` (default `http://localhost:5173`). Malformed JSON returns `400 VALIDATION_ERROR`. No secrets in frontend code. |
| **Performance** | Local in-memory API responses `< 50ms`; reactive Svelte 5 UI updates without full-page reloads. |
| **Environment Variables** | Backend: `PORT` (`3000`), `FRONTEND_ORIGIN` (`http://localhost:5173`). Frontend: `PUBLIC_API_BASE_URL` (`http://localhost:3000`, declared in `src/env.ts`). |
| **Secure Context** | `http://localhost` works locally for WebMCP. Public demos require HTTPS. |

---

# Part C — WebMCP Tool Contract

## C.1 Tool List & Granularity

CatatUang registers **5 Imperative JS Tools** and **1 Declarative HTML `<form>`**. Every imperative tool's `inputSchema` is generated directly from `@webmcp/shared` Zod v4 schemas via `toToolInputSchema(schema)`.

| Tool Name | Kind | Action Class | Description |
| --- | --- | --- | --- |
| `add_expense` | Imperative (JS) | Non-destructive mutation | Records a new personal expense (IDR) and refreshes UI with toast feedback. |
| `list_expenses` | Imperative (JS) | Read-only (`readOnlyHint: true`) | Lists recorded expenses with optional `month`, `category`, and `limit` filters. |
| `get_monthly_summary` | Imperative (JS) | Read-only (`readOnlyHint: true`) | Returns monthly totals, category breakdown, budget limit, remaining budget, and over-budget status. |
| `set_budget_limit` | Imperative (JS) | Non-destructive mutation | Sets or clears (`0`) the monthly budget limit (IDR). |
| `delete_expense` | Imperative (JS) | **Destructive (`destructiveHint: true`, HITL)** | Deletes an expense by ID **only after explicit user confirmation**. |
| `add_expense_form` | Declarative (`<form>`) | Assisted form (no `toolautosubmit`) | Populates the Add Expense form for user review and manual submission. |

### Return Value Format (Imperative Tools)

All imperative tool handlers return the standard MCP shape:

```json
{
  "content": [
    {
      "type": "text",
      "text": "{\n  \"ok\": true,\n  \"expense\": { ... }\n}"
    }
  ],
  "structuredContent": {
    "ok": true,
    "expense": { ... }
  }
}
```

When validation fails or a backend error occurs, `isError: true` is set alongside `{ ok: false, code, message, details? }`. When a user declines `delete_expense`, it returns `{ ok: false, cancelled: true, message }`.

### Declarative Form Attributes (`AddExpenseForm.svelte`)

- `<form toolname="add_expense_form" tooldescription="Fill out the new expense form in CatatUang so the user can review and submit it.">` (**no `toolautosubmit`**)
- Field attributes (`toolparamdescription`) on: `title`, `amount`, `category`, `date`, and `notes`.

---

## C.2 Shared Service Mapping (Single Source of Truth)

```text
Svelte UI Components ──┐
                       ├──► expenseStore.svelte.ts ──► expenseService.ts (Axios) ──► Express REST API (/api/*)
WebMCP Tool Handlers ──┘         (Svelte 5 runes)
```

| WebMCP Tool | Frontend Call Path | Backend Endpoint | UI Side Effect |
| --- | --- | --- | --- |
| `add_expense` | `expenseStore.addExpense(input, { source: 'agent' })` | `POST /api/expenses` | Refreshes list & summary, shows `AI Agent` toast. |
| `list_expenses` | `expenseService.listExpenses(query)` | `GET /api/expenses` | Read-only. |
| `get_monthly_summary` | `expenseService.getMonthlySummary(month)` | `GET /api/summary` | Read-only. |
| `set_budget_limit` | `expenseStore.setBudgetLimit(month, limit, { source: 'agent' })` | `PUT /api/budget` | Refreshes summary & progress bar, shows `AI Agent` toast. |
| `delete_expense` | `confirmStore.requestDeleteConfirmation(target)` → `expenseStore.deleteExpense(id, { source: 'agent' })` | `DELETE /api/expenses/:id` | Prompts modal first; refreshes & shows `AI Agent` toast only if confirmed. |
| `add_expense_form` | Manual submit → `expenseStore.addExpense(input, { source: 'user' })` | `POST /api/expenses` | Refreshes list & summary, resets form. |

---

## C.3 Guardrails & Human-in-the-Loop

| Risk Tier | Tools | Required Guardrail |
| --- | --- | --- |
| **Read-Only** | `list_expenses`, `get_monthly_summary` | `readOnlyHint: true`. Safe to execute immediately without confirmation. |
| **Non-Destructive Mutation** | `add_expense`, `set_budget_limit` | Client + server Zod validation. Executes directly with a visible `AI Agent` toast notification. |
| **Assisted Form** | `add_expense_form` | Never use `toolautosubmit`. User always reviews and clicks **Save Expense**. |
| **Destructive Mutation** | `delete_expense` | `destructiveHint: true`. Uses `client.requestUserInteraction(...)` when supported, otherwise triggers `ConfirmDeleteModal`. Cancellation returns `{ ok: false, cancelled: true }`. |

---

## C.4 Non-WebMCP Fallback & Debug Simulator

1. **Safe Feature Detection (`src/lib/webmcp/registry.svelte.ts`):** Checks `navigator.modelContext`, falls back to `document.modelContext`, and enters `fallback` mode silently without throwing if neither exists.
2. **Full Manual Usability:** All CRUD workflows operate normally in standard browsers.
3. **Built-In Debug & Simulator Drawer (`WebMcpDebugDrawer.svelte`):** Non-blocking right slide-over displaying detection status, all 5 imperative + 1 declarative tool definitions/schemas, a JSON simulator with presets, live execution log, and a **Reset Demo Data** button.
