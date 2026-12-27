import type { Expense } from "@webmcp/shared";

export interface IFindExpenseByIdRepository {
	execute(id: string): Expense | undefined;
}
