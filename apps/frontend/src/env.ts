import { defineEnvVars } from '@sveltejs/kit/env';

export const variables = defineEnvVars({
	PUBLIC_API_BASE_URL: {
		description: 'Base URL for the CatatUang Express backend API.',
		public: true,
		static: false,
		default: 'http://localhost:3000'
	}
});
