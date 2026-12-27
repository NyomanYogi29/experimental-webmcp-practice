import { inject, injectable } from "tsyringe";
import { TOKENS } from "../config/tokens.js";
import type { IResetDemoRepository } from "../repository/IResetDemoRepository.js";
import type { IResetDemoService } from "./IResetDemoService.js";

@injectable()
export class ResetDemoService implements IResetDemoService {
	constructor(
		@inject(TOKENS.ResetDemoRepository)
		private readonly resetDemoRepository: IResetDemoRepository,
	) {}

	execute(): number {
		return this.resetDemoRepository.execute();
	}
}
