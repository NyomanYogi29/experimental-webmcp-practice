import { inject, injectable } from "tsyringe";
import type { Expense, ListExpensesQuery } from "@webmcp/shared";
import { TOKENS } from "../config/tokens.js";
import type { IListExpensesRepository } from "../repository/IListExpensesRepository.js";
import type { IListExpensesService } from "./IListExpensesService.js";

@injectable()
export class ListExpensesService implements IListExpensesService {
	constructor(
		@inject(TOKENS.ListExpensesRepository)
		private readonly listExpensesRepository: IListExpensesRepository,
	) {}

	execute(query?: ListExpensesQuery): Expense[] {
		return this.listExpensesRepository.execute(query);
	}
}
