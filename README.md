# Three-Tier Application Deployment on Azure Kubernetes Service

A DevOps engineering project demonstrating automated application delivery using Jenkins, Docker, Azure Container Registry, Helm and Azure Kubernetes Service (AKS).


## Overview

This project implements an automated CI/CD workflow for deploying a containerized three-tier web application to Azure Kubernetes Service (AKS).

The application consists of three independently deployed components:

- **Frontend:** React-based user interface.
- **Backend:** Node.js and Express.js REST API.
- **Database:** PostgreSQL for persistent application data.

The deployment pipeline is orchestrated through Jenkins running on a dedicated Azure Linux Virtual Machine.

When changes are pushed to the GitHub repository, Jenkins checks out the source code, validates the application, builds Docker images, performs image security checks, publishes images to Azure Container Registry (ACR), and deploys the application to AKS using Helm.

Kubernetes handles application orchestration, service discovery, container restarts, and persistent database storage.

The objective is to demonstrate an end-to-end DevOps workflow covering infrastructure configuration, automated delivery, containerization, Kubernetes orchestration, and deployment troubleshooting.



## Architecture

![Three-tier application and CI/CD architecture](screenshots/architecture.svg)



## Screenshots

<table>
  <tr>
    <td width="50%"><img src="screenshots/application-dashboard.png" alt="Deployed application dashboard" width="100%"><br><strong>Deployed application:</strong> Running frontend connected to the backend API.</td>
    <td width="50%"><img src="screenshots/jenkins-pipeline.png" alt="Jenkins pipeline stage view" width="100%"><br><strong>Jenkins Stage View:</strong> Successful execution of the CI/CD pipeline.</td>
  </tr>
  <tr>
    <td><img src="screenshots/jenkins-console.png" alt="Jenkins console output" width="100%"><br><strong>Console Output:</strong> Actual execution logs from the Jenkins build and deployment process.</td>
    <td><img src="screenshots/acrrepo.png" alt="Azure Container Registry repositories" width="100%"><br><strong>ACR:</strong> Published frontend and backend container images.</td>
  </tr>
  <tr>
    <td><img src="screenshots/aks-pods.png" alt="AKS running application pods" width="100%"><br><strong>AKS workloads:</strong> Frontend, backend, and PostgreSQL pods running in the application namespace.</td>
    <td><img src="screenshots/kubernetes-resources.png" alt="Kubernetes deployments, services, StatefulSets, and PersistentVolumeClaims" width="100%"><br><strong>Kubernetes resources:</strong> Deployments, StatefulSets, Services, and PersistentVolumeClaims.</td>
  </tr>
  <tr>
    <td><img src="screenshots/postgres-persistence.png" alt="PostgreSQL database persistence verification" width="100%"><br><strong>PostgreSQL:</strong> Application records stored in the database running inside AKS.</td>
    <td><img src="screenshots/api-calls.png" alt="PostgreSQL database persistence verification" width="100%"><br><strong>API Calls:</strong> API Calls made by application.</td>
    <td></td>
  </tr>
</table>

---

| Engineering objective | Implementation |
|---|---|
| Automated delivery | Jenkins declarative pipeline |
| Containerization | Docker images for frontend and backend |
| Image management | Azure Container Registry |
| Container orchestration | Azure Kubernetes Service |
| Deployment management | Helm charts |
| Persistent storage | PostgreSQL StatefulSet and PVC |
| Cloud authentication | Azure Managed Identity |
| Deployment configuration | Environment-specific Helm values |


## At a Glance

| Component | Implementation |
|---|---|
| Application architecture | Three-tier |
| Frontend | React.js |
| Backend | Node.js / Express.js |
| Database | PostgreSQL |
| CI/CD | Jenkins |
| Containerization | Docker |
| Container registry | Azure Container Registry |
| Orchestration | Kubernetes |
| Deployment management | Helm |
| Cloud provider | Microsoft Azure |
| Kubernetes service | AKS |
| CI/CD server | Azure Linux VM |
| Deployment namespace | `task-app-helm` |
| Database workload | StatefulSet |
| Application workloads | Kubernetes Deployments |



## Tech Stack

| Category | Technologies |
|---|---|
| Frontend | React.js, JavaScript |
| Backend | Node.js, Express.js |
| Database | PostgreSQL |
| CI/CD | Jenkins |
| Containers | Docker |
| Orchestration | Kubernetes, AKS |
| Deployment | Helm |
| Registry | Azure Container Registry |
| Cloud | Microsoft Azure |
| Operating System | Linux |
| Version Control | Git, GitHub |
| Validation | Helm Lint, kubectl |


## CI/CD Pipeline

Jenkins automates the application build and deployment workflow.

The pipeline consists of six stages.

| Stage | Responsibility |
|---|---|
| Checkout | Retrieves application source code from GitHub |
| Code Validation | Validates application source code |
| Docker Build | Builds frontend and backend container images |
| Image Security | Performs container image security checks |
| Image Publishing | Publishes images to Azure Container Registry |
| Development Deployment | Deploys application components to AKS using Helm |

### Deployment Process

1. Developer pushes changes to GitHub.
2. Jenkins checks out the latest source code.
3. Application validation runs.
4. Docker images are built.
5. Image security checks are performed.
6. Images are pushed to ACR.
7. Jenkins authenticates with Azure and accesses AKS.
8. Helm applies the updated application configuration.
9. Kubernetes reconciles the desired workload state.



## Prerequisites

The following tools and services are required to reproduce the deployment.

| Requirement | Purpose |
|---|---|
| Azure Subscription | Cloud infrastructure |
| Azure CLI | Azure resource management |
| Docker | Container image builds |
| Jenkins | CI/CD automation |
| Git | Source code management |
| kubectl | Kubernetes management |
| Helm | Kubernetes package management |
| AKS | Container orchestration |
| ACR | Container image registry |

---

## Quickstart

### 1. Clone the Repository

```bash
git clone https://github.com/bettercallsoham/3-tier-k8s.git

cd 3-tier-k8s
```

### 2. Verify Docker

```bash
docker --version
```

### 3. Verify Azure CLI

```bash
az version
```

### 4. Authenticate with Azure

For local development:

```bash
az login
```

### 5. Configure AKS Credentials

```bash
az aks get-credentials \
  --resource-group three-tier-app \
  --name threetier-aks
```

### 6. Verify Cluster Connectivity

```bash
kubectl get nodes
```

### 7. Verify Helm

```bash
helm version
```

### 8. Validate the Helm Chart

```bash
helm lint charts/task-app \
  -f charts/task-app/values-dev.yaml
```

### 9. Deploy the Application

The Jenkins pipeline handles image publishing and deployment.

For a manual Helm deployment, first configure the required image references and database settings in the development values file.

```bash
helm upgrade --install task-app charts/task-app \
  --namespace task-app-helm \
  --create-namespace \
  -f charts/task-app/values-dev.yaml
```

### 10. Verify Deployment

```bash
kubectl get pods -n task-app-helm

kubectl get services -n task-app-helm

kubectl get deployments -n task-app-helm
```

---

## Kubernetes Deployment

The application is deployed inside the `task-app-helm` namespace.

### Workload Components

| Workload | Kubernetes Resource |
|---|---|
| Frontend | Deployment |
| Backend | Deployment |
| PostgreSQL | StatefulSet |

### Verify Pods

```bash
kubectl get pods -n task-app-helm
```

### Verify Deployments

```bash
kubectl get deployments -n task-app-helm
```

### Verify StatefulSets

```bash
kubectl get statefulsets -n task-app-helm
```

### Verify Services

```bash
kubectl get services -n task-app-helm
```

### Verify Persistent Storage

```bash
kubectl get pvc -n task-app-helm
```

### Inspect Pod Logs

```bash
kubectl logs <pod-name> -n task-app-helm
```

### Inspect Pod Details

```bash
kubectl describe pod <pod-name> -n task-app-helm
```

## Helm Configuration

Helm is used to manage Kubernetes resources through reusable templates and environment-specific values.

The project uses the chart located at:

```text
charts/task-app/
```

Development configuration:

```text
charts/task-app/values-dev.yaml
```

### Validate Chart

```bash
helm lint charts/task-app \
  -f charts/task-app/values-dev.yaml
```

### Preview Kubernetes Manifests

```bash
helm template task-app charts/task-app \
  --namespace task-app-helm \
  -f charts/task-app/values-dev.yaml
```

### Inspect Release

```bash
helm list -n task-app-helm
```

### Inspect Release Status

```bash
helm status task-app -n task-app-helm
```

Helm provides a consistent deployment mechanism for application components and their Kubernetes configurations.



## Azure Infrastructure

The project uses Microsoft Azure to host the CI/CD infrastructure and Kubernetes workloads.

### Azure Resources

| Resource | Name |
|---|---|
| Resource Group | `three-tier-app` |
| AKS Cluster | `threetier-aks` |
| Jenkins Virtual Machine | `jenkins-ci-server` |
| Azure Container Registry | `treetierappcr` |
| AKS Namespace | `task-app-helm` |

### Jenkins to AKS Authentication

The Jenkins virtual machine uses a system-assigned Managed Identity to authenticate with Azure.

This avoids storing long-lived Azure service principal credentials on the Jenkins server.

The identity requires the appropriate AKS permissions to retrieve cluster credentials.

The AKS Cluster User Role was assigned to the Jenkins VM identity to enable cluster credential retrieval.

### Azure CLI Authentication

From the Jenkins VM:

```bash
az login --identity
```

Retrieve AKS credentials:

```bash
az aks get-credentials \
  --resource-group three-tier-app \
  --name threetier-aks
```

Verify access:

```bash
kubectl get nodes
```


## Security

Security is considered across the CI/CD pipeline and cloud infrastructure.

### Container Image Security

The Jenkins pipeline includes a dedicated image security stage before publishing images to ACR.

This allows container images to be checked before they are deployed.

### Managed Identity

The Jenkins VM uses Azure Managed Identity for Azure authentication.

This reduces dependency on manually stored cloud credentials.

### Container Registry Access

Azure Container Registry is used as the private image registry.

The Jenkins identity requires appropriate push permissions, while the AKS kubelet identity requires pull permissions.

### Kubernetes Isolation

Application workloads are deployed inside the dedicated `task-app-helm` namespace.

### Database Credentials

Database credentials should be supplied through Kubernetes Secrets rather than embedded directly in application images or committed configuration files.


## Monitoring and Troubleshooting

Kubernetes provides built-in mechanisms for inspecting workload health and diagnosing deployment issues.

### Useful Commands

| Purpose | Command |
|---|---|
| Check pods | `kubectl get pods -n task-app-helm` |
| Check deployments | `kubectl get deployments -n task-app-helm` |
| Check services | `kubectl get svc -n task-app-helm` |
| Check events | `kubectl get events -n task-app-helm --sort-by=.metadata.creationTimestamp` |
| Inspect logs | `kubectl logs <pod-name> -n task-app-helm` |
| Inspect pod | `kubectl describe pod <pod-name> -n task-app-helm` |
| Check rollout | `kubectl rollout status deployment/<deployment-name> -n task-app-helm` |
| Check PVC | `kubectl get pvc -n task-app-helm` |


## Engineering Decisions and Failure Scenarios

While building this project, i encountered few issues and below is the little documentation on how i fixed those for future reference or if someone also ecounters them.


| Issue | Root Cause | Resolution |
|---|---|---|
| AKS credential retrieval failure | Jenkins VM Managed Identity lacked the required AKS Cluster User Role | Assigned the appropriate Azure RBAC role |
| kubectl authentication issues | Incorrect Kubernetes credential/context configuration | Retrieved AKS credentials using Azure CLI |
| ACR image pull failure | AKS kubelet identity required appropriate registry pull permissions | Investigated and corrected ACR identity permissions |
| Helm deployment configuration issues | Incorrect or inconsistent Helm template values | Validated chart templates and environment-specific values |
| PostgreSQL initialization issues | Incorrect PostgreSQL data directory configuration | Corrected `PGDATA` configuration |
| Application startup dependency issues | Backend startup did not properly account for database readiness | Investigated database startup sequencing and connectivity |
| Kubernetes workload deployment issues | Incorrect deployment configuration or resource state | Used pod descriptions, logs, events, and Helm validation to isolate failures |

### PostgreSQL Data Directory

PostgreSQL container initialization requires a correctly configured data directory.

The `PGDATA` environment variable must point to the intended database data directory.

Incorrect configuration can cause initialization and persistent volume issues.

### Database Startup Dependency

A running PostgreSQL container does not automatically guarantee that the database is ready to accept connections.

Application startup must account for database readiness and connection failures.

### Azure Identity and Permissions

Azure authentication involves different identities and permissions.

The Jenkins VM identity handles CI/CD access, while the AKS kubelet identity is involved in pulling container images from ACR.

Keeping these responsibilities separate is important for troubleshooting registry and cluster access issues.



## Testing and Validation

The deployment is validated at multiple levels.

### Helm Validation

```bash
helm lint charts/task-app \
  -f charts/task-app/values-dev.yaml
```

### Kubernetes Workload Validation

```bash
kubectl get pods -n task-app-helm

kubectl get deployments -n task-app-helm

kubectl get statefulsets -n task-app-helm
```

### Service Validation

```bash
kubectl get services -n task-app-helm
```

### Persistent Storage Validation

```bash
kubectl get pvc -n task-app-helm
```

### PostgreSQL Verification

Connect to the PostgreSQL pod:

```bash
kubectl exec -it task-app-db-0 \
  -n task-app-helm -- \
  psql -U task_app -d task_app
```

List database tables:

```sql
\dt
```

Inspect application records:

```sql
SELECT * FROM tasks LIMIT 10;
```

## Repository Structure

```text
3-tier-k8s/
│
├── backend/
│   ├── Dockerfile
│   └── ...
│
├── frontend/
│   ├── Dockerfile
│   └── ...
│
├── charts/
│   └── task-app/
│       ├── Chart.yaml
│       ├── values.yaml
│       ├── values-dev.yaml
│       └── templates/
│
├── docs/
│   └── HLD,LLD docs
│
├── screenshots/
│   ├── architecture.svg
│   ├── application-dashboard.png
│   ├── jenkins-pipeline.png
│   ├── jenkins-console.png
│   ├── acrrepo.png
│   ├── aks-pods.png
│   ├── kubernetes-resources.png
│   └── postgres-persistence.png
│
├── Jenkinsfile
├── compose.yaml
├── .gitignore
├── LICENSE
└── README.md
```


---

feel free to fork it and play around :)



**Built with Docker, Jenkins, Helm, Kubernetes, Microsoft Azure, ☕ and ❤️.**