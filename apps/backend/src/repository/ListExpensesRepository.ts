import { inject, injectable } from "tsyringe";
import type { Expense, ListExpensesQuery } from "@webmcp/shared";
import { TOKENS } from "../config/tokens.js";
import type { MemoryStore } from "../infrastructure/MemoryStore.js";
import type { IListExpensesRepository } from "./IListExpensesRepository.js";

@injectable()
export class ListExpensesRepository implements IListExpensesRepository {
	constructor(@inject(TOKENS.MemoryStore) private readonly store: MemoryStore) {}

	execute(query?: ListExpensesQuery): Expense[] {
		let items = Array.from(this.store.expenses.values());

		if (query?.month) {
			const prefix = `${query.month}-`;
			items = items.filter((item) => item.date.startsWith(prefix));
		}

		if (query?.category) {
			items = items.filter((item) => item.category === query.category);
		}

		items.sort((a, b) => {
			if (a.date !== b.date) return b.date.localeCompare(a.date);
			return b.createdAt.localeCompare(a.createdAt);
		});

		if (query?.limit !== undefined) {
			items = items.slice(0, query.limit);
		}

		return items;
	}
}
