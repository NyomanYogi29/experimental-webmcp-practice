import type { BudgetConfig, Expense, ExpenseCategory, MonthlySummary } from './types.js';

export interface CreateExpenseInput {
	title: string;
	amount: number;
	category: ExpenseCategory;
	date?: string;
	notes?: string;
}

export interface ListExpensesQuery {
	month?: string;
	category?: ExpenseCategory;
	limit?: number;
}

export interface SetBudgetInput {
	month: string;
	limit: number;
}

export interface HealthResponse {
	status: 'ok';
	service: string;
}

export interface ListExpensesResponse {
	items: Expense[];
	totalCount: number;
}

export interface ExpenseResponse {
	item: Expense;
}

export interface DeleteExpenseResponse {
	deleted: Expense;
}

export interface SummaryResponse {
	summary: MonthlySummary;
}

export interface BudgetResponse {
	budget: BudgetConfig;
}

export interface ResetDemoResponse {
	ok: true;
	seededCount: number;
}
