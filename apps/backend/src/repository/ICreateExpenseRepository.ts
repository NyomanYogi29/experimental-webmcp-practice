import type { Expense } from "@webmcp/shared";

export interface ICreateExpenseRepository {
	execute(expense: Expense): Expense;
}
