import { createCatatUangTools, DECLARATIVE_TOOLS } from '#lib/webmcp/tools.js';
import type {
	WebMcpExecutionLogEntry,
	WebMcpModelContext,
	WebMcpModelContextClient,
	WebMcpStatus,
	WebMcpToolDefinition,
	WebMcpToolResult
} from '#lib/webmcp/types.js';

function detectModelContext(): WebMcpModelContext | null {
	if (typeof window === 'undefined') return null;

	const nav = window.navigator as Navigator & { modelContext?: WebMcpModelContext };
	if (nav.modelContext) return nav.modelContext;

	const doc = window.document as Document & { modelContext?: WebMcpModelContext };
	if (doc.modelContext) return doc.modelContext;

	return null;
}

class WebMcpRegistry {
	status = $state<WebMcpStatus>('fallback');
	tools = $state<WebMcpToolDefinition[]>([]);
	readonly declarativeTools = DECLARATIVE_TOOLS;
	executionLog = $state<WebMcpExecutionLogEntry[]>([]);
	private activeContext: WebMcpModelContext | null = null;

	private recordLog(
		toolName: string,
		source: 'agent' | 'simulator',
		input: unknown,
		result: WebMcpToolResult
	): void {
		const content = result.structuredContent;
		const logStatus: WebMcpExecutionLogEntry['status'] =
			content.cancelled === true ? 'cancelled' : result.isError ? 'error' : 'success';

		const entry: WebMcpExecutionLogEntry = {
			id: `log_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
			timestamp: new Date().toLocaleTimeString('id-ID', {
				hour: '2-digit',
				minute: '2-digit',
				second: '2-digit'
			}),
			toolName,
			source,
			input,
			status: logStatus,
			output: content
		};

		this.executionLog = [entry, ...this.executionLog].slice(0, 30);
	}

	private wrapTool(tool: WebMcpToolDefinition): Omit<WebMcpToolDefinition, 'sampleInput'> {
		return {
			name: tool.name,
			description: tool.description,
			inputSchema: tool.inputSchema,
			annotations: tool.annotations,
			execute: async (input: unknown, client?: WebMcpModelContextClient) => {
				const result = await tool.execute(input, client);
				this.recordLog(tool.name, 'agent', input, result);
				return result;
			}
		};
	}

	register(): () => void {
		const definitions = createCatatUangTools();
		this.tools = definitions;

		const context = detectModelContext();
		this.activeContext = context;

		if (!context) {
			this.status = 'fallback';
			return () => {
				this.activeContext = null;
			};
		}

		try {
			const wrapped = definitions.map((tool) => this.wrapTool(tool));

			if (typeof context.registerTool === 'function') {
				for (const tool of wrapped) {
					void context.registerTool(tool);
				}
				this.status = 'active';
			} else if (typeof context.provideContext === 'function') {
				void context.provideContext({ tools: wrapped });
				this.status = 'active';
			} else {
				this.status = 'fallback';
			}
		} catch (err) {
			console.warn('[WebMCP] Failed to register tools, falling back gracefully:', err);
			this.status = 'fallback';
		}

		return () => {
			if (this.activeContext && typeof this.activeContext.unregisterTool === 'function') {
				for (const tool of definitions) {
					try {
						void this.activeContext.unregisterTool(tool.name);
					} catch {
						// Ignore unregister errors on teardown
					}
				}
			}
			this.activeContext = null;
		};
	}

	async invokeLocal(name: string, input: unknown): Promise<WebMcpToolResult> {
		const tool = this.tools.find((t) => t.name === name);
		if (!tool) {
			const errResult: WebMcpToolResult = {
				content: [{ type: 'text', text: `Tool "${name}" not found.` }],
				structuredContent: { ok: false, message: `Tool "${name}" not found.` },
				isError: true
			};
			this.recordLog(name, 'simulator', input, errResult);
			return errResult;
		}

		const result = await tool.execute(input);
		this.recordLog(name, 'simulator', input, result);
		return result;
	}

	clearLogs(): void {
		this.executionLog = [];
	}
}

export const webmcpRegistry = new WebMcpRegistry();
