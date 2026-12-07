# High-level design

I built this as a task board with a small API behind it, then used it to practise taking an application from source code through to a Kubernetes deployment. The app is intentionally split into three tiers so the UI, application rules, and stored data each have a clear home.

## Main components

| Component | What it does |
|---|---|
| React frontend | Displays the task board and sends user actions to the API. |
| Node.js / Express backend | Validates requests, implements task operations, and reads or writes task data. |
| PostgreSQL | Stores tasks and the database migration history. |

The browser does not connect directly to PostgreSQL. It talks to the frontend, and the frontend forwards API requests to the backend. Only the backend needs database credentials.

## Runtime shape

In the AKS deployment, each application component has its own Kubernetes workload and Service. The frontend and backend use Deployments; PostgreSQL uses a single-replica StatefulSet with persistent storage. The Nginx server in the frontend container serves the built React app and proxies `/api`, `/health`, and `/ready` to the backend Service. This keeps browser requests on one origin and avoids exposing the database to the client.

The API is stateless between requests, so it can run with more than one replica. The development Helm values use two backend replicas and one frontend replica. PostgreSQL stays at one replica because the current chart attaches one writable PVC; adding database replicas would need a different persistence and replication design.

## Request and data flow

1. A user opens the frontend in a browser.
2. The frontend requests the task list or submits a create, edit, or delete action.
3. Nginx routes the API request to the backend Service, which forwards it to a ready backend pod.
4. The backend validates input and performs a parameterized query against PostgreSQL.
5. The backend returns JSON (or an empty response for a successful deletion), and the UI refreshes its task list.

For local development, Vite provides the equivalent proxy to the Express server. This lets the frontend use the same API paths without changing its code between local and deployed use.

## Delivery and infrastructure

The deployment flow is separate from the user request flow. A push to GitHub triggers the Jenkins pipeline on an Azure Linux VM. Jenkins checks out the source, validates it, builds the frontend and backend Docker images, runs the image-security stage, pushes the images to ACR, and deploys to AKS with Helm.

The Jenkins VM uses a system-assigned Azure Managed Identity to authenticate and access AKS. The AKS kubelet identity has the registry pull access needed by the cluster. The chart and environment-specific values define the application workloads, Services, PostgreSQL storage, and configuration in the `task-app-helm` namespace.

## Health and persistence

The backend exposes `/health` for process liveness and `/ready` for database readiness. Kubernetes uses those endpoints for backend probes, so a process can be alive without being advertised as ready to handle database-backed traffic. PostgreSQL has its own readiness and liveness checks, and its data directory is mounted on persistent storage.

## Design choices

- **Keep the tiers separate:** It is easier to build, deploy, and troubleshoot the UI, API, and database independently.
- **Keep database access in the API:** This avoids giving the browser direct access to database credentials or network access.
- **Use Services for in-cluster communication:** Workloads can be replaced without having to hard-code pod addresses.
- **Use Helm values for deployment settings:** The chart templates stay reusable while the development configuration can set replica counts and persistence size.
- **Use Managed Identity for the Jenkins VM:** Azure access does not depend on a long-lived service-principal secret stored on that VM.

For the full picture, see the [architecture overview](architecture.md) and its [diagram](../screenshots/architecture.svg).
