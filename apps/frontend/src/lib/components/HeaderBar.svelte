<script lang="ts">
	import { Bot, Bug, Wallet } from '@lucide/svelte';
	import { Badge } from '#lib/components/ui/badge/index.js';
	import { Button } from '#lib/components/ui/button/index.js';

	interface Props {
		selectedMonth: string;
		webmcpStatus?: 'active' | 'fallback';
		onMonthChange: (month: string) => void;
		onToggleDebug?: () => void;
	}

	let {
		selectedMonth,
		webmcpStatus = 'fallback',
		onMonthChange,
		onToggleDebug
	}: Props = $props();

	function handleMonthInput(event: Event): void {
		const target = event.currentTarget as HTMLInputElement;
		if (target.value) {
			onMonthChange(target.value);
		}
	}
</script>

<header class="border-b border-border bg-card">
	<div class="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-4 px-4 py-3 sm:px-6">
		<div class="flex items-center gap-2.5">
			<div class="flex size-8 items-center justify-center rounded-md bg-primary text-primary-foreground">
				<Wallet class="size-4" />
			</div>
			<div>
				<h1 class="font-heading text-base font-semibold leading-tight tracking-tight">
					CatatUang
				</h1>
				<p class="text-xs text-muted-foreground">Personal Expense Tracker · WebMCP Prototype</p>
			</div>
		</div>

		<div class="flex flex-wrap items-center gap-2.5">
			<div class="flex items-center gap-1.5">
				<label for="month-picker" class="text-xs font-medium text-muted-foreground">Month</label>
				<input
					id="month-picker"
					type="month"
					value={selectedMonth}
					onchange={handleMonthInput}
					class="h-8 rounded-md border border-input bg-background px-2 text-xs text-foreground shadow-xs focus-visible:border-ring focus-visible:ring-1 focus-visible:ring-ring focus-visible:outline-none"
				/>
			</div>

			<Badge variant={webmcpStatus === 'active' ? 'default' : 'secondary'} class="gap-1">
				<Bot class="size-3" />
				{webmcpStatus === 'active' ? 'WebMCP: Active' : 'WebMCP: Fallback'}
			</Badge>

			<Button variant="outline" size="sm" onclick={() => onToggleDebug?.()}>
				<Bug class="size-3.5" />
				Debug WebMCP
			</Button>
		</div>
	</div>
</header>
