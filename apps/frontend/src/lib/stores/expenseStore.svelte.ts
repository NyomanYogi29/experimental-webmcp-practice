import type {
	BudgetConfig,
	CreateExpenseInput,
	Expense,
	ExpenseCategory,
	MonthlySummary
} from '@webmcp/shared';
import { getCurrentMonthString } from '@webmcp/shared';
import { expenseService } from '#lib/services/expenseService.js';
import { toastStore, type ActionSource } from '#lib/stores/toastStore.svelte.js';
import { extractApiError } from '#lib/utils/axios.js';
import { formatCurrency } from '#lib/utils/format.js';

interface ActionOptions {
	source?: ActionSource;
}

class ExpenseStore {
	items = $state<Expense[]>([]);
	summary = $state<MonthlySummary | null>(null);
	selectedMonth = $state<string>(getCurrentMonthString());
	selectedCategory = $state<ExpenseCategory | 'all'>('all');
	loading = $state<boolean>(false);
	mutating = $state<boolean>(false);
	error = $state<string | null>(null);

	async loadMonth(
		month: string = this.selectedMonth,
		category: ExpenseCategory | 'all' = this.selectedCategory
	): Promise<void> {
		this.selectedMonth = month;
		this.selectedCategory = category;
		this.loading = true;
		this.error = null;

		try {
			const [listRes, summaryRes] = await Promise.all([
				expenseService.listExpenses({
					month,
					...(category !== 'all' ? { category } : {})
				}),
				expenseService.getMonthlySummary(month)
			]);

			this.items = listRes.items;
			this.summary = summaryRes.summary;
		} catch (err) {
			const apiErr = extractApiError(err);
			this.error = apiErr.message;
		} finally {
			this.loading = false;
		}
	}

	async setCategoryFilter(category: ExpenseCategory | 'all'): Promise<void> {
		this.selectedCategory = category;
		await this.loadMonth(this.selectedMonth, category);
	}

	async addExpense(input: CreateExpenseInput, options: ActionOptions = {}): Promise<Expense> {
		const source = options.source ?? 'user';
		this.mutating = true;
		this.error = null;

		try {
			const { item } = await expenseService.createExpense(input);
			await this.loadMonth(this.selectedMonth, this.selectedCategory);

			toastStore.show(`Added "${item.title}" (${formatCurrency(item.amount)})`, {
				variant: 'success',
				source
			});

			return item;
		} catch (err) {
			const apiErr = extractApiError(err);
			toastStore.show(apiErr.message, { variant: 'error', source });
			throw err;
		} finally {
			this.mutating = false;
		}
	}

	async deleteExpense(id: string, options: ActionOptions = {}): Promise<Expense> {
		const source = options.source ?? 'user';
		this.mutating = true;
		this.error = null;

		try {
			const { deleted } = await expenseService.deleteExpense(id);
			await this.loadMonth(this.selectedMonth, this.selectedCategory);

			toastStore.show(`Deleted "${deleted.title}" (${formatCurrency(deleted.amount)})`, {
				variant: 'success',
				source
			});

			return deleted;
		} catch (err) {
			const apiErr = extractApiError(err);
			toastStore.show(apiErr.message, { variant: 'error', source });
			throw err;
		} finally {
			this.mutating = false;
		}
	}

	async setBudgetLimit(
		month: string,
		limit: number,
		options: ActionOptions = {}
	): Promise<BudgetConfig> {
		const source = options.source ?? 'user';
		this.mutating = true;
		this.error = null;

		try {
			const { budget } = await expenseService.setBudgetLimit({ month, limit });
			await this.loadMonth(this.selectedMonth, this.selectedCategory);

			const label = limit === 0 ? 'Budget limit cleared' : `Budget set to ${formatCurrency(limit)}`;
			toastStore.show(label, { variant: 'success', source });

			return budget;
		} catch (err) {
			const apiErr = extractApiError(err);
			toastStore.show(apiErr.message, { variant: 'error', source });
			throw err;
		} finally {
			this.mutating = false;
		}
	}

	async resetDemo(): Promise<number> {
		this.mutating = true;
		this.error = null;

		try {
			const res = await expenseService.resetDemo();
			await this.loadMonth(getCurrentMonthString(), 'all');
			toastStore.show(`Demo data reset (${res.seededCount} expenses loaded)`, {
				variant: 'info',
				source: 'user'
			});
			return res.seededCount;
		} catch (err) {
			const apiErr = extractApiError(err);
			toastStore.show(apiErr.message, { variant: 'error', source: 'user' });
			throw err;
		} finally {
			this.mutating = false;
		}
	}
}

export const expenseStore = new ExpenseStore();
