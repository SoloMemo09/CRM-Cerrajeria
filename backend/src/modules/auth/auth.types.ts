import type { UserRole } from '../../shared/types/roles.js';

export interface PublicUser {
  id_usuario: number;
  nombre: string;
  apellido: string | null;
  correo: string;
  telefono: string | null;
  direccion: string | null;
  tipo_usuario: UserRole;
}

export interface AuthUserRecord extends PublicUser {
  password_hash: string;
  activo: boolean;
}

export interface RefreshTokenRecord {
  id_refresh_token: number;
  id_usuario: number;
  expira_en: Date | string;
  revocado_en: Date | string | null;
}

export interface CreateAuthUserInput {
  nombre: string;
  correo: string;
  passwordHash: string;
  tipoUsuario: UserRole;
}

export interface SaveRefreshTokenInput {
  idUsuario: number;
  tokenHash: string;
  expiresAt: Date;
}

export interface AuthRepository {
  findUserByEmail(correo: string): Promise<AuthUserRecord | null>;
  findUserById(idUsuario: number): Promise<AuthUserRecord | null>;
  createUser(input: CreateAuthUserInput): Promise<PublicUser>;
  saveRefreshToken(input: SaveRefreshTokenInput): Promise<void>;
  findRefreshToken(tokenHash: string): Promise<RefreshTokenRecord | null>;
  revokeRefreshToken(tokenHash: string): Promise<void>;
}

export interface RegisterInput {
  nombre: string;
  correo: string;
  contrasena: string;
}

export interface LoginInput {
  correo: string;
  contrasena: string;
}

export interface RefreshInput {
  refreshToken: string;
}

export interface LogoutInput {
  refreshToken: string;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}
