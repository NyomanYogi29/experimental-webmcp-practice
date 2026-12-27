import { inject, injectable } from "tsyringe";
import type { Request, Response } from "express";
import type { SummaryResponse } from "@webmcp/shared";
import { formatZodErrors, getMonthlySummarySchema } from "@webmcp/shared";
import { TOKENS } from "../config/tokens.js";
import { AppError } from "../errors/AppError.js";
import type { IGetMonthlySummaryService } from "../service/IGetMonthlySummaryService.js";

@injectable()
export class GetMonthlySummaryController {
	constructor(
		@inject(TOKENS.GetMonthlySummaryService)
		private readonly getMonthlySummaryService: IGetMonthlySummaryService,
	) {}

	handle(req: Request, res: Response<SummaryResponse>): void {
		const parsed = getMonthlySummarySchema.safeParse(req.query);
		if (!parsed.success) {
			throw AppError.validation("Parameter bulan tidak valid.", formatZodErrors(parsed.error));
		}

		const summary = this.getMonthlySummaryService.execute(parsed.data.month);
		res.status(200).json({ summary });
	}
}
