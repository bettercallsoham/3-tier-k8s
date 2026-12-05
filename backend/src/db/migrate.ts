import { readFile } from 'node:fs/promises';
import { setTimeout as delay } from 'node:timers/promises';
import { fileURLToPath } from 'node:url';
import type { PoolClient } from 'pg';
import { createPool } from './pool.js';

const pool = createPool();
async function connectWithRetry(): Promise<PoolClient> {
  for (let attempt = 1; attempt <= 30; attempt++) {
    try { return await pool.connect(); }
    catch (error) {
      const code = (error as NodeJS.ErrnoException).code;
      if (!['EAI_AGAIN', 'ENOTFOUND', 'ECONNREFUSED', 'ETIMEDOUT', '57P03'].includes(code ?? '') || attempt === 30) {
        await pool.end();
        throw error;
      }
      process.stderr.write(`Database unavailable (${code}); migration connection retry ${attempt}/30\n`);
      await delay(2000);
    }
  }
  throw new Error('Database connection attempts exhausted');
}

const client = await connectWithRetry();
try {
  await client.query('BEGIN');
  await client.query('SELECT pg_advisory_xact_lock(780001)');
  await client.query('CREATE TABLE IF NOT EXISTS schema_migrations (version text PRIMARY KEY, applied_at timestamptz NOT NULL DEFAULT now())');
  const version = '001_create_tasks';
  const existing = await client.query('SELECT 1 FROM schema_migrations WHERE version = $1', [version]);
  if (existing.rowCount === 0) {
    const sql = await readFile(fileURLToPath(new URL('../../../database/migrations/001_create_tasks.sql', import.meta.url)), 'utf8');
    await client.query(sql);
    await client.query('INSERT INTO schema_migrations (version) VALUES ($1)', [version]);
    process.stdout.write(`Applied ${version}\n`);
  } else process.stdout.write('Database is up to date\n');
  await client.query('COMMIT');
} catch (error) {
  await client.query('ROLLBACK');
  throw error;
} finally {
  client.release();
  await pool.end();
}
