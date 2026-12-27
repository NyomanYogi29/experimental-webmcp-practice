<script lang="ts">
	import { Plus } from '@lucide/svelte';
	import {
		EXPENSE_CATEGORIES,
		createExpenseSchema,
		formatZodErrors,
		getTodayDateString,
		type CreateExpenseInput,
		type ExpenseCategory
	} from '@webmcp/shared';
	import { Button } from '#lib/components/ui/button/index.js';
	import * as Card from '#lib/components/ui/card/index.js';
	import { Input } from '#lib/components/ui/input/index.js';
	import { Label } from '#lib/components/ui/label/index.js';
	import { extractApiError } from '#lib/utils/axios.js';
	import { CATEGORY_LABELS } from '#lib/utils/format.js';

	interface Props {
		onSubmitExpense: (input: CreateExpenseInput) => Promise<void>;
	}

	let { onSubmitExpense }: Props = $props();

	let title = $state('');
	let amount = $state('');
	let category = $state<ExpenseCategory>('food');
	let date = $state(getTodayDateString());
	let notes = $state('');
	let fieldErrors = $state<Record<string, string>>({});
	let formError = $state<string | null>(null);
	let submitting = $state(false);

	async function handleSubmit(event: SubmitEvent): Promise<void> {
		event.preventDefault();
		fieldErrors = {};
		formError = null;

		const candidate = {
			title,
			amount: amount.trim() === '' ? Number.NaN : Number(amount),
			category,
			...(date ? { date } : {}),
			...(notes.trim() ? { notes: notes.trim() } : {})
		};

		const parsed = createExpenseSchema.safeParse(candidate);
		if (!parsed.success) {
			fieldErrors = formatZodErrors(parsed.error);
			return;
		}

		submitting = true;
		try {
			await onSubmitExpense(parsed.data);
			title = '';
			amount = '';
			notes = '';
			date = getTodayDateString();
		} catch (err) {
			const apiErr = extractApiError(err);
			if (apiErr.details) {
				fieldErrors = apiErr.details;
			}
			formError = apiErr.message;
		} finally {
			submitting = false;
		}
	}
</script>

<Card.Root>
	<Card.Header>
		<Card.Title class="font-heading text-base font-semibold">Add Expense</Card.Title>
		<Card.Description>Record a new personal expense (amount in IDR).</Card.Description>
	</Card.Header>
	<Card.Content>
		<form
			onsubmit={handleSubmit}
			class="space-y-4"
			novalidate
			toolname="add_expense_form"
			tooldescription="Fill out the new expense form in CatatUang so the user can review and submit it."
		>
			{#if formError}
				<div class="rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-xs text-destructive">
					{formError}
				</div>
			{/if}

			<div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
				<div class="space-y-1.5 sm:col-span-2 lg:col-span-2">
					<Label for="expense-title">Title</Label>
					<Input
						id="expense-title"
						name="title"
						type="text"
						placeholder="e.g. Iced coffee"
						bind:value={title}
						required
						aria-invalid={Boolean(fieldErrors.title)}
						toolparamdescription="Short expense description (1-100 characters), e.g. 'Iced coffee'."
					/>
					{#if fieldErrors.title}
						<p class="text-xs text-destructive">{fieldErrors.title}</p>
					{/if}
				</div>

				<div class="space-y-1.5">
					<Label for="expense-amount">Amount (IDR)</Label>
					<Input
						id="expense-amount"
						name="amount"
						type="number"
						min="1"
						step="1"
						placeholder="28000"
						bind:value={amount}
						required
						class="tabular-nums"
						aria-invalid={Boolean(fieldErrors.amount)}
						toolparamdescription="Expense amount in Indonesian Rupiah (positive integer, e.g. 28000)."
					/>
					{#if fieldErrors.amount}
						<p class="text-xs text-destructive">{fieldErrors.amount}</p>
					{/if}
				</div>

				<div class="space-y-1.5">
					<Label for="expense-category">Category</Label>
					<select
						id="expense-category"
						name="category"
						bind:value={category}
						required
						toolparamdescription="Expense category: food, transport, bills, shopping, entertainment, or other."
						class="h-8 w-full rounded-md border border-input bg-input/20 py-0 pr-8 pl-2.5 text-sm leading-none text-foreground focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30 focus-visible:outline-none"
					>
						{#each EXPENSE_CATEGORIES as cat (cat)}
							<option value={cat}>{CATEGORY_LABELS[cat]}</option>
						{/each}
					</select>
					{#if fieldErrors.category}
						<p class="text-xs text-destructive">{fieldErrors.category}</p>
					{/if}
				</div>
			</div>

			<div class="grid gap-4 sm:grid-cols-3">
				<div class="space-y-1.5">
					<Label for="expense-date">Date</Label>
					<Input
						id="expense-date"
						name="date"
						type="date"
						bind:value={date}
						aria-invalid={Boolean(fieldErrors.date)}
						toolparamdescription="Optional expense date in YYYY-MM-DD format."
					/>
					{#if fieldErrors.date}
						<p class="text-xs text-destructive">{fieldErrors.date}</p>
					{/if}
				</div>

				<div class="space-y-1.5 sm:col-span-2">
					<Label for="expense-notes">Notes (optional)</Label>
					<Input
						id="expense-notes"
						name="notes"
						type="text"
						placeholder="Optional extra note"
						bind:value={notes}
						aria-invalid={Boolean(fieldErrors.notes)}
						toolparamdescription="Optional extra note (max 250 characters)."
					/>
					{#if fieldErrors.notes}
						<p class="text-xs text-destructive">{fieldErrors.notes}</p>
					{/if}
				</div>
			</div>

			<div class="flex justify-end">
				<Button type="submit" disabled={submitting}>
					<Plus class="size-4" />
					{submitting ? 'Saving...' : 'Save Expense'}
				</Button>
			</div>
		</form>
	</Card.Content>
</Card.Root>
