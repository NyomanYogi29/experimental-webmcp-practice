import type { Expense, ListExpensesQuery } from "@webmcp/shared";

export interface IListExpensesRepository {
	execute(query?: ListExpensesQuery): Expense[];
}
