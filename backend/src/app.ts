import cors from 'cors';
import express, { type ErrorRequestHandler } from 'express';
import { z, ZodError } from 'zod';
import { logger } from './logger.js';
import { createTaskSchema, updateTaskSchema, type TaskRepository } from './tasks.js';

export function createApp(repository: TaskRepository, ready: () => Promise<void>, origin: string) {
  const app = express();
  app.disable('x-powered-by');
  app.use(cors({ origin }));
  app.use(express.json({ limit: '32kb' }));
  app.use((req, res, next) => {
    const start = Date.now();
    res.on('finish', () => logger.info({ method: req.method, path: req.path, status: res.statusCode, durationMs: Date.now() - start }, 'request'));
    next();
  });

  const route = (handler: express.RequestHandler): express.RequestHandler => (req, res, next) => {
    Promise.resolve(handler(req, res, next)).catch(next);
  };
  const id = (value: string) => z.string().uuid().parse(value);

  app.get('/health', (_req, res) => res.json({ status: 'ok' }));
  app.get('/ready', route(async (_req, res) => {
    await ready();
    res.json({ status: 'ready', database: 'connected' });
  }));
  app.get('/api/tasks', route(async (_req, res) => res.json(await repository.list())));
  app.get('/api/tasks/:id', route(async (req, res) => {
    const task = await repository.get(id(req.params.id));
    if (!task) return void res.status(404).json({ error: 'Task not found' });
    res.json(task);
  }));
  app.post('/api/tasks', route(async (req, res) => {
    const task = await repository.create(createTaskSchema.parse(req.body));
    res.status(201).json(task);
  }));
  app.patch('/api/tasks/:id', route(async (req, res) => {
    const task = await repository.update(id(req.params.id), updateTaskSchema.parse(req.body));
    if (!task) return void res.status(404).json({ error: 'Task not found' });
    res.json(task);
  }));
  app.delete('/api/tasks/:id', route(async (req, res) => {
    const deleted = await repository.delete(id(req.params.id));
    if (!deleted) return void res.status(404).json({ error: 'Task not found' });
    res.status(204).end();
  }));
  app.use((_req, res) => res.status(404).json({ error: 'Route not found' }));
  const errorHandler: ErrorRequestHandler = (error: unknown, _req, res, _next) => {
    if (error instanceof ZodError) return void res.status(400).json({ error: 'Invalid request', details: error.flatten() });
    if (error instanceof SyntaxError && 'body' in error) return void res.status(400).json({ error: 'Invalid JSON' });
    logger.error({ err: error }, 'request failed');
    res.status(503).json({ error: 'Service unavailable' });
  };
  app.use(errorHandler);
  return app;
}
