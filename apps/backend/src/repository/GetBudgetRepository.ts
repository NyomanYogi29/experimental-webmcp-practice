import { inject, injectable } from "tsyringe";
import type { BudgetConfig } from "@webmcp/shared";
import { TOKENS } from "../config/tokens.js";
import type { MemoryStore } from "../infrastructure/MemoryStore.js";
import type { IGetBudgetRepository } from "./IGetBudgetRepository.js";

@injectable()
export class GetBudgetRepository implements IGetBudgetRepository {
	constructor(@inject(TOKENS.MemoryStore) private readonly store: MemoryStore) {}

	execute(month: string): BudgetConfig | undefined {
		return this.store.budgets.get(month);
	}
}
