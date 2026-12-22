import { z } from 'zod';
import { SHIPMENT_STATUSES } from './shipments.types.js';

export const updateShipmentSchema = z
  .object({
    estado_envio: z.enum(SHIPMENT_STATUSES),
  })
  .strict();
