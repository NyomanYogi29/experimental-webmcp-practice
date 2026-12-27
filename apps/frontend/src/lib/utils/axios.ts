import axios, { type AxiosInstance, type AxiosRequestConfig } from 'axios';
import type { ApiError } from '@webmcp/shared';
import { config } from '#lib/config/index.js';

export const apiClient: AxiosInstance = axios.create({
	baseURL: config.API_BASE_URL,
	headers: {
		'Content-Type': 'application/json',
		Accept: 'application/json'
	}
});

export interface NormalizedApiError {
	status: number | null;
	code: ApiError['error']['code'] | 'NETWORK_ERROR';
	message: string;
	details?: Record<string, string>;
}

export function extractApiError(error: unknown): NormalizedApiError {
	if (axios.isAxiosError<ApiError>(error)) {
		const status = error.response?.status ?? null;
		const apiError = error.response?.data?.error;

		if (apiError) {
			return {
				status,
				code: apiError.code,
				message: apiError.message,
				...(apiError.details ? { details: apiError.details } : {})
			};
		}

		if (error.request && !error.response) {
			return {
				status: null,
				code: 'NETWORK_ERROR',
				message: 'Tidak dapat terhubung ke server backend. Pastikan backend sedang berjalan.'
			};
		}

		return {
			status,
			code: 'INTERNAL_ERROR',
			message: error.message || 'Terjadi kesalahan saat menghubungi server.'
		};
	}

	if (error instanceof Error) {
		return {
			status: null,
			code: 'INTERNAL_ERROR',
			message: error.message
		};
	}

	return {
		status: null,
		code: 'INTERNAL_ERROR',
		message: 'Terjadi kesalahan yang tidak diketahui.'
	};
}

export const api = {
	async get<T>(url: string, requestConfig?: AxiosRequestConfig): Promise<T> {
		const response = await apiClient.get<T>(url, requestConfig);
		return response.data;
	},
	async post<T>(url: string, data?: unknown, requestConfig?: AxiosRequestConfig): Promise<T> {
		const response = await apiClient.post<T>(url, data, requestConfig);
		return response.data;
	},
	async put<T>(url: string, data?: unknown, requestConfig?: AxiosRequestConfig): Promise<T> {
		const response = await apiClient.put<T>(url, data, requestConfig);
		return response.data;
	},
	async patch<T>(url: string, data?: unknown, requestConfig?: AxiosRequestConfig): Promise<T> {
		const response = await apiClient.patch<T>(url, data, requestConfig);
		return response.data;
	},
	async delete<T>(url: string, requestConfig?: AxiosRequestConfig): Promise<T> {
		const response = await apiClient.delete<T>(url, requestConfig);
		return response.data;
	}
};
