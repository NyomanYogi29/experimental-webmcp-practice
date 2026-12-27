import { inject, injectable } from "tsyringe";
import type { Request, Response } from "express";
import type { ExpenseResponse } from "@webmcp/shared";
import { createExpenseSchema, formatZodErrors } from "@webmcp/shared";
import { TOKENS } from "../config/tokens.js";
import { AppError } from "../errors/AppError.js";
import type { ICreateExpenseService } from "../service/ICreateExpenseService.js";

@injectable()
export class CreateExpenseController {
	constructor(
		@inject(TOKENS.CreateExpenseService)
		private readonly createExpenseService: ICreateExpenseService,
	) {}

	handle(req: Request, res: Response<ExpenseResponse>): void {
		const parsed = createExpenseSchema.safeParse(req.body);
		if (!parsed.success) {
			throw AppError.validation("Input pengeluaran tidak valid.", formatZodErrors(parsed.error));
		}

		const item = this.createExpenseService.execute(parsed.data);
		res.status(201).json({ item });
	}
}
