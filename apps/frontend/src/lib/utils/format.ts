import type { ExpenseCategory } from '@webmcp/shared';

const idrFormatter = new Intl.NumberFormat('id-ID', {
	style: 'currency',
	currency: 'IDR',
	maximumFractionDigits: 0
});

const dateFormatter = new Intl.DateTimeFormat('id-ID', {
	day: 'numeric',
	month: 'short',
	year: 'numeric'
});

const monthFormatter = new Intl.DateTimeFormat('en-US', {
	month: 'long',
	year: 'numeric'
});

export const CATEGORY_LABELS: Record<ExpenseCategory, string> = {
	food: 'Food',
	transport: 'Transport',
	bills: 'Bills',
	shopping: 'Shopping',
	entertainment: 'Entertainment',
	other: 'Other'
};

export function formatCurrency(amount: number): string {
	return idrFormatter.format(amount);
}

export function formatDisplayDate(dateStr: string): string {
	const [year, month, day] = dateStr.split('-').map(Number);
	if (!year || !month || !day) return dateStr;
	return dateFormatter.format(new Date(year, month - 1, day));
}

export function formatDisplayMonth(monthStr: string): string {
	const [year, month] = monthStr.split('-').map(Number);
	if (!year || !month) return monthStr;
	return monthFormatter.format(new Date(year, month - 1, 1));
}
