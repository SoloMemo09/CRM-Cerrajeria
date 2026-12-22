import type { QueryResultRow } from 'pg';
import type { Database, Queryable } from '../../shared/db/database.js';
import type {
  CreateOrderDetailRecord,
  OrderHistoryItem,
  OrdersRepository,
  SaleProduct,
  SaleTransaction,
} from './orders.types.js';

interface SaleProductRow extends QueryResultRow {
  id_producto: number;
  nombre: string;
  precio: string | number;
  cantidad_stock: number;
}

interface HistoryRow extends QueryResultRow {
  id_pedido: number;
  fecha_pedido: Date | string;
  estado_pedido: string;
  total: string | number;
  nombre_usuario?: string;
  id_envio: number | null;
  direccion_envio: string | null;
  estado_envio: string | null;
}

class PgSaleTransaction {
  constructor(private readonly client: Queryable) {}

  async findProductsByIds(ids: number[]): Promise<SaleProduct[]> {
    if (ids.length === 0) return [];
    const placeholders = ids.map((_, index) => `$${index + 1}`).join(', ');
    const result = await this.client.query<SaleProductRow>(
      `SELECT id_producto, nombre, precio, cantidad_stock
       FROM productos WHERE id_producto IN (${placeholders})`,
      ids,
    );
    return result.rows.map((row) => ({
      id_producto: Number(row.id_producto),
      nombre: row.nombre,
      precio: Number(row.precio),
      cantidad_stock: Number(row.cantidad_stock),
    }));
  }

  async decrementStock(
    idProducto: number,
    cantidad: number,
    stockEsperado: number,
  ): Promise<boolean> {
    const nuevoStock = stockEsperado - cantidad;
    const result = await this.client.query<{ id_producto: number }>(
      `UPDATE productos
       SET cantidad_stock = $1
       WHERE id_producto = $2 AND cantidad_stock = $3
       RETURNING id_producto`,
      [nuevoStock, idProducto, stockEsperado],
    );
    return result.rows.length > 0;
  }

  async createOrder(idUsuario: number, total: number): Promise<number> {
    const result = await this.client.query<{ id_pedido: number }>(
      `INSERT INTO pedidos (id_usuario, total)
       VALUES ($1, $2)
       RETURNING id_pedido`,
      [idUsuario, total],
    );
    const row = result.rows[0];
    if (!row) throw new Error('No se pudo crear el pedido');
    return Number(row.id_pedido);
  }

  async createOrderDetail(idPedido: number, detail: CreateOrderDetailRecord): Promise<void> {
    await this.client.query(
      `INSERT INTO detalles_pedido
        (id_pedido, id_producto, cantidad, precio_unitario, subtotal)
       VALUES ($1, $2, $3, $4, $5)`,
      [idPedido, detail.idProducto, detail.cantidad, detail.precioUnitario, detail.subtotal],
    );
  }

  async createShipment(idPedido: number, direccionEnvio: string): Promise<void> {
    await this.client.query(
      `INSERT INTO envios (id_pedido, direccion_envio)
       VALUES ($1, $2)`,
      [idPedido, direccionEnvio],
    );
  }
}

function mapHistoryItem(row: HistoryRow): OrderHistoryItem {
  return {
    id_pedido: Number(row.id_pedido),
    fecha_pedido: row.fecha_pedido,
    estado_pedido: row.estado_pedido,
    total: Number(row.total),
    ...(row.nombre_usuario === undefined ? {} : { nombre_usuario: row.nombre_usuario }),
    id_envio: row.id_envio === null ? null : Number(row.id_envio),
    direccion_envio: row.direccion_envio,
    estado_envio: row.estado_envio,
  };
}

export class PgOrdersRepository implements OrdersRepository {
  constructor(private readonly db: Database) {}

  transaction<T>(callback: (tx: SaleTransaction) => Promise<T>): Promise<T> {
    return this.db.transaction(async (client) => {
      const tx: SaleTransaction = new PgSaleTransaction(client);
      return callback(tx);
    });
  }

  async findHistory(idUsuario?: number): Promise<OrderHistoryItem[]> {
    const params: unknown[] = [];
    let where = '';
    if (idUsuario !== undefined) {
      params.push(idUsuario);
      where = `WHERE p.id_usuario = $${params.length}`;
    }

    const result = await this.db.query<HistoryRow>(
      `SELECT p.id_pedido, p.fecha_pedido, p.estado_pedido, p.total,
              u.nombre AS nombre_usuario,
              e.id_envio, e.direccion_envio, e.estado_envio
       FROM pedidos p
       JOIN usuarios u ON u.id_usuario = p.id_usuario
       LEFT JOIN envios e ON e.id_pedido = p.id_pedido
       ${where}
       ORDER BY p.id_pedido DESC`,
      params,
    );
    return result.rows.map(mapHistoryItem);
  }

  async findLastOrderByUser(idUsuario: number): Promise<{ id_pedido: number } | null> {
    const result = await this.db.query<{ id_pedido: number }>(
      `SELECT id_pedido FROM pedidos
       WHERE id_usuario = $1
       ORDER BY id_pedido DESC LIMIT 1`,
      [idUsuario],
    );
    const row = result.rows[0];
    return row ? { id_pedido: Number(row.id_pedido) } : null;
  }
}
