import { z } from 'zod';

const cartItemSchema = z.object({
  id_producto: z.number().int().positive(),
  cantidad: z.number().int().positive().max(10000),
});

export const createSaleSchema = z
  .object({
    direccion_envio: z.string().trim().min(1).max(255),
    carrito: z.array(cartItemSchema).min(1).max(100),
  })
  .superRefine((data, ctx) => {
    const ids = new Set<number>();
    data.carrito.forEach((item, index) => {
      if (ids.has(item.id_producto)) {
        ctx.addIssue({
          code: 'custom',
          path: ['carrito', index, 'id_producto'],
          message: 'No se permiten productos duplicados en el carrito',
        });
      }
      ids.add(item.id_producto);
    });
  });
