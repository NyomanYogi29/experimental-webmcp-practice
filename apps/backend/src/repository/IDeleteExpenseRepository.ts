import type { Expense } from "@webmcp/shared";

export interface IDeleteExpenseRepository {
	execute(id: string): Expense | undefined;
}
