import { createHash } from 'node:crypto';
import type { QueryResultRow } from 'pg';
import type { Queryable } from '../../shared/db/database.js';
import { isUniqueViolation } from '../../shared/db/pg-errors.js';
import { ConflictError } from '../../shared/errors/app-error.js';
import type { UserRole } from '../../shared/types/roles.js';
import type {
  AuthRepository,
  AuthUserRecord,
  PublicUser,
  RefreshTokenRecord,
} from './auth.types.js';

interface UserRow extends QueryResultRow {
  id_usuario: number;
  nombre: string;
  apellido: string | null;
  correo: string;
  telefono: string | null;
  direccion: string | null;
  tipo_usuario: UserRole;
  password_hash: string;
  activo: boolean;
}

interface PublicUserRow extends QueryResultRow {
  id_usuario: number;
  nombre: string;
  apellido: string | null;
  correo: string;
  telefono: string | null;
  direccion: string | null;
  tipo_usuario: UserRole;
}

interface RefreshTokenRow extends QueryResultRow {
  id_refresh_token: number;
  id_usuario: number;
  expira_en: Date | string;
  revocado_en: Date | string | null;
}

const PUBLIC_USER_COLUMNS =
  'id_usuario, nombre, apellido, correo, telefono, direccion, tipo_usuario';

function mapPublicUser(row: PublicUserRow): PublicUser {
  return {
    id_usuario: Number(row.id_usuario),
    nombre: row.nombre,
    apellido: row.apellido,
    correo: row.correo,
    telefono: row.telefono,
    direccion: row.direccion,
    tipo_usuario: row.tipo_usuario,
  };
}

function mapAuthUser(row: UserRow): AuthUserRecord {
  return {
    ...mapPublicUser(row),
    password_hash: row.password_hash,
    activo: Boolean(row.activo),
  };
}

export class PgAuthRepository implements AuthRepository {
  constructor(private readonly db: Queryable) {}

  async findUserByEmail(correo: string) {
    const result = await this.db.query<UserRow>(
      `SELECT ${PUBLIC_USER_COLUMNS}, password_hash, activo
       FROM usuarios WHERE correo = $1 LIMIT 1`,
      [correo],
    );
    const row = result.rows[0];
    return row ? mapAuthUser(row) : null;
  }

  async findUserById(idUsuario: number) {
    const result = await this.db.query<UserRow>(
      `SELECT ${PUBLIC_USER_COLUMNS}, password_hash, activo
       FROM usuarios WHERE id_usuario = $1 LIMIT 1`,
      [idUsuario],
    );
    const row = result.rows[0];
    return row ? mapAuthUser(row) : null;
  }

  async createUser(input: Parameters<AuthRepository['createUser']>[0]) {
    try {
      const result = await this.db.query<PublicUserRow>(
        `INSERT INTO usuarios (nombre, correo, password_hash, tipo_usuario)
         VALUES ($1, $2, $3, $4)
         RETURNING ${PUBLIC_USER_COLUMNS}`,
        [input.nombre, input.correo, input.passwordHash, input.tipoUsuario],
      );
      const row = result.rows[0];
      if (!row) throw new Error('No se pudo crear el usuario');
      return mapPublicUser(row);
    } catch (error) {
      if (isUniqueViolation(error)) {
        throw new ConflictError('Este correo ya está registrado');
      }
      throw error;
    }
  }

  async saveRefreshToken(input: Parameters<AuthRepository['saveRefreshToken']>[0]) {
    await this.db.query(
      `INSERT INTO refresh_tokens (id_usuario, token_hash, expira_en)
       VALUES ($1, $2, $3)`,
      [input.idUsuario, input.tokenHash, input.expiresAt],
    );
  }

  async findRefreshToken(tokenHash: string): Promise<RefreshTokenRecord | null> {
    const result = await this.db.query<RefreshTokenRow>(
      `SELECT id_refresh_token, id_usuario, expira_en, revocado_en
       FROM refresh_tokens WHERE token_hash = $1 LIMIT 1`,
      [tokenHash],
    );
    const row = result.rows[0];
    if (!row) return null;
    return {
      id_refresh_token: Number(row.id_refresh_token),
      id_usuario: Number(row.id_usuario),
      expira_en: row.expira_en,
      revocado_en: row.revocado_en,
    };
  }

  async revokeRefreshToken(tokenHash: string) {
    await this.db.query(
      `UPDATE refresh_tokens SET revocado_en = CURRENT_TIMESTAMP
       WHERE token_hash = $1 AND revocado_en IS NULL`,
      [tokenHash],
    );
  }
}

export function hashRefreshToken(token: string): string {
  return createHash('sha256').update(token).digest('hex');
}
