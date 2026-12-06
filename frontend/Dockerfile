FROM nginxinc/nginx-unprivileged:stable-alpine AS production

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