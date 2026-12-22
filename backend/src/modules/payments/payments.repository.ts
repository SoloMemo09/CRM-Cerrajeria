import type { QueryResultRow } from 'pg';
import type { Queryable } from '../../shared/db/database.js';
import { isUniqueViolation } from '../../shared/db/pg-errors.js';
import { ConflictError } from '../../shared/errors/app-error.js';
import type {
  CreatePaymentRecord,
  Payment,
  PaymentMethod,
  PaymentOrder,
  PaymentsRepository,
} from './payments.types.js';

interface OrderRow extends QueryResultRow {
  id_pedido: number;
  id_usuario: number;
  total: string | number;
}

interface PaymentRow extends QueryResultRow {
  id_pago: number;
  id_pedido: number;
  id_usuario: number;
  metodo_pago: PaymentMethod;
  referencia: string | null;
  monto: string | number;
}

function mapPayment(row: PaymentRow): Payment {
  return {
    id_pago: Number(row.id_pago),
    id_pedido: Number(row.id_pedido),
    id_usuario: Number(row.id_usuario),
    metodo_pago: row.metodo_pago,
    referencia: row.referencia,
    monto: Number(row.monto),
  };
}

export class PgPaymentsRepository implements PaymentsRepository {
  constructor(private readonly db: Queryable) {}

  async findOrderById(idPedido: number): Promise<PaymentOrder | null> {
    const result = await this.db.query<OrderRow>(
      'SELECT id_pedido, id_usuario, total FROM pedidos WHERE id_pedido = $1 LIMIT 1',
      [idPedido],
    );
    const row = result.rows[0];
    if (!row) return null;
    return {
      id_pedido: Number(row.id_pedido),
      id_usuario: Number(row.id_usuario),
      total: Number(row.total),
    };
  }

  async createPayment(input: CreatePaymentRecord): Promise<Payment> {
    try {
      const result = await this.db.query<PaymentRow>(
        `INSERT INTO pagos
          (id_pedido, id_usuario, metodo_pago, referencia, monto)
         VALUES ($1, $2, $3, $4, $5)
         RETURNING id_pago, id_pedido, id_usuario, metodo_pago, referencia, monto`,
        [input.idPedido, input.idUsuario, input.metodoPago, input.referencia, input.monto],
      );
      const row = result.rows[0];
      if (!row) throw new Error('No se pudo registrar el pago');
      return mapPayment(row);
    } catch (error) {
      if (isUniqueViolation(error)) {
        throw new ConflictError('El pedido ya tiene un pago registrado');
      }
      throw error;
    }
  }
}
