import { randomUUID } from "node:crypto";
import { injectable } from "tsyringe";
import type { IIdGenerator } from "./IIdGenerator.js";

@injectable()
export class RandomIdGenerator implements IIdGenerator {
	generate(): string {
		return `exp_${randomUUID().slice(0, 8)}`;
	}
}
