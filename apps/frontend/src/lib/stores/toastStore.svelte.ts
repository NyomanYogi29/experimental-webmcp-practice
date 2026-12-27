export type ToastVariant = 'success' | 'error' | 'info';
export type ActionSource = 'user' | 'agent';

export interface ToastItem {
	id: string;
	message: string;
	variant: ToastVariant;
	source: ActionSource;
}

class ToastStore {
	items = $state<ToastItem[]>([]);

	show(
		message: string,
		options: { variant?: ToastVariant; source?: ActionSource; durationMs?: number } = {}
	): string {
		const id = `toast_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
		const toast: ToastItem = {
			id,
			message,
			variant: options.variant ?? 'info',
			source: options.source ?? 'user'
		};

		this.items = [...this.items, toast];

		const duration = options.durationMs ?? 4000;
		if (duration > 0) {
			setTimeout(() => {
				this.dismiss(id);
			}, duration);
		}

		return id;
	}

	dismiss(id: string): void {
		this.items = this.items.filter((item) => item.id !== id);
	}
}

export const toastStore = new ToastStore();
