import { inject, injectable } from "tsyringe";
import type { BudgetConfig } from "@webmcp/shared";
import { TOKENS } from "../config/tokens.js";
import type { MemoryStore } from "../infrastructure/MemoryStore.js";
import type { ISetBudgetRepository } from "./ISetBudgetRepository.js";

@injectable()
export class SetBudgetRepository implements ISetBudgetRepository {
	constructor(@inject(TOKENS.MemoryStore) private readonly store: MemoryStore) {}

	execute(budget: BudgetConfig): BudgetConfig {
		this.store.budgets.set(budget.month, budget);
		return budget;
	}
}
