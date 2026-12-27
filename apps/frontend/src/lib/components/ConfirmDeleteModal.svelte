<script lang="ts">
	import { AlertTriangle } from '@lucide/svelte';
	import { Badge } from '#lib/components/ui/badge/index.js';
	import { Button } from '#lib/components/ui/button/index.js';
	import * as Card from '#lib/components/ui/card/index.js';
	import { confirmStore } from '#lib/stores/confirmStore.svelte.js';
	import { CATEGORY_LABELS, formatCurrency, formatDisplayDate } from '#lib/utils/format.js';

	const expense = $derived(confirmStore.pending?.expense ?? null);
</script>

{#if expense}
	<div
		class="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-[1px]"
		role="dialog"
		aria-modal="true"
		aria-labelledby="confirm-delete-title"
	>
		<Card.Root class="w-full max-w-md shadow-lg">
			<Card.Header>
				<div class="flex items-center gap-2">
					<div class="flex size-8 items-center justify-center rounded-full bg-destructive/10 text-destructive">
						<AlertTriangle class="size-4" />
					</div>
					<div>
						<Card.Title id="confirm-delete-title" class="font-heading text-base font-semibold">
							Confirm Delete Expense
						</Card.Title>
						<Card.Description>This action cannot be undone.</Card.Description>
					</div>
				</div>
			</Card.Header>
			<Card.Content>
				<div class="space-y-2 rounded-md border border-border bg-muted/40 p-3 text-sm">
					<div class="flex items-center justify-between gap-2">
						<span class="font-medium text-foreground">{expense.title}</span>
						<span class="font-semibold tabular-nums text-foreground">
							{formatCurrency(expense.amount)}
						</span>
					</div>
					<div class="flex items-center justify-between gap-2 text-xs text-muted-foreground">
						<span>{formatDisplayDate(expense.date)}</span>
						<Badge variant="outline">{CATEGORY_LABELS[expense.category]}</Badge>
					</div>
				</div>
			</Card.Content>
			<Card.Footer class="justify-end gap-2">
				<Button variant="outline" onclick={() => confirmStore.cancel()}>Cancel</Button>
				<Button variant="destructive" onclick={() => confirmStore.accept()}>Delete</Button>
			</Card.Footer>
		</Card.Root>
	</div>
{/if}
