# Architecture

The browser runs a React dashboard. It calls the Express JSON API, which owns validation and task rules. The API uses a PostgreSQL connection pool for durable storage. `/health` reports process liveness; `/ready` checks PostgreSQL with `SELECT 1`.

The local Vite development server proxies `/api`, `/health`, and `/ready` to Express. Production delivery, containerization, Kubernetes, CI/CD, and monitoring belong to later phases.
