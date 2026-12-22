import { Pool, type QueryResult, type QueryResultRow } from 'pg';
import { ServiceUnavailableError } from '../errors/app-error.js';

export interface Queryable {
  query<T extends QueryResultRow = QueryResultRow>(
    text: string,
    params?: unknown[],
  ): Promise<QueryResult<T>>;
}

export interface Database extends Queryable {
  transaction<T>(callback: (client: Queryable) => Promise<T>): Promise<T>;
}

interface ClientLike {
  query<T extends QueryResultRow = QueryResultRow>(
    text: string,
    params?: unknown[],
  ): Promise<QueryResult<T>>;
  release(): void;
}

export interface PoolLike {
  query<T extends QueryResultRow = QueryResultRow>(
    text: string,
    params?: unknown[],
  ): Promise<QueryResult<T>>;
  connect(): Promise<ClientLike>;
}

class QueryableClient implements Queryable {
  constructor(private readonly client: ClientLike) {}

  query<T extends QueryResultRow = QueryResultRow>(
    text: string,
    params: unknown[] = [],
  ): Promise<QueryResult<T>> {
    return this.client.query<T>(text, params);
  }
}

class PgDatabase implements Database {
  constructor(private readonly pool: PoolLike) {}

  query<T extends QueryResultRow = QueryResultRow>(
    text: string,
    params: unknown[] = [],
  ): Promise<QueryResult<T>> {
    return this.pool.query<T>(text, params);
  }

  async transaction<T>(callback: (client: Queryable) => Promise<T>): Promise<T> {
    const connection = await this.pool.connect();
    try {
      await connection.query('BEGIN');
      const result = await callback(new QueryableClient(connection));
      await connection.query('COMMIT');
      return result;
    } catch (error) {
      try {
        await connection.query('ROLLBACK');
      } catch {
        // Si la conexión ya no está disponible se conserva el error original.
      }
      throw error;
    } finally {
      connection.release();
    }
  }
}

export function createPgDatabase(pool: PoolLike): Database {
  return new PgDatabase(pool);
}

export function createRuntimeDatabase(databaseUrl: string | undefined): Database {
  if (!databaseUrl) {
    const unavailable = (): Promise<never> =>
      Promise.reject(new ServiceUnavailableError('La base de datos no está configurada'));
    return { query: unavailable, transaction: unavailable };
  }

  const pool = new Pool({ connectionString: databaseUrl });
  return createPgDatabase(pool);
}
