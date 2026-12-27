import {
	createExpenseSchema,
	deleteExpenseSchema,
	formatZodErrors,
	getCurrentMonthString,
	getMonthlySummarySchema,
	getTodayDateString,
	listExpensesQuerySchema,
	setBudgetSchema,
	toToolInputSchema
} from '@webmcp/shared';
import { expenseService } from '#lib/services/expenseService.js';
import { confirmStore } from '#lib/stores/confirmStore.svelte.js';
import { expenseStore } from '#lib/stores/expenseStore.svelte.js';
import { extractApiError } from '#lib/utils/axios.js';
import type {
	WebMcpDeclarativeToolInfo,
	WebMcpModelContextClient,
	WebMcpToolDefinition,
	WebMcpToolResult
} from '#lib/webmcp/types.js';

function toResult<T extends Record<string, unknown>>(
	payload: T,
	isError = false
): WebMcpToolResult<T> {
	return {
		content: [{ type: 'text', text: JSON.stringify(payload, null, 2) }],
		structuredContent: payload,
		...(isError ? { isError: true } : {})
	};
}

export const DECLARATIVE_TOOLS: WebMcpDeclarativeToolInfo[] = [
	{
		name: 'add_expense_form',
		description:
			'Fill out the new expense form in CatatUang so the user can review and submit it.',
		kind: 'declarative',
		autoSubmit: false,
		fields: [
			{ name: 'title', description: 'Short expense description (1-100 chars)', required: true },
			{ name: 'amount', description: 'Amount in IDR (positive integer)', required: true },
			{
				name: 'category',
				description: 'food | transport | bills | shopping | entertainment | other',
				required: true
			},
			{ name: 'date', description: 'Optional YYYY-MM-DD date', required: false },
			{ name: 'notes', description: 'Optional extra note (max 250 chars)', required: false }
		]
	}
];

export function createCatatUangTools(): WebMcpToolDefinition[] {
	const today = getTodayDateString();
	const currentMonth = getCurrentMonthString();

	return [
		{
			name: 'add_expense',
			description: 'Record a new personal expense in CatatUang (amount in Indonesian Rupiah / IDR).',
			inputSchema: toToolInputSchema(createExpenseSchema),
			annotations: { readOnlyHint: false, destructiveHint: false },
			sampleInput: {
				title: 'Iced latte',
				amount: 28000,
				category: 'food',
				date: today,
				notes: 'Morning coffee'
			},
			async execute(input) {
				const parsed = createExpenseSchema.safeParse(input);
				if (!parsed.success) {
					return toResult(
						{
							ok: false,
							code: 'VALIDATION_ERROR',
							message: 'Invalid expense input.',
							details: formatZodErrors(parsed.error)
						},
						true
					);
				}

				try {
					const expense = await expenseStore.addExpense(parsed.data, { source: 'agent' });
					return toResult({ ok: true, expense });
				} catch (err) {
					const apiErr = extractApiError(err);
					return toResult(
						{
							ok: false,
							code: apiErr.code,
							message: apiErr.message,
							...(apiErr.details ? { details: apiErr.details } : {})
						},
						true
					);
				}
			}
		},
		{
			name: 'list_expenses',
			description: 'List recorded expenses, optionally filtered by month (YYYY-MM), category, or limit.',
			inputSchema: toToolInputSchema(listExpensesQuerySchema),
			annotations: { readOnlyHint: true, destructiveHint: false },
			sampleInput: {
				month: currentMonth,
				category: 'food'
			},
			async execute(input) {
				const parsed = listExpensesQuerySchema.safeParse(input ?? {});
				if (!parsed.success) {
					return toResult(
						{
							ok: false,
							code: 'VALIDATION_ERROR',
							message: 'Invalid filter query.',
							details: formatZodErrors(parsed.error)
						},
						true
					);
				}

				try {
					const res = await expenseService.listExpenses(parsed.data);
					return toResult({
						ok: true,
						totalCount: res.totalCount,
						items: res.items
					});
				} catch (err) {
					const apiErr = extractApiError(err);
					return toResult({ ok: false, code: apiErr.code, message: apiErr.message }, true);
				}
			}
		},
		{
			name: 'get_monthly_summary',
			description:
				'Get total spending, category breakdown, budget limit, remaining budget, and over-budget status for a month.',
			inputSchema: toToolInputSchema(getMonthlySummarySchema),
			annotations: { readOnlyHint: true, destructiveHint: false },
			sampleInput: {
				month: currentMonth
			},
			async execute(input) {
				const parsed = getMonthlySummarySchema.safeParse(input ?? {});
				if (!parsed.success) {
					return toResult(
						{
							ok: false,
							code: 'VALIDATION_ERROR',
							message: 'Invalid month parameter.',
							details: formatZodErrors(parsed.error)
						},
						true
					);
				}

				try {
					const res = await expenseService.getMonthlySummary(parsed.data.month);
					return toResult({ ok: true, summary: res.summary });
				} catch (err) {
					const apiErr = extractApiError(err);
					return toResult({ ok: false, code: apiErr.code, message: apiErr.message }, true);
				}
			}
		},
		{
			name: 'set_budget_limit',
			description:
				'Set or update the monthly spending budget limit (in IDR) for a specific month. Use 0 to clear.',
			inputSchema: toToolInputSchema(setBudgetSchema),
			annotations: { readOnlyHint: false, destructiveHint: false },
			sampleInput: {
				month: currentMonth,
				limit: 2000000
			},
			async execute(input) {
				const parsed = setBudgetSchema.safeParse(input);
				if (!parsed.success) {
					return toResult(
						{
							ok: false,
							code: 'VALIDATION_ERROR',
							message: 'Invalid budget input.',
							details: formatZodErrors(parsed.error)
						},
						true
					);
				}

				try {
					const budget = await expenseStore.setBudgetLimit(parsed.data.month, parsed.data.limit, {
						source: 'agent'
					});
					return toResult({ ok: true, budget });
				} catch (err) {
					const apiErr = extractApiError(err);
					return toResult(
						{
							ok: false,
							code: apiErr.code,
							message: apiErr.message,
							...(apiErr.details ? { details: apiErr.details } : {})
						},
						true
					);
				}
			}
		},
		{
			name: 'delete_expense',
			description:
				'Delete an existing expense by ID. Always requires explicit user confirmation before deleting.',
			inputSchema: toToolInputSchema(deleteExpenseSchema),
			annotations: { readOnlyHint: false, destructiveHint: true },
			sampleInput: {
				id: 'exp_seed0001'
			},
			async execute(input, client?: WebMcpModelContextClient) {
				const parsed = deleteExpenseSchema.safeParse(input);
				if (!parsed.success) {
					return toResult(
						{
							ok: false,
							code: 'VALIDATION_ERROR',
							message: 'Invalid expense ID.',
							details: formatZodErrors(parsed.error)
						},
						true
					);
				}

				try {
					const listRes = await expenseService.listExpenses();
					const target = listRes.items.find((item) => item.id === parsed.data.id);

					if (!target) {
						return toResult(
							{
								ok: false,
								code: 'EXPENSE_NOT_FOUND',
								message: `Expense "${parsed.data.id}" was not found.`
							},
							true
						);
					}

					const askUser = () => confirmStore.requestDeleteConfirmation(target);
					const confirmed = client?.requestUserInteraction
						? await client.requestUserInteraction(askUser)
						: await askUser();

					if (!confirmed) {
						return toResult({
							ok: false,
							cancelled: true,
							message: `User declined to delete expense "${target.id}".`
						});
					}

					const deleted = await expenseStore.deleteExpense(target.id, { source: 'agent' });
					return toResult({ ok: true, deleted });
				} catch (err) {
					const apiErr = extractApiError(err);
					return toResult({ ok: false, code: apiErr.code, message: apiErr.message }, true);
				}
			}
		}
	];
}
