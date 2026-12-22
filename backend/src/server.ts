import { createApp } from './app.js';
import { env } from './config/env.js';
import { createRuntimeDatabase } from './shared/db/database.js';

const app = createApp({ database: createRuntimeDatabase(env.DATABASE_URL) });

app.listen(env.PORT, () => {
  console.log(`API de Cerrajería ALBA: http://localhost:${env.PORT}`);
  console.log(`Documentación OpenAPI: http://localhost:${env.PORT}/api-docs`);
});
