import type { RequestHandler } from 'express';
import { ForbiddenError, UnauthorizedError } from '../errors/app-error.js';
import type { UserRole } from '../types/roles.js';
import type { TokenVerifier } from '../types/auth.js';

export function createAuthenticate(verifier: TokenVerifier): RequestHandler {
  return (req, _res, next) => {
    const header = req.headers.authorization;
    if (!header?.startsWith('Bearer ')) {
      next(new UnauthorizedError('Debes iniciar sesión'));
      return;
    }

    const token = header.slice('Bearer '.length).trim();
    if (!token) {
      next(new UnauthorizedError('Debes iniciar sesión'));
      return;
    }

    try {
      req.auth = verifier.verifyAccessToken(token);
      next();
    } catch (error) {
      next(error);
    }
  };
}

export function authorize(...roles: UserRole[]): RequestHandler {
  return (req, _res, next) => {
    if (!req.auth) {
      next(new UnauthorizedError('Debes iniciar sesión'));
      return;
    }
    if (!roles.includes(req.auth.tipo_usuario)) {
      next(new ForbiddenError());
      return;
    }
    next();
  };
}
