import { z } from 'zod';

export const supplierSchema = z
  .object({
    nombre: z.string().trim().min(1).max(120),
    correo: z.string().trim().toLowerCase().email().max(150),
    telefono: z.string().trim().min(1).max(30),
  })
  .strict();
