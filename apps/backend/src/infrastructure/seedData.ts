import type { BudgetConfig, Expense } from "@webmcp/shared";
import { getCurrentMonthString } from "@webmcp/shared";

function dateInMonth(month: string, day: number): string {
	return `${month}-${String(day).padStart(2, "0")}`;
}

export interface SeedPayload {
	expenses: Expense[];
	budgets: BudgetConfig[];
}

export function createSeedData(now: Date = new Date()): SeedPayload {
	const month = getCurrentMonthString(now);
	const createdAt = now.toISOString();

	const expenses: Expense[] = [
		{
			id: "exp_seed0001",
			title: "Kopi susu gula aren",
			amount: 28000,
			category: "food",
			date: dateInMonth(month, 5),
			notes: "Ngopi pagi",
			createdAt,
		},
		{
			id: "exp_seed0002",
			title: "Ojek ke stasiun",
			amount: 18000,
			category: "transport",
			date: dateInMonth(month, 6),
			createdAt,
		},
		{
			id: "exp_seed0003",
			title: "Makan siang warteg",
			amount: 35000,
			category: "food",
			date: dateInMonth(month, 7),
			createdAt,
		},
		{
			id: "exp_seed0004",
			title: "Tagihan internet bulanan",
			amount: 350000,
			category: "bills",
			date: dateInMonth(month, 10),
			createdAt,
		},
		{
			id: "exp_seed0005",
			title: "Mouse pad meja kerja",
			amount: 85000,
			category: "shopping",
			date: dateInMonth(month, 12),
			createdAt,
		},
		{
			id: "exp_seed0006",
			title: "Langganan streaming",
			amount: 65000,
			category: "entertainment",
			date: dateInMonth(month, 14),
			createdAt,
		},
	];

	const budgets: BudgetConfig[] = [
		{
			month,
			limit: 1500000,
			updatedAt: createdAt,
		},
	];

	return { expenses, budgets };
}
