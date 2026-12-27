import { inject, injectable } from "tsyringe";
import { TOKENS } from "../config/tokens.js";
import type { MemoryStore } from "../infrastructure/MemoryStore.js";
import type { IResetDemoRepository } from "./IResetDemoRepository.js";

@injectable()
export class ResetDemoRepository implements IResetDemoRepository {
	constructor(@inject(TOKENS.MemoryStore) private readonly store: MemoryStore) {}

	execute(): number {
		return this.store.reset();
	}
}
