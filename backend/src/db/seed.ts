import { createPool } from './pool.js';

const pool = createPool();
try {
  await pool.query(`INSERT INTO tasks (id, title, description, status) VALUES
    ('90b5659b-5a6b-4991-8bfd-ddb71a4d0d01', 'Plan the sprint', 'Agree on the next set of tasks.', 'done'),
    ('90b5659b-5a6b-4991-8bfd-ddb71a4d0d02', 'Build the dashboard', 'Create a responsive task view.', 'in_progress'),
    ('90b5659b-5a6b-4991-8bfd-ddb71a4d0d03', 'Review deployment plan', 'Prepare for the next phase.', 'todo')
    ON CONFLICT (id) DO NOTHING`);
  process.stdout.write('Seed data is ready\n');
} finally {
  await pool.end();
}
