import "reflect-metadata";
import { createApp } from "./app.js";
import { env } from "./config/env.js";

const app = createApp();

app.listen(env.PORT, () => {
	console.log(`Backend listening on port http://localhost:${env.PORT}`);
});
