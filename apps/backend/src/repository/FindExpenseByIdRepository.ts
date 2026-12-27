import { inject, injectable } from "tsyringe";
import type { Expense } from "@webmcp/shared";
import { TOKENS } from "../config/tokens.js";
import type { MemoryStore } from "../infrastructure/MemoryStore.js";
import type { IFindExpenseByIdRepository } from "./IFindExpenseByIdRepository.js";

@injectable()
export class FindExpenseByIdRepository implements IFindExpenseByIdRepository {
	constructor(@inject(TOKENS.MemoryStore) private readonly store: MemoryStore) {}

	execute(id: string): Expense | undefined {
		return this.store.expenses.get(id);
	}
}
