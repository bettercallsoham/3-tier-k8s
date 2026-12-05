import { getConfig } from './config.js';
import { createPool } from './db/pool.js';
import { createApp } from './app.js';
import { logger } from './logger.js';
import { PostgresTaskRepository } from './tasks.js';

const config = getConfig();
const pool = createPool();
const app = createApp(new PostgresTaskRepository(pool), async () => {
  await pool.query('SELECT 1');
}, config.FRONTEND_ORIGIN);
const server = app.listen(config.PORT, () => logger.info({ port: config.PORT }, 'API listening'));

async function shutdown() {
  server.close();
  await pool.end();
}
process.once('SIGINT', () => { void shutdown(); });
process.once('SIGTERM', () => { void shutdown(); });
