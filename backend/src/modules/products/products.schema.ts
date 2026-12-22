import { z } from 'zod';

export const productSchema = z
  .object({
    nombre: z.string().trim().min(1).max(120),
    descripcion: z.string().trim().min(1).max(2000),
    precio: z.number().min(0).max(99999999.99),
    cantidad_stock: z.number().int().min(0).max(2147483647),
    id_categoria: z.number().int().positive(),
    id_proveedor: z.number().int().positive(),
  })
  .strict();
