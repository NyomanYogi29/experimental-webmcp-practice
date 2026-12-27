import { container, Lifecycle } from "tsyringe";
import { TOKENS } from "./config/tokens.js";
import { MemoryStore } from "./infrastructure/MemoryStore.js";
import { RandomIdGenerator } from "./infrastructure/RandomIdGenerator.js";
import { SystemClock } from "./infrastructure/SystemClock.js";
import { CreateExpenseRepository } from "./repository/CreateExpenseRepository.js";
import { DeleteExpenseRepository } from "./repository/DeleteExpenseRepository.js";
import { FindExpenseByIdRepository } from "./repository/FindExpenseByIdRepository.js";
import { GetBudgetRepository } from "./repository/GetBudgetRepository.js";
import { ListExpensesRepository } from "./repository/ListExpensesRepository.js";
import { ResetDemoRepository } from "./repository/ResetDemoRepository.js";
import { SetBudgetRepository } from "./repository/SetBudgetRepository.js";
import { CreateExpenseService } from "./service/CreateExpenseService.js";
import { DeleteExpenseService } from "./service/DeleteExpenseService.js";
import { GetMonthlySummaryService } from "./service/GetMonthlySummaryService.js";
import { ListExpensesService } from "./service/ListExpensesService.js";
import { ResetDemoService } from "./service/ResetDemoService.js";
import { SetBudgetLimitService } from "./service/SetBudgetLimitService.js";

let registered = false;

export function registerContainer(): typeof container {
	if (registered) return container;

	// Infrastructure helpers
	container.register(TOKENS.Clock, { useClass: SystemClock }, { lifecycle: Lifecycle.Singleton });
	container.register(
		TOKENS.IdGenerator,
		{ useClass: RandomIdGenerator },
		{ lifecycle: Lifecycle.Singleton },
	);

	// Shared in-memory backing store (singleton)
	container.register(
		TOKENS.MemoryStore,
		{ useClass: MemoryStore },
		{ lifecycle: Lifecycle.Singleton },
	);

	// Repository layer (ISP)
	container.register(TOKENS.ListExpensesRepository, { useClass: ListExpensesRepository });
	container.register(TOKENS.FindExpenseByIdRepository, { useClass: FindExpenseByIdRepository });
	container.register(TOKENS.CreateExpenseRepository, { useClass: CreateExpenseRepository });
	container.register(TOKENS.DeleteExpenseRepository, { useClass: DeleteExpenseRepository });
	container.register(TOKENS.GetBudgetRepository, { useClass: GetBudgetRepository });
	container.register(TOKENS.SetBudgetRepository, { useClass: SetBudgetRepository });
	container.register(TOKENS.ResetDemoRepository, { useClass: ResetDemoRepository });

	// Service layer (ISP)
	container.register(TOKENS.ListExpensesService, { useClass: ListExpensesService });
	container.register(TOKENS.CreateExpenseService, { useClass: CreateExpenseService });
	container.register(TOKENS.DeleteExpenseService, { useClass: DeleteExpenseService });
	container.register(TOKENS.GetMonthlySummaryService, { useClass: GetMonthlySummaryService });
	container.register(TOKENS.SetBudgetLimitService, { useClass: SetBudgetLimitService });
	container.register(TOKENS.ResetDemoService, { useClass: ResetDemoService });

	registered = true;
	return container;
}
