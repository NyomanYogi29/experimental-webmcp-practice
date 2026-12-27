import type { ErrorRequestHandler, RequestHandler } from "express";
import type { ApiError } from "@webmcp/shared";
import { AppError } from "../errors/AppError.js";

export const notFoundHandler: RequestHandler = (req, res) => {
	const body: ApiError = {
		error: {
			code: "INTERNAL_ERROR",
			message: `Route ${req.method} ${req.originalUrl} tidak ditemukan.`,
		},
	};
	res.status(404).json(body);
};

export const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
	if (err instanceof AppError) {
		const body: ApiError = {
			error: {
				code: err.code,
				message: err.message,
				...(err.details !== undefined ? { details: err.details } : {}),
			},
		};
		res.status(err.statusCode).json(body);
		return;
	}

	if (err instanceof SyntaxError && "status" in err && err.status === 400 && "body" in err) {
		const body: ApiError = {
			error: {
				code: "VALIDATION_ERROR",
				message: "Format JSON pada request body tidak valid.",
			},
		};
		res.status(400).json(body);
		return;
	}

	console.error("Unhandled backend error:", err);
	const body: ApiError = {
		error: {
			code: "INTERNAL_ERROR",
			message: "Terjadi kesalahan internal pada server.",
		},
	};
	res.status(500).json(body);
};
