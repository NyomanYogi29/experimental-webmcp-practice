import * as env from '$app/env/public';

export const config = Object.freeze({
	API_BASE_URL:
		(env as Record<string, string | undefined>).PUBLIC_API_BASE_URL || 'http://localhost:3000'
});
