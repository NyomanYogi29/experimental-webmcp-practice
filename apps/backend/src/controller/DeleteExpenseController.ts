import { inject, injectable } from "tsyringe";
import type { Request, Response } from "express";
import type { DeleteExpenseResponse } from "@webmcp/shared";
import { deleteExpenseSchema, formatZodErrors } from "@webmcp/shared";
import { TOKENS } from "../config/tokens.js";
import { AppError } from "../errors/AppError.js";
import type { IDeleteExpenseService } from "../service/IDeleteExpenseService.js";

@injectable()
export class DeleteExpenseController {
	constructor(
		@inject(TOKENS.DeleteExpenseService)
		private readonly deleteExpenseService: IDeleteExpenseService,
	) {}

	handle(req: Request, res: Response<DeleteExpenseResponse>): void {
		const parsed = deleteExpenseSchema.safeParse({ id: req.params.id });
		if (!parsed.success) {
			throw AppError.validation("ID pengeluaran tidak valid.", formatZodErrors(parsed.error));
		}

		const deleted = this.deleteExpenseService.execute(parsed.data.id);
		res.status(200).json({ deleted });
	}
}
