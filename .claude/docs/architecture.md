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

코딩 테스트 응시 API (`/api/exams`, `/api/exam-sessions/:id/...`) → [exam.md](./exam.md)

| 메서드 | 경로                                          | 내용                                                    |
| ------ | --------------------------------------------- | ------------------------------------------------------- |
| GET    | `/api/exams`                                  | 과제 묶음 목록                                          |
| POST   | `/api/exams/:id/sessions`                     | body `{ candidateId }` 응시 시작(작업 공간 생성) → 세션 |
| GET    | `/api/exams/:id/sessions/latest?candidateId=` | 응시자의 최근 세션(이어서 응시) / 404                   |
| GET    | `/api/exam-sessions/:id`                      | 세션(README·받은 자료·질문·2단계)                       |
| POST   | `/api/exam-sessions/:id/materials`            | body `{ materialId }` 자료 요청                         |
| POST   | `/api/exam-sessions/:id/questions`            | body `{ question }` 진행자 질문                         |
| GET    | `/api/exam-sessions/:id/files`                | 작업 공간 파일 목록                                     |
| GET    | `/api/exam-sessions/:id/file?path=`           | 파일 읽기                                               |
| PUT    | `/api/exam-sessions/:id/file`                 | body `{ path, content }` 저장 (src/ 만)                 |
| POST   | `/api/exam-sessions/:id/test-runs`            | 응시 이미지에서 tsc + vitest, 케이스별 ms               |
| POST   | `/api/exam-sessions/:id/public-checks`        | 채점 이미지로 공개 수용 기준만 검사 (테스트 결과 탭)    |
| POST   | `/api/exam-sessions/:id/submissions`          | 채점 이미지 grade, 공개 결과만 응답 · DB 에 전체 저장   |
| GET    | `/api/exam-sessions/:id/assistant`            | AI 대화 기록(DB) — 다시 들어올 때 복원                  |
| POST   | `/api/exam-sessions/:id/assistant`            | AI 도우미(Gemini) 대화                                  |
| POST   | `/api/exam-sessions/:id/files/reset`          | 작업 공간을 시작 코드로 초기화                          |
| POST   | `/api/exam-sessions/:id/files/delete`         | body `{ path }` 파일·폴더 삭제 (src/ 만)                |
| POST   | `/api/exam-sessions/:id/files/move`           | body `{ from, to }` 이동·이름 바꾸기                    |
| POST   | `/api/exam-sessions/:id/files/copy`           | body `{ from, to }` 복사                                |
| POST   | `/api/exam-sessions/:id/terminal`             | body `{ command }` 허용 목록 명령 실행                  |
| POST   | `/api/exam-sessions/:id/preview`              | 미리보기 Vite 서버 시작 → `{ baseUrl, defaultPath }`    |
| DELETE | `/api/exam-sessions/:id/preview`              | 미리보기 서버 종료                                      |

## DB

MySQL 8.4 (docker compose `mysql`, `localhost:3306`, 사용자 `wing`/`wing`, DB `wing`). backend 만 접근한다.
TypeORM + 마이그레이션 → [backend.md](./backend.md#db-mysql--typeorm).

| 테이블                                    | 내용                                                                                                           |
| ----------------------------------------- | -------------------------------------------------------------------------------------------------------------- |
| `users`                                   | 예시 기능                                                                                                      |
| `exam_assistant_turns`                    | AI 도우미 대화 1회 = 1행. `payload`(JSON): 질문(개인정보 가림)·답변·도구 호출·AI가 쓴 코드·차단 사유·유출 원문 |
| `exam_submissions`                        | 제출 1회 = 1행. `code`(JSON 전체 src)·`publicChecks`·`gradeResult`(숨은 케이스 포함 원본)                      |
| 엔드포인트를 추가하면 이 목록도 갱신한다. |
