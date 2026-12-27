export interface WebMcpTextContent {
	type: 'text';
	text: string;
}

export interface WebMcpToolResult<T = Record<string, unknown>> {
	content: WebMcpTextContent[];
	structuredContent: T;
	isError?: boolean;
}

export interface WebMcpToolAnnotations {
	readOnlyHint?: boolean;
	destructiveHint?: boolean;
}

export interface WebMcpModelContextClient {
	requestUserInteraction?: <T>(callback: () => Promise<T>) => Promise<T>;
}

export interface WebMcpToolDefinition {
	name: string;
	description: string;
	inputSchema: Record<string, unknown>;
	annotations?: WebMcpToolAnnotations;
	sampleInput: Record<string, unknown>;
	execute: (
		input: unknown,
		client?: WebMcpModelContextClient
	) => Promise<WebMcpToolResult>;
}

export interface WebMcpModelContext {
	registerTool?: (tool: Omit<WebMcpToolDefinition, 'sampleInput'>) => void | Promise<void>;
	unregisterTool?: (name: string) => void | Promise<void>;
	provideContext?: (context: {
		tools: Omit<WebMcpToolDefinition, 'sampleInput'>[];
	}) => void | Promise<void>;
}

export interface WebMcpDeclarativeToolInfo {
	name: string;
	description: string;
	kind: 'declarative';
	autoSubmit: false;
	fields: { name: string; description: string; required: boolean }[];
}

export type WebMcpStatus = 'active' | 'fallback';

export interface WebMcpExecutionLogEntry {
	id: string;
	timestamp: string;
	toolName: string;
	source: 'agent' | 'simulator';
	input: unknown;
	status: 'success' | 'cancelled' | 'error';
	output: unknown;
}

declare module 'svelte/elements' {
	interface HTMLFormAttributes {
		toolname?: string | null;
		tooldescription?: string | null;
		toolautosubmit?: boolean | null;
	}
	interface HTMLInputAttributes {
		toolparamdescription?: string | null;
	}
	interface HTMLSelectAttributes {
		toolparamdescription?: string | null;
	}
}
