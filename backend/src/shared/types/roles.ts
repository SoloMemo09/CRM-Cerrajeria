export const ROLES = ['Administrador', 'Empleado', 'Ventas', 'Proveedor', 'Cliente'] as const;

export type UserRole = (typeof ROLES)[number];

export function isUserRole(value: unknown): value is UserRole {
  return typeof value === 'string' && (ROLES as readonly string[]).includes(value);
}
