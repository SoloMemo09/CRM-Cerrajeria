import type { QueryResultRow } from 'pg';
import type { Queryable } from '../../shared/db/database.js';
import { isForeignKeyViolation } from '../../shared/db/pg-errors.js';
import { BadRequestError, ConflictError } from '../../shared/errors/app-error.js';
import type { Product, ProductInput, ProductRepository } from './products.types.js';

interface ProductRow extends QueryResultRow {
  id_producto: number;
  nombre: string;
  descripcion: string;
  precio: string | number;
  cantidad_stock: number;
  id_categoria: number;
  id_proveedor: number;
  categoria: string;
  proveedor: string;
}

const PRODUCT_SELECT = `
  SELECT p.id_producto, p.nombre, p.descripcion, p.precio, p.cantidad_stock,
         p.id_categoria, p.id_proveedor,
         c.nombre AS categoria, pr.nombre AS proveedor
  FROM productos p
  JOIN categorias c ON c.id_categoria = p.id_categoria
  JOIN proveedores pr ON pr.id_proveedor = p.id_proveedor
`;

function mapProduct(row: ProductRow): Product {
  return {
    id_producto: Number(row.id_producto),
    nombre: row.nombre,
    descripcion: row.descripcion,
    precio: Number(row.precio),
    cantidad_stock: Number(row.cantidad_stock),
    id_categoria: Number(row.id_categoria),
    id_proveedor: Number(row.id_proveedor),
    categoria: row.categoria,
    proveedor: row.proveedor,
  };
}

function rethrowProductWriteError(error: unknown): never {
  if (isForeignKeyViolation(error)) {
    throw new BadRequestError('Categoría o proveedor no encontrado');
  }
  throw error;
}

export class PgProductRepository implements ProductRepository {
  constructor(private readonly db: Queryable) {}

  async findAll() {
    const result = await this.db.query<ProductRow>(`${PRODUCT_SELECT} ORDER BY p.id_producto ASC`);
    return result.rows.map(mapProduct);
  }

  async findById(idProducto: number) {
    return this.findByIdWith(this.db, idProducto);
  }

  private async findByIdWith(db: Queryable, idProducto: number) {
    const result = await db.query<ProductRow>(
      `${PRODUCT_SELECT} WHERE p.id_producto = $1 LIMIT 1`,
      [idProducto],
    );
    const row = result.rows[0];
    return row ? mapProduct(row) : null;
  }

  async create(input: ProductInput) {
    try {
      const result = await this.db.query<{ id_producto: number }>(
        `INSERT INTO productos
          (nombre, descripcion, precio, cantidad_stock, id_categoria, id_proveedor)
         VALUES ($1, $2, $3, $4, $5, $6)
         RETURNING id_producto`,
        [
          input.nombre,
          input.descripcion,
          input.precio,
          input.cantidad_stock,
          input.id_categoria,
          input.id_proveedor,
        ],
      );
      const id = Number(result.rows[0]?.id_producto);
      const product = await this.findByIdWith(this.db, id);
      if (!product) throw new Error('No se pudo crear el producto');
      return product;
    } catch (error) {
      return rethrowProductWriteError(error);
    }
  }

  async update(idProducto: number, input: ProductInput) {
    try {
      const result = await this.db.query<{ id_producto: number }>(
        `UPDATE productos
         SET nombre = $1, descripcion = $2, precio = $3, cantidad_stock = $4,
             id_categoria = $5, id_proveedor = $6
         WHERE id_producto = $7
         RETURNING id_producto`,
        [
          input.nombre,
          input.descripcion,
          input.precio,
          input.cantidad_stock,
          input.id_categoria,
          input.id_proveedor,
          idProducto,
        ],
      );
      if (result.rows.length === 0) return null;
      return this.findByIdWith(this.db, idProducto);
    } catch (error) {
      return rethrowProductWriteError(error);
    }
  }

  async delete(idProducto: number) {
    try {
      const result = await this.db.query<{ id_producto: number }>(
        'DELETE FROM productos WHERE id_producto = $1 RETURNING id_producto',
        [idProducto],
      );
      return result.rows.length > 0;
    } catch (error) {
      if (isForeignKeyViolation(error)) {
        throw new ConflictError('No se puede eliminar un producto asociado a pedidos');
      }
      throw error;
    }
  }
}
