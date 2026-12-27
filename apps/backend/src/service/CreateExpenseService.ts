import { inject, injectable } from "tsyringe";
import type { CreateExpenseInput, Expense } from "@webmcp/shared";
import { getTodayDateString } from "@webmcp/shared";
import { TOKENS } from "../config/tokens.js";
import type { IClock } from "../infrastructure/IClock.js";
import type { IIdGenerator } from "../infrastructure/IIdGenerator.js";
import type { ICreateExpenseRepository } from "../repository/ICreateExpenseRepository.js";
import type { ICreateExpenseService } from "./ICreateExpenseService.js";

@injectable()
export class CreateExpenseService implements ICreateExpenseService {
	constructor(
		@inject(TOKENS.CreateExpenseRepository)
		private readonly createExpenseRepository: ICreateExpenseRepository,
		@inject(TOKENS.Clock)
		private readonly clock: IClock,
		@inject(TOKENS.IdGenerator)
		private readonly idGenerator: IIdGenerator,
	) {}

	execute(input: CreateExpenseInput): Expense {
		const now = this.clock.now();
		const expense: Expense = {
			id: this.idGenerator.generate(),
			title: input.title,
			amount: input.amount,
			category: input.category,
			date: input.date ?? getTodayDateString(now),
			createdAt: now.toISOString(),
			...(input.notes ? { notes: input.notes } : {}),
		};

		return this.createExpenseRepository.execute(expense);
	}
}
