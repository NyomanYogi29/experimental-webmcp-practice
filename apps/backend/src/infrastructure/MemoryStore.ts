import { inject, injectable, singleton } from "tsyringe";
import type { BudgetConfig, Expense } from "@webmcp/shared";
import { TOKENS } from "../config/tokens.js";
import type { IClock } from "./IClock.js";
import { createSeedData } from "./seedData.js";

@singleton()
@injectable()
export class MemoryStore {
	readonly expenses = new Map<string, Expense>();
	readonly budgets = new Map<string, BudgetConfig>();

	constructor(@inject(TOKENS.Clock) private readonly clock: IClock) {
		this.reset();
	}

	reset(): number {
		this.expenses.clear();
		this.budgets.clear();

		const seed = createSeedData(this.clock.now());
		for (const expense of seed.expenses) {
			this.expenses.set(expense.id, expense);
		}
		for (const budget of seed.budgets) {
			this.budgets.set(budget.month, budget);
		}

		return seed.expenses.length;
	}
}
