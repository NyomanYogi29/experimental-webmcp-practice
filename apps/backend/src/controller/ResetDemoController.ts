import { inject, injectable } from "tsyringe";
import type { Request, Response } from "express";
import type { ResetDemoResponse } from "@webmcp/shared";
import { TOKENS } from "../config/tokens.js";
import type { IResetDemoService } from "../service/IResetDemoService.js";

@injectable()
export class ResetDemoController {
	constructor(
		@inject(TOKENS.ResetDemoService)
		private readonly resetDemoService: IResetDemoService,
	) {}

	handle(_req: Request, res: Response<ResetDemoResponse>): void {
		const seededCount = this.resetDemoService.execute();
		res.status(200).json({ ok: true, seededCount });
	}
}
