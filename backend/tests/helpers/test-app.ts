import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { newDb } from 'pg-mem';
import request from 'supertest';
import { createApp } from '../../src/app.js';
import { createPgDatabase } from '../../src/shared/db/database.js';
import type { UserRole } from '../../src/shared/types/roles.js';

const backendDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
export const migrationsDir = path.join(backendDir, 'db/migrations');
export const seedsDir = path.join(backendDir, 'db/seeds');

export function readSqlDirectory(directory: string): string[] {
  return readdirSync(directory)
    .filter((file) => file.endsWith('.sql'))
    .sort()
    .map((file) => readFileSync(path.join(directory, file), 'utf8'));
}

export async function createTestContext() {
  const memory = newDb({ autoCreateForeignKeyIndices: true });
  const { Pool } = memory.adapters.createPg();
  const pool = new Pool();

  for (const sql of readSqlDirectory(migrationsDir)) {
    await pool.query(sql);
  }

  const database = createPgDatabase(pool);
  const app = createApp({ database });

  return { app, pool, memory, database };
}

export type TestContext = Awaited<ReturnType<typeof createTestContext>>;

let emailCounter = 0;

export function uniqueEmail(prefix = 'usuario'): string {
  emailCounter += 1;
  return `${prefix}${emailCounter}@example.com`;
}

export interface TestUser {
  correo: string;
  contrasena: string;
  usuario: {
    id_usuario: number;
    nombre: string;
    correo: string;
    tipo_usuario: string;
  };
  accessToken: string;
  refreshToken: string;
}

export interface TestCatalog {
  categoriaId: number;
  proveedorId: number;
  productoId: number;
}

export async function registerUser(
  context: TestContext,
  {
    nombre = 'Usuario Prueba',
    correo = uniqueEmail(),
    contrasena = 'ClaveSegura123!',
  }: { nombre?: string; correo?: string; contrasena?: string } = {},
) {
  return request(context.app).post('/api/registro').send({ nombre, correo, contrasena });
}

export async function loginUser(
  context: TestContext,
  { correo, contrasena = 'ClaveSegura123!' }: { correo: string; contrasena?: string },
) {
  return request(context.app).post('/api/login').send({ correo, contrasena });
}

export async function createUserWithRole(
  context: TestContext,
  role: UserRole,
  email = uniqueEmail(role.toLowerCase()),
): Promise<TestUser> {
  const registro = await registerUser(context, {
    nombre: `Usuario ${role}`,
    correo: email,
  });
  if (registro.status !== 201) {
    throw new Error(`No se pudo registrar el usuario de prueba: ${registro.status}`);
  }

  await context.pool.query('UPDATE usuarios SET tipo_usuario = $1 WHERE correo = $2', [
    role,
    email,
  ]);
  const login = await loginUser(context, { correo: email });
  if (login.status !== 200) {
    throw new Error(`No se pudo iniciar sesión el usuario de prueba: ${login.status}`);
  }

  return {
    correo: email,
    contrasena: 'ClaveSegura123!',
    usuario: login.body.usuario,
    accessToken: login.body.tokens.accessToken,
    refreshToken: login.body.tokens.refreshToken,
  };
}

export function authHeader(user: { accessToken: string }): { Authorization: string } {
  return { Authorization: `Bearer ${user.accessToken}` };
}

export async function createCatalog(context: TestContext, admin: TestUser): Promise<TestCatalog> {
  const categoria = await request(context.app)
    .post('/api/categorias')
    .set(authHeader(admin))
    .send({ nombre: 'Categoría Prueba' });
  const proveedor = await request(context.app)
    .post('/api/proveedores')
    .set(authHeader(admin))
    .send({ nombre: 'Proveedor Prueba', correo: 'proveedor@example.com', telefono: '9990001122' });
  const producto = await request(context.app).post('/api/productos').set(authHeader(admin)).send({
    nombre: 'Chip de prueba',
    descripcion: 'Chip para pruebas de integración',
    precio: 10.5,
    cantidad_stock: 5,
    id_categoria: categoria.body.id_categoria,
    id_proveedor: proveedor.body.id_proveedor,
  });

  return {
    categoriaId: categoria.body.id_categoria,
    proveedorId: proveedor.body.id_proveedor,
    productoId: producto.body.id_producto,
  };
}
