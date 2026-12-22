import { describe, expect, it } from 'vitest';
import { createTestContext, readSqlDirectory, seedsDir } from '../helpers/test-app.js';

describe('migraciones y seed SQL', () => {
  it('crea todas las tablas del dominio con sus columnas principales', async () => {
    const context = await createTestContext();

    for (const table of [
      'usuarios',
      'refresh_tokens',
      'categorias',
      'proveedores',
      'productos',
      'pedidos',
      'detalles_pedido',
      'envios',
      'pagos',
    ]) {
      const result = await context.pool.query(
        'SELECT column_name FROM information_schema.columns WHERE table_name = $1',
        [table],
      );
      expect(result.rows.length, `la tabla ${table} debe existir`).toBeGreaterThan(0);
    }
  });

  it('evita almacenar datos sensibles de tarjeta en pagos', async () => {
    const context = await createTestContext();
    const result = await context.pool.query(
      'SELECT column_name FROM information_schema.columns WHERE table_name = $1',
      ['pagos'],
    );
    const columns = result.rows.map((field: { column_name: string }) => field.column_name);

    expect(columns).toEqual(
      expect.arrayContaining([
        'id_pago',
        'id_pedido',
        'id_usuario',
        'metodo_pago',
        'referencia',
        'monto',
        'fecha_pago',
      ]),
    );
    expect(columns).not.toContain('tarjeta');
    expect(columns).not.toContain('cvv');
    expect(columns).not.toContain('fecha_vencimiento');
  });

  it('inserta el catálogo base sin credenciales en el seed', async () => {
    const context = await createTestContext();
    for (const sql of readSqlDirectory(seedsDir)) {
      await context.pool.query(sql);
    }

    const categorias = await context.pool.query('SELECT COUNT(*)::int AS total FROM categorias');
    const proveedores = await context.pool.query('SELECT COUNT(*)::int AS total FROM proveedores');
    const productos = await context.pool.query('SELECT COUNT(*)::int AS total FROM productos');
    const usuarios = await context.pool.query('SELECT COUNT(*)::int AS total FROM usuarios');

    expect(categorias.rows[0].total).toBeGreaterThan(0);
    expect(proveedores.rows[0].total).toBeGreaterThan(0);
    expect(productos.rows[0].total).toBeGreaterThan(0);
    expect(usuarios.rows[0].total).toBe(0);
  });

  it('es idempotente al aplicar el seed más de una vez', async () => {
    const context = await createTestContext();
    const seedSql = readSqlDirectory(seedsDir);
    for (const sql of seedSql) {
      await context.pool.query(sql);
    }

    const counts = async () => {
      const categorias = await context.pool.query('SELECT COUNT(*)::int AS total FROM categorias');
      const proveedores = await context.pool.query(
        'SELECT COUNT(*)::int AS total FROM proveedores',
      );
      const productos = await context.pool.query('SELECT COUNT(*)::int AS total FROM productos');
      return {
        categorias: categorias.rows[0].total,
        proveedores: proveedores.rows[0].total,
        productos: productos.rows[0].total,
      };
    };

    const before = await counts();
    for (const sql of seedSql) {
      await context.pool.query(sql);
    }
    expect(await counts()).toEqual(before);
  });
});
