import { inject, injectable } from "tsyringe";
import type { Expense } from "@webmcp/shared";
import { TOKENS } from "../config/tokens.js";
import type { MemoryStore } from "../infrastructure/MemoryStore.js";
import type { IDeleteExpenseRepository } from "./IDeleteExpenseRepository.js";

@injectable()
export class DeleteExpenseRepository implements IDeleteExpenseRepository {
	constructor(@inject(TOKENS.MemoryStore) private readonly store: MemoryStore) {}

	execute(id: string): Expense | undefined {
		const existing = this.store.expenses.get(id);
		if (!existing) return undefined;
		this.store.expenses.delete(id);
		return existing;
	}
}
