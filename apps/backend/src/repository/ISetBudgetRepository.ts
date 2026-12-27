import type { BudgetConfig } from "@webmcp/shared";

export interface ISetBudgetRepository {
	execute(budget: BudgetConfig): BudgetConfig;
}
