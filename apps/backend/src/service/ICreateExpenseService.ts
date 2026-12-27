import type { CreateExpenseInput, Expense } from "@webmcp/shared";

export interface ICreateExpenseService {
	execute(input: CreateExpenseInput): Expense;
}
