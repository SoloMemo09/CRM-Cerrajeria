import type { Database, Queryable } from '../../shared/db/database.js';
import type {
  ShipmentStatus,
  ShipmentsRepository,
  UpdateShipmentResult,
} from './shipments.types.js';

interface ShipmentRow {
  id_envio: number;
  id_pedido: number;
  estado_envio: ShipmentStatus;
}

export class PgShipmentsRepository implements ShipmentsRepository {
  constructor(private readonly db: Database) {}

  updateStatus(idEnvio: number, estadoEnvio: ShipmentStatus): Promise<UpdateShipmentResult | null> {
    return this.db.transaction(async (client: Queryable) => {
      const updated = await client.query<ShipmentRow>(
        `UPDATE envios
         SET estado_envio = $1
         WHERE id_envio = $2
         RETURNING id_envio, id_pedido, estado_envio`,
        [estadoEnvio, idEnvio],
      );
      const row = updated.rows[0];
      if (!row) return null;

      const result: UpdateShipmentResult = {
        id_envio: Number(row.id_envio),
        id_pedido: Number(row.id_pedido),
        estado_envio: row.estado_envio,
      };
      await client.query('UPDATE pedidos SET estado_pedido = $1 WHERE id_pedido = $2', [
        estadoEnvio,
        result.id_pedido,
      ]);
      return result;
    });
  }
}
