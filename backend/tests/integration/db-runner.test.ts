import { newDb } from 'pg-mem';
import { describe, expect, it } from 'vitest';
import { createPgDatabase } from '../../src/shared/db/database.js';
import {
  parseDatabaseCommand,
  runDatabaseCommand,
  runMigrations,
  runSeeds,
} from '../../src/shared/db/migrator.js';

function createEmptyDatabase() {
  const memory = newDb({ autoCreateForeignKeyIndices: true });
  const { Pool } = memory.adapters.createPg();
  const pool = new Pool();
  return { database: createPgDatabase(pool), pool };
}

describe('runner de base de datos', () => {
  it('aplica las migraciones una sola vez y deja registro', async () => {
    const { database, pool } = createEmptyDatabase();

    const first = await runMigrations(database);
    const second = await runMigrations(database);

    expect(first.applied).toContain('001_init.sql');
    expect(first.skipped).toEqual([]);
    expect(second.applied).toEqual([]);
    expect(second.skipped).toContain('001_init.sql');

    const tables = await pool.query(
      "SELECT table_name FROM information_schema.tables WHERE table_schema = 'public' AND table_name IN ('usuarios', 'pedidos', 'pagos', 'schema_migrations')",
    );
    expect(tables.rows.length).toBe(4);
  });

  it('aplica el seed una sola vez tras migrar', async () => {
    const { database, pool } = createEmptyDatabase();

    await runMigrations(database);
    const first = await runSeeds(database);
    const second = await runSeeds(database);

    expect(first.applied).toContain('001_catalog.sql');
    expect(second.applied).toEqual([]);
    expect(second.skipped).toContain('001_catalog.sql');

    const categorias = await pool.query('SELECT COUNT(*)::int AS total FROM categorias');
    const productos = await pool.query('SELECT COUNT(*)::int AS total FROM productos');
    const usuarios = await pool.query('SELECT COUNT(*)::int AS total FROM usuarios');
    expect(categorias.rows[0].total).toBe(9);
    expect(productos.rows[0].total).toBe(5);
    expect(usuarios.rows[0].total).toBe(0);
  });

  it('ejecuta los comandos migrate y seed en orden', async () => {
    const { database, pool } = createEmptyDatabase();

    const migrations = await runDatabaseCommand('migrate', database);
    const seeds = await runDatabaseCommand('seed', database);
    const productos = await pool.query('SELECT COUNT(*)::int AS total FROM productos');

    expect(migrations.applied).toContain('001_init.sql');
    expect(seeds.applied).toContain('001_catalog.sql');
    expect(productos.rows[0].total).toBe(5);
  });

  it('rechaza un comando desconocido o vacío', () => {
    expect(() => parseDatabaseCommand(undefined)).toThrow(/migrate.*seed/);
    expect(() => parseDatabaseCommand('reset')).toThrow(/migrate.*seed/);
    expect(parseDatabaseCommand('migrate')).toBe('migrate');
    expect(parseDatabaseCommand('seed')).toBe('seed');
  });
});
