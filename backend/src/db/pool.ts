import pg from 'pg';
import { getConfig } from '../config.js';

export function createPool() {
  const config = getConfig();
  return new pg.Pool(config.DATABASE_URL
    ? { connectionString: config.DATABASE_URL }
    : { host: config.PGHOST, port: config.PGPORT, user: config.PGUSER, password: config.PGPASSWORD, database: config.PGDATABASE });
}
