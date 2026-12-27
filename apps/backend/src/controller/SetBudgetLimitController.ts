import { inject, injectable } from "tsyringe";
import type { Request, Response } from "express";
import type { BudgetResponse } from "@webmcp/shared";
import { formatZodErrors, setBudgetSchema } from "@webmcp/shared";
import { TOKENS } from "../config/tokens.js";
import { AppError } from "../errors/AppError.js";
import type { ISetBudgetLimitService } from "../service/ISetBudgetLimitService.js";

@injectable()
export class SetBudgetLimitController {
	constructor(
		@inject(TOKENS.SetBudgetLimitService)
		private readonly setBudgetLimitService: ISetBudgetLimitService,
	) {}

	handle(req: Request, res: Response<BudgetResponse>): void {
		const parsed = setBudgetSchema.safeParse(req.body);
		if (!parsed.success) {
			throw AppError.validation("Input budget tidak valid.", formatZodErrors(parsed.error));
		}

		const budget = this.setBudgetLimitService.execute(parsed.data);
		res.status(200).json({ budget });
	}
}
