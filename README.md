# CatatUang — Experimental WebMCP Expense Tracker

**CatatUang** is a lightweight **prototype** monorepo built to explore **WebMCP**—exposing structured, browser-native tools so AI Agents can interact with web applications reliably instead of scraping screenshots and guessing DOM elements.

> **Prototype notice:** This project is intended for learning and experimentation only. Data is stored **in memory** inside the Express backend (seeded dynamically on startup) and there is no authentication or persistent database. See [docs/prd.md](docs/prd.md) for the full Product Requirements Document and WebMCP Tool Contract.

## Tech Stack

- **Monorepo:** `pnpm` workspaces
- **Shared (`@webmcp/shared`):** TypeScript contracts & Zod v4 schemas (including `z.toJSONSchema()` for WebMCP `inputSchema`)
- **Backend (`@webmcp/backend`):** Express 5, TypeScript, `tsyringe` DI (Interface Segregation, 1 action = 1 interface + 1 class), in-memory store, Vitest
- **Frontend (`@webmcp/frontend`):** SvelteKit 3, Svelte 5 (runes), Tailwind CSS v4, `shadcn-svelte` (`mira` preset), Axios

## Monorepo Structure

```text
.
├── apps/
│   ├── backend/          # Express 5 + TS REST API (in-memory store + seed data)
│   └── frontend/         # SvelteKit 3 UI + WebMCP adapter & Debug Drawer
├── packages/
│   └── shared/           # Shared types, DTOs, Zod v4 validation & date helpers
├── docs/
│   └── prd.md            # Product Requirements Document & WebMCP Tool Contract
└── webmcp-gdg-notes.txt  # Talk notes that inspired this experiment
```

## WebMCP Tools Overview

| Tool | Type | Safety | Purpose |
| --- | --- | --- | --- |
| `add_expense` | Imperative (JS) | Direct mutation + toast | Record a new expense (IDR) |
| `list_expenses` | Imperative (JS) | Read-only | List/filter expenses by month, category, or limit |
| `get_monthly_summary` | Imperative (JS) | Read-only | Monthly totals, category breakdown, and budget status |
| `set_budget_limit` | Imperative (JS) | Direct mutation + toast | Set or clear (`0`) a monthly budget limit |
| `delete_expense` | Imperative (JS) | **Requires user confirmation** | Delete an expense by ID (Human-in-the-Loop) |
| `add_expense_form` | Declarative (`<form>`) | **No `toolautosubmit`** | Fill out the Add Expense form for user review |

In browsers without `navigator.modelContext` or `document.modelContext`, the app runs cleanly in **Fallback Mode** with full manual functionality and a built-in **WebMCP Debug & Simulator Panel** accessible from the header.

## Prerequisites

- **Node.js** `>= 24`
- **pnpm** `>= 12`

## Setup & Run

1. **Install workspace dependencies:**
   ```bash
   pnpm install
   ```

2. **Build the shared package:**
   ```bash
   pnpm --filter @webmcp/shared build
   ```

3. **Configure frontend environment (optional):**
   `apps/frontend/.env.example` already sets the default local backend URL:
   ```bash
   cp apps/frontend/.env.example apps/frontend/.env
   ```
   Variables:
   - Frontend: `PUBLIC_API_BASE_URL` (default: `http://localhost:3000`)
   - Backend: `PORT` (default: `3000`), `FRONTEND_ORIGIN` (default: `http://localhost:5173`)

4. **Start backend and frontend together:**
   ```bash
   pnpm dev
   ```
   - Frontend: `http://localhost:5173`
   - Backend API: `http://localhost:3000` (health check: `/api/health`)

## Available Scripts

| Command | Description |
| --- | --- |
| `pnpm dev` | Run backend (`tsc --watch` + `node --watch`) and frontend (`vite dev`) in parallel |
| `pnpm build` | Build `@webmcp/shared`, `@webmcp/backend`, and `@webmcp/frontend` |
| `pnpm typecheck` | Run TypeScript & `svelte-check` across all workspace packages |
| `pnpm --filter @webmcp/backend test` | Run backend unit tests (Vitest) |
| `pnpm --filter @webmcp/frontend check` | Run `svelte-kit sync` and `svelte-check` |

## Testing with WebMCP

- **Without WebMCP extension:** Open `http://localhost:5173`, click **Debug WebMCP** in the header, pick any imperative tool, click **Preset**, and run it via the built-in simulator to see live store updates, `AI Agent` toasts, and the delete confirmation modal.
- **With Chrome WebMCP extension:** Install/enable the WebMCP extension in Chrome, visit `http://localhost:5173`, and confirm the header badge switches to **WebMCP: Active**.
- **Reset demo data:** Click **Reset Demo Data** inside the Debug Panel (or `POST /api/dev/reset`).
