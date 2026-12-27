# PRD — CatatUang (Personal Expense Tracker · WebMCP Prototype)

> **Constraint Utama:** Dokumen ini mendefinisikan proyek bertipe **Prototype / Eksperimen Pembelajaran**, **bukan** sistem *production-level*. Fokus utama adalah membuktikan arsitektur **WebMCP** (Imperative Tools + Declarative Form + Human-in-the-Loop + Fallback Non-WebMCP) di atas monorepo `SvelteKit` + `Express (TypeScript)` secara cepat, ringan, dan terarah.

---

# Bagian A — Inti PRD (Level Produk)

## A.1 Header & Metadata Proyek

| Field | Nilai |
| --- | --- |
| **Nama Produk** | CatatUang — Personal Expense Tracker (Experimental WebMCP) |
| **Jenis Proyek** | Prototype / Proof of Concept (Non-Production) |
| **Owner (PM / Design / Eng)** | Solo Developer (nyomanyogi29) |
| **Status Dokumen** | `Draft v0.1` |
| **Target Rilis** | `v0.1.0-prototype` (Demo lokal + opsional deploy ringan) |
| **Tech Stack Monorepo** | `pnpm` workspace · `@webmcp/frontend` (SvelteKit 3, Svelte 5, Tailwind CSS v4) · `@webmcp/backend` (Express 5, TypeScript, in-memory store) |
| **Referensi Awal** | [webmcp-gdg-notes.txt](../webmcp-gdg-notes.txt) |

### Change History

| Versi | Tanggal | Penulis | Ringkasan Perubahan |
| --- | --- | --- | --- |
| `0.1` | 2026-12-27 | Solo Developer | Draft PRD awal mencakup Inti Produk (A), Kontrak Teknis & API (B), serta WebMCP Tool Contract (C). |

---

## A.2 Overview & Tujuan (Problem Statement)

### Masalah
Website modern kini tidak hanya dikunjungi manusia, tetapi juga **AI Agent** di dalam browser (misalnya melalui Chrome/ekstensi browser agent). Tanpa antarmuka terstruktur, AI Agent terpaksa bekerja dengan cara *screenshot → menebak elemen DOM → klik → screenshot ulang*, yang berdampak:
1. **Lambat** dan boros token.
2. **Rentan gagal** (*misclick*, salah input, atau terjebak *endless loop*).
3. **Sulit dikontrol** oleh pemilik website karena tidak ada batasan tegas antara aksi baca vs aksi destruktif.

Di sisi lain, membangun MCP Server terpisah untuk setiap website membuat pengguna harus memasang dan mengelola autentikasi MCP secara manual per situs.

### Solusi — CatatUang dengan WebMCP
**CatatUang** adalah aplikasi pencatat pengeluaran pribadi sederhana yang mengekspos kapabilitasnya secara langsung ke browser melalui **WebMCP** (seperti "daftar menu" terstruktur bagi AI Agent):
- **Imperative Tools** (`add_expense`, `list_expenses`, `get_monthly_summary`, `set_budget_limit`, `delete_expense`) menunjukkan kecepatan AI Agent membaca & memanipulasi state aplikasi dengan tetap menghormati aturan validasi dan konfirmasi manusia.
- **Declarative Form** (form HTML tambah pengeluaran dengan atribut WebMCP) menunjukkan bagaimana form UI biasa dapat otomatis dipahami dan diisi oleh AI Agent tanpa menulis logika duplikat.

### Tujuan Eksperimen
1. Memvalidasi pola *wrapping* shared service frontend/backend agar UI manusia dan WebMCP tools menggunakan sumber kebenaran (*source of truth*) yang sama.
2. Mendemonstrasikan praktik *tool granularity* (banyak tool kecil dan spesifik, bukan 1 tool monolitik).
3. Menerapkan *Human-in-the-Loop* pada mutasi sensitif (`delete_expense`) dan memastikan aplikasi tetap 100% fungsional di browser non-WebMCP.

---

## A.3 Success Metrics (Skala Prototype)

| # | Metrik | Target Prototype | Cara Ukur |
| --- | --- | --- | --- |
| M1 | **Tool Discoverability** | 5/5 Imperative Tools + 1/1 Declarative Form terbaca bersih di ekstensi Chrome WebMCP (atau Debug Panel). | Inspeksi ekstensi WebMCP & Debug Panel. |
| M2 | **Task Completion via AI** | 100% dari 4 skenario utama (catat, list/filter, ringkasan/budget, hapus) sukses dijalankan via tool call tanpa *DOM scraping*. | Uji manual via ekstensi WebMCP / Simulator. |
| M3 | **Sinkronisasi UI Real-Time** | State UI (daftar transaksi, total bulanan, bar budget) langsung berubah dalam `< 300ms` setelah AI memanggil tool tanpa reload halaman. | Observasi UI saat eksekusi tool. |
| M4 | **Guardrail Safety** | 100% pemanggilan `delete_expense` memunculkan konfirmasi user dan membatalkan penghapusan jika user menolak; declarative form tidak pernah auto-submit tanpa klik user. | Skenario uji terima & tolak konfirmasi. |
| M5 | **Non-WebMCP Resilience** | 0 runtime error di browser biasa (tanpa `navigator.modelContext` / `document.modelContext`) dan seluruh fitur manual tetap berjalan penuh. | Uji di browser standar tanpa ekstensi WebMCP. |

---

## A.4 Target User / Persona & User Scenarios

### Persona

1. **Pengguna Manusia (Individu / Developer Penguji)**
   - **Kebutuhan:** Mencatat pengeluaran harian dengan cepat, melihat pengeluaran bulan berjalan berdasarkan kategori, memantau apakah sudah melewati batas budget, dan menguji/mendemokan integrasi WebMCP.
   - **Ekspektasi:** UI bersih, responsif, umpan balik jelas (termasuk ketika AI yang melakukan perubahan data), dan tidak ada penghapusan data tanpa izin.

2. **AI Agent (Browser Agent via WebMCP)**
   - **Kebutuhan:** Menemukan tool yang tersedia beserta skema parameter yang eksplisit, memanggil aksi secara terstruktur dengan input JSON valid, menerima output JSON deterministik (bukan menebak HTML), dan mengetahui jika suatu aksi membutuhkan konfirmasi user atau gagal validasi.
   - **Ekspektasi:** Deskripsi tool ringkas dan jelas, parameter tervalidasi, pesan error terstruktur agar agent bisa memperbaiki input sendiri.

### End-to-End User Scenarios

- **Skenario 1 — Pencatatan Manual oleh Manusia:**
  User membuka CatatUang → melihat ringkasan bulan ini & daftar transaksi dummy awal → mengisi form tambah pengeluaran ("Kopi susu", `28000`, kategori `food`, tanggal hari ini) → klik **Simpan** → transaksi muncul di daftar, total & sisa budget langsung terbarui.
- **Skenario 2 — Manipulasi Cepat oleh AI Agent (Imperative):**
  User meminta AI Agent di browser: *"Catat pengeluaran makan siang 45 ribu hari ini dan naik ojek 18 ribu, lalu kasih tau sisa budget bulan ini."* → Agent memanggil `add_expense` 2x (UI menampilkan toast feedback & update daftar seketika), lalu memanggil `get_monthly_summary` → Agent menjawab sisa budget secara akurat.
- **Skenario 3 — Pengisian Form oleh AI Agent (Declarative Form):**
  User meminta AI Agent: *"Isikan form pengeluaran untuk bayar internet 350 ribu kategori bills, jangan langsung disubmit dulu."* → Agent mengisi Declarative HTML `<form>` `add_expense_form` → User meninjau field yang sudah terisi di layar, lalu menekan tombol **Simpan** sendiri.
- **Skenario 4 — Penghapusan Sensitif dengan Konfirmasi (Human-in-the-Loop):**
  User meminta AI Agent: *"Hapus pengeluaran kopi susu yang barusan salah catat."* → Agent memanggil `list_expenses` untuk menemukan `id`, lalu memanggil `delete_expense({ id })` → Aplikasi menampilkan modal konfirmasi detail transaksi kepada user → Jika user klik **Hapus**, data terhapus dan agent mendapat hasil sukses; jika user klik **Batal**, data tetap aman dan agent menerima status `cancelled: true`.

---

## A.5 Prioritized Requirements / User Stories (MoSCoW)

### Must Have (M)

| ID | User Story | Perilaku yang Diharapkan |
| --- | --- | --- |
| **US-01** | Sebagai pengguna / AI Agent, saya ingin menambahkan catatan pengeluaran baru (`title`, `amount`, `category`, `date`, `notes` opsional). | Tersedia via UI Form (sekaligus Declarative WebMCP) dan Imperative Tool `add_expense`. Data tersimpan di backend in-memory dan langsung memperbarui daftar + ringkasan. |
| **US-02** | Sebagai pengguna / AI Agent, saya ingin melihat daftar pengeluaran dan memfilternya berdasarkan bulan (`YYYY-MM`) dan/atau kategori. | Tersedia via tabel/list UI dengan dropdown filter dan Imperative Tool `list_expenses`. Data diurutkan terbaru terlebih dahulu. |
| **US-03** | Sebagai pengguna / AI Agent, saya ingin melihat ringkasan pengeluaran bulanan (total pengeluaran, breakdown per kategori, batas budget, sisa budget, dan status over-budget). | Tersedia via kartu ringkasan & progress bar di bagian atas UI dan Imperative Tool `get_monthly_summary`. |
| **US-04** | Sebagai pengguna / AI Agent, saya ingin menetapkan atau mengubah batas anggaran (*budget limit*) untuk suatu bulan. | Tersedia via kontrol edit budget di UI dan Imperative Tool `set_budget_limit`. Progress bar & status over-budget langsung menyesuaikan. |
| **US-05** | Sebagai pengguna / AI Agent, saya ingin menghapus pengeluaran berdasarkan ID dengan konfirmasi eksplisit agar tidak terjadi salah hapus. | Di UI maupun via Imperative Tool `delete_expense`, wajib muncul konfirmasi detail item sebelum `DELETE` dieksekusi. |
| **US-06** | Sebagai pengguna di browser tanpa WebMCP (atau developer saat demo), saya ingin aplikasi tetap bekerja normal dan memiliki panel Debug/Simulator WebMCP. | Tidak ada error bila API WebMCP tidak ada; panel debug menampilkan status deteksi browser, daftar tool terdaftar, log pemanggilan, dan simulator uji tool lokal. |

### Should Have (S)

| ID | User Story | Perilaku yang Diharapkan |
| --- | --- | --- |
| **US-07** | Sebagai pengguna, saya ingin melihat notifikasi *toast* ketika AI Agent menjalankan mutasi (`add_expense`, `set_budget_limit`, `delete_expense`). | Muncul toast singkat bertanda badge "AI Agent" sehingga perubahan state di layar terasa transparan dan tidak membingungkan. |
| **US-08** | Sebagai presenter/penguji demo, saya ingin mereset data backend kembali ke *seed data* awal dengan 1 klik. | Tombol "Reset Data Demo" di Debug Panel (memanggil `POST /api/dev/reset`) untuk mengulang demo dari kondisi bersih. |

### Could Have (C)

| ID | User Story | Perilaku yang Diharapkan |
| --- | --- | --- |
| **US-09** | Sebagai pengguna, saya ingin mengekspor daftar pengeluaran bulan terpilih ke CSV. | Tombol unduh CSV client-side (opsional jika waktu berlebih). |

---

## A.6 User Interaction & Design

### Sketsa Layout Utama (Wireframe ASCII)

```text
+-------------------------------------------------------------------------+
|  CatatUang  [Bulan: 2026-12 v]      [WebMCP: Active / Fallback] [Debug] |
+-------------------------------------------------------------------------+
|  RINGKASAN BULAN INI                                                    |
|  +----------------------+ +----------------------+ +------------------+ |
|  | Total Pengeluaran    | | Batas Budget  [Edit] | | Sisa Budget      | |
|  | Rp 425.000           | | Rp 1.500.000         | | Rp 1.075.000     | |
|  +----------------------+ +----------------------+ +------------------+ |
|  [==========>---------------------------] 28% terpakai · Aman           |
|  Kategori: food (180rb) · transport (95rb) · bills (150rb)              |
+-------------------------------------------------------------------------+
|  TAMBAH PENGELUARAN (Declarative WebMCP Form: toolname=add_expense_form)|
|  [Judul: Kopi susu     ] [Nominal (Rp): 28000] [Kategori: food v]       |
|  [Tanggal: 2026-12-27  ] [Catatan (opsional) ] [ + Simpan ]             |
+-------------------------------------------------------------------------+
|  DAFTAR PENGELUARAN          Filter: [Semua Kategori v]   (5 transaksi) |
|  ---------------------------------------------------------------------  |
|  2026-12-27 | Kopi susu          | food      | Rp 28.000   | [Hapus]    |
|  2026-12-26 | Ojek ke stasiun    | transport | Rp 18.000   | [Hapus]    |
|  ...                                                                    |
+-------------------------------------------------------------------------+
|  [Toast pojok kanan bawah: "AI Agent menambahkan: Kopi susu (Rp 28rb)"] |
|  [Modal Konfirmasi Hapus muncul di tengah saat delete dipicu]           |
|  [Drawer Debug/Simulator WebMCP dapat dibuka lewat tombol "Debug"]      |
+-------------------------------------------------------------------------+
```

### Alur Interaksi Utama (UI & AI Agent via Shared Service)

```mermaid
sequenceDiagram
    actor User
    actor Agent as AI Agent (Browser)
    participant UI as SvelteKit UI + Reactive Store
    participant WMCP as WebMCP Adapter
    participant Svc as Shared Frontend Service
    participant API as Express Backend (In-Memory)

    Note over UI,API: Alur 1: Mutasi Langsung (add_expense)
    Agent->>WMCP: invoke add_expense(args)
    WMCP->>Svc: createExpense(args)
    Svc->>API: POST /api/expenses
    API-->>Svc: 201 Created (Expense)
    Svc-->>UI: Refresh store + tampilkan Toast "AI Agent"
    WMCP-->>Agent: { ok: true, expense }

    Note over UI,API: Alur 2: Mutasi Sensitif (delete_expense)
    Agent->>WMCP: invoke delete_expense({ id })
    WMCP->>UI: Buka Modal Konfirmasi (detail item)
    UI->>User: Konfirmasi hapus transaksi?
    alt User menyetujui
        User-->>UI: Klik "Hapus"
        UI-->>WMCP: confirmed = true
        WMCP->>Svc: deleteExpense(id)
        Svc->>API: DELETE /api/expenses/:id
        API-->>Svc: 200 OK
        Svc-->>UI: Refresh store + Toast
        WMCP-->>Agent: { ok: true, deletedId }
    else User membatalkan
        User-->>UI: Klik "Batal"
        UI-->>WMCP: confirmed = false
        WMCP-->>Agent: { ok: false, cancelled: true }
    end
```

---

## A.7 Assumptions, Open Questions & Key Decisions

### Asumsi
1. **Single-User & Lokal:** Hanya ada satu pengguna aktif pada satu waktu; tidak ada konflik *concurrency* multi-user.
2. **Mata Uang:** Semua nominal dalam **IDR (Rupiah)** sebagai bilangan bulat positif (`integer`, tanpa pecahan desimal) untuk menghindari error pembulatan floating-point.
3. **Volatile Data:** Karena backend menggunakan *in-memory store*, data kembali ke *seed data* awal saat server backend di-restart. Ini diterima karena sifat proyek adalah prototype.
4. **Spec WebMCP Experimental:** API browser WebMCP masih berkembang (`navigator.modelContext` vs `document.modelContext`, detail `registerTool` / `requestUserInteraction`), sehingga integrasi WebMCP di frontend harus dibungkus dalam satu modul adapter agar mudah disesuaikan jika spec berubah.

### Keputusan yang Sudah Disepakati (Key Decisions)

| ID | Keputusan | Alasan |
| --- | --- | --- |
| **KD-01** | PRD disimpan terpadu di satu file `docs/prd.md`. | Ringkas untuk prototype dan mudah dibaca utuh oleh developer maupun AI coding agent. |
| **KD-02** | Storage menggunakan **in-memory store di `@webmcp/backend`** + seed data dummy. | Memanfaatkan monorepo Express yang sudah ada, ringan, sekaligus membuktikan pola shared API contract antara UI dan WebMCP. |
| **KD-03** | `add_expense` (imperative) langsung eksekusi dengan validasi ketat + toast feedback; `delete_expense` wajib konfirmasi user; declarative `<form>` tanpa `toolautosubmit`. | Menunjukkan perbedaan UX antara mutasi cepat, pengisian form terbantu, dan guardrail aksi destruktif. |
| **KD-04** | `packages/shared` (untuk tipe & skema validasi bersama) direncanakan sebagai opsi ringan di Milestone 1. | Menghindari duplikasi kontrak data antara `@webmcp/frontend` dan `@webmcp/backend` tanpa memperlambat setup awal. |

### Open Questions
1. **Perilaku Ekstensi WebMCP terhadap `requestUserInteraction`:** Apakah versi ekstensi Chrome WebMCP yang dipakai saat pengujian sudah mendukung callback `client.requestUserInteraction(...)`, atau kita cukup memicu Promise modal konfirmasi Svelte langsung dari handler tool? *(Akan diverifikasi di Milestone 3; desain adapter mendukung keduanya.)*
2. **Target Deploy Demo:** Apakah prototype cukup dijalankan lokal (`localhost:5173` & `localhost:3000`) atau perlu dideploy publik via HTTPS (mis. Render/Fly/Vercel)? *(Keputusan ditunda ke Milestone 4.)*

---

## A.8 Out of Scope (What We're Not Doing)

Untuk menjaga proyek tetap fokus sebagai prototype ringan, hal-hal berikut **tidak dikerjakan** pada iterasi ini:
- Autentikasi, registrasi, login, dan multi-user / multi-tenant.
- Database persisten (PostgreSQL/SQLite/Drizzle) dan sistem migrasi schema.
- Edit/update transaksi eksisting (`PATCH /api/expenses/:id`) — cukup tambah dan hapus di v0.1.
- Kategori custom buatan user (cukup enum kategori bawaan).
- Multi-currency, konversi kurs, dan pemasukan (*income tracking*).
- Scan struk / OCR, impor mutasi bank, atau integrasi payment gateway.
- Optimasi skala produksi (rate limiting terdistribusi, observabilitas penuh, CI/CD multi-environment).

---

## A.9 Release Plan / Milestone

| Milestone | Fokus | Deliverable Utama |
| --- | --- | --- |
| **M0 — Foundation & PRD** *(Saat ini)* | Monorepo setup & kontrak produk/teknis. | Workspace `pnpm` sehat + `docs/prd.md`. |
| **M1 — Backend API & Shared Contract** | Implementasi in-memory store, seed data, validasi, dan REST endpoints di `@webmcp/backend` (+ opsional `packages/shared`). | Semua endpoint Bagian B.2 berjalan & teruji (unit/curl). |
| **M2 — Frontend UI & Shared Service** | Bangun UI CatatUang di `@webmcp/frontend` yang terhubung ke backend via `expenseService.ts`. | Aplikasi 100% bisa dipakai manual tanpa WebMCP. |
| **M3 — Integrasi WebMCP & Guardrails** | Registrasi 5 Imperative Tools, atribut Declarative Form, modal konfirmasi `delete_expense`, toast AI, dan WebMCP Debug/Simulator Panel. | Seluruh kontrak Bagian C berjalan & lulus verifikasi fallback. |
| **M4 — Pengujian Ekstensi & Demo** | Uji end-to-end dengan ekstensi Chrome WebMCP + catatan hasil eksperimen (opsional deploy ringan). | Demo berjalan mulus untuk 4 skenario utama. |

---

# Bagian B — Pendamping Teknis (Frontend & Backend Terarah)

## B.1 Acceptance Criteria (per User Story)

### US-01: Tambah Pengeluaran (`add_expense` & Form UI)
- **Given** user atau AI Agent mengirimkan `title: "Kopi susu"`, `amount: 28000`, `category: "food"`, `date: "2026-12-27"`
  **When** request dikirim ke `POST /api/expenses`
  **Then** server mengembalikan status `201`, menyimpan data dengan `id` unik & `createdAt`, dan UI menampilkan item baru di urutan teratas serta memperbarui total bulanan.
- **Given** `date` tidak diisi pada `add_expense`
  **When** tool dipanggil
  **Then** sistem otomatis menggunakan tanggal hari ini (`YYYY-MM-DD`).
- **Given** `title` kosong/spasi saja, `amount <= 0` atau bukan integer, atau `category` di luar enum
  **When** request dikirim
  **Then** server menolak dengan status `400` beserta daftar detail error field, data tidak tersimpan, dan UI/Agent menerima pesan error yang jelas.
- **Given** backend sedang mati atau tidak dapat dijangkau
  **When** submit dilakukan
  **Then** UI menampilkan banner/toast error jaringan dan tidak mengosongkan input form agar user bisa mencoba lagi.

### US-02: Daftar & Filter Pengeluaran (`list_expenses`)
- **Given** terdapat transaksi pada beberapa bulan dan kategori
  **When** user/agent memanggil `GET /api/expenses?month=2026-12&category=food`
  **Then** hanya transaksi di bulan `2026-12` berkategori `food` yang dikembalikan, terurut dari tanggal terbaru (`date` desc, lalu `createdAt` desc).
- **Given** tidak ada transaksi yang cocok dengan filter
  **When** list dimuat
  **Then** server mengembalikan `200` dengan `items: []` dan UI menampilkan *empty state* yang informatif.
- **Given** format `month` tidak valid (mis. `2026-13` atau `desember`)
  **When** request dikirim
  **Then** server mengembalikan `400` dengan pesan format harus `YYYY-MM`.

### US-03: Ringkasan Bulanan (`get_monthly_summary`)
- **Given** bulan `2026-12` memiliki total pengeluaran `Rp 425.000` dan batas budget `Rp 1.500.000`
  **When** `GET /api/summary?month=2026-12` dipanggil
  **Then** response mengembalikan `totalSpent: 425000`, `budgetLimit: 1500000`, `remainingBudget: 1075000`, `usagePercent: 28.3`, `isOverBudget: false`, dan `byCategory` yang jumlahnya sama dengan `totalSpent`.
- **Given** `totalSpent > budgetLimit` (dan `budgetLimit > 0`)
  **When** ringkasan ditampilkan
  **Then** `isOverBudget: true`, `remainingBudget` bernilai negatif, dan progress bar di UI berubah menjadi warna peringatan (merah).
- **Given** bulan tersebut belum memiliki batas budget (`budgetLimit: null`)
  **When** ringkasan ditampilkan
  **Then** `remainingBudget: null`, `usagePercent: null`, `isOverBudget: false`, dan UI menampilkan status "Budget belum diatur".

### US-04: Atur Batas Budget (`set_budget_limit`)
- **Given** `month: "2026-12"` dan `limit: 2000000`
  **When** `PUT /api/budget` dipanggil
  **Then** server mengembalikan `200` dengan budget terbaru dan ringkasan bulanan di UI langsung menghitung ulang sisa budget & persentase.
- **Given** `limit < 0` atau bukan angka valid
  **When** `PUT /api/budget` dipanggil
  **Then** server mengembalikan `400` dan budget sebelumnya tidak berubah.

### US-05: Hapus Pengeluaran dengan Konfirmasi (`delete_expense`)
- **Given** transaksi dengan `id: "exp_001"` ada di store
  **When** AI Agent memanggil `delete_expense({ id: "exp_001" })` atau user menekan tombol Hapus
  **Then** modal konfirmasi muncul menampilkan judul, nominal, dan tanggal transaksi.
- **Given** modal konfirmasi sedang terbuka
  **When** user memilih **Hapus**
  **Then** `DELETE /api/expenses/exp_001` dipanggil, server mengembalikan `200`, transaksi hilang dari daftar, ringkasan terbarui, dan tool mengembalikan `{ ok: true, deleted: ... }`.
- **Given** modal konfirmasi sedang terbuka
  **When** user memilih **Batal** (atau menutup modal)
  **Then** tidak ada request `DELETE` yang dikirim, data tetap utuh, dan tool mengembalikan `{ ok: false, cancelled: true, message: "Penghapusan dibatalkan oleh pengguna." }`.
- **Given** `id` tidak ditemukan di backend
  **When** `DELETE /api/expenses/:id` dipanggil
  **Then** server mengembalikan `404` dengan kode error `EXPENSE_NOT_FOUND`.

### US-06: Fallback Non-WebMCP & Debug Panel
- **Given** halaman dibuka di browser tanpa `navigator.modelContext` maupun `document.modelContext`
  **When** aplikasi dimuat
  **Then** tidak ada uncaught exception di console, indikator status menampilkan `WebMCP: Fallback Mode`, seluruh fitur CRUD manual berfungsi 100%, dan Debug Panel tetap bisa dipakai mensimulasikan pemanggilan ke-5 tool secara lokal.

---

## B.2 Kontrak Data & API (Shared Contract)

### Model Data Utama (TypeScript)

```ts
export const EXPENSE_CATEGORIES = [
  'food',
  'transport',
  'bills',
  'shopping',
  'entertainment',
  'other',
] as const;

export type ExpenseCategory = (typeof EXPENSE_CATEGORIES)[number];

export interface Expense {
  id: string;                 // e.g. "exp_01" atau crypto.randomUUID()
  title: string;              // 1..100 karakter
  amount: number;             // integer > 0 (IDR)
  category: ExpenseCategory;
  date: string;               // format "YYYY-MM-DD"
  notes?: string;             // opsional, maks 250 karakter
  createdAt: string;          // ISO-8601 timestamp
}

export interface BudgetConfig {
  month: string;              // format "YYYY-MM"
  limit: number;              // integer >= 0 (IDR), 0 = tanpa batas / reset
  updatedAt: string;          // ISO-8601 timestamp
}

export interface CategoryBreakdown {
  category: ExpenseCategory;
  total: number;
  count: number;
}

export interface MonthlySummary {
  month: string;              // format "YYYY-MM"
  totalSpent: number;
  transactionCount: number;
  budgetLimit: number | null;
  remainingBudget: number | null;
  usagePercent: number | null; // dibulatkan 1 desimal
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

### Daftar Endpoint REST (`@webmcp/backend`, Base URL default `http://localhost:3000`)

| Method | Path | Deskripsi | Query / Request Body | Success Response | Error Codes |
| --- | --- | --- | --- | --- | --- |
| `GET` | `/api/health` | Health check backend *(sudah ada)* | — | `200` `{ status: "ok", service: "webmcp-backend" }` | — |
| `GET` | `/api/expenses` | Ambil daftar pengeluaran (terurut terbaru) | Query: `month?: YYYY-MM`, `category?: ExpenseCategory`, `limit?: number` | `200` `{ items: Expense[], totalCount: number }` | `400` |
| `POST` | `/api/expenses` | Tambah pengeluaran baru | Body: `{ title, amount, category, date?, notes? }` | `201` `{ item: Expense }` | `400` |
| `DELETE` | `/api/expenses/:id` | Hapus pengeluaran berdasarkan `id` | Path param: `id` | `200` `{ deleted: Expense }` | `404` |
| `GET` | `/api/summary` | Ambil ringkasan pengeluaran & status budget | Query: `month?: YYYY-MM` (default bulan berjalan) | `200` `{ summary: MonthlySummary }` | `400` |
| `PUT` | `/api/budget` | Tetapkan / ubah batas budget bulanan | Body: `{ month: YYYY-MM, limit: number }` | `200` `{ budget: BudgetConfig }` | `400` |
| `POST` | `/api/dev/reset` | *(Khusus prototype)* Reset store ke seed data awal | — | `200` `{ ok: true, seededCount: number }` | — |

### Contoh Payload Request & Response

**`POST /api/expenses` — Request:**
```json
{
  "title": "Kopi susu gula aren",
  "amount": 28000,
  "category": "food",
  "date": "2026-12-27",
  "notes": "Ngopi pagi sebelum coding"
}
```

**`POST /api/expenses` — Response (`201 Created`):**
```json
{
  "item": {
    "id": "exp_9f3c2a1b",
    "title": "Kopi susu gula aren",
    "amount": 28000,
    "category": "food",
    "date": "2026-12-27",
    "notes": "Ngopi pagi sebelum coding",
    "createdAt": "2026-12-27T02:15:00.000Z"
  }
}
```

**Error Validation — Response (`400 Bad Request`):**
```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Input pengeluaran tidak valid.",
    "details": {
      "amount": "Nominal harus berupa angka bulat lebih besar dari 0."
    }
  }
}
```

### Seed Data Dummy Awal (In-Memory)
Saat `@webmcp/backend` menyala (atau saat `POST /api/dev/reset` dipanggil), store diisi otomatis dengan:
- 5–6 transaksi sampel di bulan berjalan (`food`, `transport`, `bills`, `shopping`, `entertainment`) agar UI & `get_monthly_summary` langsung menarik sejak pertama dibuka.
- 1 budget awal untuk bulan berjalan (mis. `limit: 1500000`).

---

## B.3 Non-Functional Requirements (NFR — Skala Prototype)

| Aspek | Ketentuan Prototype |
| --- | --- |
| **Autentikasi & Otorisasi** | **Tidak ada** di prototype (single-user lokal). Seluruh endpoint `/api/*` terbuka untuk origin frontend yang diizinkan. *(Catatan: untuk produksi nanti, tambahkan session/cookie auth dan kepemilikan `userId` per record.)* |
| **Validasi Server-Side** | **Wajib** di setiap endpoint mutasi & query parameter (`POST /api/expenses`, `PUT /api/budget`, `GET /api/expenses`, `GET /api/summary`). AI Agent tidak boleh dipercaya begitu saja; backend adalah gerbang validasi terakhir. |
| **Keamanan & CORS** | Express hanya mengizinkan origin dari env `FRONTEND_ORIGIN` (default `http://localhost:5173`). Tidak menyimpan API key/secret di frontend. Sanitasi trim string pada input teks. |
| **Performa** | Response time API in-memory lokal `< 50ms`. Pembaruan UI setelah aksi manual atau WebMCP tool call berlangsung reaktif tanpa full-page reload. |
| **Konfigurasi Environment** | Backend: `PORT` (default `3000`), `FRONTEND_ORIGIN` (default `http://localhost:5173`). Frontend: `PUBLIC_API_BASE_URL` (default `http://localhost:3000`). |
| **Target Deployment & Secure Context** | Pengembangan lokal berjalan di `http://localhost` (dianggap *secure context* oleh Chrome sehingga WebMCP dapat berjalan). Jika dideploy publik untuk demo, **wajib HTTPS**. |

---

# Bagian C — WebMCP Tool Contract

## C.1 Daftar Tool & Granularity

Mengikuti prinsip *fine-grained tools* (banyak tool kecil dengan tanggung jawab tunggal), CatatUang mendaftarkan **5 Imperative Tools (JS)** dan **1 Declarative Form (HTML `<form>`)**.

### Ringkasan Tool

| Nama Tool | Jenis | Kategori Aksi | Deskripsi Singkat |
| --- | --- | --- | --- |
| `add_expense` | Imperative (JS) | Mutasi non-destruktif | Menambahkan 1 catatan pengeluaran baru dan memperbarui UI. |
| `list_expenses` | Imperative (JS) | Read-only | Mengambil daftar pengeluaran dengan filter opsional bulan, kategori, dan limit. |
| `get_monthly_summary` | Imperative (JS) | Read-only | Mengambil ringkasan total pengeluaran, breakdown kategori, dan status budget bulanan. |
| `set_budget_limit` | Imperative (JS) | Mutasi non-destruktif | Menetapkan atau mengubah batas anggaran (IDR) untuk bulan tertentu. |
| `delete_expense` | Imperative (JS) | **Mutasi destruktif (HITL)** | Menghapus 1 pengeluaran berdasarkan `id` **setelah konfirmasi eksplisit user**. |
| `add_expense_form` | Declarative (`<form>`) | Form UI (tanpa auto-submit) | Mengisi form tambah pengeluaran di halaman agar user meninjau & menekan Simpan. |

---

### Detail Skema Input & Output per Tool

#### 1. `add_expense` (Imperative JS)
- **Deskripsi:** *"Record a new personal expense in CatatUang (amount in Indonesian Rupiah / IDR)."*
- **`inputSchema`:**
  ```json
  {
    "type": "object",
    "properties": {
      "title": {
        "type": "string",
        "minLength": 1,
        "maxLength": 100,
        "description": "Short description of the expense, e.g. 'Kopi susu' or 'Bensin motor'."
      },
      "amount": {
        "type": "integer",
        "minimum": 1,
        "description": "Expense amount in Indonesian Rupiah (positive integer, e.g. 28000)."
      },
      "category": {
        "type": "string",
        "enum": ["food", "transport", "bills", "shopping", "entertainment", "other"],
        "description": "Expense category."
      },
      "date": {
        "type": "string",
        "pattern": "^\\d{4}-\\d{2}-\\d{2}$",
        "description": "Optional expense date in YYYY-MM-DD format. Defaults to today."
      },
      "notes": {
        "type": "string",
        "maxLength": 250,
        "description": "Optional extra notes."
      }
    },
    "required": ["title", "amount", "category"],
    "additionalProperties": false
  }
  ```
- **Expected Output:**
  ```json
  {
    "ok": true,
    "expense": {
      "id": "exp_9f3c2a1b",
      "title": "Kopi susu",
      "amount": 28000,
      "category": "food",
      "date": "2026-12-27",
      "createdAt": "2026-12-27T02:15:00.000Z"
    }
  }
  ```

#### 2. `list_expenses` (Imperative JS)
- **Deskripsi:** *"List recorded expenses, optionally filtered by month (YYYY-MM), category, or max limit."*
- **Annotations:** `{ "readOnlyHint": true }`
- **`inputSchema`:**
  ```json
  {
    "type": "object",
    "properties": {
      "month": {
        "type": "string",
        "pattern": "^\\d{4}-\\d{2}$",
        "description": "Filter by month in YYYY-MM format (e.g. '2026-12')."
      },
      "category": {
        "type": "string",
        "enum": ["food", "transport", "bills", "shopping", "entertainment", "other"],
        "description": "Filter by expense category."
      },
      "limit": {
        "type": "integer",
        "minimum": 1,
        "maximum": 100,
        "description": "Maximum number of items to return."
      }
    },
    "additionalProperties": false
  }
  ```
- **Expected Output:**
  ```json
  {
    "ok": true,
    "totalCount": 2,
    "items": [
      {
        "id": "exp_01",
        "title": "Kopi susu",
        "amount": 28000,
        "category": "food",
        "date": "2026-12-27",
        "createdAt": "2026-12-27T02:15:00.000Z"
      }
    ]
  }
  ```

#### 3. `get_monthly_summary` (Imperative JS)
- **Deskripsi:** *"Get total spending, category breakdown, budget limit, remaining budget, and over-budget status for a given month."*
- **Annotations:** `{ "readOnlyHint": true }`
- **`inputSchema`:**
  ```json
  {
    "type": "object",
    "properties": {
      "month": {
        "type": "string",
        "pattern": "^\\d{4}-\\d{2}$",
        "description": "Target month in YYYY-MM format. Defaults to current month."
      }
    },
    "additionalProperties": false
  }
  ```
- **Expected Output:**
  ```json
  {
    "ok": true,
    "summary": {
      "month": "2026-12",
      "totalSpent": 425000,
      "transactionCount": 5,
      "budgetLimit": 1500000,
      "remainingBudget": 1075000,
      "usagePercent": 28.3,
      "isOverBudget": false,
      "byCategory": [
        { "category": "food", "total": 180000, "count": 2 }
      ]
    }
  }
  ```

#### 4. `set_budget_limit` (Imperative JS)
- **Deskripsi:** *"Set or update the monthly spending budget limit (in IDR) for a specific month."*
- **`inputSchema`:**
  ```json
  {
    "type": "object",
    "properties": {
      "month": {
        "type": "string",
        "pattern": "^\\d{4}-\\d{2}$",
        "description": "Target month in YYYY-MM format (e.g. '2026-12')."
      },
      "limit": {
        "type": "integer",
        "minimum": 0,
        "description": "Monthly budget limit in IDR (use 0 to clear budget limit)."
      }
    },
    "required": ["month", "limit"],
    "additionalProperties": false
  }
  ```
- **Expected Output:**
  ```json
  {
    "ok": true,
    "budget": {
      "month": "2026-12",
      "limit": 2000000,
      "updatedAt": "2026-12-27T02:20:00.000Z"
    }
  }
  ```

#### 5. `delete_expense` (Imperative JS — Human-in-the-Loop)
- **Deskripsi:** *"Delete an existing expense by ID. Always requires explicit user confirmation before deleting."*
- **`inputSchema`:**
  ```json
  {
    "type": "object",
    "properties": {
      "id": {
        "type": "string",
        "minLength": 1,
        "description": "ID of the expense to delete (obtain via list_expenses first)."
      }
    },
    "required": ["id"],
    "additionalProperties": false
  }
  ```
- **Expected Output (disetujui user):**
  ```json
  {
    "ok": true,
    "deleted": {
      "id": "exp_01",
      "title": "Kopi susu",
      "amount": 28000,
      "category": "food",
      "date": "2026-12-27"
    }
  }
  ```
- **Expected Output (dibatalkan user):**
  ```json
  {
    "ok": false,
    "cancelled": true,
    "message": "User declined to delete expense exp_01."
  }
  ```

#### 6. `add_expense_form` (Declarative HTML `<form>`)
- **Deskripsi:** Form tambah pengeluaran di halaman utama yang diberi atribut deklaratif WebMCP agar agent dapat mengisi field secara langsung tanpa memicu submit otomatis.
- **Atribut HTML yang direncanakan:**
  - `<form toolname="add_expense_form" tooldescription="Fill out the new expense form in CatatUang so the user can review and submit it.">` *(secara eksplisit **tanpa** `toolautosubmit`)*
  - Field `name="title"` (`required`, `toolparamdescription="Short expense description"`)
  - Field `name="amount"` (`type="number"`, `min="1"`, `required`, `toolparamdescription="Amount in IDR (positive integer)"`)
  - Field `name="category"` (`<select>` dengan 6 opsi enum, `required`, `toolparamdescription="Expense category"`)
  - Field `name="date"` (`type="date"`, `toolparamdescription="Expense date in YYYY-MM-DD"`)
  - Field `name="notes"` (`toolparamdescription="Optional notes"`)
- **Perilaku:** Saat agent mengisi form, input di UI terisi dan tersorot singkat; user tetap menekan tombol **Simpan** secara manual yang kemudian memanggil `expenseService.createExpense(...)`.

---

## C.2 Mapping ke Shared Service / API (Single Source of Truth)

Komponen UI Svelte dan handler WebMCP **dilarang menduplikasi logika bisnis atau panggilan `fetch`**. Keduanya memanggil lapisan service & reactive store yang sama:

```text
Svelte UI Components ──┐
                       ├──► expenseStore + expenseService.ts ──► Express REST API (/api/*)
WebMCP Tool Handlers ──┘          (Svelte 5 runes state)            (In-Memory Store)
```

| WebMCP Tool | Shared Service Method (`apps/frontend/src/lib/services/`) | Backend Endpoint | Efek ke Reactive Store UI |
| --- | --- | --- | --- |
| `add_expense` | `expenseStore.addExpense(input, { source: 'agent' })` | `POST /api/expenses` | Append item, refresh summary, tampilkan toast AI. |
| `list_expenses` | `expenseService.listExpenses(filter)` | `GET /api/expenses` | Read-only (tidak mengubah filter aktif UI kecuali diminta). |
| `get_monthly_summary` | `expenseService.getMonthlySummary(month)` | `GET /api/summary` | Read-only. |
| `set_budget_limit` | `expenseStore.setBudgetLimit(month, limit, { source: 'agent' })` | `PUT /api/budget` | Update budget & summary bulan aktif, tampilkan toast AI. |
| `delete_expense` | `confirmDeleteDialog(expense)` → `expenseStore.deleteExpense(id, { source: 'agent' })` | `DELETE /api/expenses/:id` | Setelah user setuju: hapus item, refresh summary, tampilkan toast AI. |
| `add_expense_form` | `onsubmit` → `expenseStore.addExpense(input, { source: 'user' })` | `POST /api/expenses` | Append item, reset form, refresh summary. |

---

## C.3 Guardrail & Human-in-the-Loop

| Level Risiko | Tool | Guardrail Wajib |
| --- | --- | --- |
| **Read-Only** | `list_expenses`, `get_monthly_summary` | Tandai `readOnlyHint: true`. Aman dieksekusi langsung tanpa konfirmasi user. |
| **Mutasi Non-Destruktif** | `add_expense`, `set_budget_limit` | Validasi input client + server (tolak angka negatif/NaN/enum invalid). Eksekusi langsung dengan **toast notifikasi jelas** bertanda sumber `AI Agent` agar user selalu sadar akan perubahan state. |
| **Form Terbantu** | `add_expense_form` | **Dilarang memakai `toolautosubmit`.** AI hanya mengisi field; manusia meninjau dan menekan tombol submit sendiri. |
| **Mutasi Destruktif** | `delete_expense` | **Wajib Human-in-the-Loop:** sebelum memanggil `DELETE`, ambil detail transaksi (judul, nominal, tanggal) lalu tampilkan modal konfirmasi (menggunakan `client.requestUserInteraction(...)` jika didukung runtime WebMCP, atau Promise modal Svelte). Jika ditolak, kembalikan `{ ok: false, cancelled: true }`. |

---

## C.4 Fallback Browser Non-WebMCP & Debug Simulator

Karena WebMCP masih bersifat eksperimental dan belum tersedia secara bawaan di semua browser:

1. **Feature Detection Aman (`src/lib/webmcp/registry.ts`):**
   - Deteksi keberadaan `navigator.modelContext` (serta fallback `document.modelContext` bila dipakai versi ekstensi tertentu).
   - Jika tidak ditemukan, lewati registrasi native secara senyap (tanpa `throw` error) dan set status adapter menjadi `'fallback'`.
   - Atribut HTML deklaratif (`toolname`, `tooldescription`, `toolparamdescription`) secara alami diabaikan oleh browser standar tanpa merusak perilaku `<form>`.
2. **Aplikasi 100% Fungsional Tanpa WebMCP:**
   - Seluruh alur CRUD (tambah, filter, lihat ringkasan, ubah budget, hapus) bekerja penuh layaknya web app biasa.
3. **WebMCP Debug & Simulator Panel (Built-in di UI):**
   - Dapat dibuka/tutup lewat tombol **Debug WebMCP** di header.
   - Menampilkan:
     - **Status Dukungan Browser:** `Native / Extension Detected` vs `Fallback Mode`.
     - **Daftar Registered Tools:** Nama, jenis (Imperative/Declarative), dan skema parameter.
     - **Simulator Invoker:** Memilih salah satu dari 5 Imperative Tools, mengisi payload JSON (dengan preset contoh cepat), dan mengeksekusinya melalui handler WebMCP yang sama (termasuk memicu modal konfirmasi untuk `delete_expense` dan toast AI).
     - **Execution Log:** Riwayat pemanggilan tool (waktu, nama tool, input, status sukses/batal/error) + tombol **Reset Data Demo** (`POST /api/dev/reset`).
