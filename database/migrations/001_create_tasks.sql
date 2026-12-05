CREATE TABLE IF NOT EXISTS tasks (
  id uuid PRIMARY KEY,
  title varchar(200) NOT NULL CHECK (length(trim(title)) > 0),
  description text NOT NULL DEFAULT '',
  status varchar(20) NOT NULL DEFAULT 'todo' CHECK (status IN ('todo', 'in_progress', 'done')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS tasks_created_at_idx ON tasks (created_at DESC);
