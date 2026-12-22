import { z } from 'zod';

const correoSchema = z.string().trim().toLowerCase().email().max(150);

export const registerSchema = z
  .object({
    nombre: z.string().trim().min(1).max(100),
    correo: correoSchema,
    contrasena: z.string().min(8).max(72),
  })
  .strict();

export const loginSchema = z
  .object({
    correo: correoSchema,
    contrasena: z.string().min(1).max(72),
  })
  .strict();

export const refreshSchema = z.object({ refreshToken: z.string().min(1) }).strict();

export const logoutSchema = z.object({ refreshToken: z.string().min(1) }).strict();
