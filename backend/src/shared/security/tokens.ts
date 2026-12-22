import { randomUUID } from 'node:crypto';
import jwt from 'jsonwebtoken';
import { isUserRole, type UserRole } from '../types/roles.js';
import { UnauthorizedError } from '../errors/app-error.js';
import type { AuthenticatedUser } from '../types/auth.js';

export interface TokenConfig {
  accessSecret: string;
  refreshSecret: string;
  accessTtlSeconds: number;
  refreshTtlSeconds: number;
}

interface AccessPayload {
  sub: string;
  rol: UserRole;
  type: 'access';
  jti: string;
}

interface RefreshPayload {
  sub: string;
  type: 'refresh';
  jti: string;
}

export class JwtTokenService {
  constructor(private readonly config: TokenConfig) {}

  signAccessToken(user: AuthenticatedUser): string {
    const payload: AccessPayload = {
      sub: String(user.id_usuario),
      rol: user.tipo_usuario,
      type: 'access',
      jti: randomUUID(),
    };
    return jwt.sign(payload, this.config.accessSecret, {
      algorithm: 'HS256',
      expiresIn: this.config.accessTtlSeconds,
    });
  }

  signRefreshToken(idUsuario: number): string {
    const payload: RefreshPayload = {
      sub: String(idUsuario),
      type: 'refresh',
      jti: randomUUID(),
    };
    return jwt.sign(payload, this.config.refreshSecret, {
      algorithm: 'HS256',
      expiresIn: this.config.refreshTtlSeconds,
    });
  }

  verifyAccessToken(token: string): AuthenticatedUser {
    const decoded = this.verify(token, this.config.accessSecret);
    if (
      typeof decoded === 'string' ||
      decoded.type !== 'access' ||
      typeof decoded.sub !== 'string' ||
      !isUserRole(decoded.rol)
    ) {
      throw new UnauthorizedError('Token de acceso inválido');
    }

    const idUsuario = Number(decoded.sub);
    if (!Number.isInteger(idUsuario) || idUsuario <= 0) {
      throw new UnauthorizedError('Token de acceso inválido');
    }

    return { id_usuario: idUsuario, tipo_usuario: decoded.rol };
  }

  verifyRefreshToken(token: string): { id_usuario: number } {
    const decoded = this.verify(token, this.config.refreshSecret);
    if (
      typeof decoded === 'string' ||
      decoded.type !== 'refresh' ||
      typeof decoded.sub !== 'string'
    ) {
      throw new UnauthorizedError('Token de actualización inválido');
    }

    const idUsuario = Number(decoded.sub);
    if (!Number.isInteger(idUsuario) || idUsuario <= 0) {
      throw new UnauthorizedError('Token de actualización inválido');
    }

    return { id_usuario: idUsuario };
  }

  private verify(token: string, secret: string): jwt.JwtPayload | string {
    try {
      return jwt.verify(token, secret, { algorithms: ['HS256'] });
    } catch {
      throw new UnauthorizedError('Token inválido o expirado');
    }
  }
}
