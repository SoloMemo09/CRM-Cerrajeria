import { Pool } from 'pg';
import { env } from '../config/env.js';
import { createPgDatabase } from '../shared/db/database.js';
import { parseDatabaseCommand, runDatabaseCommand } from '../shared/db/migrator.js';

async function main(): Promise<void> {
  const command = parseDatabaseCommand(process.argv[2]);
  if (!env.DATABASE_URL) {
    throw new Error('Configura DATABASE_URL en backend/.env antes de ejecutar la base de datos');
  }

  const pool = new Pool({ connectionString: env.DATABASE_URL });
  try {
    const result = await runDatabaseCommand(command, createPgDatabase(pool));
    console.log(
      `Base de datos (${command}): ${result.applied.length} aplicados, ${result.skipped.length} omitidos`,
    );
    for (const file of result.applied) console.log(`  aplicado: ${file}`);
    for (const file of result.skipped) console.log(`  omitido: ${file}`);
  } finally {
    await pool.end();
  }
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
