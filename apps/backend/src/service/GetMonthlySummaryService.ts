import { inject, injectable } from "tsyringe";
import type { CategoryBreakdown, ExpenseCategory, MonthlySummary } from "@webmcp/shared";
import { getCurrentMonthString } from "@webmcp/shared";
import { TOKENS } from "../config/tokens.js";
import type { IClock } from "../infrastructure/IClock.js";
import type { IGetBudgetRepository } from "../repository/IGetBudgetRepository.js";
import type { IListExpensesRepository } from "../repository/IListExpensesRepository.js";
import type { IGetMonthlySummaryService } from "./IGetMonthlySummaryService.js";

@injectable()
export class GetMonthlySummaryService implements IGetMonthlySummaryService {
	constructor(
		@inject(TOKENS.ListExpensesRepository)
		private readonly listExpensesRepository: IListExpensesRepository,
		@inject(TOKENS.GetBudgetRepository)
		private readonly getBudgetRepository: IGetBudgetRepository,
		@inject(TOKENS.Clock)
		private readonly clock: IClock,
	) {}

	execute(month?: string): MonthlySummary {
		const targetMonth = month ?? getCurrentMonthString(this.clock.now());
		const expenses = this.listExpensesRepository.execute({ month: targetMonth });

		let totalSpent = 0;
		const categoryMap = new Map<ExpenseCategory, { total: number; count: number }>();

		for (const expense of expenses) {
			totalSpent += expense.amount;
			const current = categoryMap.get(expense.category) ?? { total: 0, count: 0 };
			categoryMap.set(expense.category, {
				total: current.total + expense.amount,
				count: current.count + 1,
			});
		}

		const byCategory: CategoryBreakdown[] = Array.from(categoryMap.entries())
			.map(([category, stats]) => ({
				category,
				total: stats.total,
				count: stats.count,
			}))
			.sort((a, b) => b.total - a.total);

		const budgetConfig = this.getBudgetRepository.execute(targetMonth);
		const budgetLimit =
			budgetConfig && budgetConfig.limit > 0 ? budgetConfig.limit : null;

		const remainingBudget = budgetLimit !== null ? budgetLimit - totalSpent : null;
		const usagePercent =
			budgetLimit !== null ? Math.round((totalSpent / budgetLimit) * 1000) / 10 : null;
		const isOverBudget = budgetLimit !== null && totalSpent > budgetLimit;

		return {
			month: targetMonth,
			totalSpent,
			transactionCount: expenses.length,
			budgetLimit,
			remainingBudget,
			usagePercent,
			isOverBudget,
			byCategory,
		};
	}
}
