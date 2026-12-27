import "reflect-metadata";
import cors from "cors";
import express from "express";
import type { Request, Response } from "express";

const app = express();
const PORT = Number(process.env.PORT ?? 3000);

app.use(cors({ origin: "http://localhost:5173" }));
app.use(express.json());

app.get("/api/health", (_req: Request, res: Response) => {
  res.json({ status: "ok", service: "webmcp-backend" });
});

app.listen(PORT, () => {
  console.log(`Backend listening on port http://localhost:${PORT}`);
});
