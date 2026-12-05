# 3-Tier Kubernetes Deployment & CI/CD Automation

A DevOps portfolio project built around a functional task management application. Phase 1 implements the React dashboard, Express API, and PostgreSQL database. Later phases will add containers, Kubernetes, Helm, Jenkins, Ansible, Azure AKS/ACR, and Prometheus/Grafana.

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

Locally, Vite proxies API requests to Express. Express is the only component that connects to PostgreSQL. The planned cluster and CI/CD components shown above are not implemented in this phase.

## Current features

- Create, list, edit, and delete tasks with title, description, and status.
- Responsive dashboard with API and database connectivity indicators.
- Request validation, centralized API error handling, and structured JSON logs.
- Liveness (`/health`) and database readiness (`/ready`) endpoints.
- Versioned SQL migration and idempotent sample seed data.
- Backend API tests and frontend API client test.

## Technology stack

React, TypeScript, Vite, Node.js, Express, PostgreSQL, Zod, Pino, and Vitest. Planned: Docker, Kubernetes, Helm, Jenkins, Ansible, Azure AKS/ACR, Prometheus, and Grafana.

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

## Repository map

| Directory | Purpose |
| --- | --- |
| `frontend/` | React UI and its API client |
| `backend/` | Express API, PostgreSQL access, migrations runner, tests |
| `database/migrations/` | Versioned SQL schema |
| `docs/` | Architecture, design, deployment, and troubleshooting notes |

## Roadmap

1. Repository foundation and three-tier application (current).
2. Container images and local orchestration.
3. Kubernetes manifests and Helm packaging.
4. Jenkins pipeline, Ansible automation, and Azure deployment.
5. Prometheus and Grafana monitoring.

See [phases.md](phases.md) for the detailed phase requirements. Contributions should never include credentials or local `.env` files. Licensed under MIT.
