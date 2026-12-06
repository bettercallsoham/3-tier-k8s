# 3-Tier Kubernetes Deployment & CI/CD Automation

## Problem and goals

Many deployment demos lack a real application or hide the boundaries between tiers. This project keeps a usable application at the center so deployment and operations work can be measured against actual behavior. Goals include durable task data, clear health signals, tested API behavior, reproducible local setup, and a path to automated deployment.

## Architecture

```mermaid
flowchart LR
  User[User] --> Frontend[React dashboard]
  Frontend --> API[Express API]
  API --> DB[(PostgreSQL)]
  Developer[Developer] --> Git[Source repository]
  Git --> Jenkins[Jenkins CI/CD - planned]
  Jenkins --> ACR[Azure Container Registry - planned]
  ACR --> AKS[AKS Kubernetes cluster - planned]
  AKS --> Frontend
  AKS --> API
  AKS --> DB
  Prometheus[Prometheus - planned] --> AKS
  Grafana[Grafana - planned] --> Prometheus
```

In local development, Vite proxies API requests to Express. In Docker and local Kubernetes, an unprivileged Nginx frontend serves the built React app and proxies `/api`, `/health`, and `/ready` to the `backend` Service. Express connects to the `db` Service. Azure AKS and CI/CD components shown above remain planned.

## Current features

- Create, list, edit, and delete tasks with title, description, and status.
- Responsive dashboard with API and database connectivity indicators.
- Request validation, centralized API error handling, and structured JSON logs.
- Liveness (`/health`) and database readiness (`/ready`) endpoints.
- Versioned SQL migration and idempotent sample seed data.
- Backend API tests and frontend API client test.
- Multi-stage frontend and backend images, Compose health checks, and a persistent PostgreSQL volume.
- Local kind deployment with two frontend and two backend replicas, a persistent PostgreSQL StatefulSet, probes, and rolling updates.
- Parameterized Helm chart for installation, upgrades, and rollback.

## Technology stack

React, TypeScript, Vite, Node.js, Express, PostgreSQL, Zod, Pino, Vitest, Docker, Docker Compose, Nginx, Kubernetes, kind, kubectl, and Helm. Planned: Jenkins, Ansible, Azure AKS/ACR, Prometheus, and Grafana.

## Local development

Prerequisites: Node.js 22+, npm, and PostgreSQL 17 (or a compatible recent version). Create a PostgreSQL database and a user with permission to create tables and read/write rows. For example, with a local PostgreSQL administrator account, run `createuser -P app_user` and `createdb -O app_user task_app`. The first command prompts for a password. Keep credentials in `backend/.env`; the example values are documentation only.

```powershell
Copy-Item backend/.env.example backend/.env
# Edit backend/.env with your local DATABASE_URL.
npm.cmd install
npm.cmd run db:migrate --workspace backend
npm.cmd run db:seed --workspace backend
```

Run the two processes in separate terminals:

```powershell
npm.cmd run dev --workspace backend
npm.cmd run dev --workspace frontend
```

Open `http://localhost:5173`. The API runs at `http://localhost:3000`. Tasks remain in PostgreSQL across process restarts. To validate the application:

```powershell
npm.cmd test
npm.cmd run build
```

The PostgreSQL integration test runs when `DATABASE_URL` is available in `backend/.env` or the environment. Otherwise it is skipped; the API tests still run with an in-memory repository.

## Docker Compose

Install Docker Engine with the Compose plugin (or Docker Desktop). Copy the example configuration, set a private database password, then build and start the stack:

```powershell
Copy-Item .env.example .env
# Edit .env and set POSTGRES_PASSWORD to a private value.
docker compose build
docker compose up -d
docker compose ps
```

Open `http://localhost:8080` (or the configured `FRONTEND_PORT`). The backend is also available at `http://localhost:3000` by default. The backend applies SQL migrations before starting. See [deployment.md](docs/deployment.md) for API, connectivity, persistence, shutdown, and debugging checks.

```powershell
docker compose logs -f backend
docker compose down
```

`docker compose down` keeps the named PostgreSQL volume. Use `docker compose down --volumes` only when you intend to erase all stored tasks. Database credentials are read from the untracked `.env` file at container start and are not baked into either image.

## Repository map

| Directory | Purpose |
| --- | --- |
| `frontend/` | React UI and its API client |
| `backend/` | Express API, PostgreSQL access, migrations runner, tests |
| `database/migrations/` | Versioned SQL schema |
| `docs/` | Architecture, design, deployment, and troubleshooting notes |
| `compose.yaml` | Local three-service stack and persistent volume |
| `k8s/` | Declarative namespace, configuration, storage, Services, and workloads |
| `charts/task-app/` | Helm chart and local development values |

test auto trigger pipeline.