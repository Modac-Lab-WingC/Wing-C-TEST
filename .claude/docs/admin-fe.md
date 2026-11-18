# admin-fe

관리자용 SPA. 구조·규칙은 [frontend.md](./frontend.md) 를 따르고, 여기에는 admin-fe 에만 해당하는 것만 적는다.

| 항목         | 값                                                         |
| ------------ | ---------------------------------------------------------- |
| 위치         | `apps/admin-fe`                                            |
| URL (Docker) | `http://localhost/admin` (nginx 가 `/admin/` 을 이 앱으로) |
| URL (로컬)   | `http://localhost:5174/admin/`                             |
| Vite `base`  | `/admin/`                                                  |
| 라우터       | `basepath` = `import.meta.env.BASE_URL` → `/admin`         |
| API          | `/api/*` → Vite proxy → backend (`API_PROXY_TARGET`)       |
| 실행         | `pnpm --filter admin-fe dev`                               |

## /admin basepath

- 모든 화면은 `/admin` 아래에 있다. 라우트 파일 경로에는 `/admin` 을 **쓰지 않는다**.
  `src/routes/users/index.tsx` → 실제 URL `/admin/users`.
- `<Link to="/users">` 처럼 basepath 없이 쓴다. 라우터가 `/admin` 을 붙인다.
- 정적 파일(`public/`)도 `/admin/` 아래로 서빙된다. 코드에서 경로를 쓸 땐 `import.meta.env.BASE_URL` 을 쓴다.
- nginx 는 `/admin` → `/admin/` 으로 301 한다.

## 현재 상태

| 라우트 (URL)                   | 파일                                   | 내용                                                                          |
| ------------------------------ | -------------------------------------- | ----------------------------------------------------------------------------- |
| `/admin/`                      | `src/routes/index.tsx`                 | 관리자 홈 + backend 헬스                                                      |
| `/admin/candidates`            | `src/routes/candidates/index.tsx`      | 지원자 목록 (루브릭 항목별 점수, 필터·정렬)                                   |
| `/admin/candidates/:sessionId` | `src/routes/candidates/$sessionId.tsx` | 평가 리포트 (제출 기록, 결과 평가, 과정 평가, 점수 확정, 면접 질문, 타임라인) |
| `/admin/builds`                | `src/routes/builds/index.tsx`          | Task API 공통 과제 빌드 목록 (상태 필터 전체/검토/승인/실패)                  |
| `/admin/builds/:buildId`       | `src/routes/builds/$buildId.tsx`       | 빌드 상세 (진행, 검증, 테스트, 검토 표시, 이미지 묶음, 전달, 문제 보기)       |
| `/admin/about`                 | `src/routes/about.tsx`                 | 소개                                                                          |
| (not found)                    | `src/routes/__root.tsx`                | `shared/ui/route-not-found`                                                   |

| feature         | 내용                                                                                                    |
| --------------- | ------------------------------------------------------------------------------------------------------- |
| `layout`        | `AppLayout` — 헤더 내비(`NAV_ITEMS`), Outlet, devtools                                                  |
| `health-check`  | `GET /api/health` 호출·표시                                                                             |
| `report`        | 평가 리포트. 데이터 양식은 `types/report.ts`, backend `GET /api/admin/reports(/:sessionId)` 에서 받는다 |
| `build`         | Task API 빌드 보기 (읽기만). Task API 를 바로 부른다 → 아래 "Task API 화면"                             |
| `task-api-auth` | Task API 로그인 폼, 로그아웃 버튼, 라우트 `errorComponent`(`TaskApiLoadError`)                          |

### Task API 화면 (빌드)

Task API `/ui/` 의 빌드 화면을 옮겨 온 것이다. 명세·실행 화면, 빌드 승인·다시 요청은 아직 없다.

- 호출: `shared/api/task-api-client.ts` 의 `taskApiGet` 이 `VITE_TASK_API_BASE_URL` + 경로를 부른다(Wing `/api` 를 거치지 않음 →
  [architecture.md](./architecture.md#요청-흐름)). `apps/admin-fe/.env.example` 을 `.env` 로 복사해서 쓴다. 운영 빌드는
  `.deploy/run.sh` 가 `--build-arg VITE_TASK_API_BASE_URL`(기본 `https://180.80.194.21`, `WING_TASK_API_URL`)로 넣는다.
- 로그인: 계정이 없거나 틀려 401 이면 라우트 `errorComponent` 자리에 로그인 폼이 뜬다. 맞는지 `GET /builds?limit=1` 로 확인한 뒤
  `sessionStorage`(`wing.taskApi.credentials`)에 두고 요청마다 `Authorization: Basic` 으로 보낸다(`credentials: 'omit'`). 탭을 닫으면 지워진다.
- 타입: `shared/types/task-api.gen.ts` 는 Task API OpenAPI 에서 만든 생성물이다(lint·prettier 제외). Task API 가 바뀌면
  `curl -u <계정> https://180.80.194.21/openapi.json -o /tmp/task-api.json` 후
  `pnpm --filter admin-fe task-api:types /tmp/task-api.json`. 화면 타입은 `features/build/types/build.ts` 에서 이름만 붙여 쓴다.
- 생성 중인 빌드는 5초마다 `GET /builds/{id}` 만 다시 읽어 진행을 갱신하고, 끝나면 페이지 전체를 다시 읽는다(`use-build-progress.ts`).
- 문제 보기 창: README(`/readme` 의 `content`), 원래 판(같은 응답의 `full`, 있을 때만 탭이 보인다), 진행자 보기(`/facilitator`).
- 빌드 승인 화면을 붙일 때: `GET /builds/{id}/approval` 은 승인 thread 를 **시작**한다. 라우터가 `defaultPreload: 'intent'` 라
  loader 에 넣으면 링크에 마우스만 올려도 시작되므로, 승인 폼을 열 때 부른다.

### report feature — 현재 상태

- `api/get-reports.ts` 의 `getReportSummaries`·`getReport(sessionId)` 가 backend `GET /api/admin/reports`·`GET /api/admin/reports/:sessionId` 를 부른다. 404 면 `null` → 화면은 not found. 서버가 꺼져 있거나 다른 오류면 `components/report-load-error.tsx`("다시 시도")를 보여 준다.
- backend 는 아직 샘플 응시 기록(C-01~C-03)을 돌려주고 점수·면접 질문은 빈 값이다. 그래서 지금 화면의 점수 칸은 모두 "채점 전"이다. 목록의 최종 점수(확정 점수가 있으면 확정 점수, 아니면 AI 점수)는 채점이 붙을 때 backend 가 계산해서 보낸다.
- 데이터 양식은 코딩 테스트 응시 기록(`feat/problem-solve` 브랜치 `exam.md` 의 `exam_sessions`·`exam_assistant_turns`·`exam_submissions`, 세션의 자료 요청·진행자 질문)에 맞췄다. 1단계·2단계, 제출 회차별 공개·숨은 테스트 통과 수, 타임라인 종류(자료 요청·진행자 질문·AI에게 질문·AI 답변·AI 거절·AI 코드 수정·단계 시작·제출·꼬리질문 답).
- 블라인드: 화면과 주소에는 응시자 ID(이메일·응시 코드·이름이 올 수 있음) 대신 익명 번호(`displayId`, 예: C-01)와 세션 ID 를 쓴다. 응시자 ID 는 리포트 머리의 "응시자 ID 보기"를 누를 때만 보인다. 번호는 backend 가 응시(세션)마다 하나씩 정해 `report_display_numbers` 테이블에 저장하므로, 지원자가 늘어도 이미 받은 번호는 바뀌지 않는다.
- 점수 확정·다시 채점은 화면 상태만 바꾼다(저장 안 됨).
- 지원자 목록은 평균을 내지 않고 루브릭 항목별 점수를 그대로 보여 준다(확정된 지원자는 확정 점수, 아니면 AI 점수). 항목 열은 데이터에 들어 있는 항목으로 만들고, 짧은 이름은 `constants/report-labels.ts` 의 `CRITERION_SHORT_LABEL`(없으면 원래 이름).
- 필터(검색·상태·항목 점수 하한·보류 있는 지원자만)와 정렬은 화면 상태(`hooks/use-candidate-list-view.ts`)로만 갖는다. 계산은 `utils/candidate-list-view.ts`. 정렬은 머리글(지원자·상태·각 항목)을 누를 때마다 오름차순 → 내림차순 → 원래 순서이고, 보류·채점 전인 지원자는 방향과 상관없이 맨 아래다.
- 결과 평가(생성팀 `target_competencies` 별 1~5점)와 과정 평가(`ai_axes` 4축)는 팀 확정 전 가정이다. 화면에 "가정 · 팀 확인 필요" 표시가 붙어 있다.

화면·feature 를 추가하면 이 표를 갱신한다.

## 아직 없는 것 (추가 시 이 문서에 기록)

- 인증·권한: 현재 `/admin` 은 누구나 열 수 있다. 실제 보호는 backend 인증 + 라우트 `beforeLoad` 가드로 해야 한다.
- 서버 상태 관리(TanStack Query 등), 폼 라이브러리.
