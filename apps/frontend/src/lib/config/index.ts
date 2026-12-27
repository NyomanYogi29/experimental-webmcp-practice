import { PUBLIC_API_BASE_URL } from '$app/env/public';

export const config = Object.freeze({
	API_BASE_URL: PUBLIC_API_BASE_URL || 'http://localhost:3000'
});
