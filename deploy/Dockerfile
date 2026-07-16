# =============================================================================
# TCE-PR Comunicação Unificada — multi-stage production Dockerfile
#
# Stages:
#   deps        — install all pnpm workspace dependencies
#   builder     — compile api-server (esbuild) + frontend (vite)
#   api-server  — slim Node runtime with the bundled API
#   frontend    — nginx serving the static React app
# =============================================================================

# ── Stage 1: workspace dependencies ─────────────────────────────────────────
FROM node:22-alpine AS deps

RUN npm install -g pnpm@9

WORKDIR /app

# Copy workspace manifests first — changes to source won't bust this layer
COPY package.json pnpm-workspace.yaml pnpm-lock.yaml ./

# Individual package.json files for each workspace member
COPY lib/api-zod/package.json           lib/api-zod/
COPY lib/api-client-react/package.json  lib/api-client-react/
COPY lib/api-spec/package.json          lib/api-spec/
COPY lib/db/package.json                lib/db/
COPY artifacts/api-server/package.json  artifacts/api-server/
COPY artifacts/comunicacao-unificada/package.json artifacts/comunicacao-unificada/

RUN pnpm install --frozen-lockfile


# ── Stage 2: build everything ────────────────────────────────────────────────
FROM deps AS builder

# Copy all source (order: shared libs → artifacts)
COPY lib/ lib/
COPY artifacts/api-server/            artifacts/api-server/
COPY artifacts/comunicacao-unificada/ artifacts/comunicacao-unificada/

# Build the API server — esbuild bundles everything into dist/index.mjs
RUN pnpm --filter @workspace/api-server run build

# Build the Vite frontend.
# vite.config.ts reads PORT and BASE_PATH at BUILD TIME (not runtime).
#   BASE_PATH — URL prefix where the app will be served (default: /).
#   Override with: docker build --build-arg BASE_PATH=/meu-app ...
ARG BASE_PATH=/
ENV PORT=3000 BASE_PATH=${BASE_PATH} NODE_ENV=production
RUN pnpm --filter @workspace/comunicacao-unificada run build


# ── Stage 3: production API server ──────────────────────────────────────────
FROM node:22-alpine AS api-server

WORKDIR /app

# The esbuild bundle is fully self-contained — no node_modules needed at runtime.
# Pino transports are also bundled by esbuild-plugin-pino.
COPY --from=builder /app/artifacts/api-server/dist ./dist

ENV NODE_ENV=production

EXPOSE 4001

HEALTHCHECK --interval=15s --timeout=5s --start-period=10s --retries=3 \
  CMD wget -qO- http://localhost:4001/api/health || exit 1

CMD ["node", "--enable-source-maps", "./dist/index.mjs"]


# ── Stage 4: nginx + static frontend ────────────────────────────────────────
FROM nginx:alpine AS frontend

# Remove default nginx config
RUN rm /etc/nginx/conf.d/default.conf

COPY --from=builder /app/artifacts/comunicacao-unificada/dist/public \
                    /usr/share/nginx/html

# nginx.conf is injected by docker-compose via a bind mount so it can be
# updated without rebuilding the image.  It is also embedded here as a
# fallback for standalone `docker run` usage.
COPY deploy/nginx.conf /etc/nginx/conf.d/app.conf

EXPOSE 80

HEALTHCHECK --interval=15s --timeout=5s --start-period=5s --retries=3 \
  CMD wget -qO- http://localhost/health || exit 1
