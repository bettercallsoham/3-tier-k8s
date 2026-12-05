import 'dotenv/config';
import pg from 'pg';
import request from 'supertest';
import { afterAll, describe, expect, it } from 'vitest';
import { createApp } from './app.js';
import { PostgresTaskRepository } from './tasks.js';

const databaseUrl = process.env.DATABASE_URL;
const pool = databaseUrl ? new pg.Pool({ connectionString: databaseUrl }) : null;
afterAll(async () => { await pool?.end(); });

describe.skipIf(!pool)('PostgreSQL integration', () => {
  it('checks readiness and persists CRUD changes through a fresh pool', async () => {
    const repository = new PostgresTaskRepository(pool!);
    const app = createApp(repository, async () => { await pool!.query('SELECT 1'); }, 'http://localhost:5173');
    await request(app).get('/health').expect(200);
    await request(app).get('/ready').expect(200);
    const created = await request(app).post('/api/tasks').send({ title: 'Database verification' }).expect(201);
    const id: string = created.body.id;
    try {
      const secondPool = new pg.Pool({ connectionString: databaseUrl });
      try {
        const row = await secondPool.query('SELECT title FROM tasks WHERE id = $1', [id]);
        expect(row.rows[0].title).toBe('Database verification');
      } finally { await secondPool.end(); }
      await request(app).patch(`/api/tasks/${id}`).send({ status: 'done' }).expect(200);
      expect((await repository.get(id))?.status).toBe('done');
      await request(app).delete(`/api/tasks/${id}`).expect(204);
      expect(await repository.get(id)).toBeNull();
    } finally {
      await pool!.query('DELETE FROM tasks WHERE id = $1', [id]);
    }
  });
});
