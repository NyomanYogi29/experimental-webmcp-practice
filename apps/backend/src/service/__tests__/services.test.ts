import "reflect-metadata";
import { describe, expect, it } from "vitest";
import { container } from "tsyringe";
import type { BudgetConfig, Expense, ListExpensesQuery } from "@webmcp/shared";
import { createExpenseSchema, listExpensesQuerySchema, setBudgetSchema } from "@webmcp/shared";
import { TOKENS } from "../../config/tokens.js";
import { AppError } from "../../errors/AppError.js";
import type { IClock } from "../../infrastructure/IClock.js";
import type { IIdGenerator } from "../../infrastructure/IIdGenerator.js";
import type { ICreateExpenseRepository } from "../../repository/ICreateExpenseRepository.js";
import type { IDeleteExpenseRepository } from "../../repository/IDeleteExpenseRepository.js";
import type { IGetBudgetRepository } from "../../repository/IGetBudgetRepository.js";
import type { IListExpensesRepository } from "../../repository/IListExpensesRepository.js";
import type { IResetDemoRepository } from "../../repository/IResetDemoRepository.js";
import type { ISetBudgetRepository } from "../../repository/ISetBudgetRepository.js";
import { CreateExpenseService } from "../CreateExpenseService.js";
import { DeleteExpenseService } from "../DeleteExpenseService.js";
import { GetMonthlySummaryService } from "../GetMonthlySummaryService.js";
import { ListExpensesService } from "../ListExpensesService.js";
import { ResetDemoService } from "../ResetDemoService.js";
import { SetBudgetLimitService } from "../SetBudgetLimitService.js";

const FIXED_DATE = new Date("2026-12-27T02:00:00.000Z");

const fakeClock: IClock = {
	now: () => new Date(FIXED_DATE),
};

const fakeIdGenerator: IIdGenerator = {
	generate: () => "exp_test0001",
};

describe("CreateExpenseService", () => {
	it("creates an expense with default date and generated id", () => {
		let saved: Expense | undefined;
		const fakeRepo: ICreateExpenseRepository = {
			execute: (expense) => {
				saved = expense;
				return expense;
			},
		};

		const service = new CreateExpenseService(fakeRepo, fakeClock, fakeIdGenerator);
		const result = service.execute({
			title: "Kopi susu",
			amount: 28000,
			category: "food",
			notes: "Ngopi pagi",
		});

		expect(result.id).toBe("exp_test0001");
		expect(result.date).toBe("2026-12-27");
		expect(result.createdAt).toBe(FIXED_DATE.toISOString());
		expect(result.notes).toBe("Ngopi pagi");
		expect(saved).toEqual(result);
	});

	it("omits notes when not provided and respects explicit date", () => {
		const fakeRepo: ICreateExpenseRepository = { execute: (e) => e };
		const service = new CreateExpenseService(fakeRepo, fakeClock, fakeIdGenerator);

		const result = service.execute({
			title: "Bensin",
			amount: 50000,
			category: "transport",
			date: "2026-12-20",
		});

		expect(result.date).toBe("2026-12-20");
		expect("notes" in result).toBe(false);
	});
});

describe("ListExpensesService", () => {
	it("forwards filter query to repository and handles empty results", () => {
		let receivedQuery: ListExpensesQuery | undefined;
		const fakeRepo: IListExpensesRepository = {
			execute: (query) => {
				receivedQuery = query;
				return [];
			},
		};

		const service = new ListExpensesService(fakeRepo);
		const items = service.execute({ month: "2026-12", category: "food", limit: 5 });

		expect(receivedQuery).toEqual({ month: "2026-12", category: "food", limit: 5 });
		expect(items).toEqual([]);
	});
});

describe("DeleteExpenseService", () => {
	it("returns deleted expense when found", () => {
		const existing: Expense = {
			id: "exp_1",
			title: "Kopi",
			amount: 25000,
			category: "food",
			date: "2026-12-27",
			createdAt: FIXED_DATE.toISOString(),
		};
		const fakeRepo: IDeleteExpenseRepository = {
			execute: (id) => (id === "exp_1" ? existing : undefined),
		};

		const service = new DeleteExpenseService(fakeRepo);
		expect(service.execute("exp_1")).toEqual(existing);
	});

	it("throws AppError 404 EXPENSE_NOT_FOUND when missing", () => {
		const fakeRepo: IDeleteExpenseRepository = { execute: () => undefined };
		const service = new DeleteExpenseService(fakeRepo);

		expect(() => service.execute("exp_missing")).toThrowError(AppError);
		try {
			service.execute("exp_missing");
		} catch (error) {
			expect(error).toBeInstanceOf(AppError);
			const appErr = error as AppError;
			expect(appErr.statusCode).toBe(404);
			expect(appErr.code).toBe("EXPENSE_NOT_FOUND");
		}
	});
});

describe("GetMonthlySummaryService", () => {
	const sampleExpenses: Expense[] = [
		{
			id: "exp_1",
			title: "Makan siang",
			amount: 100000,
			category: "food",
			date: "2026-12-10",
			createdAt: FIXED_DATE.toISOString(),
		},
		{
			id: "exp_2",
			title: "Tagihan internet",
			amount: 325000,
			category: "bills",
			date: "2026-12-12",
			createdAt: FIXED_DATE.toISOString(),
		},
	];

	it("computes totals, category breakdown sorted desc, and remaining budget via child container", () => {
		const child = container.createChildContainer();
		child.registerInstance<IListExpensesRepository>(TOKENS.ListExpensesRepository, {
			execute: () => sampleExpenses,
		});
		child.registerInstance<IGetBudgetRepository>(TOKENS.GetBudgetRepository, {
			execute: () => ({ month: "2026-12", limit: 1500000, updatedAt: FIXED_DATE.toISOString() }),
		});
		child.registerInstance<IClock>(TOKENS.Clock, fakeClock);

		const service = child.resolve(GetMonthlySummaryService);
		const summary = service.execute();

		expect(summary.month).toBe("2026-12");
		expect(summary.totalSpent).toBe(425000);
		expect(summary.transactionCount).toBe(2);
		expect(summary.budgetLimit).toBe(1500000);
		expect(summary.remainingBudget).toBe(1075000);
		expect(summary.usagePercent).toBe(28.3);
		expect(summary.isOverBudget).toBe(false);
		expect(summary.byCategory).toEqual([
			{ category: "bills", total: 325000, count: 1 },
			{ category: "food", total: 100000, count: 1 },
		]);
	});

	it("flags over-budget when totalSpent exceeds budgetLimit", () => {
		const service = new GetMonthlySummaryService(
			{ execute: () => sampleExpenses },
			{ execute: () => ({ month: "2026-12", limit: 300000, updatedAt: FIXED_DATE.toISOString() }) },
			fakeClock,
		);

		const summary = service.execute("2026-12");
		expect(summary.isOverBudget).toBe(true);
		expect(summary.remainingBudget).toBe(-125000);
		expect(summary.usagePercent).toBe(141.7);
	});

	it("treats missing budget and limit 0 as unset", () => {
		const missingBudgetService = new GetMonthlySummaryService(
			{ execute: () => sampleExpenses },
			{ execute: () => undefined },
			fakeClock,
		);
		const zeroBudgetService = new GetMonthlySummaryService(
			{ execute: () => sampleExpenses },
			{ execute: () => ({ month: "2026-12", limit: 0, updatedAt: FIXED_DATE.toISOString() }) },
			fakeClock,
		);

		for (const summary of [missingBudgetService.execute("2026-12"), zeroBudgetService.execute("2026-12")]) {
			expect(summary.budgetLimit).toBeNull();
			expect(summary.remainingBudget).toBeNull();
			expect(summary.usagePercent).toBeNull();
			expect(summary.isOverBudget).toBe(false);
		}
	});
});

describe("SetBudgetLimitService & ResetDemoService", () => {
	it("saves budget with clock timestamp", () => {
		let saved: BudgetConfig | undefined;
		const fakeRepo: ISetBudgetRepository = {
			execute: (budget) => {
				saved = budget;
				return budget;
			},
		};
		const service = new SetBudgetLimitService(fakeRepo, fakeClock);
		const result = service.execute({ month: "2026-12", limit: 2000000 });

		expect(result).toEqual({
			month: "2026-12",
			limit: 2000000,
			updatedAt: FIXED_DATE.toISOString(),
		});
		expect(saved).toEqual(result);
	});

	it("delegates demo reset to repository", () => {
		const fakeRepo: IResetDemoRepository = { execute: () => 6 };
		const service = new ResetDemoService(fakeRepo);
		expect(service.execute()).toBe(6);
	});
});

describe("Shared Zod validation contracts", () => {
	it("rejects invalid expense inputs", () => {
		expect(createExpenseSchema.safeParse({ title: "   ", amount: 1000, category: "food" }).success).toBe(false);
		expect(createExpenseSchema.safeParse({ title: "Kopi", amount: 0, category: "food" }).success).toBe(false);
		expect(createExpenseSchema.safeParse({ title: "Kopi", amount: 12.5, category: "food" }).success).toBe(false);
		expect(createExpenseSchema.safeParse({ title: "Kopi", amount: 1000, category: "invalid" }).success).toBe(false);
		expect(createExpenseSchema.safeParse({ title: "Kopi", amount: 1000, category: "food", date: "2026-02-30" }).success).toBe(false);
	});

	it("rejects invalid month filter and negative budget limit", () => {
		expect(listExpensesQuerySchema.safeParse({ month: "2026-13" }).success).toBe(false);
		expect(setBudgetSchema.safeParse({ month: "2026-12", limit: -1 }).success).toBe(false);
	});
});
