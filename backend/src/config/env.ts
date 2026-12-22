import 'dotenv/config';
import { z } from 'zod';

const DEV_ACCESS_SECRET = 'dev-only-access-secret-change-me-please-1234567890';
const DEV_REFRESH_SECRET = 'dev-only-refresh-secret-change-me-please-1234567890';

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().positive().default(3000),
  CORS_ORIGIN: z.string().min(1).default('http://localhost:3001'),
  DATABASE_URL: z.string().min(1).optional(),
  JWT_ACCESS_SECRET: z.string().min(32).default(DEV_ACCESS_SECRET),
  JWT_REFRESH_SECRET: z.string().min(32).default(DEV_REFRESH_SECRET),
  JWT_ACCESS_TTL_SECONDS: z.coerce.number().int().positive().default(900),
  JWT_REFRESH_TTL_SECONDS: z.coerce.number().int().positive().default(604800),
  BCRYPT_ROUNDS: z.coerce.number().int().min(10).max(15).default(10),
});

const parsedEnv = envSchema.parse(process.env);

if (parsedEnv.NODE_ENV === 'production') {
  if (
    parsedEnv.JWT_ACCESS_SECRET === DEV_ACCESS_SECRET ||
    parsedEnv.JWT_REFRESH_SECRET === DEV_REFRESH_SECRET
  ) {
    throw new Error('Configura secretos JWT propios antes de ejecutar en producción');
  }
}

export const env = parsedEnv;
