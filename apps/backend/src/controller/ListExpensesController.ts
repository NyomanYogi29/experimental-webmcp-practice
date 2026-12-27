import { inject, injectable } from "tsyringe";
import type { Request, Response } from "express";
import type { ListExpensesResponse } from "@webmcp/shared";
import { formatZodErrors, listExpensesQuerySchema } from "@webmcp/shared";
import { TOKENS } from "../config/tokens.js";
import { AppError } from "../errors/AppError.js";
import type { IListExpensesService } from "../service/IListExpensesService.js";

@injectable()
export class ListExpensesController {
	constructor(
		@inject(TOKENS.ListExpensesService)
		private readonly listExpensesService: IListExpensesService,
	) {}

	handle(req: Request, res: Response<ListExpensesResponse>): void {
		const parsed = listExpensesQuerySchema.safeParse(req.query);
		if (!parsed.success) {
			throw AppError.validation("Parameter query tidak valid.", formatZodErrors(parsed.error));
		}

		const items = this.listExpensesService.execute(parsed.data);
		res.status(200).json({ items, totalCount: items.length });
	}
}
