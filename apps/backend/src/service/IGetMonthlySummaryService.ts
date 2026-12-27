import type { MonthlySummary } from "@webmcp/shared";

export interface IGetMonthlySummaryService {
	execute(month?: string): MonthlySummary;
}
