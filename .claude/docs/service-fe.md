# service-fe

사용자용 SPA. 구조·규칙은 [frontend.md](./frontend.md) 를 따르고, 여기에는 service-fe 에만 해당하는 것만 적는다.

| 항목         | 값                                                   |
| ------------ | ---------------------------------------------------- |
| 위치         | `apps/service-fe`                                    |
| URL (Docker) | `http://localhost/`                                  |
| URL (로컬)   | `http://localhost:5173/`                             |
| Vite `base`  | `/`                                                  |
| API          | `/api/*` → Vite proxy → backend (`API_PROXY_TARGET`) |
| 실행         | `pnpm --filter service-fe dev`                       |

## ⛔ 사용자는 /admin 으로 갈 수 없다

`/admin` 이하는 admin-fe 전용이다. service-fe 에서는 **라우트도, 링크도, 이동도 만들 수 없다.** 네 겹으로 막혀 있다.

| 단계        | 무엇이 막나                                                                                                    | 위치                                              |
| ----------- | -------------------------------------------------------------------------------------------------------------- | ------------------------------------------------- |
| ESLint      | `createFileRoute('/admin…')`, `'/admin…'` 문자열·템플릿, `https://…/admin…` (href·Link·navigate·redirect 전부) | `eslint.config.js` → `reservedPathPrefixes`       |
| 라우트 트리 | 생성된 `route-tree.gen.ts` 에 `/admin` 이하 URL 이 있으면 lint·typecheck·build 실패                            | `scripts/reserved-routes.ts`, `pnpm routes:check` |
| Vite        | dev 중 라우트가 생기면 에러 오버레이, build 실패                                                               | `reservedRoutesGuard()`                           |
| 서버        | service-fe 서버(5173, preview)로 들어온 `/admin…` 요청은 **403**                                               | `blockReservedPaths()`                            |

- `/administrator` 처럼 접두사만 같은 경로는 허용된다(정확히 `/admin` 또는 `/admin/…` 만 금지, 대소문자 무시).
- 관리자 기능이 필요하면 **admin-fe 에 만든다.** 이 규칙을 우회하거나 끄지 않는다.
- 금지 목록을 바꿔야 하면 `scripts/reserved-routes.ts` 의 `RESERVED_ROUTE_PREFIXES` 와
  `eslint.config.js` 의 `reservedPathPrefixes` 를 함께 바꾸고 사용자에게 확인받는다.

## 현재 상태

| 라우트 (URL)                | 파일                                      | 내용                                           |
| --------------------------- | ----------------------------------------- | ---------------------------------------------- |
| `/`                         | `src/routes/index.tsx`                    | 응시자 ID → 과제 선택(직무 탭·검색)·응시 시작  |
| `/about`                    | `src/routes/about.tsx`                    | 소개 (헤더가 없어 링크 없음, URL 로만)         |
| `/exam-sessions/$sessionId` | `src/routes/exam-sessions/$sessionId.tsx` | 응시 화면 (질문·IDE·AI) → [exam.md](./exam.md) |
| (not found)                 | `src/routes/__root.tsx`                   | `shared/ui/route-not-found`                    |

| feature       | 내용                                                                                          |
| ------------- | --------------------------------------------------------------------------------------------- |
| `layout`      | `AppLayout` — 헤더 없음, 전체 높이 Outlet, devtools                                           |
| `exam`        | 과제 목록·응시 화면 — 질문·파일 트리·Monaco·테스트·AI 도우미 · 최종 제출 후 마무리 질문 3~4개 |
| `site-access` | 접속 로그인 폼·게이트(`SiteAccessGate`) → 아래 "접속 로그인"                                  |

화면·feature 를 추가하면 이 표를 갱신한다.

## 접속 로그인

응시 화면도 nginx(`task-nginx`) Basic 인증 뒤에 있다. admin-fe 와 같은 방식으로 브라우저 id/pw 창 대신 화면 폼으로 받는다
(→ [admin-fe.md](./admin-fe.md#관리자-로그인)). 응시자 ID 확인보다 먼저 뜬다.

- `routes/__root.tsx` 가 `SiteAccessGate` 로 `AppLayout` 을 감싼다. 이 탭에서 아직 로그인하지 않았으면 폼만 보인다.
- 로그인한 뒤 접속이 끊기면(계정 삭제) 화면을 내리지 않고 그 위에 다시 로그인 덮개를 띄운다 — 응시 화면의 저장 안 된 코드(자동 저장 1.5초)·열린 탭을 잃지 않게.
  다시 로그인하면 그대로 이어진다.
- 확인은 입력값으로 `GET /api/health`(`verifyCredentials`). 저장은 메모리 + `sessionStorage`(`wing.site.credentials`, `shared/api/site-credentials.ts`). 탭을 닫으면 지워진다.
- `http-client` 의 모든 요청에 `Authorization: Basic` + `credentials: 'omit'`(빼면 nginx 401 의 `WWW-Authenticate` 로 브라우저 창이 뜬다). 응시 토큰 헤더(`X-Exam-Session-Token`)와 함께 간다.
- 계정을 지우는 건 **`WWW-Authenticate: Basic` 이 붙은 401 만**이다(nginx). backend 의 401(응시 토큰 없음 `unauthorized`)에는 이 헤더가 없어 로그인은 그대로 둔다.
- 운영 nginx 는 `/api/` 전체를 Basic 으로 잠가야 한다(`/api/exams`·`/api/exam-sessions` 도 연다면 이 로그인이 뜻이 없다). 정적 파일 `/` 는 열어도 된다.

## 코드 에디터 하이라이트

응시 화면 에디터(`shared/ui/code-editor.tsx`)는 Monaco 위에 Shiki(`@shikijs/monaco`)의 TextMate 문법을 얹어 VS Code Dark+/Light+ 색으로 칠한다(`shared/utils/monaco-highlighter.ts`). Shiki 는 에디터가 처음 뜰 때 지연 로드되고, 그 전까지는 Monaco 기본 테마(`vs-dark`/`vs`)로 보인다. Monaco 언어 id(`typescript`·`javascript`)는 그대로 두어 TS 자동완성·문법 오류 표시를 유지하고, 토큰화만 Shiki 의 `tsx`·`jsx` 문법으로 바꿔 JSX 태그·속성을 구분한다. Shiki 가 맡는 언어는 `SHIKI_LANGUAGE_BY_MONACO_LANGUAGE` 에 있고, 나머지는 Monaco 내장 Monarch 로 칠한다.
