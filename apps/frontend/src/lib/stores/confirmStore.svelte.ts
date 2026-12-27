import type { Expense } from '@webmcp/shared';

interface PendingConfirmation {
	expense: Expense;
	resolve: (confirmed: boolean) => void;
}

class ConfirmStore {
	pending = $state<PendingConfirmation | null>(null);

	requestDeleteConfirmation(expense: Expense): Promise<boolean> {
		if (this.pending) {
			this.pending.resolve(false);
		}

		return new Promise<boolean>((resolve) => {
			this.pending = { expense, resolve };
		});
	}

	accept(): void {
		if (!this.pending) return;
		const { resolve } = this.pending;
		this.pending = null;
		resolve(true);
	}

	cancel(): void {
		if (!this.pending) return;
		const { resolve } = this.pending;
		this.pending = null;
		resolve(false);
	}
}

export const confirmStore = new ConfirmStore();
