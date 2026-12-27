export const TOKENS = {
	// Shared in-memory backing store (singleton)
	MemoryStore: Symbol("MemoryStore"),

	// Infrastructure helpers
	Clock: Symbol("Clock"),
	IdGenerator: Symbol("IdGenerator"),

	// Repository layer (ISP: 1 action = 1 interface = 1 class)
	ListExpensesRepository: Symbol("ListExpensesRepository"),
	FindExpenseByIdRepository: Symbol("FindExpenseByIdRepository"),
	CreateExpenseRepository: Symbol("CreateExpenseRepository"),
	DeleteExpenseRepository: Symbol("DeleteExpenseRepository"),
	GetBudgetRepository: Symbol("GetBudgetRepository"),
	SetBudgetRepository: Symbol("SetBudgetRepository"),
	ResetDemoRepository: Symbol("ResetDemoRepository"),

	// Service layer (ISP: 1 action = 1 interface = 1 class)
	ListExpensesService: Symbol("ListExpensesService"),
	CreateExpenseService: Symbol("CreateExpenseService"),
	DeleteExpenseService: Symbol("DeleteExpenseService"),
	GetMonthlySummaryService: Symbol("GetMonthlySummaryService"),
	SetBudgetLimitService: Symbol("SetBudgetLimitService"),
	ResetDemoService: Symbol("ResetDemoService"),
} as const;
