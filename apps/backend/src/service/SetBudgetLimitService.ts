import { inject, injectable } from "tsyringe";
import type { BudgetConfig, SetBudgetInput } from "@webmcp/shared";
import { TOKENS } from "../config/tokens.js";
import type { IClock } from "../infrastructure/IClock.js";
import type { ISetBudgetRepository } from "../repository/ISetBudgetRepository.js";
import type { ISetBudgetLimitService } from "./ISetBudgetLimitService.js";

@injectable()
export class SetBudgetLimitService implements ISetBudgetLimitService {
	constructor(
		@inject(TOKENS.SetBudgetRepository)
		private readonly setBudgetRepository: ISetBudgetRepository,
		@inject(TOKENS.Clock)
		private readonly clock: IClock,
	) {}

	execute(input: SetBudgetInput): BudgetConfig {
		const budget: BudgetConfig = {
			month: input.month,
			limit: input.limit,
			updatedAt: this.clock.now().toISOString(),
		};

		return this.setBudgetRepository.execute(budget);
	}
}
