import { Router } from "express";
import type { DependencyContainer } from "tsyringe";
import type { HealthResponse } from "@webmcp/shared";
import { CreateExpenseController } from "../controller/CreateExpenseController.js";
import { DeleteExpenseController } from "../controller/DeleteExpenseController.js";
import { GetMonthlySummaryController } from "../controller/GetMonthlySummaryController.js";
import { ListExpensesController } from "../controller/ListExpensesController.js";
import { ResetDemoController } from "../controller/ResetDemoController.js";
import { SetBudgetLimitController } from "../controller/SetBudgetLimitController.js";

export function createApiRouter(diContainer: DependencyContainer): Router {
	const router = Router();

	const listExpensesController = diContainer.resolve(ListExpensesController);
	const createExpenseController = diContainer.resolve(CreateExpenseController);
	const deleteExpenseController = diContainer.resolve(DeleteExpenseController);
	const getMonthlySummaryController = diContainer.resolve(GetMonthlySummaryController);
	const setBudgetLimitController = diContainer.resolve(SetBudgetLimitController);
	const resetDemoController = diContainer.resolve(ResetDemoController);

	router.get("/health", (_req, res) => {
		const body: HealthResponse = { status: "ok", service: "webmcp-backend" };
		res.status(200).json(body);
	});

	router.get("/expenses", (req, res) => listExpensesController.handle(req, res));
	router.post("/expenses", (req, res) => createExpenseController.handle(req, res));
	router.delete("/expenses/:id", (req, res) => deleteExpenseController.handle(req, res));

	router.get("/summary", (req, res) => getMonthlySummaryController.handle(req, res));
	router.put("/budget", (req, res) => setBudgetLimitController.handle(req, res));

	router.post("/dev/reset", (req, res) => resetDemoController.handle(req, res));

	return router;
}
