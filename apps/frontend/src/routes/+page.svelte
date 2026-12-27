<script lang="ts">
	import { onMount } from 'svelte';
	import type { CreateExpenseInput, Expense, ExpenseCategory } from '@webmcp/shared';
	import AddExpenseForm from '#lib/components/AddExpenseForm.svelte';
	import ConfirmDeleteModal from '#lib/components/ConfirmDeleteModal.svelte';
	import ExpenseList from '#lib/components/ExpenseList.svelte';
	import HeaderBar from '#lib/components/HeaderBar.svelte';
	import SummaryCards from '#lib/components/SummaryCards.svelte';
	import ToastContainer from '#lib/components/ToastContainer.svelte';
	import WebMcpDebugDrawer from '#lib/components/WebMcpDebugDrawer.svelte';
	import { confirmStore } from '#lib/stores/confirmStore.svelte.js';
	import { expenseStore } from '#lib/stores/expenseStore.svelte.js';
	import { webmcpRegistry } from '#lib/webmcp/registry.svelte.js';

	let debugOpen = $state(false);

	onMount(() => {
		void expenseStore.loadMonth();
		const unregister = webmcpRegistry.register();
		return unregister;
	});

	async function handleAddExpense(input: CreateExpenseInput): Promise<void> {
		await expenseStore.addExpense(input, { source: 'user' });
	}

	async function handleSaveBudget(limit: number): Promise<void> {
		await expenseStore.setBudgetLimit(expenseStore.selectedMonth, limit, { source: 'user' });
	}

	async function handleDeleteRequest(expense: Expense): Promise<void> {
		const confirmed = await confirmStore.requestDeleteConfirmation(expense);
		if (!confirmed) return;
		await expenseStore.deleteExpense(expense.id, { source: 'user' });
	}

	function handleMonthChange(month: string): void {
		void expenseStore.loadMonth(month, expenseStore.selectedCategory);
	}

	function handleCategoryChange(category: ExpenseCategory | 'all'): void {
		void expenseStore.setCategoryFilter(category);
	}
</script>

<div class="min-h-svh bg-background">
	<HeaderBar
		selectedMonth={expenseStore.selectedMonth}
		webmcpStatus={webmcpRegistry.status}
		onMonthChange={handleMonthChange}
		onToggleDebug={() => (debugOpen = !debugOpen)}
	/>

	<main class="mx-auto max-w-5xl space-y-6 px-4 py-6 sm:px-6">
		{#if expenseStore.error}
			<div class="rounded-md border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
				{expenseStore.error}
			</div>
		{/if}

		<SummaryCards
			summary={expenseStore.summary}
			loading={expenseStore.loading}
			onSaveBudget={handleSaveBudget}
		/>

		<AddExpenseForm onSubmitExpense={handleAddExpense} />

		<ExpenseList
			items={expenseStore.items}
			selectedCategory={expenseStore.selectedCategory}
			loading={expenseStore.loading}
			onCategoryChange={handleCategoryChange}
			onRequestDelete={handleDeleteRequest}
		/>
	</main>
</div>

<WebMcpDebugDrawer open={debugOpen} onClose={() => (debugOpen = false)} />
<ConfirmDeleteModal />
<ToastContainer />
