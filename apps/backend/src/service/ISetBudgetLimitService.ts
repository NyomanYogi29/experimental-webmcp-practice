import type { BudgetConfig, SetBudgetInput } from "@webmcp/shared";

export interface ISetBudgetLimitService {
	execute(input: SetBudgetInput): BudgetConfig;
}
