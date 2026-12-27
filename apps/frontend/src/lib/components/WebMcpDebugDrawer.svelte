<script lang="ts">
	import { Bot, Play, RotateCcw, Trash2, X } from '@lucide/svelte';
	import { Badge } from '#lib/components/ui/badge/index.js';
	import { Button } from '#lib/components/ui/button/index.js';
	import { expenseStore } from '#lib/stores/expenseStore.svelte.js';
	import { webmcpRegistry } from '#lib/webmcp/registry.svelte.js';

	interface Props {
		open: boolean;
		onClose: () => void;
	}

	let { open, onClose }: Props = $props();

	let selectedToolName = $state('list_expenses');
	let payloadText = $state('{}');
	let parseError = $state<string | null>(null);
	let running = $state(false);
	let resetting = $state(false);

	const selectedTool = $derived(
		webmcpRegistry.tools.find((tool) => tool.name === selectedToolName) ?? null
	);

	function selectTool(name: string): void {
		selectedToolName = name;
		parseError = null;
		const tool = webmcpRegistry.tools.find((item) => item.name === name);
		payloadText = JSON.stringify(tool?.sampleInput ?? {}, null, 2);
	}

	function loadPreset(): void {
		if (!selectedTool) return;
		payloadText = JSON.stringify(selectedTool.sampleInput, null, 2);
		parseError = null;
	}

	async function runSimulator(): Promise<void> {
		parseError = null;
		let parsed: unknown;
		try {
			parsed = JSON.parse(payloadText.trim() || '{}');
		} catch {
			parseError = 'Invalid JSON payload.';
			return;
		}

		running = true;
		try {
			await webmcpRegistry.invokeLocal(selectedToolName, parsed);
		} finally {
			running = false;
		}
	}

	async function handleResetDemo(): Promise<void> {
		resetting = true;
		try {
			await expenseStore.resetDemo();
		} finally {
			resetting = false;
		}
	}

	$effect(() => {
		if (open && webmcpRegistry.tools.length > 0 && payloadText === '{}') {
			const tool = webmcpRegistry.tools.find((item) => item.name === selectedToolName);
			if (tool) {
				payloadText = JSON.stringify(tool.sampleInput, null, 2);
			}
		}
	});
</script>

{#if open}
	<aside
		class="fixed top-0 right-0 z-40 flex h-svh w-full max-w-md flex-col border-l border-border bg-card shadow-xl"
		aria-label="WebMCP Debug & Simulator Panel"
	>
		<div class="flex items-center justify-between border-b border-border px-4 py-3">
			<div class="flex items-center gap-2">
				<Bot class="size-4 text-primary" />
				<div>
					<h2 class="font-heading text-sm font-semibold leading-tight">WebMCP Debug Panel</h2>
					<p class="text-[11px] text-muted-foreground">
						{webmcpRegistry.status === 'active'
							? 'Native / Extension Detected'
							: 'Fallback Mode (no modelContext)'}
					</p>
				</div>
			</div>
			<Button variant="ghost" size="icon-sm" onclick={onClose} aria-label="Close debug panel">
				<X class="size-4" />
			</Button>
		</div>

		<div class="flex-1 space-y-5 overflow-y-auto p-4 text-xs">
			<div class="flex items-center justify-between gap-2 rounded-md border border-border bg-muted/40 px-3 py-2">
				<div class="flex items-center gap-2">
					<span class="font-medium text-foreground">Status:</span>
					<Badge variant={webmcpRegistry.status === 'active' ? 'default' : 'secondary'}>
						{webmcpRegistry.status === 'active' ? 'Active' : 'Fallback Mode'}
					</Badge>
				</div>
				<Button
					variant="outline"
					size="xs"
					onclick={handleResetDemo}
					disabled={resetting}
				>
					<RotateCcw class="size-3" />
					{resetting ? 'Resetting...' : 'Reset Demo Data'}
				</Button>
			</div>

			<section class="space-y-2">
				<h3 class="font-heading text-xs font-semibold uppercase tracking-wide text-muted-foreground">
					Simulator Invoker
				</h3>
				<div class="space-y-2 rounded-md border border-border p-3">
					<div class="flex items-center gap-2">
						<select
							value={selectedToolName}
							onchange={(e) => selectTool((e.currentTarget as HTMLSelectElement).value)}
							aria-label="Select WebMCP tool"
							class="h-8 flex-1 rounded-md border border-input bg-background py-0 pr-8 pl-2 text-xs leading-none text-foreground"
						>
							{#each webmcpRegistry.tools as tool (tool.name)}
								<option value={tool.name}>{tool.name}</option>
							{/each}
						</select>
						<Button variant="outline" size="sm" onclick={loadPreset}>Preset</Button>
					</div>

					{#if selectedTool}
						<p class="text-[11px] text-muted-foreground">{selectedTool.description}</p>
					{/if}

					<textarea
						bind:value={payloadText}
						rows="6"
						spellcheck="false"
						aria-label="Tool JSON input payload"
						class="w-full rounded-md border border-input bg-background p-2 font-mono text-[11px] text-foreground focus-visible:border-ring focus-visible:ring-1 focus-visible:ring-ring focus-visible:outline-none"
					></textarea>

					{#if parseError}
						<p class="text-[11px] text-destructive">{parseError}</p>
					{/if}

					<Button size="sm" class="w-full" onclick={runSimulator} disabled={running}>
						<Play class="size-3.5" />
						{running ? 'Running...' : `Run ${selectedToolName}`}
					</Button>
				</div>
			</section>

			<section class="space-y-2">
				<h3 class="font-heading text-xs font-semibold uppercase tracking-wide text-muted-foreground">
					Registered Tools ({webmcpRegistry.tools.length} Imperative · {webmcpRegistry.declarativeTools.length} Declarative)
				</h3>

				<div class="space-y-2">
					{#each webmcpRegistry.tools as tool (tool.name)}
						<details class="rounded-md border border-border bg-background">
							<summary class="flex cursor-pointer items-center justify-between gap-2 px-3 py-2 font-medium">
								<span class="font-mono text-[11px]">{tool.name}</span>
								<div class="flex items-center gap-1">
									<Badge variant="outline" class="text-[10px]">imperative</Badge>
									{#if tool.annotations?.readOnlyHint}
										<Badge variant="secondary" class="text-[10px]">read-only</Badge>
									{:else if tool.annotations?.destructiveHint}
										<Badge variant="destructive" class="text-[10px]">confirm</Badge>
									{/if}
								</div>
							</summary>
							<div class="space-y-1.5 border-t border-border px-3 py-2">
								<p class="text-[11px] text-muted-foreground">{tool.description}</p>
								<pre class="max-h-40 overflow-auto rounded bg-muted/60 p-2 font-mono text-[10px]">{JSON.stringify(tool.inputSchema, null, 2)}</pre>
							</div>
						</details>
					{/each}

					{#each webmcpRegistry.declarativeTools as dtool (dtool.name)}
						<details class="rounded-md border border-border bg-background">
							<summary class="flex cursor-pointer items-center justify-between gap-2 px-3 py-2 font-medium">
								<span class="font-mono text-[11px]">{dtool.name}</span>
								<div class="flex items-center gap-1">
									<Badge variant="outline" class="text-[10px]">declarative</Badge>
									<Badge variant="secondary" class="text-[10px]">no auto-submit</Badge>
								</div>
							</summary>
							<div class="space-y-1.5 border-t border-border px-3 py-2">
								<p class="text-[11px] text-muted-foreground">{dtool.description}</p>
								<ul class="space-y-0.5 text-[11px] text-muted-foreground">
									{#each dtool.fields as field (field.name)}
										<li>
											<code class="text-foreground">{field.name}</code>
											{field.required ? '*' : ''} — {field.description}
										</li>
									{/each}
								</ul>
							</div>
						</details>
					{/each}
				</div>
			</section>

			<section class="space-y-2">
				<div class="flex items-center justify-between">
					<h3 class="font-heading text-xs font-semibold uppercase tracking-wide text-muted-foreground">
						Execution Log ({webmcpRegistry.executionLog.length})
					</h3>
					{#if webmcpRegistry.executionLog.length > 0}
						<Button variant="ghost" size="xs" onclick={() => webmcpRegistry.clearLogs()}>
							<Trash2 class="size-3" />
							Clear
						</Button>
					{/if}
				</div>

				{#if webmcpRegistry.executionLog.length === 0}
					<p class="rounded-md border border-dashed border-border py-4 text-center text-[11px] text-muted-foreground">
						No tool calls recorded yet.
					</p>
				{:else}
					<div class="space-y-2">
						{#each webmcpRegistry.executionLog as entry (entry.id)}
							<div class="space-y-1.5 rounded-md border border-border bg-background p-2.5">
								<div class="flex items-center justify-between gap-2">
									<div class="flex items-center gap-1.5">
										<span class="font-mono text-[11px] font-medium">{entry.toolName}</span>
										<Badge variant="outline" class="text-[10px]">{entry.source}</Badge>
									</div>
									<div class="flex items-center gap-1.5">
										<Badge
											variant={entry.status === 'error'
												? 'destructive'
												: entry.status === 'cancelled'
													? 'secondary'
													: 'default'}
											class="text-[10px]"
										>
											{entry.status}
										</Badge>
										<span class="text-[10px] text-muted-foreground">{entry.timestamp}</span>
									</div>
								</div>
								<pre class="max-h-28 overflow-auto rounded bg-muted/60 p-1.5 font-mono text-[10px]">{JSON.stringify(entry.output, null, 2)}</pre>
							</div>
						{/each}
					</div>
				{/if}
			</section>
		</div>
	</aside>
{/if}
