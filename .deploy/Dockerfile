FROM docker.io/library/node:24-alpine AS base

ENV PNPM_HOME="/pnpm"
ENV PATH="$PNPM_HOME:$PATH"
ENV CI=true
ENV TURBO_TELEMETRY_DISABLED=1

RUN apk add --no-cache libc6-compat
RUN corepack enable pnpm

WORKDIR /app

COPY package.json ./
RUN corepack install


FROM base AS build

ARG VITE_TASK_API_BASE_URL
COPY . .
RUN --mount=type=cache,id=wing-pnpm-store,target=/pnpm/store pnpm install --frozen-lockfile
RUN pnpm build


FROM base AS backend-deps

COPY package.json pnpm-lock.yaml pnpm-workspace.yaml .npmrc ./
COPY apps/backend/package.json apps/backend/
RUN --mount=type=cache,id=wing-pnpm-store,target=/pnpm/store pnpm install --filter backend --prod --frozen-lockfile


FROM docker.io/library/node:24-alpine AS backend

ENV NODE_ENV=production
RUN apk add --no-cache docker-cli
WORKDIR /app

COPY --from=backend-deps /app ./
COPY --from=build /app/apps/backend/dist ./apps/backend/dist

WORKDIR /app/apps/backend
EXPOSE 3000
CMD ["node", "dist/main.js"]


FROM docker.io/library/nginx:1.27-alpine AS web

COPY .deploy/nginx/default.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/apps/service-fe/dist /usr/share/nginx/html/service
COPY --from=build /app/apps/admin-fe/dist /usr/share/nginx/html/admin

EXPOSE 8080
