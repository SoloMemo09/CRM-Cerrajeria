import { env } from './env.js';
import type { TokenConfig } from '../shared/security/tokens.js';

export interface AuthConfig extends TokenConfig {
  bcryptRounds: number;
}

export function loadAuthConfig(): AuthConfig {
  return {
    accessSecret: env.JWT_ACCESS_SECRET,
    refreshSecret: env.JWT_REFRESH_SECRET,
    accessTtlSeconds: env.JWT_ACCESS_TTL_SECONDS,
    refreshTtlSeconds: env.JWT_REFRESH_TTL_SECONDS,
    bcryptRounds: env.BCRYPT_ROUNDS,
  };
}
