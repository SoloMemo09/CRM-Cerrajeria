import type { QueryResultRow } from 'pg';
import type { Queryable } from '../../shared/db/database.js';
import { isForeignKeyViolation, isUniqueViolation } from '../../shared/db/pg-errors.js';
import { ConflictError } from '../../shared/errors/app-error.js';
import type { Supplier, SupplierInput, SupplierRepository } from './suppliers.types.js';

interface SupplierRow extends QueryResultRow {
  id_proveedor: number;
  nombre: string;
  correo: string;
  telefono: string;
}

function mapSupplier(row: SupplierRow): Supplier {
  return {
    id_proveedor: Number(row.id_proveedor),
    nombre: row.nombre,
    correo: row.correo,
    telefono: row.telefono,
  };
}

function rethrowSupplierError(error: unknown): never {
  if (isUniqueViolation(error)) {
    throw new ConflictError('Ya existe un proveedor con ese correo');
  }
  throw error;
}

export class PgSupplierRepository implements SupplierRepository {
  constructor(private readonly db: Queryable) {}

  async findAll() {
    const result = await this.db.query<SupplierRow>(
      'SELECT id_proveedor, nombre, correo, telefono FROM proveedores ORDER BY id_proveedor ASC',
    );
    return result.rows.map(mapSupplier);
  }

  async findById(idProveedor: number) {
    const result = await this.db.query<SupplierRow>(
      `SELECT id_proveedor, nombre, correo, telefono
       FROM proveedores WHERE id_proveedor = $1 LIMIT 1`,
      [idProveedor],
    );
    const row = result.rows[0];
    return row ? mapSupplier(row) : null;
  }

  async create(input: SupplierInput) {
    try {
      const result = await this.db.query<SupplierRow>(
        `INSERT INTO proveedores (nombre, correo, telefono)
         VALUES ($1, $2, $3)
         RETURNING id_proveedor, nombre, correo, telefono`,
        [input.nombre, input.correo, input.telefono],
      );
      const row = result.rows[0];
      if (!row) throw new Error('No se pudo crear el proveedor');
      return mapSupplier(row);
    } catch (error) {
      return rethrowSupplierError(error);
    }
  }

  async update(idProveedor: number, input: SupplierInput) {
    try {
      const result = await this.db.query<SupplierRow>(
        `UPDATE proveedores
         SET nombre = $1, correo = $2, telefono = $3
         WHERE id_proveedor = $4
         RETURNING id_proveedor, nombre, correo, telefono`,
        [input.nombre, input.correo, input.telefono, idProveedor],
      );
      const row = result.rows[0];
      return row ? mapSupplier(row) : null;
    } catch (error) {
      return rethrowSupplierError(error);
    }
  }

  async delete(idProveedor: number) {
    try {
      const result = await this.db.query<SupplierRow>(
        `DELETE FROM proveedores WHERE id_proveedor = $1
         RETURNING id_proveedor, nombre, correo, telefono`,
        [idProveedor],
      );
      return result.rows.length > 0;
    } catch (error) {
      if (isForeignKeyViolation(error)) {
        throw new ConflictError('No se puede eliminar un proveedor con productos asociados');
      }
      throw error;
    }
  }
}
