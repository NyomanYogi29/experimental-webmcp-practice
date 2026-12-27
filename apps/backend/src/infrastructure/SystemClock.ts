import { injectable } from "tsyringe";
import type { IClock } from "./IClock.js";

@injectable()
export class SystemClock implements IClock {
	now(): Date {
		return new Date();
	}
}
