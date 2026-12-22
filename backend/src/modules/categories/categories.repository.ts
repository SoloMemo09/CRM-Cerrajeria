import type { QueryResultRow } from 'pg';
import type { Queryable } from '../../shared/db/database.js';
import { isForeignKeyViolation, isUniqueViolation } from '../../shared/db/pg-errors.js';
import { ConflictError } from '../../shared/errors/app-error.js';
import type { Category, CategoryRepository } from './categories.types.js';

interface CategoryRow extends QueryResultRow {
  id_categoria: number;
  nombre: string;
}

function mapCategory(row: CategoryRow): Category {
  return { id_categoria: Number(row.id_categoria), nombre: row.nombre };
}

function rethrowCategoryError(error: unknown): never {
  if (isUniqueViolation(error)) {
    throw new ConflictError('Ya existe una categoría con ese nombre');
  }
  throw error;
}

export class PgCategoryRepository implements CategoryRepository {
  constructor(private readonly db: Queryable) {}

  async findAll() {
    const result = await this.db.query<CategoryRow>(
      'SELECT id_categoria, nombre FROM categorias ORDER BY id_categoria ASC',
    );
    return result.rows.map(mapCategory);
  }

  async findById(idCategoria: number) {
    const result = await this.db.query<CategoryRow>(
      'SELECT id_categoria, nombre FROM categorias WHERE id_categoria = $1 LIMIT 1',
      [idCategoria],
    );
    const row = result.rows[0];
    return row ? mapCategory(row) : null;
  }

  async create(nombre: string) {
    try {
      const result = await this.db.query<CategoryRow>(
        'INSERT INTO categorias (nombre) VALUES ($1) RETURNING id_categoria, nombre',
        [nombre],
      );
      const row = result.rows[0];
      if (!row) throw new Error('No se pudo crear la categoría');
      return mapCategory(row);
    } catch (error) {
      return rethrowCategoryError(error);
    }
  }

  async update(idCategoria: number, nombre: string) {
    try {
      const result = await this.db.query<CategoryRow>(
        `UPDATE categorias SET nombre = $1
         WHERE id_categoria = $2
         RETURNING id_categoria, nombre`,
        [nombre, idCategoria],
      );
      const row = result.rows[0];
      return row ? mapCategory(row) : null;
    } catch (error) {
      return rethrowCategoryError(error);
    }
  }

  async delete(idCategoria: number) {
    try {
      const result = await this.db.query<CategoryRow>(
        'DELETE FROM categorias WHERE id_categoria = $1 RETURNING id_categoria, nombre',
        [idCategoria],
      );
      return result.rows.length > 0;
    } catch (error) {
      if (isForeignKeyViolation(error)) {
        throw new ConflictError('No se puede eliminar una categoría con productos asociados');
      }
      throw error;
    }
  }
}
