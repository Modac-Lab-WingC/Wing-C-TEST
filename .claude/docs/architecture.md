# 아키텍처 개요

pnpm workspace + Turborepo 모노레포. 앱 3개와 내부 패키지 3개로 구성된다.

```
.
├── apps/
│   ├── admin-fe/            # 관리자 SPA — React 19 + Vite + TanStack Router, base /admin/, port 5174
│   ├── service-fe/          # 사용자 SPA — React 19 + Vite + TanStack Router, base /,      port 5173
│   └── backend/             # NestJS 12 REST API + TypeORM(MySQL) — prefix /api, port 3000
├── packages/
│   ├── ui/                  # @wing/ui — shadcn/ui 컴포넌트 + Tailwind v4 테마(globals.css)
│   ├── eslint-config/       # @wing/eslint-config — base / react / nest 프리셋 (레이어 규칙 포함)
│   └── typescript-config/   # @wing/typescript-config — base / react / react-library / node
├── .claude/docs/            # 에이전트용 문서 (이 폴더)
├── .compose/                # 로컬 개발용 Dockerfile(node) + nginx.conf
├── .github/workflows/ci.yml
├── docker-compose.yml
├── pnpm-workspace.yaml      # workspace 목록 + catalog(버전 단일 관리)
└── turbo.json               # 태스크 그래프: dev / build / lint / typecheck
```

## 의존 관계

```
admin-fe ──┐
           ├── (HTTP /api/*) ──► backend ──► MySQL
service-fe ┘
admin-fe, service-fe ──► @wing/ui, @wing/eslint-config, @wing/typescript-config
backend ──► @wing/eslint-config, @wing/typescript-config
```

- 프론트와 백엔드는 **HTTP(`/api/*`)로만** 통신한다. 프론트가 backend 코드를 import 하지 않는다.
- 프론트끼리도 서로 import 하지 않는다. 공유할 UI 는 `@wing/ui` 로 올린다.

## 경로와 포트

| 경로      | 담당       | 로컬 `pnpm dev`              | Docker `pnpm docker:up` |
| --------- | ---------- | ---------------------------- | ----------------------- |
| `/`       | service-fe | http://localhost:5173        | http://localhost        |
| `/admin/` | admin-fe   | http://localhost:5174/admin/ | http://localhost/admin  |
| `/api/`   | backend    | http://localhost:3000/api    | http://localhost/api    |

**`/admin` 은 admin-fe 전용 경로다.** service-fe 사용자는 `/admin` 으로 갈 수 없다 — 라우트·링크·이동 코드는
lint·build 가 막고, service-fe 서버(5173)로 들어온 `/admin` 요청은 403 이다 → [service-fe.md](./service-fe.md).

## 요청 흐름

- **로컬**: 브라우저 → Vite dev server(5173/5174) → `/api/*` 는 Vite `server.proxy` 가
  `API_PROXY_TARGET`(기본 `http://localhost:3000`)으로 넘긴다.
- **Docker**: 브라우저 → nginx(80) → `/api/` backend:3000, `/admin/` admin-fe:5174, 나머지 service-fe:5173.
  Vite 컨테이너의 proxy target 은 `http://backend:3000`. HMR WebSocket 도 nginx 를 거친다.
- 그래서 프론트 코드는 항상 상대 경로 `/api/...` 로만 호출한다. 백엔드 호스트를 하드코딩하지 않는다.

## 백엔드 API

| 메서드 | 경로             | 응답                                                     |
| ------ | ---------------- | -------------------------------------------------------- |
| GET    | `/api/health`    | `{ status: 'ok' \| 'degraded', uptimeSeconds }`          |
| GET    | `/api/users`     | `UserResponse[]` — `{ id, email, name, createdAt(ISO) }` |
| GET    | `/api/users/:id` | `UserResponse` / 404                                     |
| POST   | `/api/users`     | body `{ email, name }` → `UserResponse` 201 / 400 / 409  |

## DB

MySQL 8.4 (docker compose `mysql`, `localhost:3306`, 사용자 `wing`/`wing`, DB `wing`). backend 만 접근한다.
TypeORM + 마이그레이션 → [backend.md](./backend.md#db-mysql--typeorm).
엔드포인트를 추가하면 이 목록도 갱신한다.
