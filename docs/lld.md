# Low-level design

The `tasks` table contains UUID `id`, `title`, `description`, `status`, `created_at`, and `updated_at`. Allowed statuses are `todo`, `in_progress`, and `done`. The API validates the same statuses and requires a nonempty title.

API routes: `GET /health`, `GET /ready`, `GET /api/tasks`, `GET /api/tasks/:id`, `POST /api/tasks`, `PATCH /api/tasks/:id`, and `DELETE /api/tasks/:id`.

Migration `001_create_tasks` runs in a transaction and records its version in `schema_migrations`. The seed script uses fixed UUIDs and `ON CONFLICT DO NOTHING`, so it can be rerun safely.
