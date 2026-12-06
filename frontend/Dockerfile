FROM node:22-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
COPY frontend/package.json frontend/package.json
COPY backend/package.json backend/package.json
RUN npm ci --workspace frontend --include-workspace-root --no-audit --no-fund
COPY frontend/tsconfig.json frontend/vite.config.ts frontend/index.html frontend/
COPY frontend/src frontend/src
RUN npm run build --workspace frontend

FROM ghcr.io/nginx/nginx-unprivileged:1.30.7-alpine3.24 AS production

# Temporarily switch to root to install security updates
USER root
RUN apk upgrade --no-cache

# Restore unprivileged execution
USER 101

COPY frontend/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/frontend/dist /usr/share/nginx/html

EXPOSE 8080

HEALTHCHECK --interval=15s --timeout=5s --start-period=10s --retries=3 \
  CMD wget -q -O /dev/null http://127.0.0.1:8080/healthz || exit 1
