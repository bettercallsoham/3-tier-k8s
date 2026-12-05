import pg from 'pg';
import { getConfig } from '../config.js';

export function createPool() {
  return new pg.Pool({ connectionString: getConfig().DATABASE_URL });
}
