import { inject, injectable } from "tsyringe";
import type { Expense } from "@webmcp/shared";
import { TOKENS } from "../config/tokens.js";
import type { MemoryStore } from "../infrastructure/MemoryStore.js";
import type { ICreateExpenseRepository } from "./ICreateExpenseRepository.js";

@injectable()
export class CreateExpenseRepository implements ICreateExpenseRepository {
	constructor(@inject(TOKENS.MemoryStore) private readonly store: MemoryStore) {}

	execute(expense: Expense): Expense {
		this.store.expenses.set(expense.id, expense);
		return expense;
	}
}
