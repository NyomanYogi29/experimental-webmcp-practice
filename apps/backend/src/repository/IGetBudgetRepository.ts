import type { BudgetConfig } from "@webmcp/shared";

export interface IGetBudgetRepository {
	execute(month: string): BudgetConfig | undefined;
}
