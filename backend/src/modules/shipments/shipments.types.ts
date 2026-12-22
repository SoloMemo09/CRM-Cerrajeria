export const SHIPMENT_STATUSES = ['Pendiente', 'Enviado', 'Entregado'] as const;

export type ShipmentStatus = (typeof SHIPMENT_STATUSES)[number];

export interface UpdateShipmentResult {
  id_envio: number;
  id_pedido: number;
  estado_envio: ShipmentStatus;
}

export interface ShipmentsRepository {
  updateStatus(idEnvio: number, estadoEnvio: ShipmentStatus): Promise<UpdateShipmentResult | null>;
}
