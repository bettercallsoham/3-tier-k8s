# Architecture

This project is a small task board backed by a REST API and PostgreSQL. I’ve kept the application itself in three clear parts: a React frontend, a Node.js/Express API, and a database. The README’s [architecture diagram](../screenshots/architecture.svg) shows those runtime pieces alongside the Jenkins and Azure deployment path.

![Three-tier application and CI/CD architecture](../screenshots/architecture.svg)

## What runs where

- **Frontend:** React is served by Nginx in the frontend container. In AKS, the frontend Service provides an in-cluster address for it.
- **Backend:** The Express API runs separately from the frontend. The frontend’s Nginx configuration forwards `/api`, `/health`, and `/ready` requests to the backend Service, so the browser uses the same origin for the UI and API.
- **Database:** PostgreSQL stores task records. The API is the only application component that talks to it; the database is reached through its Kubernetes Service and keeps its data on a PersistentVolumeClaim.

The application workloads are deployed in the `task-app-helm` namespace on the `threetier-aks` AKS cluster. The frontend and backend are Deployments; PostgreSQL is a single-replica StatefulSet. Helm renders the Kubernetes resources from the chart and its values.

## Two flows to keep in mind

### A user request

The browser loads the frontend. When a user lists, creates, edits, or deletes a task, the frontend sends an HTTP request to the API. In AKS, Nginx forwards that request to the backend Service, which selects a backend pod. The API validates the request and reads or writes PostgreSQL. The response travels back through the same path to the browser.

### A code change

The delivery path starts when code is pushed to GitHub. Jenkins runs on an Azure Linux VM and checks out the repository, validates the code, builds the frontend and backend images, runs the image-security stage, and publishes the images to Azure Container Registry (ACR). It then uses Helm to deploy the development configuration to AKS. Kubernetes pulls the images and works toward the state described by the chart.

The Jenkins VM uses its system-assigned Managed Identity for Azure access. The AKS kubelet identity is a separate identity used for pulling images from ACR. Keeping those roles separate helps make permission and image-pull problems easier to trace.

## Local development and deployment

Local development uses the same three application components, but does not require the Azure delivery path. The Vite development server proxies API and health requests to Express. In the deployed setup, Nginx serves the frontend and proxies those paths to the in-cluster backend Service instead.

The database is persistent in the AKS configuration: its PVC is mounted into the PostgreSQL pod. Replacing a database pod therefore does not, by itself, mean the task data is intentionally discarded. The chart currently constrains PostgreSQL to one replica because it uses one writable PVC; it is not configured as a replicated database.

For the API, `/health` reports that the process is responding, while `/ready` checks PostgreSQL before reporting ready. Kubernetes uses those endpoints to distinguish a live backend from one that can currently serve database-backed requests.

## Scope

This is a working project deployment, not a claim of multi-region or highly available database infrastructure. The diagram and README describe a single AKS cluster, a single PostgreSQL StatefulSet replica, and a development Helm values file. The frontend and backend can have multiple replicas, but the database remains a single instance.
