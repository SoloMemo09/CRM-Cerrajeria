import { z } from 'zod';

export const userRoleSchema = z.enum([
  'Administrador',
  'Empleado',
  'Ventas',
  'Proveedor',
  'Cliente',
]);

const userFields = {
  nombre: z.string().trim().min(1).max(100),
  apellido: z.string().trim().min(1).max(100),
  correo: z.string().trim().toLowerCase().email().max(150),
  telefono: z.string().trim().min(1).max(30),
  direccion: z.string().trim().min(1).max(255),
  tipo_usuario: userRoleSchema,
};

export const createUserSchema = z
  .object({
    ...userFields,
    password: z.string().min(8).max(72),
  })
  .strict();

export const updateUserSchema = z.object(userFields).strict();
