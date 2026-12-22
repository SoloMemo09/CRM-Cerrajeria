import type { UserRole } from './roles.js';

export interface AuthenticatedUser {
  id_usuario: number;
  tipo_usuario: UserRole;
}

export interface TokenVerifier {
  verifyAccessToken(token: string): AuthenticatedUser;
}

declare module 'express-serve-static-core' {
  interface Request {
    auth?: AuthenticatedUser;
    validated?: {
      body?: unknown;
    };
  }
}

export {};
