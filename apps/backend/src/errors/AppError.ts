import type { ApiErrorCode } from "@webmcp/shared";

export class AppError extends Error {
	readonly statusCode: number;
	readonly code: ApiErrorCode;
	readonly details?: Record<string, string>;

	constructor(
		statusCode: number,
		code: ApiErrorCode,
		message: string,
		details?: Record<string, string>,
	) {
		super(message);
		this.name = "AppError";
		this.statusCode = statusCode;
		this.code = code;
		if (details !== undefined) {
			this.details = details;
		}
	}

	static validation(message: string, details?: Record<string, string>): AppError {
		return new AppError(400, "VALIDATION_ERROR", message, details);
	}

	static notFound(code: ApiErrorCode, message: string): AppError {
		return new AppError(404, code, message);
	}
}
