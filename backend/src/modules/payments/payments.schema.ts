import { z } from 'zod';
import { PAYMENT_METHODS } from './payments.types.js';

export const createPaymentSchema = z
  .object({
    id_pedido: z.number().int().positive(),
    metodo_pago: z.enum(PAYMENT_METHODS),
    referencia: z.string().trim().max(100).optional(),
  })
  .strict();
