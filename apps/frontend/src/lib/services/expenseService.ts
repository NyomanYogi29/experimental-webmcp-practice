import type {
	BudgetResponse,
	CreateExpenseInput,
	DeleteExpenseResponse,
	ExpenseResponse,
	HealthResponse,
	ListExpensesQuery,
	ListExpensesResponse,
	ResetDemoResponse,
	SetBudgetInput,
	SummaryResponse
} from '@webmcp/shared';
import { api } from '#lib/utils/axios.js';

export const expenseService = {
	health(): Promise<HealthResponse> {
		return api.get<HealthResponse>('/api/health');
	},

	listExpenses(query?: ListExpensesQuery): Promise<ListExpensesResponse> {
		return api.get<ListExpensesResponse>('/api/expenses', {
			params: query
		});
	},

	createExpense(input: CreateExpenseInput): Promise<ExpenseResponse> {
		return api.post<ExpenseResponse>('/api/expenses', input);
	},

	deleteExpense(id: string): Promise<DeleteExpenseResponse> {
		return api.delete<DeleteExpenseResponse>(`/api/expenses/${encodeURIComponent(id)}`);
	},

	getMonthlySummary(month?: string): Promise<SummaryResponse> {
		return api.get<SummaryResponse>('/api/summary', {
			params: month ? { month } : undefined
		});
	},

	setBudgetLimit(input: SetBudgetInput): Promise<BudgetResponse> {
		return api.put<BudgetResponse>('/api/budget', input);
	},

	resetDemo(): Promise<ResetDemoResponse> {
		return api.post<ResetDemoResponse>('/api/dev/reset');
	}
};
