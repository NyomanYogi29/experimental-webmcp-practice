<script lang="ts">
	import { Trash2 } from '@lucide/svelte';
	import { EXPENSE_CATEGORIES, type Expense, type ExpenseCategory } from '@webmcp/shared';
	import { Badge } from '#lib/components/ui/badge/index.js';
	import { Button } from '#lib/components/ui/button/index.js';
	import * as Card from '#lib/components/ui/card/index.js';
	import { CATEGORY_LABELS, formatCurrency, formatDisplayDate } from '#lib/utils/format.js';

	interface Props {
		items: Expense[];
		selectedCategory: ExpenseCategory | 'all';
		loading?: boolean;
		onCategoryChange: (category: ExpenseCategory | 'all') => void;
		onRequestDelete: (expense: Expense) => void;
	}

	let {
		items,
		selectedCategory,
		loading = false,
		onCategoryChange,
		onRequestDelete
	}: Props = $props();

	function handleCategoryChange(event: Event): void {
		const target = event.currentTarget as HTMLSelectElement;
		onCategoryChange(target.value as ExpenseCategory | 'all');
	}
</script>

<Card.Root>
	<Card.Header class="flex flex-row flex-wrap items-center justify-between gap-3">
		<div>
			<Card.Title class="font-heading text-base font-semibold">Expenses</Card.Title>
			<Card.Description>
				{items.length} item{items.length === 1 ? '' : 's'} shown
			</Card.Description>
		</div>

		<div class="flex items-center gap-2">
			<label for="filter-category" class="text-xs font-medium text-muted-foreground">Category</label>
			<select
				id="filter-category"
				value={selectedCategory}
				onchange={handleCategoryChange}
				class="h-8 rounded-md border border-input bg-background py-0 pr-8 pl-2.5 text-xs leading-none text-foreground focus-visible:border-ring focus-visible:ring-1 focus-visible:ring-ring focus-visible:outline-none"
			>
				<option value="all">All Categories</option>
				{#each EXPENSE_CATEGORIES as cat (cat)}
					<option value={cat}>{CATEGORY_LABELS[cat]}</option>
				{/each}
			</select>
		</div>
	</Card.Header>

	<Card.Content>
		{#if loading && items.length === 0}
			<p class="py-8 text-center text-sm text-muted-foreground">Loading expenses...</p>
		{:else if items.length === 0}
			<div class="rounded-md border border-dashed border-border py-10 text-center">
				<p class="text-sm font-medium text-foreground">No expenses found</p>
				<p class="mt-1 text-xs text-muted-foreground">
					Add a new expense above or adjust the category/month filter.
				</p>
			</div>
		{:else}
			<div class="overflow-x-auto">
				<table class="w-full text-left text-sm">
					<thead>
						<tr class="border-b border-border text-xs text-muted-foreground">
							<th class="py-2 pr-4 font-medium">Date</th>
							<th class="py-2 pr-4 font-medium">Title</th>
							<th class="py-2 pr-4 font-medium">Category</th>
							<th class="py-2 pr-4 text-right font-medium">Amount</th>
							<th class="py-2 text-right font-medium">Action</th>
						</tr>
					</thead>
					<tbody class="divide-y divide-border">
						{#each items as item (item.id)}
							<tr class="hover:bg-muted/40">
								<td class="whitespace-nowrap py-2.5 pr-4 text-xs text-muted-foreground">
									{formatDisplayDate(item.date)}
								</td>
								<td class="py-2.5 pr-4">
									<div class="font-medium text-foreground">{item.title}</div>
									{#if item.notes}
										<div class="text-xs text-muted-foreground">{item.notes}</div>
									{/if}
								</td>
								<td class="whitespace-nowrap py-2.5 pr-4">
									<Badge variant="outline">{CATEGORY_LABELS[item.category]}</Badge>
								</td>
								<td class="whitespace-nowrap py-2.5 pr-4 text-right font-medium tabular-nums">
									{formatCurrency(item.amount)}
								</td>
								<td class="whitespace-nowrap py-2.5 text-right">
									<Button
										variant="ghost"
										size="icon-sm"
										onclick={() => onRequestDelete(item)}
										aria-label="Delete {item.title}"
										class="text-muted-foreground hover:text-destructive"
									>
										<Trash2 class="size-3.5" />
									</Button>
								</td>
							</tr>
						{/each}
					</tbody>
				</table>
			</div>
		{/if}
	</Card.Content>
</Card.Root>
