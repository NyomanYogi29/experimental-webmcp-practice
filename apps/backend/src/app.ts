import cors from "cors";
import express from "express";
import type { Express } from "express";
import type { DependencyContainer } from "tsyringe";
import { env } from "./config/env.js";
import { registerContainer } from "./container.js";
import { errorHandler, notFoundHandler } from "./middleware/errorHandler.js";
import { createApiRouter } from "./routes/api.js";

export function createApp(diContainer: DependencyContainer = registerContainer()): Express {
	const app = express();

	app.use(cors({ origin: env.FRONTEND_ORIGIN }));
	app.use(express.json());

	app.use("/api", createApiRouter(diContainer));

	app.use(notFoundHandler);
	app.use(errorHandler);

	return app;
}
