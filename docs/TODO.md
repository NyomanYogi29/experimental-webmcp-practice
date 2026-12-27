# TODO — Implementasi CatatUang (WebMCP Prototype)

Checklist implementasi bertahap berdasarkan [prd.md](./prd.md).
Urutan pengerjaan: **`packages/` → `apps/backend/` → `apps/frontend/` → Verifikasi E2E**.

> **Catatan:** Project ini adalah **prototype** (in-memory store + seed data, tanpa autentikasi/database persisten). Centang setiap item setelah selesai dan terverifikasi.

---

## Phase 1 — `packages/shared` (Kontrak & Validasi Bersama)

Tujuan: Satu sumber kebenaran (*single source of truth*) untuk tipe data, enum, schema validasi, dan helper format agar `apps/backend` dan `apps/frontend` tidak saling beda nama field.

- [x] **1.1 Inisialisasi package `@webmcp/shared`**
  - [x] Hapus `packages/.gitkeep`.
  - [x] Buat `packages/shared/package.json` (`"name": "@webmcp/shared"`, `"private": true`, `"type": "module"`, script `build` & `typecheck`).
  - [x] Buat `packages/shared/tsconfig.json` (`extends: "../../tsconfig.base.json"`, override `noEmit: false`, `declaration: true`, `outDir: "./dist"`, `rootDir: "./src"`, `module: "nodenext"`, `moduleResolution: "nodenext"`).
  - [x] *(Opsional)* Tambahkan `zod` di `packages/shared` jika ingin validasi schema dipakai ulang di backend & frontend.
- [x] **1.2 Definisikan model data & konstanta (`packages/shared/src/types.ts`)**
  - [x] `EXPENSE_CATEGORIES`: `['food', 'transport', 'bills', 'shopping', 'entertainment', 'other'] as const`
  - [x] `ExpenseCategory`
  - [x] `Expense` (`id`, `title`, `amount`, `category`, `date`, `notes?`, `createdAt`)
  - [x] `BudgetConfig` (`month`, `limit`, `updatedAt`)
  - [x] `CategoryBreakdown` (`category`, `total`, `count`)
  - [x] `MonthlySummary` (`month`, `totalSpent`, `transactionCount`, `budgetLimit`, `remainingBudget`, `usagePercent`, `isOverBudget`, `byCategory`)
  - [x] `ApiError` (`VALIDATION_ERROR` | `EXPENSE_NOT_FOUND` | `INTERNAL_ERROR`)
- [x] **1.3 Definisikan DTO & kontrak request/response (`packages/shared/src/contracts.ts`)**
  - [x] `CreateExpenseInput`, `ListExpensesQuery`, `SetBudgetInput`
  - [x] Response wrappers (`ListExpensesResponse`, `ExpenseResponse`, `DeleteExpenseResponse`, `SummaryResponse`, `BudgetResponse`, `ResetDemoResponse`)
- [x] **1.4 Definisikan validator & helper tanggal (`packages/shared/src/validation.ts`)**
  - [x] Validasi `title` (trim, 1..100 karakter), `amount` (integer > 0), `category` (enum), `date` (`YYYY-MM-DD`), `notes` (maks 250 karakter).
  - [x] Validasi `month` (`YYYY-MM`, bulan `01..12`) dan `limit` (integer >= 0).
  - [x] Helper `getTodayDateString()` & `getCurrentMonthString()`.
- [x] **1.5 Export & link ke workspace**
  - [x] Buat barrel export `packages/shared/src/index.ts`.
  - [x] Tambahkan `"@webmcp/shared": "workspace:*"` di `apps/backend/package.json` dan `apps/frontend/package.json`.
  - [x] Jalankan `pnpm install` dan `pnpm --filter @webmcp/shared build` dari root.

---

## Phase 2 — `apps/backend` (Express 5 + TypeScript + `tsyringe`)

Tujuan: REST API in-memory lengkap sesuai kontrak PRD Bagian B.2 dengan **Interface Segregation Principle (ISP)** agar mudah di-unit-test tanpa Express/container global.

- [x] **2.1 Rapikan fondasi backend**
  - [x] Bersihkan file WIP `apps/backend/src/decorator/Controller.ts` (gunakan `express.Router()` biasa agar cepat fokus ke WebMCP).
  - [x] Pastikan `import "reflect-metadata";` tetap di baris paling atas `apps/backend/src/index.ts`.
  - [x] Konfigurasi env sederhana di `src/config/env.ts`: `PORT` (default `3000`) dan `FRONTEND_ORIGIN` (default `http://localhost:5173`).
  - [x] Buat `apps/backend/src/config/tokens.ts` berisi `Symbol` token untuk DI (`TOKENS` untuk repository, service, `Clock`, `IdGenerator`, dan `MemoryStore`).
  - *(Konvensi disepakati: layer-first `src/{controller,service,repository}/{expense,budget,summary,demo}/`, interface ber-prefix `I` + single-action class dengan method `execute()`.)*
- [x] **2.2 Definisikan interface & class repository ISP (`src/repository/`)**
  - [x] `IListExpensesRepository` / `ListExpensesRepository`
  - [x] `IFindExpenseByIdRepository` / `FindExpenseByIdRepository`
  - [x] `ICreateExpenseRepository` / `CreateExpenseRepository`
  - [x] `IDeleteExpenseRepository` / `DeleteExpenseRepository`
  - [x] `IGetBudgetRepository` / `GetBudgetRepository`
  - [x] `ISetBudgetRepository` / `SetBudgetRepository`
  - [x] `IResetDemoRepository` / `ResetDemoRepository`
  - [x] `infrastructure/`: `IClock` / `SystemClock`, `IIdGenerator` / `RandomIdGenerator`
- [x] **2.3 Implementasi in-memory store & seed data (`src/infrastructure/`)**
  - [x] `seedData.ts`: 6 transaksi sampel dinamis di bulan berjalan (`food`, `transport`, `bills`, `shopping`, `entertainment`) + 1 budget awal (`1500000`).
  - [x] `MemoryStore.ts`: singleton backing store (`Map<string, Expense>` & `Map<string, BudgetConfig>`) dengan `reset()`.
  - [x] `SystemClock.ts` & `RandomIdGenerator.ts` (`exp_` + 8 karakter awal UUID).
- [x] **2.4 Implementasi service / use-case & error (`src/service/` & `src/errors/`)**
  - [x] `AppError.ts` (`statusCode`, `code`, `message`, `details?`) untuk error domain (`VALIDATION_ERROR`, `EXPENSE_NOT_FOUND`).
  - [x] `IListExpensesService` / `ListExpensesService`
  - [x] `ICreateExpenseService` / `CreateExpenseService` (default `date` = hari ini via `IClock`)
  - [x] `IDeleteExpenseService` / `DeleteExpenseService` (`AppError` 404 jika tidak ada)
  - [x] `IGetMonthlySummaryService` / `GetMonthlySummaryService` (`limit: 0` → `null`, `byCategory` `count > 0` urut `total` desc, `usagePercent` 1 desimal)
  - [x] `ISetBudgetLimitService` / `SetBudgetLimitService`
  - [x] `IResetDemoService` / `ResetDemoService`
- [x] **2.5 Registrasi DI container (`apps/backend/src/container.ts`)**
  - [x] Daftarkan `Clock`, `IdGenerator`, `MemoryStore` (singleton), 7 repository, dan 6 service di `tsyringe`.
- [x] **2.6 Buat Express controllers, routes & error handling (`src/controller/`, `src/routes/`, `src/middleware/`, `src/app.ts`)**
  - [x] Pisahkan `createApp()` di `src/app.ts` dari `app.listen()` di `src/index.ts`.
  - [x] Middleware CORS (dari `FRONTEND_ORIGIN`), `express.json()`, handler 404 route, dan central error handler format `ApiError` (`AppError`, malformed JSON `400`, fallback `500`).
  - [x] `GET /api/health`
  - [x] `GET /api/expenses` (query: `month?`, `category?`, `limit?`)
  - [x] `POST /api/expenses` (validasi → `201`)
  - [x] `DELETE /api/expenses/:id` (`404 EXPENSE_NOT_FOUND` jika tidak ada)
  - [x] `GET /api/summary` (query: `month?`)
  - [x] `PUT /api/budget` (validasi → `200`)
  - [x] `POST /api/dev/reset` (reset ke seed data awal)
- [x] **2.7 Unit test backend (Vitest, tanpa Express / DB)**
  - [x] Uji seluruh service (`CreateExpenseService`, `ListExpensesService`, `DeleteExpenseService`, `GetMonthlySummaryService`, `SetBudgetLimitService`, `ResetDemoService`) memakai fake/stub via interface & `container.createChildContainer()`.
  - [x] Cover happy path & edge case dari PRD B.1 (validasi gagal, tanggal default, ID tidak ditemukan, over-budget, budget belum diatur/`0`, filter kosong).
- [x] **2.8 Verifikasi backend**
  - [x] `pnpm --filter @webmcp/backend typecheck`
  - [x] `pnpm --filter @webmcp/backend build`
  - [x] `pnpm --filter @webmcp/backend test` (12/12 passed)
  - [x] Uji semua endpoint dengan `curl` (11/11 skenario status & JSON payload sesuai kontrak).

---

## Phase 3 — `apps/frontend` (SvelteKit 3 + Svelte 5 + Tailwind v4)

Tujuan: UI CatatUang yang berjalan **100% normal tanpa WebMCP**, lalu diperkaya integrasi WebMCP yang memakai shared service/store yang sama.

- [x] **3.1 Konfigurasi env & API client (`apps/frontend/src/lib/config/`, `utils/`, `services/`)**
  - [x] Tambahkan `PUBLIC_API_BASE_URL=http://localhost:3000` di `apps/frontend/.env.example` dan `.env`.
  - [x] Buat `src/lib/config/index.ts` membaca `$app/env/public` dengan fallback `http://localhost:3000`.
  - [x] Install `axios` dan buat `src/lib/utils/axios.ts` (`apiClient`, helper `api.{get,post,put,patch,delete}<T>`, dan `extractApiError`).
  - [x] Buat `src/lib/services/expenseService.ts`: wrapper `axios` bertipe (`@webmcp/shared`) untuk semua endpoint backend.
- [ ] **3.2 Reactive store Svelte 5 (`apps/frontend/src/lib/stores/`)**
  - [ ] Buat `expenseStore.svelte.ts`: menyimpan `items`, `summary`, `selectedMonth`, `selectedCategory`, `loading`, `error`.
  - [ ] Action terpusat (dipakai UI **dan** WebMCP): `loadMonth()`, `addExpense(input, { source })`, `deleteExpense(id, { source })`, `setBudgetLimit(month, limit, { source })`, `resetDemo()`.
  - [ ] Buat `toastStore.svelte.ts`: notifikasi toast dengan badge **`AI Agent`** saat mutasi berasal dari `source: 'agent'`.
  - [ ] Buat `confirmStore.svelte.ts`: Promise-based confirmation state (`requestDeleteConfirmation(expense): Promise<boolean>`) untuk modal hapus.
- [ ] **3.3 Komponen UI utama (`apps/frontend/src/lib/components/`)**
  - [ ] `HeaderBar.svelte`: judul CatatUang, pemilih bulan (`YYYY-MM`), badge status `WebMCP: Active / Fallback`, tombol **Debug WebMCP**.
  - [ ] `SummaryCards.svelte`: total pengeluaran, batas budget (dengan tombol Edit inline), sisa budget, progress bar (ubah merah saat `isOverBudget`), dan breakdown per kategori.
  - [ ] `AddExpenseForm.svelte`: form tambah pengeluaran (`title`, `amount`, `category`, `date`, `notes`) + validasi error inline + **tanpa** kehilangan input saat API gagal.
  - [ ] `ExpenseList.svelte`: dropdown filter kategori, jumlah transaksi, tabel/list transaksi (terurut terbaru), tombol Hapus, dan empty state.
  - [ ] `ConfirmDeleteModal.svelte`: modal konfirmasi menampilkan judul, nominal (format IDR), dan tanggal sebelum hapus.
  - [ ] `ToastContainer.svelte`: daftar toast feedback.
- [ ] **3.4 Rakit halaman utama (`apps/frontend/src/routes/+page.svelte`)**
  - [ ] Muat data awal saat mount dan sinkronkan seluruh komponen dengan `expenseStore`.
  - [ ] Pastikan aplikasi tetap 100% berfungsi normal di browser biasa sebelum WebMCP diaktifkan.
- [ ] **3.5 Tambahkan Declarative WebMCP pada `AddExpenseForm.svelte`**
  - [ ] Tambahkan `toolname="add_expense_form"` dan `tooldescription="..."` pada `<form>` (**tanpa `toolautosubmit`**).
  - [ ] Tambahkan `toolparamdescription` pada field `title`, `amount`, `category`, `date`, `notes`.
- [ ] **3.6 Buat WebMCP Adapter & 5 Imperative Tools (`apps/frontend/src/lib/webmcp/`)**
  - [ ] `types.ts`: deklarasi tipe minimal & aman untuk `navigator.modelContext` / `document.modelContext` (karena spec masih experimental).
  - [ ] `tools.ts`: definisi 5 tool kecil sesuai PRD C.1 (lengkap dengan `inputSchema`, `description`, `annotations.readOnlyHint`, dan `execute`):
    - [ ] `add_expense` (validasi → `expenseStore.addExpense(..., { source: 'agent' })` → toast)
    - [ ] `list_expenses` (`readOnlyHint: true` → `expenseService.listExpenses(...)`)
    - [ ] `get_monthly_summary` (`readOnlyHint: true` → `expenseService.getMonthlySummary(...)`)
    - [ ] `set_budget_limit` (validasi → `expenseStore.setBudgetLimit(..., { source: 'agent' })` → toast)
    - [ ] `delete_expense` (cek item → `confirmStore.requestDeleteConfirmation` → jika disetujui `DELETE`, jika batal return `{ ok: false, cancelled: true }`)
  - [ ] `registry.ts`: feature detection aman (`navigator.modelContext` / fallback `document.modelContext`), tanpa throw error di browser non-WebMCP, plus pencatatan `executionLog`.
  - [ ] Daftarkan tools saat mount di client & bersihkan (*unregister*) saat unmount.
- [ ] **3.7 Buat WebMCP Debug & Simulator Panel (`WebMcpDebugDrawer.svelte`)**
  - [ ] Tampilkan status deteksi browser (`Native / Extension` vs `Fallback Mode`).
  - [ ] Tampilkan daftar tool terdaftar (5 imperative + 1 declarative) dan skemanya.
  - [ ] Simulator invoker: pilih tool, isi payload JSON (dengan preset contoh), eksekusi lewat handler yang sama (memicu toast & modal konfirmasi asli).
  - [ ] Execution log (waktu, nama tool, input, status sukses/batal/error).
  - [ ] Tombol **Reset Data Demo** (`POST /api/dev/reset`).
- [ ] **3.8 Verifikasi frontend**
  - [ ] `pnpm --filter @webmcp/frontend check`
  - [ ] `pnpm --filter @webmcp/frontend build`

---

## Phase 4 — Verifikasi End-to-End & Demo

- [ ] Jalankan seluruh monorepo dengan `pnpm typecheck && pnpm build`, lalu `pnpm dev`.
- [ ] **Skenario 1 (Manual):** tambah, filter, ubah budget, hapus (batal & konfirmasi), reset demo.
- [ ] **Skenario 2 (Imperative AI):** jalankan `add_expense` + `get_monthly_summary` via ekstensi Chrome WebMCP / Debug Simulator → UI & toast update real-time.
- [ ] **Skenario 3 (Declarative Form):** uji pengisian `add_expense_form` tanpa auto-submit; user review lalu klik Simpan.
- [ ] **Skenario 4 (Human-in-the-Loop):** uji `delete_expense` → tolak (data aman, return `cancelled: true`) & setujui (data terhapus).
- [ ] **Fallback Browser Non-WebMCP:** buka di browser tanpa ekstensi/flag WebMCP → pastikan 0 console error dan semua fitur manual berjalan normal.
- [ ] *(Opsional)* Ekspor CSV (`US-09`) dan/atau deploy demo publik HTTPS.
