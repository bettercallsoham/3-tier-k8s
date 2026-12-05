import pg from 'pg';
import { getConfig } from '../config.js';
import { logger } from '../logger.js';

export function createPool() {
  const config = getConfig();
  const pool = new pg.Pool({
    ...(config.DATABASE_URL
      ? { connectionString: config.DATABASE_URL }
      : { host: config.PGHOST, port: config.PGPORT, user: config.PGUSER, password: config.PGPASSWORD, database: config.PGDATABASE }),
    connectionTimeoutMillis: 5000,
  });
  pool.on('error', error => logger.error({ err: error }, 'idle PostgreSQL connection failed'));
  return pool;
}
