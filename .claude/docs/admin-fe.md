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

| 라우트 (URL)                                          | 파일                                                          | 내용                                                                          |
| ----------------------------------------------------- | ------------------------------------------------------------- | ----------------------------------------------------------------------------- |
| `/admin/`                                             | `src/routes/index.tsx`                                        | 대시보드 — 할 일 카운트 4개 + 점수 확정·명세 승인·빌드 검토 대기 목록(각 5건) |
| `/admin/candidates`                                   | `src/routes/candidates/index.tsx`                             | 지원자 목록 (루브릭 항목별 점수, 필터·정렬)                                   |
| `/admin/candidates/:sessionId`                        | `src/routes/candidates/$sessionId.tsx`                        | 평가 리포트 (제출 기록, 결과 평가, 과정 평가, 점수 확정, 면접 질문, 타임라인) |
| `/admin/companies`                                    | `src/routes/companies/index.tsx`                              | 회사 목록 (실행·빌드 수, 승인 대기·검토 수, 최근 활동 순)                     |
| `/admin/companies/:companyId`                         | `src/routes/companies/$companyId/index.tsx`                   | 한 회사의 탭 `?tab=` — 명세 실행·빌드·회사 사례·채용담당자 인터뷰             |
| `/admin/companies/:companyId/incidents/new`           | `src/routes/companies/$companyId/incidents/new.tsx`           | 회사 사례 작성 (등록 전 다시 보기)                                            |
| `/admin/companies/:companyId/incidents/:incidentId`   | `src/routes/companies/$companyId/incidents/$incidentId.tsx`   | 회사 사례 상세·공유 승인·보관                                                 |
| `/admin/companies/:companyId/interviews/new`          | `src/routes/companies/$companyId/interviews/new.tsx`          | 채용담당자 인터뷰 시작 (이 회사 공고 고르기)                                  |
| `/admin/companies/:companyId/interviews/:interviewId` | `src/routes/companies/$companyId/interviews/$interviewId.tsx` | 인터뷰 ②~⑨ 단계 (대화·사례·답안·역량·과제 검토·승인·빌드·폐기)                |
| `/admin/specs`                                        | `src/routes/specs/index.tsx`                                  | 탭 `?tab=` — 실행 목록(기본, 표·필터·페이지) / 새 명세 만들기(공고·이력서)    |
| `/admin/specs/:runId`                                 | `src/routes/specs/$runId.tsx`                                 | 실행 진행·명세 결과·명세 승인, 확정 뒤 과제 생성(빌드 등록)                   |
| `/admin/builds`                                       | `src/routes/builds/index.tsx`                                 | 빌드 목록 표 (검색·상태·신입/경력·회사 필터, 20건씩)                          |
| `/admin/builds/:buildId`                              | `src/routes/builds/$buildId.tsx`                              | 빌드 상세 — 왼쪽 탭(결과·테스트·문제·묶음·전달) + 오른쪽 승인 칸              |
| (not found)                                           | `src/routes/__root.tsx`                                       | `shared/ui/route-not-found`                                                   |

| feature        | 내용                                                                                                                                                                       |
| -------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `layout`       | `AppLayout` — shadcn `Sidebar`(접으면 아이콘, `constants/nav.ts` 의 `NAV_GROUPS`) + 상단 breadcrumb, 사이드바 아래 `actions`(서버 상태·로그아웃)                           |
| `health-check` | `GET /api/health` — 사이드바 아래 한 줄(누르면 다시 확인)                                                                                                                  |
| `report`       | 평가 리포트. 데이터 양식은 `types/report.ts`, backend `GET /api/admin/reports(/:sessionId)` 에서 받는다                                                                    |
| `build`        | Task API 빌드 보기·승인·다시 요청, 명세 화면에 끼우는 과제 생성 칸(`BuildRequestPanel`) → 아래                                                                             |
| `company`      | 회사 목록 카드·요약 (`summarizeCompanies` — 실행·빌드를 회사로 합쳐 셈). 회사 화면은 라우트가 spec·build 컴포넌트를 조합한다                                               |
| `incident`     | 회사 결정적 사건(회사 사례) 목록·작성·상세·공유 승인·보관 → 아래 "회사 사례"                                                                                               |
| `interview`    | 채용담당자 인터뷰로 공고 과제 만들기·승인 → 아래 "채용담당자 인터뷰"                                                                                                       |
| `spec`         | Task API 명세 생성(공고·이력서·실행)·진행·결과·승인 → 아래 "Task API 화면"                                                                                                 |
| `dashboard`    | 대시보드 카드(`StatCard`)·할 일 패널(`DashboardPanel`). 데이터는 라우트(`routes/-dashboard-summary.ts`)가 빌드·실행·리포트를 따로 받아(하나 실패해도 나머지는 보임) 넘긴다 |
| `admin-auth`   | 관리자 로그인 폼, 게이트(`AdminAuthGate`), 로그아웃 버튼 → 아래 "관리자 로그인"                                                                                            |

화면 이동 중 0.3초가 넘으면 `shared/ui/route-pending.tsx`(skeleton)를 보인다(`app/router.ts` `defaultPendingComponent`). 첫 로드(새로 고침)는 라우터가 다 받을 때까지 빈 화면이다.
화면 뼈대(모든 라우트 같음): `shared/ui/page.tsx` 의 `Page`(폭 `wide` 2xl 기본 · 입력 폼은 `width="form"` 4xl) + `PageHeader`(title·badges·description·meta·actions).
목록·회사 상세의 오른쪽 위는 `RefreshButton`. 화면 안 "← 목록" 링크는 두지 않는다 — 앱 헤더 breadcrumb 의 부모가 링크다.
breadcrumb 는 라우트 `staticData.breadcrumb`(`(params) => Crumb[]`, `shared/types/breadcrumb.ts`, 타입 등록은 `app/router.ts`)로 정한다. 새 라우트를 만들면 같이 단다.
오류·없는 페이지는 `PageState`(shadcn `Empty`), 부분 로딩은 `LoadingBlock`(skeleton).
목록의 상태 필터는 주소에 둔다 — `/builds?status=review`, `/specs?status=awaiting_approval`, `/candidates?status=scored`(라우트 `validateSearch`). 대시보드 카드·"모두 보기"는 이 주소로 바로 간다. 검색·신입/경력·회사 같은 나머지 필터는 화면 상태다.
고른 상태는 0건이어도 칩으로 보인다(빌드는 기본 칩에 없는 상태면 칩을 덧붙인다). 상태 값 목록은 라벨 상수에서 만든다 — `RUN_STATUSES`(`spec-labels.ts`)·`BUILD_STATUSES`.
라우터가 `validateSearch` 가 버린 값도 그대로 넘기므로(`search.strict` 꺼짐) 목록이 어긋나도 겉으로 드러나지 않는다 — 새 상태는 라벨 상수에만 더한다.
탭 화면은 탭 내용을 그려 둔다(`shared/ui/kept-tabs-content.tsx` 의 `KeptTabsContent` = `forceMount` + 숨김). 처음 열 때 불러오는 탭은 `useOpenedTabs`(`shared/hooks/use-opened-tabs.ts`)로
연 적 있는 탭만 그린다 — `/specs`(목록 검색·새 명세 입력이 탭을 오가도 남음), 회사 상세의 사례·인터뷰(탭을 오가도 다시 부르지 않음).
새로 고침(F5) 첫 화면은 `index.html` 의 정적 뼈대(`#app-boot`, `src/styles/global.css`)가 `#root` 가 찰 때까지 보인다(CSS `:has` 로 숨김).
공용 부품: 목록 페이지 `usePagination`·`ListPagination`, 검색 `SearchInput`·`matchesQuery`(빈칸 무시·대소문자 무시 포함 검색), 회사 고르기 `CompanySelect`("회사 정보 없음"은 `company_id` 가 null·빈 문자열인 항목 — `companyFilterValue` 로 고르기·거르기가 같은 값을 쓴다), 접고 펴기 `Disclosure`(shadcn `Collapsible`), 선택 `NativeSelect`(shadcn `native-select`), 버튼 묶음 `ChoiceButtons`(`ToggleGroup`), 안내 `Notice`(`Alert`), 구역 `PageSection`(`Card`).

Task API 화면의 라우트 `errorComponent` 는 `shared/ui/task-api-load-error.tsx`(`TaskApiLoadError`, 메시지 + 다시 시도)다.

### 관리자 로그인

문지기는 nginx(`task-nginx`) Basic 인증이다. 새 계정 체계 없이 같은 htpasswd 계정을 브라우저 id/pw 창 대신 화면 폼으로 받는다.
service-fe 응시 화면도 같은 방식이다 → [service-fe.md](./service-fe.md#접속-로그인).

- `routes/__root.tsx` 가 `AdminAuthGate` 로 `AppLayout` 을 감싼다. 저장된 계정이 없으면 어느 주소로 들어와도(딥링크 포함) 주소는 그대로 두고
  로그인 폼만 보인다. 로그인하면 `router.invalidate()` 로 그 화면 loader 를 다시 돌린다.
- 확인: 입력값으로 Wing `GET /api/health` 를 부른다(`verifyCredentials`, `shared/api/http-client.ts`). nginx 가 `/api/health` 를 잠가 둘 때만 의미가 있고,
  로컬 `pnpm dev`(nginx 없음)는 아무 값이나 통과한다.
- 저장: 메모리 + `sessionStorage`(`wing.taskApi.credentials`, 키 이름은 예전 그대로) — `shared/api/admin-credentials.ts`. 탭을 닫으면 지워지고 새 탭은 다시 로그인한다.
- 전송: `http-client`(Wing `/api`)와 `task-api-client`(Task API) 모두 `Authorization: Basic` + `credentials: 'omit'`. 저장값이 없으면 요청을 보내지 않고 401 오류를 낸다.
- **`credentials: 'omit'` 을 빼지 않는다.** nginx 401 은 항상 `WWW-Authenticate: Basic` 을 붙이므로 기본값(same-origin) fetch 면 브라우저가 id/pw 창을 띄운다.
  omit 이면 띄우지 않는다(헤드리스 Chromium, CDP `Fetch.authRequired` 로 같은 출처에서 확인, 2026-11-20).
- 401: 그 요청에 쓴 계정이 아직 저장값이면 지운다(`discardAdminCredentials` — 다시 로그인한 뒤 늦게 도착한 이전 요청의 401 이 새 계정을 지우지 않게).
  지우면 게이트가 구독(`useSyncExternalStore`)으로 바로 폼을 띄운다 — 화면 로딩·버튼 동작 어디서 나든 같다.
- 로그아웃: 사이드바 맨 아래 버튼(`AppLayout` 의 `actions` 자리에 라우트가 넣는다). 저장값만 지운다.

### Task API 화면 (명세·빌드)

Task API `/ui/` 의 작업대(명세)와 빌드 화면을 옮겨 온 것이다.

- 호출: `shared/api/task-api-client.ts` 의 `taskApiGet`·`taskApiPostJson`·`taskApiPostForm` 이 `VITE_TASK_API_BASE_URL` + 경로를 부른다(Wing `/api` 를 거치지 않음 →
  [architecture.md](./architecture.md#요청-흐름)). `apps/admin-fe/.env.example` 을 `.env` 로 복사해서 쓴다. 운영 빌드는
  `.deploy/run.sh` 가 `--build-arg VITE_TASK_API_BASE_URL`(`.deploy/.env` 의 `WING_TASK_API_URL`, 필수)로 넣는다.
- 로그인: 앱 전체의 관리자 로그인 계정을 그대로 쓴다(위 "관리자 로그인"). Task API 가 401 을 주면 저장값을 지우고 폼으로 돌아간다.
- 타입: `shared/types/task-api.gen.ts` 는 Task API OpenAPI 에서 만든 생성물이다(lint·prettier 제외). Task API 가 바뀌면
  `curl -u <계정> https://<운영 서버 IP>/task-api/openapi.json -o /tmp/task-api.json` 후
  `pnpm --filter admin-fe task-api:types /tmp/task-api.json`. 화면 타입은 `features/{build,spec}/types/*.ts` 에서 이름만 붙여 쓴다.
- 명세 생성(`/specs`): 공고는 새로 등록(`POST /postings/suggest` → 직군·업종·확인자 → `POST /postings`, 임시 공고)하거나
  찾아서 고른다(`GET /postings`, 입력 뒤 250ms). 이력서는 파일(pdf·docx·hwpx·txt, 10MB) 또는 텍스트(`resume.txt` 로 보냄) → `POST /runs`.
  이력서·공고 원문은 브라우저에서 Task API 로 바로 가고 Wing 서버를 지나지 않는다. 화면 상태 외에는 저장하지 않는다.
- 진행: SSE(`/runs/{id}/events`)는 쓰지 않는다 — `EventSource` 는 `Authorization` 헤더를 실을 수 없다. 실행 중이면 2.5초마다
  `GET /runs/{id}` 를 읽고(`use-run-progress.ts`), 승인 대기·끝나면 페이지를 다시 읽는다. 노드별 시간은 페이지에서 본 전환만 잰다.
  폴링·노드별 시간(`shared/hooks/use-polled-progress.ts`)과 단계 표시(`shared/ui/pipeline-progress.tsx`)는 공용이다 — 명세 쪽은 노드 목록(`RUN_PHASES`)과
  명세 규칙(노드 별칭·승인 대기·반려, `features/spec/utils/run-pipeline.ts`)만 넘긴다. 인터뷰 과제 생성(P1 #280)도 같은 부품에 노드 목록만 바꿔 쓴다.
- 명세 화면 배치(스크롤 줄이기): 머리글 아래 고정 바(`top-14`)가 곧 탭이다 — 요약(검토 N)·대조·공통 과제·확장 슬롯·경험 검증(승인 칸이 옆에 없을 때는 승인·과제 생성).
  승인 대기면 넓은 화면(xl)에서 승인 칸을 오른쪽에 붙여 둔다(`sticky`, 폼은 `@container` 질의). 과제 카드 안도 탭으로 나눈다 — 지원자에게 보이는 것 / 숨김(`TaskZoneTabs`).
  탭 내용은 모두 그려 두고(`KeptTabsContent`) "보러 가기"·ID 칩은 `shared/utils/reveal-anchor.ts` 의 `revealAnchor` 로 간다 —
  대상까지 올라가며 닫힌 탭을 열고(바깥 탭 → 카드 안 탭) 그린 다음 스크롤·강조한다.
  승인·과제 생성 탭을 보다가 승인 대기가 되면(그 탭이 오른쪽 칸으로 빠짐) 페이지를 다시 읽기 전에도 요약 탭을 보인다.
  요약의 검토 표시는 "검토할 것" 목록 — 표시마다 "보러 가기"로 해당 과제·흘림 검토·슬롯·주장 카드로 이동하며 잠깐 강조한다(`utils/run-flags.ts` 의 `target`,
  `utils/spec-anchors.ts`). 대조는 겹침·관련 경험만 표로, 공고에만 있는 역량은 접는다.
  공통 과제는 **지원자에게 보이는 것**(README 글·공개 요구(일반 판)·제출물·자료 제목·2단계 상황)과 **숨김 — 승인자·진행자만**(흘림 검토·공식 요구(문제 분석 판)·
  사실/추가 요구 표·유지할 원리(`invariant`)·함정 카드·자료 역할·본문·행동 기준) 두 구역으로 나눈다. 함정 카드는 함정마다 숨김 기준·허용 설계·단서 추가 요구를 모은다(`trap-cards.tsx`).
  r·p·f·c·t·h·d·a ID 는 칩으로 — 마우스를 올리면 내용, 누르면 그 항목으로 이동(`task-ref.tsx`, `utils/task-refs.ts`).
- 명세 승인: 승인·수정 요청(범위·과제 유형·슬롯 재배정·겹침 낮추기/되돌리기/올리기)·반려 → `POST /runs/{id}/approve`.
  검사 규칙은 `features/spec/utils/run-approval.ts`. 확정된 명세는 JSON 내려받기와 기능 개발형 과제마다 과제 생성
  (`POST /common-tasks/{id}/builds`, `features/build/components/build-request-panel.tsx` 를 라우트가 끼운다).
- 실행 목록(`/specs` 기본 탭): Task API `GET /runs`(limit 없이 전부, 최근 시작 순, 모든 승인자 공용)를 `getRecentRuns`(`features/spec/api/runs.ts`)가 부른다.
  shadcn `Table` 하나(`run-table.tsx`) — 공고·회사·신입/경력·상태·판·시작, 20건씩 페이지. 검색·상태(개수 표시)·신입/경력·회사 선택으로 거른다
  (`recent-runs.tsx`). 회사는 응답의 `company_id` 로 고르고(`shared/ui/company-select.tsx`, 회사 정보 없는 실행은 "회사 정보 없음"), 회사 칸은 회사 화면으로 이어진다.
  공고 이름 앞의 회사 이름은 뺀다(`withoutCompany`, `utils/posting-name.ts` — 회사 이름 뒤에 `/`·`·`·`-` 같은 구분자가 올 때만).
  목록에는 `posting_id` 만 있어 공고 이름은 `GET /postings/{id}` 로 받는다 — 이미 아는 이름은 `localStorage`(`wing.taskApi.postingLabels`)에서
  쓰고, 모르는 것만 4개씩 나눠 부른다(Task API 초당 10건 제한). 상태 필터(전체·승인 대기·진행 중·중단됨·완료·반려·실패)는 받은 목록을 화면에서 거른다
  (`recent-runs.tsx` — 서버 `?status=` 와 같은 계산이라 결과가 같다). 진행 중·중단됨·실패 줄에는 단계 이름을 붙인다(`run-table.tsx`).
- 중단·실패·이어서 하기(P1 #280 E): 재시작·배포로 끊긴 실행은 `interrupted`("중단됨")로 온다 — 예전 "멈춤 의심"(30분 넘게 그대로인 `running`) 배지는 없앴다.
  `interrupted`·`failed` 는 `TERMINAL_RUN_STATUSES` 이고 폴링도 멈춘다. 승인 칸에 멈춘 단계(`current_node`)·오류 종류(`failure`, `failed` 일 때 이름만)와
  [이어서 하기](`POST /runs/{id}/resume`, `run-stopped-panel.tsx`·`use-run-resume.ts`)를 둔다. 202 면 페이지를 다시 읽어 `running` 으로 폴링을 다시 시작하고,
  409 `run_not_resumable`(다른 요청이 먼저 이었음 등)이면 다시 읽기만 한다. 단계 표의 멈춘 노드는 `failed` 면 "멈춤", `interrupted` 면 "중단".
  `interrupted`·`failure` 는 `task-api.gen.ts` 를 다시 만들지 않고 `types/spec.ts` 에서 더했다.
- 삭제 공통(P1 `feat/delete-interviews-runs`): 인터뷰·명세 실행·빌드 모두 확인 창을 거쳐 `taskApiDelete`(204, 본문 없음)로 지운다 — 되돌릴 수 없다.
  상세에서 지우면 목록 화면으로 이동해 loader 로 다시 읽는다. DELETE 가 404 면 이미 지운 것으로 보고 같이 이동한다(오류로 띄우지 않음).
  409 는 `message` 를 보이고 상태를 다시 읽는다 — 실행·빌드 상세는 다시 읽으면 화면이 새로 그려져서 `window.alert` 로 보인다.
- 실행 지우기: `failed`·`interrupted` 승인 칸의 [실행 지우기] → `DELETE /runs/{id}`(`use-run-delete.ts`). 지원자 문서(이력서 원본·추출·가명화본)도 지워진다.
  이 두 상태는 폴링하지 않으므로 따로 멈출 것이 없다. 409 `run_not_deletable`(그 사이 이어서 하기·승인) → 메시지 + 다시 읽기. 목록 줄에는 버튼이 없다.
- 신입·경력(Task API 2026-11-19): 공고마다 한 번 정하고 같은 공고의 실행·과제·빌드가 같은 값을 쓴다. 응답의 `career_level`(`신입`·`경력`·null)과
  `career_level_source`(`confirmed` 사람이 정함 · `posting_text` 공고 문구로 추정 · null)를 `shared/ui/career-level-badge.tsx` 로 보인다 —
  추정이면 "○○ · 추정", 없으면 "미정". 빌드 목록·최근 실행·공고 찾기 결과에 배지, 빌드 목록·최근 실행에 신입/경력/미정 필터(`shared/utils/career-level.ts`).
  - 실행 만들기: 고른 공고가 `confirmed` 가 아니면 STEP 1 에 선택 칸(`run-career-field.tsx`, 추정값을 미리 고름)을 띄우고 `POST /runs` 에 `career_level` 을 같이 보낸다
    (`use-career-choice.ts`). 422 `career_level_required` 면 선택 칸을 띄우고 다시 보내게, 409 `career_level_conflict` 면 공고에서 바꾸라고 안내한다.
  - 공고에서 정하기·바꾸기·지우기: 고른 공고 카드의 `posting-career-editor.tsx` → `PUT /postings/{id}/career-level` `{ career_level, set_by }`
    (`set_by` 는 승인자 이름 기억값). null 이면 정한 값을 지워 추정값이나 미정으로 돌아간다.
  - 공고 등록: 추천 응답의 `career_level_candidate` 를 확인 칸 기본값으로 쓰고 `POST /postings` 에 `career_level` 을 넣는다. 고르지 않으면 실행 만들 때 고른다.
- 같은 공고 다시 등록(P1 #273): 직군 추천 응답의 `existing_posting_ids`(같은 회사·같은 원문)·`similar_posting_ids`(같은 제목, 다른 원문)를
  확인 칸 위에 알린다. 확정이 409 `posting_duplicate` 면 "그래도 따로 등록" 버튼 → `allow_duplicate: true` 로 다시 보낸다(`use-posting-confirm.ts`).
  명세 화면과 인터뷰의 "아직 공고가 없어요"가 같은 등록 칸을 쓴다. 이 두 칸은 `task-api.gen.ts` 를 다시 만들지 않고 `types/spec.ts` 에서 더했다
  (지금 OpenAPI 로 다시 만들면 `TaskItem` 이 Input/Output 으로 나뉘어 명세 화면 타입을 함께 고쳐야 한다).
- 공고 내용 보기(`features/spec/components/posting-detail.tsx`): 공고 찾기 줄마다(명세 화면·인터뷰 시작이 같은 `PostingSearch`)와 같은 공고 안내의 id 마다
  [공고 내용 보기] — 펼칠 때만 `GET /postings/{id}` 를 부른다(Task API 속도 제한 때문. 다시 펼치면 받은 내용을 먼저 보이고 새로 읽는다). 펼쳐도 고르지 않는다.
  실행 상세 헤더는 화면을 열 때 받은 공고로 [공고 내용]을 그리고, 인터뷰·빌드 상세 헤더는 라우트가 `renderPosting` 으로 넘긴다(interview·build feature 는 spec 을 import 못 함).
  P1 `lines`(`[{line_id, section, text}]`, 담당업무 → 자격요건 → 우대사항)를 절마다 묶고, 줄 옆 칩은 `competencies[].line_ids` 를 거꾸로 이어
  그 줄에서 잡힌 역량을 보인다(채운 칩 주 역량, 빈 칩 우대사항에만 나온 보조 역량). `lines` 가 없는 응답이면 안내 문구와 역량 칩만 보여 P1 과 어느 쪽을 먼저 배포해도 된다.
  `lines` 는 `task-api.gen.ts` 를 다시 만들지 않고 `types/spec.ts` 에서 선택 칸으로 더했다. 지원자 리포트 문제 정보 탭(Wing backend 경유)에는 아직 없다.
- 문제 고르기(P1 #274): 고른 공고로 `GET /postings/{id}/tasks`(이 공고와 이어진 공고에 승인된 문제, 최근 승인 순)를 읽고, 2개 이상이면 STEP 1 에
  고르기 칸(`run-task-field.tsx`, `use-task-choice.ts`)을 띄워 `POST /runs` 에 `common_id` 로 보낸다. 고르지 않으면 보내지 않는다. 이어진 공고에만 하나 있으면
  서버가 그것을 쓰므로 칸을 띄우지 않는다. 422 `common_task_choice_required` 면 칸을 띄우고, `common_task_not_choosable` 이면 다시 고르라고 안내한다.
  실행 도중 고른 문제가 교체·삭제되면 승인이 409 `chosen_task_unavailable` 로 막힌다(메시지 그대로 보임). 공고 잇기(`PUT /postings/{id}/link`) 화면은 아직 없다.
- 이름 입력(승인자·요청자 `wing.taskApi.reviewer`, 공고 확인자 `wing.taskApi.confirmedBy`)은 `localStorage` 에 기억한다(`shared/utils/remembered-name.ts`).
- 회사 화면: 회사 목록은 `GET /runs`·`GET /builds` 전부를 받아 `company_id` 로 합치고(shadcn `Card` 격자), 회사를 고르면 `GET /runs?company=<id>`·`GET /builds?company=<id>` 를
  같이 부른다. 회사 상세는 탭 `?tab=runs|builds|incidents|interviews`(기본 명세 실행) — 실행·빌드 탭에는 승인/검토 대기 수 배지, 표에서 회사 칸은 뺀다.
  사례·인터뷰 화면의 "← 회사" 링크는 해당 탭으로 돌아온다. 명세·빌드 목록의 회사 칸도 이 화면으로 이어진다(`shared/ui/company-link.tsx`). 회사 정보가 없는 항목은 회사 화면에 나오지 않는다.
- 빌드 목록: `GET /builds`(limit 없이 전부, 최근 순). shadcn `Table` 하나 — 빌드·회사·스택·신입/경력·상태·만든 시각, 20건씩 페이지.
  검색(제목·빌드 ID·공고)·상태(전체/검토 대기/승인/실패, 개수 표시)·신입/경력·회사 선택으로 거른다. 회사 묶음 보기는 없앴다 — 회사별로 보려면 회사 화면.
- 승인자·요청자 이름: 운영 데이터에 `"장윤성"` 처럼 따옴표째 저장된 값이 있어 표시할 때 벗긴다(`shared/utils/display-name.ts`). 보낼 때는 따옴표 없이 보낸다.
- 빌드 진행 막대 단계는 `contract → build → files → images → package` 다. `verifying` 은 단계가 아니라 상태다(builder 가 files 뒤에 상태만 바꾼다).
- 생성 중인 빌드는 5초마다 `GET /builds/{id}` 만 다시 읽어 진행을 갱신하고, 끝나면 페이지 전체를 다시 읽는다(`use-build-progress.ts`).
- 문제 섹션: README(`/readme` 의 `content`), 원래 판(같은 응답의 `full`, 있을 때만 탭이 보인다), 진행자 보기(`/facilitator`). 펼칠 때 읽는다.
- 빌드 상세 배치(스크롤 줄이기): 머리글 아래 왼쪽은 탭(결과 요약·테스트·검토 표시(검토 상태가 아닐 때)·문제·이미지 묶음·전달), 넓은 화면(xl)에서는
  오른쪽에 승인(또는 다시 요청) 칸을 붙여 둔다(`sticky`, 길면 그 안에서 스크롤) — 테스트를 보면서 판단한다. 머리글의 "문제 보기"는 문제 탭을 연다.
  검토 표시 탭을 보다가 검토 상태가 되면(그 탭이 없어짐) 결과 요약 탭을 보인다.
  결과 요약은 "통과 x/y" 와 완료/기대 밖을 따로 보이고 맨 위에 한 줄 요약(모두 맞으면 "n개 대상 생성 완료"), 오버레이 파일·해시는 "세부 정보"로 접는다(`utils/verify-targets.ts` 의 `problems`).
  테스트 표는 칸마다 통과/실패와 기대대로인지를 나눠 기대 밖 칸만 강조하고, 수용 기준(`h1`·`p1`)은 케이스 줄에 합친다(`utils/case-results.ts`).
  검토 상태에서는 검토 표시를 승인 폼 안에서만 보인다(따로 읽기 전용 목록을 두지 않음). 테스트 표는 좁은 왼쪽 칸에서도 대상 열이 다 보이게 설명 칸만 줄바꿈한다.
  이미지 묶음·전달은 기본으로 접는다. 상태 이름 `review` 는 "검토 대기".
- 빌드 승인(검토 상태): `GET /builds/{id}/approval` 은 승인 thread 를 **시작**한다. 미리 불러오기가 켜지면 loader 에 넣은 요청은
  링크에 마우스만 올려도 나가므로, 승인 칸 컴포넌트가 화면에 그려질 때 부른다(`build-approval-form.tsx`).
  - 검토 표시(`flags`)마다 판단(확인 `confirmed`·고침 `fixed`·알고 받아들임 `accepted_risk`)을 하나씩 고르고, 받은 `flag_id`·`text` 를 그대로 돌려보낸다.
    승인 요청이 422 `build_approval_invalid` 면 `error.message` 를 승인 칸 아래에 보이고(빌드는 그대로 승인 대기), 409(승인 대기가 아님)면 알림 뒤 다시 읽는다.
  - '함정 아님' 표시(P1 #341·#347, `text` 가 `함정 아님(채점 유지): ` 로 시작): 숨은 요구가 공개 테스트와 겹치거나(겹침) 흔한 구현이 통과해(무력화)
    AI 첫 답과 구별되지 않는 과제다. P1 은 '알고 받아들임'으로만 승인한다(아니면 422). 판단을 '알고 받아들임'으로 미리 채우고 칸을 잠그며,
    배지(겹침·무력화는 문장 안 `구별 불가(겹침)`·`구별 불가(무력화)` 로 가름)와 승인자 안내를 붙이고, 승인 버튼에서 확인 창을 한 번 띄운다
    (`utils/not-a-trap.ts`, `components/not-a-trap-guide.tsx`). 승인 뒤 검토 표시 목록에도 배지를 붙인다.
- 미리 불러오기 끔(`app/router.ts` `defaultPreload: false`): 목록 줄·카드가 통째로 링크라 마우스가 지나가기만 해도 상세를 미리 불러왔고
  (빌드 상세 1개 = GET 5개), Task API nginx 속도 제한(IP 당 초당 10건·순간 20건)에 걸려 503 이 났다. 링크에 `preload` 를 다시 켜지 않는다.
- 테스트(`/cases`)·문제(`/readme`·`/facilitator`)는 빌드가 `review`·`approved`·`published` 일 때만 Task API 가 준다(그 밖은 404 `cases_not_available` 등).
  그래서 상태를 보고 부른다(`hasBuildContent`, `CONTENT_BUILD_STATUSES`) — 실패·생성 중 빌드는 요청하지 않고 "아직 … 없는 상태입니다 (실패)" 처럼 이유를 보인다.
  `/cases` 는 빌드 응답 직후 이어 부르고(나머지 셋은 동시에), `cases_not_available` 만 "없음"으로 바꾸며 503·네트워크 오류는 오류 문구로 보인다(`BuildCasesResult`).
- `/delivery-targets` 는 빌드마다 같은 목록이라 `getDeliveryTargets()` 가 5분 동안 메모리에 두고 재사용한다(실패하면 버리고 다음에 다시).
  실패 빌드는 같은 칸에서 같은 공통 과제로 다시 요청한다.
  실패 사유(`error`)에 `다시 빌드해 볼 수 있음` 이 있으면(채점 조절값을 이번 회차에서 못 찾음) 다시 요청 칸에 "다시 요청하면 성공할 수 있음"을 덧붙인다.
- 빌드 목록에서 지우기: 실패 빌드의 "다시 요청" 칸에 [목록에서 지우기](`build-delete-button.tsx`, `use-build-delete.ts`) → `DELETE /builds/{id}`. 서버에는 기록이 남고
  목록·상세·하위 경로가 404 가 된다. 409 `build_not_deletable` → 메시지 + 다시 읽기. 검토 중 빌드는 승인 칸의 [반려하고 지우기] — 사유가 비면 막고,
  `POST /approve`(`rejected`) 응답 `state === 'rejected'` 를 본 뒤 DELETE 한다. 반려 뒤 지우기만 실패하면 알리고 다시 읽는다(반려된 빌드에서 다시 지우면 됨).
  진행 중·승인·배포 빌드는 버튼이 없다. 빌드 목록 줄에는 버튼이 없다.

### 회사 사례 (incident feature)

P1 명세 `wing-company-incident-spec.md`(회사 결정적 사건 화면)를 따른다. P1 의 `/incidents` 는 아직 배포 전이라 타입은 명세로 손으로 썼다
(`features/incident/types/incident.ts` — P1 OpenAPI 에 들어오면 `task-api.gen.ts` 에서 이름만 붙여 바꾼다).

- 호출: 다른 Task API 화면과 같이 브라우저에서 `task-api-client` 로 직접 부른다. 명세는 Wing 서버 프록시를 권하지만, 브라우저가 이미 Task API 계정을
  갖고 있고 같은 출처(443 의 `/task-api/`)로 바로 부를 수 있으므로 프록시로는 회사 칸막이가 생기지 않는다 — 칸막이는 Wing 관리자 로그인 + P1 인증과 함께 만든다.
- **회사 = 화면에서 고른 회사(운영자 작업 맥락), 보안 칸막이 아님.** 회사 화면 `companyId` 로 목록(`GET /incidents?company=`)·등록(`company`)을 하고,
  상세는 응답 `company_id` 가 주소의 회사와 다르면 열지 않는다(실수 방지). 화면에도 같은 안내를 둔다.
- 목록(`company-incidents.tsx`): 회사 화면 맨 위 구역(회사 이름 바로 아래). 상태 필터는 화면에서(최대 500건 한 번에), 행 전체 클릭, `used_by` 가 2 이상이면 "새 사례 등록 권장",
  반려·보관 사유. 시각은 `formatKst`(Asia/Seoul). `/incidents` 가 404 면 "P1 에 아직 배포되지 않음" 안내만 보이고 회사 화면은 그대로 뜬다.
- 작성(`incident-form.tsx`, `use-incident-form.ts`, `utils/incident-draft.ts`): 직군은 `GET /postings/subs`, 필수 6칸 + 제목·작성자, 목록 7칸은 한 줄에 하나
  (개수·한 줄 500자 검사). "등록 전에 다시 보기" 뒤 등록(`POST /incidents`) → 상세로. `incident_content_blocked` 면 `message` 에 나온 칸 이름으로 칸을 강조한다
  (메시지 형식이 바뀌면 강조만 빠지고 메시지는 그대로 보인다).
- 상세(`incident-detail.tsx`): 검토 대기면 그릴 때 `GET /incidents/{id}/share` 를 부른다(라우트 loader 에 넣지 않음 — 빌드 승인과 같은 이유, 링크에 마우스만
  올려도 열린다). `flags` 는 칸 이름으로 칸 옆에 붙인다. 단 `사례 점검: `·`재료 점검: ` 으로 시작하는 칸 점검 문장(P1 #351, 낱말 없이 개수만)은
  본문에 붙이지 않고 공유 승인 칸에 "칸 점검 N건"으로 따로 보이며 개인정보 표현 개수에서 뺀다(`shared/utils/content-checks.ts`·`shared/ui/content-check-list.tsx`). 승인·반려 `POST …/share` `{ status, reviewer, at(ISO, Z), comment }` — 반려는 사유 필수, 보내는 중 버튼 잠금,
  409 `incident_not_pending` 이면 다시 불러온다. 보관은 확인 창 + 사유 필수 → `POST …/retire` (검토 대기면 "보관 (등록 취소)").
- 작성자·승인자·보관한 사람 이름은 로그인이 없어 입력값이다(승인자 이름 기억값 `wing.taskApi.reviewer` 를 기본으로).
- 공고 회사 정하기: 명세 화면 STEP 1 고른 공고 카드의 `posting-company-editor.tsx` → `PUT /postings/{id}/company` `{ company, set_by }`(null 이면 지움).
  404 이고 `posting_not_found` 가 아니면 "P1 에 아직 배포되지 않음". 실행 만들기의 `company` 는 보내지 않는다 — 공고 카드에서 먼저 정하는 흐름 하나로 둔다.
- 사례 본문을 로그·오류 수집에 남기지 않는다(지금 admin-fe 에는 오류 수집 도구가 없다 — 붙일 때 본문 제외).
- 확인: P1 계약대로 답하는 임시 스텁 + Playwright 로 화면 흐름 19개 항목을 눌러 봤다(등록·거절 강조·다시 보기·승인·반려 검사·보관·다른 회사 차단·404 안내·공고 회사). P1 배포 뒤 실제 API 로 다시 확인한다.

### 채용담당자 인터뷰 (interview feature)

P1 명세 `wing-recruiter-interview-spec.md` 를 따른다. P1 의 `/interviews` 는 아직 배포 전이다(P1 PR #264~#271).

- 타입: `shared/types/interview-api.gen.ts` 는 P1 브랜치의 OpenAPI 에 `InterviewState.model_json_schema()` 를 `components.schemas` 로 넣어 만든 생성물이다
  (인터뷰 응답이 OpenAPI 에서 타입 없는 dict 라서). P1 이 바뀌면 같은 방법으로 JSON 을 만든 뒤
  `pnpm --filter admin-fe exec openapi-typescript <json> --output src/shared/types/interview-api.gen.ts`. 화면 타입은 `features/interview/types/interview.ts`
  에서 이름만 붙이고, 응답에 붙는 칸(`interview_id`·`revision`·`ui_drafts`·`draft_revision`)과 사례 출처·역량·승인 응답은 명세대로 손으로 썼다.
  P1 OpenAPI 에 들어오면 `task-api.gen.ts` 로 옮긴다.
- 진입: 회사 화면의 "채용담당자 인터뷰" 구역(`company-interviews.tsx`) → `/companies/:companyId/interviews/new`. 공고는 두 가지로 정한다.
  - 올린 공고에서 고르기: 명세 화면의 `PostingSearch` 를 `company` 로 끼운다 → `GET /postings?company=<회사>&pilot_only=false`(limit 없이 이 회사 공고 전부,
    P1 #272). 사람이 정한 회사가 공고 데이터보다 먼저다. 직군과 상관없이 모든 공고가 나온다(코딩 템플릿이 없는 직군은 ⑦ 에서 422).
  - 아직 공고가 없어요: 명세 화면의 공고 등록(`PostingRegister`·`usePostingRegister(회사)`)을 회사 칸을 잠근 채 끼운다. 직무명과 하는 일 몇 줄로 추천 → 확정하면
    임시 공고가 생기고 바로 그 공고로 시작한다. 승인한 과제는 이 임시 공고의 과제가 된다(나중에 실제 공고와 잇는 API 는 P1 에 요청).
  - 시작 전 한 번 더 공고 회사가 이 회사와 같은지 본다(`(주)`·`주식회사`·공백·대소문자 무시, `utils/company-match.ts`) — 회사 칸막이가 아니라 실수 방지다.
- 회사 화면 인터뷰 목록은 `GET /interviews?company=<회사>`(P1 #273, company 필수, 최근 진행 순, 승인·폐기 포함 — 30일 방치는 `discard_reason: stale`).
  예전에 브라우저에 두던 목록(`localStorage` `wing.interviews`)은 회사 화면을 열 때 지운다. 대화·사례 본문은 브라우저에 두지 않는다 —
  입력 중인 칸은 P1 `PATCH /drafts`(하루)로만 임시 저장한다(`use-step-draft.ts`, 1.5초 뒤 저장).
  목록 줄마다 승인하지 않은 인터뷰에 [삭제] → `DELETE /interviews/{id}` 뒤 목록을 다시 읽는다(실패해도 다시 읽고 메시지를 위에 보임).
  목록 응답에는 `generation` 이 없어 생성 중인 인터뷰에도 버튼이 보이고, 서버가 409 `interview_generating` 을 준다.
  - 판 번호(`draft_revision`)가 DB 와 다르면 409 다. 단계를 제출하면 서버가 그 단계 임시 저장을 지우고 판 번호를 올리므로, 훅은 인터뷰 응답의
    `draft_revision` 이 바뀔 때마다 큰 값으로 맞춘다. 제출 버튼은 먼저 `cancelSave()` 로 대기 중인 저장을 취소한다(새 단계 제출 동작에도 넣는다).
  - 409 등으로 실패하면 인터뷰를 다시 읽어 판 번호를 맞추고, 그 사이 제출·화면 이동·새 입력이 없었으면 같은 입력을 한 번 다시 저장한다.
- 공통(`use-interview.ts`): 응답마다 인터뷰 전체로 다시 그리고 `revision` 을 ref 로 들고 보낸다. 409 `interview_conflict`·`interview_closed`·`interview_generating` 은 다시 불러와 안내,
  503 `service_unavailable` 은 "다시 시도" 버튼(같은 입력·같은 `message_id`, ④ 는 그때 칸 값), 그 밖은 메시지만(`utils/interview-errors.ts`). AI 단계는 경과 초를 보인다.
- 단계 화면은 `stage` 하나로 고른다(`interview-workspace.tsx` 의 `STAGE_VIEW`). 지난 대화(②·③)는 아래에 접어 둔다.
  - ② 팀 맥락: `/messages`. ③ 사례 대화: `/messages/stream` SSE 를 `fetch` 로 읽는다(`taskApiPostStream` — `EventSource` 는 `Authorization` 을 못 싣는다).
    `assistant` 는 누적 글이라 바꿔 끼운다. 스트림이 HTTP 오류가 아닌 이유(끊김·파싱)로 실패하면 같은 `message_id` 로 `/messages` 를 부른다.
    `done` 없이 끝나면 다시 불러온다. 빠진 칸(`incident_missing`) 칩, 프로젝트 설명 넣기(대화가 있으면 다시 시작 경고), "이미 있는 사례로 하기"(펼칠 때
    `/incident/sources`, `usable: false` 는 흐리게·막음, `used_by_postings` > 0 이면 경고).
    고를 수 없는 사례 아래에는 P1 이 준 사유(`unusable_reason`, 2026-12-03 P1 #365·#366)와 재료 다시 묻기 안내(`reask`, 회사 사례만)를 받은 그대로 보인다 —
    문구로 분기하지 않는다. 칸이 없는 예전 응답이면 "코딩 과제 재료가 없어 고를 수 없습니다.". 고를 수 없는 회사 사례에는 회사 사례 상세(보관) 링크를 단다
    (주소의 회사는 응답의 `company_id` — 사례의 `company_id` 와 같은 값이라 상세의 다른 회사 차단에 걸리지 않음). 과제 만들기 실패 화면의 "이미 있는 사례로 바꾸기"도 같은 패널이다.
    항목에 `preview`(2026-12-04 P1 #377 — `PublicIncident` 의 출처·증상·처음 대응·원인·핵심 통찰 칸)가 오면 줄 아래 [내용 보기]로 접어 둔다(`incident-source-preview.tsx`).
    펼치면 출처(회사·연도, `url` 이 http(s) 일 때만 새 탭 원문 링크)와 증상, 채점 기준인 처음 대응·실패 이유·원인·핵심 통찰은 한 번 더 접는다.
    회사 사례는 `org`·`url` 이 빈 값이라 출처 줄이 없다. 빈 칸은 빼고, 글은 `PseudonymText` 로 보인다. `preview` 가 없으면 지금 화면 그대로다.
  - ④ 처음 대응(세 칸 또는 "모릅니다"). 다음은 보통 ⑤ 지만 단계가 서로 돌려보낼 수 있다. 안내 문구는 서버가 `incident_messages` 에 넣는다.
    - ④ → ③: 처음 대응을 넣어 사례를 다시 정리하다 원인·조건이 빠졌다고 보면 ③ 으로 돌려보낸다. 안내 + AI 질문이 대화에 붙어 오므로 ③ 화면 그대로 보인다.
      답해서 다 모이면 ④ 를 건너뛰고 바로 ⑤.
    - ③ → ④: 처음 대응을 이미 받았는데 사례에 담지 못하면 ④ 로 돌려보낸다. ④ 화면 위에 ③ 대화의 마지막 AI 말(서버 안내)을 띄운다(`trap-step.tsx` 의 `sentBackReason`) —
      `trap_answers` 가 있고 마지막 말이 AI 일 때만. ⑧ "④ 로 돌아가기"도 `trap_answers` 를 남기지만 그때 대화의 마지막은 담당자 말이다. 칸은 `trap_answers` 로 채워져 있다.
    - ④ 에서 처음 대응이 사례에 담기지 않으면 503 이다. 입력은 그대로 두고, [다시 시도]는 처음 누른 값이 아니라 그때 칸 값을 보낸다(보완해서 다시 보냄).
  - ⑤ 성공 기준(필수 네 칸 + 보충 질문 답을 `clarification_answers` 로 같은 칸과 함께 다시 보냄).
  - ⑥ 사례·답안 확인: 인터뷰 사례는 칸을 고칠 수 있고, 고치면 다시 검증(`/incident/validate`)해야 확인할 수 있다. 검증 실패도 확인을 막는다.
    기준 답안은 "지원자에게 보이지 않는 채점 기준". 공개·회사 사례는 읽기만 하고 받은 그대로 확인한다.
    사례의 비고(`notes`)는 읽기만 한다 — 처음 대응을 "모릅니다"로 냈으면 서버가 "실제 실패 시도는 확인되지 않음…"을 붙인다(`IncidentNotes`).
    인터뷰 응답의 `incident_checks`(P1 #351, 코드가 공개 사례 칸 규칙으로 점검한 문장, 모두 `사례 점검: ` 으로 시작)를 사례 칸 위에 펼쳐 보인다(`IncidentChecks`).
    표시만 하고 확인을 막지 않는다. 서버가 저장된 사례로 계산하므로 고친 칸은 [다시 검증] 뒤에 다시 점검된다. 공개·회사 사례·닫힌 인터뷰는 서버가 빈 목록을 준다.
  - 고른 사례(공개·회사) 되돌리기(`picked-case-switch.tsx`): ⑥·⑦·⑧ 단계 화면 맨 위에 "고른 사례 바꾸기 — 지금 사례: 제목"을 둔다(생성 화면이 떠 있을 땐 그리지 않음).
    [인터뷰 사례로 돌아가기]는 `/incident/source` `{ source: 'known_problem' }` — 서버가 사례·답안·역량·과제를 비우고 ③ 으로 돌리며 사례 대화는 남긴다.
    [다른 사례로 바꾸기]는 ③ 과 같은 사례 목록 패널이다. ⑦·⑧ 에서는 고른 역량·만든 과제가 비워지므로 둘 다 `window.confirm` 을 거친다(⑥ 은 잃는 것이 없어 바로).
    인터뷰 사례에는 이 칸이 없다(⑧ 의 "앞 단계로 돌아가기"를 쓴다).
  - ⑦ 역량 2~3개(추천 미리 체크) → `/competencies` 다음 `/generate`. ⑧ 과제는 명세 화면의 `FeatureTask`·`IncidentTask` 를 라우트가 `renderTask` 로 넘겨 그린다.
    확장 문항(`spec.extension_slots`, 사례형)도 공통 과제 아래에 같은 `renderTask` 로 슬롯마다 접어 그린다(`extension-slots.tsx`). 표시 중 그 슬롯을 가리키는 것
    (끝의 `(확장 슬롯 s1 · 역량)` — P1 #361, 또는 경로 `slots[s1]`)이 있으면 "표시 N건"을 달고 펼쳐 둔다(`utils/slot-flags.ts`). ⑨ 승인된 화면도 같다.
  - 과제 만들기(P1 #280): `/generate` 는 202 + 인터뷰(`generation.status: running`)로 바로 돌아오고 서버가 뒤에서 만든다(운영 약 12분).
    인터뷰에 `generation` 이 있으면 단계 화면 대신 `generation-stage.tsx` 를 띄운다 — 새로고침·탭을 다시 열어도 같다.
    `GET /generation` 을 2.5초마다(탭이 숨겨지면 쉼, 처음 뜰 때 한 번 바로) 읽어 단계 표(`seed`→`feature`→`request`→`slots`→`finish`, 공용 `PipelineProgress`)와
    `started_at` 부터 걸린 시간을 보이고, 응답의 `revision` 을 컨트롤러 판 번호에 반영한다. `running` 이 끝나면 인터뷰를 다시 읽는다(끝났으면 ⑧ 과제 검토).
    `failed` 는 `reason`, `interrupted` 는 "서버가 다시 시작돼 …"를 보이고 [이어서 하기](`POST /generation/resume`)와 [역량 다시 고르기](역량 칸을 아래에 펼침 —
    다시 고르면 서버가 멈춘 생성을 버리고 처음부터)를 둔다.
    사유에 `다른 사례를 골라 주세요` 가 있으면(코딩 환경으로 시험할 수 없는 사례 — P1 #351 부터 이어서 하기가 409) 두 버튼 대신 사례를 바꾸는 길을 둔다
    (`case-change-panel.tsx`): 이미 있는 사례 고르기(`/incident/source`)와 고치기(인터뷰 사례면 ⑥ 사례 고치기·③ 프로젝트 설명부터, 고른 사례면 [인터뷰 사례로 돌아가기]·③ 프로젝트 설명부터). 둘 다 서버가 멈춘 생성을 지운다.
    그래도 이어서 하기가 이 문구로 409 면 "다른 화면에서 바뀜" 안내 없이 서버 문구만 보인다(`interview-errors.ts`). 생성 중에는 폐기 버튼을 잠근다(그 밖의 버튼은 단계 화면이 가려져 보이지 않음).
    타입(`GenerationView`·`InterviewGeneration`)은 P1 계약대로 `types/interview.ts` 에 손으로 썼다 — P1 배포 뒤 `interview-api.gen.ts` 를 다시 만들면 옮긴다.
    `review_flags` 는 맨 위 빨간 상자. `사례 점검: `·`재료 점검: ` 문장(P1 #351)은 빨간 상자에서 빼 머리말별로 접어 둔다(승인을 막지 않음). 짚은 질문 답은 AI 초안(저장 안 함) → 고쳐서 저장.
    답 칸 글이 서버에 저장된 답과 다르면 "저장하지 않은 답 N개"를 보인다(승인은 저장된 답만 본다).
    질문 고치기(`questions-revise-panel.tsx`, `revise target=questions`): 일반·짚은 질문 글 고치기와 빼기(각각 하나는 남김, 자료 연결·숨은 조건·안내 규칙은 그대로 보냄).
    서버가 짚은 질문의 답을 모두 지우므로 확인 창을 띄운다. 답 칸은 다시 그리지 않아 예전 답이 남고, [답 저장]을 다시 눌러야 한다.
    서버가 돌려준 질문(고친 글은 다시 가명화됨)으로 칸을 다시 만든다(`key` = 질문 글 묶음). 글자 수는 서버와 같이 300·1300, 수정 요청 1000.
    고치기는 앞 단계로 돌아가기·과제 다시 만들기·질문 고치기까지(과제 글 직접 편집 `target=common` + `task` 는 아직 없음). `target=incident` 는 사례 초안이 있으면 ③ 이 아니라 ⑥ 으로 간다(서버 규칙) —
    그래서 이름이 "⑥ 사례·답안 확인으로 돌아가 사례 고치기". `target=project` 는 ⑧ 에서도 된다(P1 #351 전에는 409). 수정 요청은 서버와 같이 1000자.
  - ⑨ 승인: 펼칠 때 `GET /approval`(승인 대기를 시작하므로 loader 에 넣지 않음). `problems` 가 있으면 승인 막음, `current` 가 있으면 "교체" 체크 뒤에만 `replaces` 를
    보낸다. 반려는 사유 필수. 422 는 사유를 보이고 다시 읽는다. 승인 뒤 빌드 요청 → `/builds/:buildId` 링크. 폐기는 확인 창.
  - 삭제(`delete-interview-button.tsx`): 머리글 [인터뷰 삭제]는 승인하지 않았고 과제를 만드는 중이 아닐 때만(폐기한·멈춘 인터뷰 포함). 진행 중이면 서버가 폐기 정리 뒤 지운다.
    204·404 면 회사 화면 인터뷰 목록으로 간다. 409 는 `controller.fail` 로 다시 읽고 안내한다. "폐기"는 그대로 두고(목록에 '폐기됨'으로 남음), 삭제는 목록에서도 없앤다.
- 확인: P1 계약대로 답하는 임시 스텁(SSE 포함) + Playwright 로 18개 항목(다른 회사 공고 막기, 스트리밍·가명 표시, 503 다시 시도, 사례 고르기 패널, 보충 질문,
  재검증 요구, 생성, 답 초안, 교체 승인·빌드, 임시 저장, 409 다시 불러오기, 폐기)을 눌러 봤다. P1 배포 뒤 실제 API 로 다시 확인한다.
- task-nginx 의 `/interviews/*/messages/stream` 은 `proxy_buffering off`(P1 #272). 임시 공고를 실제 공고와 잇는 API 는 P1 #274(`PUT/DELETE /postings/{id}/link`) — Wing 화면은 아직 없다.

### report feature — 현재 상태

- `api/get-reports.ts` 의 `getReportSummaries`·`getReport(sessionId)` 가 backend `GET /api/admin/reports`·`GET /api/admin/reports/:sessionId` 를 부른다. 404 면 `null` → 화면은 not found. 서버가 꺼져 있거나 다른 오류면 `components/report-load-error.tsx`("다시 시도")를 보여 준다.
- 과정 평가 점수는 backend 가 `process_scorings` 의 최신 채점을 읽어 보낸다(후속 질문 완료 시 자동 채점). 상세의 "과정 평가" 위에 총점(n/100)·판정 보류 개수·AI 소통 배지(`components/process-score-summary.tsx`)를, 머리에 채점 버전·모델(실패면 "AI 채점 실패")을 보여 준다. 타임라인 요약 탭은 AI 한 줄 요약(`summary`)이 있으면 그것을 쓴다. 결과 평가 점수는 아직 빈 값이다.
- 리포트 상세는 [리포트]·[문제 정보] 탭으로 나뉜다. 문제 정보 탭(`components/problem-info-tab.tsx`)은 열 때 `GET /api/admin/reports/:sessionId/problem` 을 부른다(`hooks/use-report-problem.ts`): 공고(회사·포지션·역량, 과제 서버 `GET /builds/{id}` → `GET /postings/{posting_id}`), 과제 문서(처음부터 보이는 절), 지원자가 알아내야 하는 항목(`req-N`·`env-N`), 2단계 장애 상황·자료·제출물, 함정(평가자 전용). 마크다운은 `shared/ui/markdown-view.tsx`(react-markdown + remark-gfm, `~` 한 개는 취소선으로 보지 않음).
- 데이터 양식은 코딩 테스트 응시 기록(`feat/problem-solve` 브랜치 `exam.md` 의 `exam_sessions`·`exam_assistant_turns`·`exam_submissions`, 세션의 자료 요청·진행자 질문)에 맞췄다. 1단계·2단계, 제출 회차별 공개·숨은 테스트 통과 수, 타임라인 종류(자료 요청·진행자 질문·AI에게 질문·AI 답변·AI 거절·AI 코드 수정·단계 시작·제출·꼬리질문 답).
- 응시자 표시: 목록과 리포트에 익명 번호(`displayId`, 예: C-01)와 함께 응시자 ID(이메일·응시 코드)를 바로 보여 준다(리포트 머리에는 세션 ID 도). 목록 검색은 익명 번호·응시자 ID·세션 ID·직무·과제명으로 찾는다. 익명 번호는 backend 가 응시(세션)마다 하나씩 정해 `report_display_numbers` 테이블에 저장하므로, 지원자가 늘어도 이미 받은 번호는 바뀌지 않는다.
- 리포트 상세는 [리포트]·[점수 확정]·[문제 정보] 탭이다. 점수 확정 탭은 AI 총점·확정 총점(고른 점수로 바로 계산) 카드, 역량별 가중치·환산 점수, 확인 창을 거쳐 `POST /api/admin/reports/:sessionId/confirmations` 로 저장한다(`hooks/use-score-confirm.ts`). 저장 뒤 상태가 "확정"이 되고, 그 사이 AI 가 다시 채점했으면 409 안내가 나온다.
- 리포트 머리의 "AI 다시 채점"(`components/rescore-button.tsx`, `hooks/use-rescore.ts`)은 확인 창 뒤 `POST /api/admin/reports/:sessionId/rescore` 로 뒤에서 채점을 시작하고, `GET .../rescore`(`{ running }`)를 5초마다 확인해 끝나면 리포트를 다시 읽는다. 응시를 마친 세션만 가능하다(아니면 400). 새 채점 버전이 생기면 이전 확정은 새 채점 기준으로 다시 확정해야 한다.
- 지원자 목록은 shadcn `Table`·한 줄 행·20명씩 페이지(`shared/hooks/use-pagination.ts`, `shared/ui/list-pagination.tsx` — 거르기·정렬이 바뀌면 1쪽, 쪽을 넘기면 맨 위로). 점수 보는 법은 툴팁으로 접었다.
- 리포트 탭은 넓은 화면(xl)에서 두 칸 — 왼쪽 평가(최종 점수·결과·과정·면접 질문), 오른쪽 `sticky` 칸에 제출 기록·과정 타임라인(그 안에서 스크롤). 인쇄는 한 칸 그대로다.
- 지원자 목록은 평균을 내지 않고 루브릭 항목별 점수를 그대로 보여 준다(확정된 지원자는 확정 점수, 아니면 AI 점수). 항목 열은 데이터에 들어 있는 항목으로 만들고, 짧은 이름은 `constants/report-labels.ts` 의 `CRITERION_SHORT_LABEL`(없으면 원래 이름).
- 필터(검색·상태·항목 점수 하한·보류 있는 지원자만)와 정렬은 화면 상태(`hooks/use-candidate-list-view.ts`)로만 갖는다. 계산은 `utils/candidate-list-view.ts`. 정렬은 머리글(지원자·상태·각 항목)을 누를 때마다 오름차순 → 내림차순 → 원래 순서이고, 보류·채점 전인 지원자는 방향과 상관없이 맨 아래다.
- 결과 평가: 리포트 탭 "결과 평가"(`components/result-evaluation-section.tsx`)는 최종 제출(없으면 마지막 제출)의 공개·히든 케이스 결과를 보여 준다. 결과 점수 = (공개 통과 + 히든 통과) ÷ (공개 전체 + 히든 전체) × 100, 공개·히든 통과율은 따로 표시한다. 같은 함정(`trapId`)을 확인하는 히든 케이스는 하나라도 실패하면 모두 실패로 센다(`domain/model/report/trap-case-scoring.ts`, 목록·상세 공통). 실제로 통과했지만 이 규칙으로 실패로 센 케이스는 "점수에서는 실패로 셉니다"라고 표시한다. 제출 기록의 회차별 숨은 테스트 수는 테스트 원래 결과 그대로다. 케이스마다 통과·실패·실행 오류와 실패 이유, 히든 케이스는 함정에 빠졌는지(`fellIntoTrap`)를 보여 준다. 데이터는 backend 가 평가 데이터 API 와 같은 `EvaluationService.getBundle` 로 만든다(`resultEvaluation`). 목록에는 결과 점수·과정 총점 열이 있고 정렬된다. 생성팀 역량 기준의 AI 결과 채점은 아직 없다. 과정 평가(평가팀 평가표)는 "가정 · 팀 확인 필요" 표시가 붙어 있다.

화면·feature 를 추가하면 이 표를 갱신한다.

## 아직 없는 것 (추가 시 이 문서에 기록)

- 사용자별 계정·권한·backend 인증: 관리자 로그인은 nginx Basic 계정 하나다(위 "관리자 로그인"). backend 의 `/api/admin/*` 에는 가드가 없어 보호는 nginx 에 달려 있다.
- 서버 상태 관리(TanStack Query 등), 폼 라이브러리.
