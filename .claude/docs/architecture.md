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

| 메서드 | 경로                            | 응답                                                                                          |
| ------ | ------------------------------- | --------------------------------------------------------------------------------------------- |
| GET    | `/api/health`                   | `{ status: 'ok' \| 'degraded', uptimeSeconds }`                                               |
| GET    | `/api/users`                    | `UserResponse[]` — `{ id, email, name, createdAt(ISO) }`                                      |
| GET    | `/api/users/:id`                | `UserResponse` / 404                                                                          |
| POST   | `/api/users`                    | body `{ email, name }` → `UserResponse` 201 / 400 / 409                                       |
| GET    | `/api/admin/reports`            | `ReportSummaryResponse[]` — 지원자 목록 (번호 `displayId`, 상태, 직무·과제 제목, 항목별 점수) |
| GET    | `/api/admin/reports/:sessionId` | `CandidateReportResponse` — 평가 리포트 한 건 / 404                                           |

리포트 API 의 응답 양식은 admin-fe `features/report/types/report.ts` 와 같다.
지금은 응시 기록·과제 정보를 샘플(`infrastructure/report/sample-*`)에서 읽는다. 점수·면접 질문은 아직 빈 값이다.
응시 기록 테이블(`feat/problem-solve`)이 main 에 합쳐지면 `module/report.module.ts` 의 `useClass` 만 진짜 구현체로 바꾼다.
아직 권한 검사가 없다 — 지원자가 부를 수 없게 막는 일은 남아 있다.

## DB

MySQL 8.4 (docker compose `mysql`, `localhost:3306`, 사용자 `wing`/`wing`, DB `wing`). backend 만 접근한다.
TypeORM + 마이그레이션 → [backend.md](./backend.md#db-mysql--typeorm).
엔드포인트를 추가하면 이 목록도 갱신한다.

| 테이블                   | 기능   | 내용                                                                                                                                                                                      |
| ------------------------ | ------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `users`                  | user   | 예시 기능                                                                                                                                                                                 |
| `report_display_numbers` | report | 블라인드 번호표. 응시(세션)마다 번호 1개(`displayNumber` 자동 증가 → 화면 `C-01`). 리포트 API 가 처음 본 세션에 응시 시작 순서대로 번호를 붙여 저장하고, 이후엔 저장된 번호를 그대로 쓴다 |
