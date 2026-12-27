<script lang="ts">
	import { Check, Pencil, X } from '@lucide/svelte';
	import type { MonthlySummary } from '@webmcp/shared';
	import { Badge } from '#lib/components/ui/badge/index.js';
	import { Button } from '#lib/components/ui/button/index.js';
	import * as Card from '#lib/components/ui/card/index.js';
	import { Input } from '#lib/components/ui/input/index.js';
	import { CATEGORY_LABELS, formatCurrency, formatDisplayMonth } from '#lib/utils/format.js';

	interface Props {
		summary: MonthlySummary | null;
		loading?: boolean;
		onSaveBudget: (limit: number) => Promise<void>;
	}

	let { summary, loading = false, onSaveBudget }: Props = $props();

	let editingBudget = $state(false);
	let budgetDraft = $state('');
	let budgetError = $state<string | null>(null);
	let savingBudget = $state(false);

	const progressPercent = $derived.by(() => {
		if (!summary || summary.usagePercent === null) return 0;
		return Math.min(Math.max(summary.usagePercent, 0), 100);
	});

	function startEditBudget(): void {
		budgetDraft = summary?.budgetLimit !== null && summary?.budgetLimit !== undefined ? String(summary.budgetLimit) : '';
		budgetError = null;
		editingBudget = true;
	}

	function cancelEditBudget(): void {
		editingBudget = false;
		budgetError = null;
	}

	async function submitBudget(event: SubmitEvent): Promise<void> {
		event.preventDefault();
		const trimmed = budgetDraft.trim();
		const parsed = trimmed === '' ? 0 : Number(trimmed);

		if (!Number.isInteger(parsed) || parsed < 0) {
			budgetError = 'Enter a whole number (0 or higher).';
			return;
		}

		savingBudget = true;
		budgetError = null;
		try {
			await onSaveBudget(parsed);
			editingBudget = false;
		} catch {
			budgetError = 'Failed to update budget limit.';
		} finally {
			savingBudget = false;
		}
	}
</script>

<section class="space-y-4">
	<div class="flex items-center justify-between">
		<h2 class="font-heading text-sm font-semibold uppercase tracking-wide text-muted-foreground">
			Monthly Summary {summary ? `· ${formatDisplayMonth(summary.month)}` : ''}
		</h2>
		{#if summary?.isOverBudget}
			<Badge variant="destructive">Over Budget</Badge>
		{:else if summary && summary.budgetLimit !== null}
			<Badge variant="secondary">On Track</Badge>
		{/if}
	</div>

	<div class="grid gap-4 sm:grid-cols-3">
		<Card.Root>
			<Card.Header class="pb-2">
				<Card.Description>Total Spent</Card.Description>
				<Card.Title class="font-heading text-2xl font-semibold tabular-nums">
					{#if loading && !summary}
						...
					{:else}
						{formatCurrency(summary?.totalSpent ?? 0)}
					{/if}
				</Card.Title>
			</Card.Header>
			<Card.Content>
				<p class="text-xs text-muted-foreground">
					{summary?.transactionCount ?? 0} transaction{(summary?.transactionCount ?? 0) === 1 ? '' : 's'}
				</p>
			</Card.Content>
		</Card.Root>

		<Card.Root>
			<Card.Header class="pb-2">
				<div class="flex items-center justify-between gap-2">
					<Card.Description>Budget Limit</Card.Description>
					{#if !editingBudget}
						<Button variant="ghost" size="xs" onclick={startEditBudget} disabled={!summary}>
							<Pencil class="size-3" />
							Edit
						</Button>
					{/if}
				</div>
				{#if editingBudget}
					<form onsubmit={submitBudget} class="mt-1 space-y-1.5">
						<div class="flex items-center gap-1.5">
							<Input
								type="number"
								min="0"
								step="1000"
								bind:value={budgetDraft}
								placeholder="0 to clear"
								class="h-8 tabular-nums"
								aria-label="Monthly budget limit in IDR"
							/>
							<Button type="submit" size="icon-sm" disabled={savingBudget} aria-label="Save budget">
								<Check class="size-3.5" />
							</Button>
							<Button
								type="button"
								variant="outline"
								size="icon-sm"
								onclick={cancelEditBudget}
								disabled={savingBudget}
								aria-label="Cancel edit"
							>
								<X class="size-3.5" />
							</Button>
						</div>
						{#if budgetError}
							<p class="text-xs text-destructive">{budgetError}</p>
						{/if}
					</form>
				{:else}
					<Card.Title class="font-heading text-2xl font-semibold tabular-nums">
						{#if summary && summary.budgetLimit !== null}
							{formatCurrency(summary.budgetLimit)}
						{:else}
							Not set
						{/if}
					</Card.Title>
				{/if}
			</Card.Header>
			<Card.Content>
				<p class="text-xs text-muted-foreground">Set 0 to clear the monthly limit.</p>
			</Card.Content>
		</Card.Root>

		<Card.Root>
			<Card.Header class="pb-2">
				<Card.Description>Remaining Budget</Card.Description>
				<Card.Title
					class="font-heading text-2xl font-semibold tabular-nums {summary?.isOverBudget
						? 'text-destructive'
						: ''}"
				>
					{#if summary && summary.remainingBudget !== null}
						{formatCurrency(summary.remainingBudget)}
					{:else}
						—
					{/if}
				</Card.Title>
			</Card.Header>
			<Card.Content>
				<p class="text-xs text-muted-foreground">
					{#if summary && summary.usagePercent !== null}
						{summary.usagePercent}% of budget used
					{:else}
						No budget configured yet
					{/if}
				</p>
			</Card.Content>
		</Card.Root>
	</div>

	{#if summary && summary.budgetLimit !== null}
		<div class="space-y-1.5">
			<div class="h-2.5 w-full overflow-hidden rounded-full bg-muted">
				<div
					class="h-full transition-all duration-300 {summary.isOverBudget
						? 'bg-destructive'
						: 'bg-primary'}"
					style="width: {progressPercent}%"
				></div>
			</div>
			<div class="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
				<span>
					{summary.usagePercent ?? 0}% used · {summary.isOverBudget ? 'Over budget' : 'Within budget'}
				</span>
				{#if summary.byCategory.length > 0}
					<div class="flex flex-wrap items-center gap-1.5">
						{#each summary.byCategory as cat (cat.category)}
							<Badge variant="outline" class="font-normal">
								{CATEGORY_LABELS[cat.category]}: {formatCurrency(cat.total)}
							</Badge>
						{/each}
					</div>
				{/if}
			</div>
		</div>
	{:else if summary && summary.byCategory.length > 0}
		<div class="flex flex-wrap items-center gap-1.5">
			{#each summary.byCategory as cat (cat.category)}
				<Badge variant="outline" class="font-normal">
					{CATEGORY_LABELS[cat.category]}: {formatCurrency(cat.total)}
				</Badge>
			{/each}
		</div>
	{/if}
</section>
