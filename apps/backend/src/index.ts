import "reflect-metadata";
import cors from "cors";
import express from "express";
import type { Request, Response } from "express";
import { env } from "./config/env.js";

const app = express();

app.use(cors({ origin: env.FRONTEND_ORIGIN }));
app.use(express.json());

app.get("/api/health", (_req: Request, res: Response) => {
	res.json({ status: "ok", service: "webmcp-backend" });
});

app.listen(env.PORT, () => {
	console.log(`Backend listening on port http://localhost:${env.PORT}`);
});
