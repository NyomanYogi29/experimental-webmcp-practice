import type { Expense } from "@webmcp/shared";

export interface IDeleteExpenseService {
	execute(id: string): Expense;
}
