import { z } from 'zod';
import { EXPENSE_CATEGORIES } from './types.js';

const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;
const MONTH_REGEX = /^\d{4}-(0[1-9]|1[0-2])$/;

function isValidCalendarDate(value: string): boolean {
	if (!DATE_REGEX.test(value)) return false;
	const parts = value.split('-').map(Number);
	const year = parts[0];
	const month = parts[1];
	const day = parts[2];
	if (year === undefined || month === undefined || day === undefined) return false;
	const date = new Date(Date.UTC(year, month - 1, day));
	return (
		date.getUTCFullYear() === year &&
		date.getUTCMonth() === month - 1 &&
		date.getUTCDate() === day
	);
}

export const expenseCategorySchema = z.enum(EXPENSE_CATEGORIES);

export const dateStringSchema = z
	.string()
	.regex(DATE_REGEX, 'Tanggal harus berformat YYYY-MM-DD.')
	.refine(isValidCalendarDate, 'Tanggal tidak valid pada kalender.');

export const monthStringSchema = z
	.string()
	.regex(MONTH_REGEX, 'Bulan harus berformat YYYY-MM (01-12).');

export const createExpenseSchema = z.object({
	title: z
		.string()
		.trim()
		.min(1, 'Judul pengeluaran wajib diisi.')
		.max(100, 'Judul maksimal 100 karakter.'),
	amount: z
		.number({ message: 'Nominal harus berupa angka.' })
		.int('Nominal harus berupa bilangan bulat.')
		.positive('Nominal harus lebih besar dari 0.'),
	category: expenseCategorySchema,
	date: dateStringSchema.optional(),
	notes: z
		.string()
		.trim()
		.max(250, 'Catatan maksimal 250 karakter.')
		.optional()
});

export const listExpensesQuerySchema = z.object({
	month: monthStringSchema.optional(),
	category: expenseCategorySchema.optional(),
	limit: z.coerce
		.number({ message: 'Limit harus berupa angka.' })
		.int('Limit harus berupa bilangan bulat.')
		.min(1, 'Limit minimal 1.')
		.max(100, 'Limit maksimal 100.')
		.optional()
});

export const setBudgetSchema = z.object({
	month: monthStringSchema,
	limit: z
		.number({ message: 'Batas budget harus berupa angka.' })
		.int('Batas budget harus berupa bilangan bulat.')
		.min(0, 'Batas budget tidak boleh negatif.')
});

export const getMonthlySummarySchema = z.object({
	month: monthStringSchema.optional()
});

export const deleteExpenseSchema = z.object({
	id: z.string().trim().min(1, 'ID pengeluaran wajib diisi.')
});

export function formatZodErrors(error: z.ZodError): Record<string, string> {
	const details: Record<string, string> = {};
	for (const issue of error.issues) {
		const key = issue.path.length > 0 ? issue.path.join('.') : '_root';
		if (details[key] === undefined) {
			details[key] = issue.message;
		}
	}
	return details;
}

export function getTodayDateString(now: Date = new Date()): string {
	const year = now.getFullYear();
	const month = String(now.getMonth() + 1).padStart(2, '0');
	const day = String(now.getDate()).padStart(2, '0');
	return `${year}-${month}-${day}`;
}

export function getCurrentMonthString(now: Date = new Date()): string {
	const year = now.getFullYear();
	const month = String(now.getMonth() + 1).padStart(2, '0');
	return `${year}-${month}`;
}

export function toToolInputSchema(schema: z.ZodType): Record<string, unknown> {
	const jsonSchema = z.toJSONSchema(schema, { target: 'draft-2020-12' }) as Record<string, unknown>;
	delete jsonSchema.$schema;
	return jsonSchema;
}
