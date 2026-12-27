import { inject, injectable } from "tsyringe";
import type { Expense } from "@webmcp/shared";
import { TOKENS } from "../config/tokens.js";
import { AppError } from "../errors/AppError.js";
import type { IDeleteExpenseRepository } from "../repository/IDeleteExpenseRepository.js";
import type { IDeleteExpenseService } from "./IDeleteExpenseService.js";

@injectable()
export class DeleteExpenseService implements IDeleteExpenseService {
	constructor(
		@inject(TOKENS.DeleteExpenseRepository)
		private readonly deleteExpenseRepository: IDeleteExpenseRepository,
	) {}

	execute(id: string): Expense {
		const deleted = this.deleteExpenseRepository.execute(id);
		if (!deleted) {
			throw AppError.notFound("EXPENSE_NOT_FOUND", `Pengeluaran dengan id "${id}" tidak ditemukan.`);
		}
		return deleted;
	}
}
