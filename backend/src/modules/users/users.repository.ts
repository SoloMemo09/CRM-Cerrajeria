import type { QueryResultRow } from 'pg';
import type { Queryable } from '../../shared/db/database.js';
import { isUniqueViolation } from '../../shared/db/pg-errors.js';
import { ConflictError } from '../../shared/errors/app-error.js';
import type { UserRole } from '../../shared/types/roles.js';
import type { CreateUserRecord, UpdateUserInput, User, UsersRepository } from './users.types.js';

interface UserRow extends QueryResultRow {
  id_usuario: number;
  nombre: string;
  apellido: string | null;
  correo: string;
  telefono: string | null;
  direccion: string | null;
  tipo_usuario: UserRole;
}

const USER_COLUMNS = 'id_usuario, nombre, apellido, correo, telefono, direccion, tipo_usuario';

function mapUser(row: UserRow): User {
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

function rethrowEmailConflict(error: unknown): never {
  if (isUniqueViolation(error)) {
    throw new ConflictError('Este correo ya está registrado');
  }
  throw error;
}

export class PgUsersRepository implements UsersRepository {
  constructor(private readonly db: Queryable) {}

  async findAll() {
    const result = await this.db.query<UserRow>(
      `SELECT ${USER_COLUMNS} FROM usuarios ORDER BY id_usuario ASC`,
    );
    return result.rows.map(mapUser);
  }

  async findById(idUsuario: number) {
    const result = await this.db.query<UserRow>(
      `SELECT ${USER_COLUMNS} FROM usuarios WHERE id_usuario = $1 LIMIT 1`,
      [idUsuario],
    );
    const row = result.rows[0];
    return row ? mapUser(row) : null;
  }

  async create(input: CreateUserRecord) {
    try {
      const result = await this.db.query<UserRow>(
        `INSERT INTO usuarios
          (nombre, apellido, correo, telefono, direccion, tipo_usuario, password_hash)
         VALUES ($1, $2, $3, $4, $5, $6, $7)
         RETURNING ${USER_COLUMNS}`,
        [
          input.nombre,
          input.apellido,
          input.correo,
          input.telefono,
          input.direccion,
          input.tipo_usuario,
          input.passwordHash,
        ],
      );
      const row = result.rows[0];
      if (!row) throw new Error('No se pudo crear el usuario');
      return mapUser(row);
    } catch (error) {
      return rethrowEmailConflict(error);
    }
  }

  async update(idUsuario: number, input: UpdateUserInput) {
    try {
      const result = await this.db.query<UserRow>(
        `UPDATE usuarios
         SET nombre = $1, apellido = $2, correo = $3, telefono = $4,
             direccion = $5, tipo_usuario = $6
         WHERE id_usuario = $7
         RETURNING ${USER_COLUMNS}`,
        [
          input.nombre,
          input.apellido,
          input.correo,
          input.telefono,
          input.direccion,
          input.tipo_usuario,
          idUsuario,
        ],
      );
      const row = result.rows[0];
      return row ? mapUser(row) : null;
    } catch (error) {
      return rethrowEmailConflict(error);
    }
  }

  async delete(idUsuario: number) {
    const result = await this.db.query<{ id_usuario: number }>(
      'DELETE FROM usuarios WHERE id_usuario = $1 RETURNING id_usuario',
      [idUsuario],
    );
    return result.rows.length > 0;
  }
}
