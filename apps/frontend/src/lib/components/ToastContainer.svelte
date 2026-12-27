<script lang="ts">
	import { Bot, X } from '@lucide/svelte';
	import { Badge } from '#lib/components/ui/badge/index.js';
	import { toastStore } from '#lib/stores/toastStore.svelte.js';
</script>

{#if toastStore.items.length > 0}
	<div
		class="pointer-events-none fixed right-4 bottom-4 z-50 flex w-full max-w-sm flex-col gap-2"
		aria-live="polite"
	>
		{#each toastStore.items as toast (toast.id)}
			<div
				class="pointer-events-auto flex items-start justify-between gap-3 rounded-lg border px-3.5 py-2.5 text-sm shadow-md {toast.variant ===
				'error'
					? 'border-destructive/40 bg-card text-destructive'
					: 'border-border bg-card text-card-foreground'}"
			>
				<div class="space-y-1">
					{#if toast.source === 'agent'}
						<Badge variant="secondary" class="gap-1">
							<Bot class="size-3" />
							AI Agent
						</Badge>
					{/if}
					<p class="text-xs leading-relaxed text-foreground">{toast.message}</p>
				</div>
				<button
					type="button"
					onclick={() => toastStore.dismiss(toast.id)}
					class="text-muted-foreground hover:text-foreground"
					aria-label="Dismiss notification"
				>
					<X class="size-3.5" />
				</button>
			</div>
		{/each}
	</div>
{/if}
