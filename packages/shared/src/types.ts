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
	id: string;
	title: string;
	amount: number;
	category: ExpenseCategory;
	date: string;
	notes?: string;
	createdAt: string;
}

export interface BudgetConfig {
	month: string;
	limit: number;
	updatedAt: string;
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
	usagePercent: number | null;
	isOverBudget: boolean;
	byCategory: CategoryBreakdown[];
}

export type ApiErrorCode = 'VALIDATION_ERROR' | 'EXPENSE_NOT_FOUND' | 'INTERNAL_ERROR';

export interface ApiError {
	error: {
		code: ApiErrorCode;
		message: string;
		details?: Record<string, string>;
	};
}
