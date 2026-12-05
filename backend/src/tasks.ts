import { randomUUID } from 'node:crypto';
import type { Pool } from 'pg';
import { z } from 'zod';

export const statusSchema = z.enum(['todo', 'in_progress', 'done']);
export const createTaskSchema = z.object({
  title: z.string().trim().min(1).max(200),
  description: z.string().max(5000).default(''),
  status: statusSchema.default('todo'),
}).strict();
export const updateTaskSchema = createTaskSchema.partial().refine(
  value => Object.keys(value).length > 0,
  'At least one field is required',
);

export type TaskInput = z.infer<typeof createTaskSchema>;
export type Task = TaskInput & { id: string; created_at: string; updated_at: string };
export type TaskRepository = {
  list(): Promise<Task[]>;
  get(id: string): Promise<Task | null>;
  create(input: TaskInput): Promise<Task>;
  update(id: string, input: Partial<TaskInput>): Promise<Task | null>;
  delete(id: string): Promise<boolean>;
};

export class PostgresTaskRepository implements TaskRepository {
  constructor(private readonly pool: Pool) {}

  async list() {
    const result = await this.pool.query<Task>('SELECT * FROM tasks ORDER BY created_at DESC, id DESC');
    return result.rows;
  }

  async get(id: string) {
    const result = await this.pool.query<Task>('SELECT * FROM tasks WHERE id = $1', [id]);
    return result.rows[0] ?? null;
  }

  async create(input: TaskInput) {
    const result = await this.pool.query<Task>(
      'INSERT INTO tasks (id, title, description, status) VALUES ($1, $2, $3, $4) RETURNING *',
      [randomUUID(), input.title, input.description, input.status],
    );
    return result.rows[0];
  }

  async update(id: string, input: Partial<TaskInput>) {
    const result = await this.pool.query<Task>(
      `UPDATE tasks SET title = COALESCE($2, title), description = COALESCE($3, description),
       status = COALESCE($4, status), updated_at = now() WHERE id = $1 RETURNING *`,
      [id, input.title ?? null, input.description ?? null, input.status ?? null],
    );
    return result.rows[0] ?? null;
  }

  async delete(id: string) {
    const result = await this.pool.query('DELETE FROM tasks WHERE id = $1', [id]);
    return (result.rowCount ?? 0) > 0;
  }
}
