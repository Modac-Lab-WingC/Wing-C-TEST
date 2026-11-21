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
├── .deploy/                 # 운영 배포 — 멀티 스테이지 Dockerfile, wing-web nginx 설정, podman run.sh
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
- **운영**: 브라우저 → `task-nginx`(`https://<서버 IP>`, TLS + Basic 인증) → pod `wing` 의 `wing-web`(127.0.0.1:8080) →
  `/api/` 는 같은 pod 의 backend(127.0.0.1:3000), `/admin/` 은 admin-fe 정적 파일, 나머지는 service-fe 정적 파일
  → [tooling.md](./tooling.md#운영-배포-deploy-rootless-podman).
- 그래서 프론트 코드는 항상 상대 경로 `/api/...` 로만 호출한다. 백엔드 호스트를 하드코딩하지 않는다.
- **예외 — admin-fe → Task API**: admin-fe 의 빌드·명세 화면은 Wing backend 를 거치지 않고 브라우저에서
  Task API(`VITE_TASK_API_BASE_URL`, 운영·로컬 모두 `https://180.80.194.21/task-api`)를 바로 부른다(`shared/api/task-api-client.ts`).
  운영은 Wing 과 같은 443 의 `/task-api/` 라 같은 출처다. 로컬은 다른 출처라 Task API `task-nginx` 의 CORS 허용 목록
  (그 레포 `docker/nginx/.allow_list`)에 `http://localhost:5174`(pnpm dev)·`http://localhost`(docker)가 있어야 한다. 인증은 admin-fe 관리자 로그인 폼에서 넣은
  계정(Wing 과 같은 htpasswd)을 Wing `/api` 호출과 똑같이 `Authorization` 헤더로 보낸다 → [admin-fe.md](./admin-fe.md#관리자-로그인). 이력서·공고 원문이 Wing 서버를 지나지 않는다.
  service-fe 는 Task API 를 부르지 않는다.

## 백엔드 API

| 메서드 | 경로                                     | 응답                                                                                                                       |
| ------ | ---------------------------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| GET    | `/api/health`                            | `{ status: 'ok' \| 'degraded', uptimeSeconds }`                                                                            |
| GET    | `/api/users`                             | `UserResponse[]` — `{ id, email, name, createdAt(ISO) }`                                                                   |
| GET    | `/api/users/:id`                         | `UserResponse` / 404                                                                                                       |
| POST   | `/api/users`                             | body `{ email, name }` → `UserResponse` 201 / 400 / 409                                                                    |
| GET    | `/api/admin/reports`                     | `ReportSummaryResponse[]` — 지원자 목록 (번호 `displayId`, 상태, 직무·과제 제목, 항목별 점수)                              |
| GET    | `/api/admin/reports/:sessionId`          | `CandidateReportResponse` — 평가 리포트 한 건 / 404                                                                        |
| GET    | `/api/admin/evaluations`                 | `?finishedOnly=true&examId=` 평가 넘김 목록 (최종 제출 점수·마무리 질문 상태) → [evaluation-data.md](./evaluation-data.md) |
| GET    | `/api/admin/evaluations/:sessionId`      | 평가 넘김 묶음(`schemaVersion: 1`) — 로그·공개/숨은 케이스·마무리 질문 답 / 404 `report_session_not_found`                 |
| GET    | `/api/admin/evaluations/:sessionId/logs` | `?agent=coding\|problem&stage=stage1\|stage2` 에이전트별 로그(같은 항목 모양, 생략 = 둘 다 시간순) / 400 / 404             |

리포트 API 의 응답 양식은 admin-fe `features/report/types/report.ts` 와 같다.
응시 기록은 MySQL(`exam_sessions`·`exam_submissions`·`exam_assistant_turns`·`exam_facilitator_questions`·`exam_material_requests`)에서,
과제 제목·시간·직무(템플릿 종류)는 `exam_task_builds` 에서 읽는다(`infrastructure/persistence/report/`). 점수·면접 질문은 아직 빈 값이다.
평가 담당 팀원에게 넘기는 원본 데이터는 `/api/admin/evaluations` → [evaluation-data.md](./evaluation-data.md).

### 오류 형식

모든 오류 응답은 파트너 Task API 와 같은 한 가지 모양이다. HTTP 상태 코드는 그대로 두고 본문만 이 모양으로 보낸다.

```json
{ "error": { "code": "session_not_found", "message": "응시 세션을 찾을 수 없습니다: <id>" } }
```

- 전역 필터 `presentation/filter/api-exception.filter.ts`(`APP_FILTER`, `app.module.ts`)가 모든 예외를 바꾼다.
  도메인 에러 → `domain-api-error.ts`, 그 밖의 `HttpException` → 상태별 코드(`http-exception-api-error.ts`),
  나머지 → 500 `internal_error`(메시지는 `내부 오류`, 실제 에러는 서버 로그).
- 코드를 직접 정할 땐 `ApiError`(`presentation/filter/api-error.ts`)를 던진다. 요청 파싱 실패는 `validationError(message)`.
- `message` 에는 ID·상태·이유만 담는다. 사용자가 보낸 값·업로드 내용·인증 정보는 넣지 않는다.
- 프론트(`shared/api/http-client.ts`)는 `HttpError.code`·`message` 로 읽고, 본문이 없으면 `GET /x 실패 (404)` 같은 기본 문구를 쓴다.

| code                                               | HTTP            | 언제                                                                                       |
| -------------------------------------------------- | --------------- | ------------------------------------------------------------------------------------------ |
| `validation_error`                                 | 400             | 요청 본문·쿼리·경로 값 형식 오류 (DTO 파싱, `users/:id` 정수 아님)                         |
| `bad_request`                                      | 400             | 그 밖의 400 (깨진 JSON 등)                                                                 |
| `exam_rule_violation`                              | 400             | 응시 규칙 위반 (자료·질문 횟수, 잠긴 파일, 최종 제출 후 수정 등)                           |
| `not_found`                                        | 404             | 없는 경로                                                                                  |
| `exam_not_found`                                   | 404             | 없는 과제 묶음                                                                             |
| `session_not_found`                                | 404             | 없는 응시 세션, 진행 중인 응시 없음(`sessions/latest`)                                     |
| `user_not_found`                                   | 404             | 없는 사용자                                                                                |
| `report_session_not_found`                         | 404             | 리포트 대상 응시 기록 없음                                                                 |
| `workspace_path_exists`                            | 409             | 새 파일 경로가 이미 있음 (`files/create`)                                                  |
| `user_email_taken`                                 | 409             | 이미 쓰는 이메일                                                                           |
| `conflict`                                         | 409             | 그 밖의 409                                                                                |
| `file_too_large`                                   | 413             | 요청 본문이 너무 큼                                                                        |
| `unauthorized` · `forbidden` · `too_many_requests` | 401 · 403 · 429 | 해당 상태의 프레임워크 예외. 응시 세션 토큰 없음(401)·불일치 또는 토큰 없는 이전 세션(403) |
| `exam_run_failed`                                  | 503             | 채점·실행 컨테이너 실패 (상세는 서버 로그)                                                 |
| `service_unavailable`                              | 503             | 그 밖의 503                                                                                |
| `internal_error`                                   | 500             | 예상하지 못한 오류                                                                         |

코딩 테스트 응시 API (`/api/exams`, `/api/exam-sessions/:id/...`) → [exam.md](./exam.md)

응시 세션 접근 토큰: `POST /api/exams/:id/sessions` 응답의 `accessToken`(32바이트 base64url, 이때 한 번만)을 `/api/exam-sessions/:id/**` 모든 요청과 `sessions/latest` 에 `X-Exam-Session-Token` 헤더로 보낸다. 서버는 sha256 해시만 `exam_sessions.accessTokenHash` 에 두고 상수 시간으로 비교한다(`presentation/guard/exam/exam-session-token.guard.ts`). 토큰 도입 전에 만든 세션(해시 NULL)은 403 으로 잠긴다.

| 메서드 | 경로                                                  | 내용                                                                                                                                           |
| ------ | ----------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| GET    | `/api/exams`                                          | 과제 목록 `{id,title,kind,timeLimitMin,stageTwoTimeLimitMin,availability}`                                                                     |
| GET    | `/api/exams/:id/readme`                               | `{ readme }` (준비 중 과제도 미리보기)                                                                                                         |
| POST   | `/api/exams/:id/sessions`                             | body `{ candidateId }` 응시 시작(작업 공간 생성) → 세션 + `accessToken`(이때 한 번만)                                                          |
| GET    | `/api/exams/:id/sessions/latest?candidateId=`         | 헤더 `X-Exam-Session-Token` 필수. 그 토큰으로 열리는 이 과제·응시자의 세션 / 401 / 404                                                         |
| GET    | `/api/exam-sessions/:id`                              | 세션(README·받은 자료·질문·2단계)                                                                                                              |
| POST   | `/api/exam-sessions/:id/materials`                    | body `{ materialId }` 자료 요청                                                                                                                |
| POST   | `/api/exam-sessions/:id/questions`                    | body `{ question }` 진행자 질문                                                                                                                |
| GET    | `/api/exam-sessions/:id/files`                        | 작업 공간 파일 목록                                                                                                                            |
| GET    | `/api/exam-sessions/:id/file?path=`                   | 파일 읽기                                                                                                                                      |
| PUT    | `/api/exam-sessions/:id/file`                         | body `{ path, content }` 저장 (src/ 만)                                                                                                        |
| POST   | `/api/exam-sessions/:id/test-runs`                    | 응시 이미지에서 tsc + vitest, 케이스별 ms                                                                                                      |
| POST   | `/api/exam-sessions/:id/public-checks`                | 채점 이미지로 공개 수용 기준만 검사 (테스트 결과 탭)                                                                                           |
| POST   | `/api/exam-sessions/:id/submissions`                  | body `{ stage, final }` 즉시 접수 → `{ stage, final, submittedAt, finishedAt }`. 채점(공개+숨은)은 백그라운드로 `exam_submissions` 에만        |
| GET    | `/api/exam-sessions/:id/assistant`                    | AI 대화 기록(DB) — 다시 들어올 때 복원                                                                                                         |
| POST   | `/api/exam-sessions/:id/assistant`                    | body `{ message, activeFile }` AI 도우미(Gemini) 대화. 이전 대화는 서버가 DB 기록(차단 제외 최근 10번)으로 넣는다                              |
| POST   | `/api/exam-sessions/:id/files/create`                 | body `{ path }` 빈 파일 생성 → 204. 이미 있는 경로면 409 `workspace_path_exists` (src/ 만)                                                     |
| POST   | `/api/exam-sessions/:id/hints`                        | body `{ section }` 힌트 1회 사용 → 그 절에서 아직 모르는 항목 1개 공개 `{ answer, revealedUnitIds, hints }`. 세션당 3회, 다 쓰면 400           |
| POST   | `/api/exam-sessions/:id/files/reset`                  | 작업 공간을 시작 코드로 초기화                                                                                                                 |
| POST   | `/api/exam-sessions/:id/files/delete`                 | body `{ path }` 파일·폴더 삭제 (src/ 만)                                                                                                       |
| POST   | `/api/exam-sessions/:id/files/move`                   | body `{ from, to }` 이동·이름 바꾸기                                                                                                           |
| POST   | `/api/exam-sessions/:id/files/copy`                   | body `{ from, to }` 복사                                                                                                                       |
| POST   | `/api/exam-sessions/:id/terminal`                     | body `{ command }` 허용 목록 명령 실행. 서버 실행 명령(`./gradlew bootRun`·`java -jar …`·`npm run dev`)은 미리보기 서버 시작 → `serverStarted` |
| POST   | `/api/exam-sessions/:id/preview`                      | 미리보기 서버 시작(프론트 Vite·백엔드 Spring) → `{ baseUrl, defaultPath, api }`                                                                |
| DELETE | `/api/exam-sessions/:id/preview`                      | 미리보기 서버 종료                                                                                                                             |
| POST   | `/api/exam-sessions/:id/preview/requests`             | body `{ method, path, body?, contentType? }` 백엔드 과제 서버로 HTTP 중계 → `{ status, contentType, body, durationMs }`                        |
| GET    | `/api/exam-sessions/:id/reflection`                   | 마무리 질문 `{ status('generating'\|'ready'\|'completed'), submittedAt, questions: [{ position, kind, question, answer }] }` (최종 제출 후만)  |
| PUT    | `/api/exam-sessions/:id/reflection/answers/:position` | body `{ answer }` (3000자) 답 자동 저장 → 204. 완료 전까지만                                                                                   |
| POST   | `/api/exam-sessions/:id/reflection/complete`          | 답 잠금(빈 답도 허용, 이미 완료면 그대로 200) → 마무리 질문 응답                                                                               |

## DB

MySQL 8.4 (docker compose `mysql`, `localhost:3306`, 사용자 `wing`/`wing`, DB `wing`). backend 만 접근한다.
TypeORM + 마이그레이션 → [backend.md](./backend.md#db-mysql--typeorm).
엔드포인트를 추가하면 이 목록도 갱신한다.

| 테이블                       | 기능   | 내용                                                                                                                                                                                      |
| ---------------------------- | ------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `users`                      | user   | 예시 기능                                                                                                                                                                                 |
| `exam_sessions`              | exam   | 응시 세션 1개 = 1행. 접근 토큰 sha256(`accessTokenHash`, 이전 세션 NULL)·응시자 ID·과제·단계·2단계 시작·마지막 검사 결과(`lastCheck`)·최종 제출 시각 (이어서 응시)                        |
| `exam_material_requests`     | exam   | 자료 요청 1회 = 1행 (단계·자료 id·시각)                                                                                                                                                   |
| `exam_facilitator_questions` | exam   | 문제정의 에이전트 질문 1회 = 1행 (질문·매칭 주제·답·시각·판별 근거 `matcher` JSON)                                                                                                        |
| `exam_problem_reveals`       | exam   | 문제정의 에이전트가 알려 준 README 항목 1개 = 1행 (세션·항목 id `req-1`·`acc-2`·`api-3`·질문 id·시각). 세션 화면의 문제 탭과 공개 기준 문장 공개에 쓴다                                   |
| `exam_workspace_files`       | exam   | 세션의 작업 코드. (세션, 경로) = 1행, 내용은 `mediumblob`. 실행할 때마다 임시 폴더에 풀어 컨테이너로 `docker cp`                                                                          |
| `exam_starter_files`         | exam   | 응시 이미지에서 꺼낸 시작 코드 캐시. (이미지, 경로) = 1행. 응시 시작·초기화 때 작업 공간으로 복사                                                                                         |
| `exam_task_builds`           | exam   | Task API 빌드 캐시 (제목·상태·템플릿·README·facilitator·이미지 해시). 승인된 빌드는 계속, 검토 중 빌드는 목록을 받을 때 갱신                                                              |
| `exam_assistant_turns`       | exam   | AI 도우미(코딩 에이전트) 대화 1회 = 1행. `channel`(coding), `payload`(JSON): 질문(개인정보 가림)·답변·도구 호출·AI가 쓴 코드·차단 사유·유출 원문                                          |
| `exam_submissions`           | exam   | 제출 1회 = 1행 (제출 즉시 `setup='grading'` 으로 생기고 채점 뒤 채워짐, 실패 `grade_failed`). `code`(JSON 전체 src)·`publicChecks`·`gradeResult`(숨은 케이스 포함 원본)                   |
| `exam_reflection_questions`  | exam   | 최종 제출 후 마무리 질문 1개 = 1행 (`position` 1~4 · `kind` · 질문 · 답 · `generatedBy` llm/fallback · `answeredAt` = 답변 제출 시각). (세션, 번호) 유일                                  |
| `report_display_numbers`     | report | 블라인드 번호표. 응시(세션)마다 번호 1개(`displayNumber` 자동 증가 → 화면 `C-01`). 리포트 API 가 처음 본 세션에 응시 시작 순서대로 번호를 붙여 저장하고, 이후엔 저장된 번호를 그대로 쓴다 |
