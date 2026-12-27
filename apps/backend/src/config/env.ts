function parsePort(raw: string | undefined, fallback: number): number {
	if (raw === undefined || raw.trim() === "") return fallback;
	const parsed = Number(raw);
	if (!Number.isInteger(parsed) || parsed <= 0 || parsed > 65535) {
		throw new Error(`Invalid PORT environment variable: "${raw}"`);
	}
	return parsed;
}

export const env = {
	PORT: parsePort(process.env.PORT, 3000),
	FRONTEND_ORIGIN: process.env.FRONTEND_ORIGIN?.trim() || "http://localhost:5173",
} as const;
