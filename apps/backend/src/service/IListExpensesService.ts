import type { Expense, ListExpensesQuery } from "@webmcp/shared";

export interface IListExpensesService {
	execute(query?: ListExpensesQuery): Expense[];
}
