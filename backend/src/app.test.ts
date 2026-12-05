import { randomUUID } from 'node:crypto';
import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { createApp } from './app.js';
import { createTaskSchema, type Task, type TaskInput, type TaskRepository } from './tasks.js';

function repository(): TaskRepository {
  const tasks = new Map<string, Task>();
  return {
    list: async () => [...tasks.values()],
    get: async id => tasks.get(id) ?? null,
    create: async input => {
      const now = new Date().toISOString();
      const task = { ...input, id: randomUUID(), created_at: now, updated_at: now };
      tasks.set(task.id, task);
      return task;
    },
    update: async (id, input) => {
      const old = tasks.get(id);
      if (!old) return null;
      const task = { ...old, ...input, updated_at: new Date().toISOString() };
      tasks.set(id, task);
      return task;
    },
    delete: async id => tasks.delete(id),
  };
}

describe('task API', () => {
  it('creates, lists, reads, updates, and deletes a task', async () => {
    const app = createApp(repository(), async () => {}, 'http://localhost:5173');
    const created = await request(app).post('/api/tasks').send({ title: '  Write tests  ' }).expect(201);
    const id: string = created.body.id;
    expect(created.body).toMatchObject({ title: 'Write tests', description: '', status: 'todo' });
    expect((await request(app).get('/api/tasks').expect(200)).body).toHaveLength(1);
    expect((await request(app).get(`/api/tasks/${id}`).expect(200)).body.id).toBe(id);
    expect((await request(app).patch(`/api/tasks/${id}`).send({ status: 'done' }).expect(200)).body.status).toBe('done');
    await request(app).delete(`/api/tasks/${id}`).expect(204);
    await request(app).get(`/api/tasks/${id}`).expect(404);
  });

  it('rejects invalid input and reports readiness separately from liveness', async () => {
    const app = createApp(repository(), async () => { throw Error('db unavailable'); }, 'http://localhost:5173');
    await request(app).post('/api/tasks').send({ title: '' }).expect(400);
    await request(app).post('/api/tasks').send({ title: 'ok', status: 'unknown' }).expect(400);
    await request(app).patch(`/api/tasks/${randomUUID()}`).send({}).expect(400);
    await request(app).get('/api/tasks/invalid').expect(400);
    await request(app).get('/health').expect(200, { status: 'ok' });
    await request(app).get('/ready').expect(503);
  });
});

describe('task validation', () => {
  it('trims titles and supplies defaults', () => {
    const input: TaskInput = createTaskSchema.parse({ title: '  Example  ' });
    expect(input).toEqual({ title: 'Example', description: '', status: 'todo' });
  });
});
