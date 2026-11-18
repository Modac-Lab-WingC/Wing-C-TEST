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
| `/admin/about`                 | `src/routes/about.tsx`                 | 소개                                                                          |
| (not found)                    | `src/routes/__root.tsx`                | `shared/ui/route-not-found`                                                   |

| feature        | 내용                                                                                                    |
| -------------- | ------------------------------------------------------------------------------------------------------- |
| `layout`       | `AppLayout` — 헤더 내비(`NAV_ITEMS`), Outlet, devtools                                                  |
| `health-check` | `GET /api/health` 호출·표시                                                                             |
| `report`       | 평가 리포트. 데이터 양식은 `types/report.ts`, backend `GET /api/admin/reports(/:sessionId)` 에서 받는다 |

### report feature — 현재 상태

- `api/get-reports.ts` 의 `getReportSummaries`·`getReport(sessionId)` 가 backend `GET /api/admin/reports`·`GET /api/admin/reports/:sessionId` 를 부른다. 404 면 `null` → 화면은 not found. 서버가 꺼져 있거나 다른 오류면 `components/report-load-error.tsx`("다시 시도")를 보여 준다.
- 과정 평가 점수는 backend 가 `process_scorings` 의 최신 채점을 읽어 보낸다(후속 질문 완료 시 자동 채점). 상세의 "② 과정 평가" 위에 총점(n/100)·판정 보류 개수·AI 소통 배지(`components/process-score-summary.tsx`)를, 머리에 채점 버전·모델(실패면 "AI 채점 실패")을 보여 준다. 타임라인 요약 탭은 AI 한 줄 요약(`summary`)이 있으면 그것을 쓴다. 결과 평가 점수는 아직 빈 값이다.
- 리포트 상세는 [리포트]·[문제 정보] 탭으로 나뉜다. 문제 정보 탭(`components/problem-info-tab.tsx`)은 열 때 `GET /api/admin/reports/:sessionId/problem` 을 부른다(`hooks/use-report-problem.ts`): 공고(회사·포지션·역량, 과제 서버 `GET /builds/{id}` → `GET /postings/{posting_id}`), 과제 문서(처음부터 보이는 절), 지원자가 알아내야 하는 항목(`req-N`·`env-N`), 2단계 장애 상황·자료·제출물, 함정(평가자 전용). 마크다운은 `shared/ui/markdown-view.tsx`(react-markdown + remark-gfm, `~` 한 개는 취소선으로 보지 않음).
- 데이터 양식은 코딩 테스트 응시 기록(`feat/problem-solve` 브랜치 `exam.md` 의 `exam_sessions`·`exam_assistant_turns`·`exam_submissions`, 세션의 자료 요청·진행자 질문)에 맞췄다. 1단계·2단계, 제출 회차별 공개·숨은 테스트 통과 수, 타임라인 종류(자료 요청·진행자 질문·AI에게 질문·AI 답변·AI 거절·AI 코드 수정·단계 시작·제출·꼬리질문 답).
- 응시자 표시: 목록과 리포트에 익명 번호(`displayId`, 예: C-01)와 함께 응시자 ID(이메일·응시 코드)를 바로 보여 준다(리포트 머리에는 세션 ID 도). 목록 검색은 익명 번호·응시자 ID·세션 ID·직무·과제명으로 찾는다. 익명 번호는 backend 가 응시(세션)마다 하나씩 정해 `report_display_numbers` 테이블에 저장하므로, 지원자가 늘어도 이미 받은 번호는 바뀌지 않는다.
- 리포트 상세는 [리포트]·[점수 확정]·[문제 정보] 탭이다. 점수 확정 탭은 AI 총점·확정 총점(고른 점수로 바로 계산) 카드, 역량별 가중치·환산 점수, 확인 창을 거쳐 `POST /api/admin/reports/:sessionId/confirmations` 로 저장한다(`hooks/use-score-confirm.ts`). 저장 뒤 상태가 "확정"이 되고, 그 사이 AI 가 다시 채점했으면 409 안내가 나온다.
- 리포트 머리의 "AI 다시 채점"(`components/rescore-button.tsx`, `hooks/use-rescore.ts`)은 확인 창 뒤 `POST /api/admin/reports/:sessionId/rescore` 로 뒤에서 채점을 시작하고, `GET .../rescore`(`{ running }`)를 5초마다 확인해 끝나면 리포트를 다시 읽는다. 응시를 마친 세션만 가능하다(아니면 400). 새 채점 버전이 생기면 이전 확정은 새 채점 기준으로 다시 확정해야 한다.
- 지원자 목록은 평균을 내지 않고 루브릭 항목별 점수를 그대로 보여 준다(확정된 지원자는 확정 점수, 아니면 AI 점수). 항목 열은 데이터에 들어 있는 항목으로 만들고, 짧은 이름은 `constants/report-labels.ts` 의 `CRITERION_SHORT_LABEL`(없으면 원래 이름).
- 필터(검색·상태·항목 점수 하한·보류 있는 지원자만)와 정렬은 화면 상태(`hooks/use-candidate-list-view.ts`)로만 갖는다. 계산은 `utils/candidate-list-view.ts`. 정렬은 머리글(지원자·상태·각 항목)을 누를 때마다 오름차순 → 내림차순 → 원래 순서이고, 보류·채점 전인 지원자는 방향과 상관없이 맨 아래다.
- 결과 평가: 리포트 탭 "① 결과 평가"(`components/result-evaluation-section.tsx`)는 최종 제출(없으면 마지막 제출)의 공개·히든 케이스 결과를 보여 준다. 결과 점수 = (공개 통과 + 히든 통과) ÷ (공개 전체 + 히든 전체) × 100, 공개·히든 통과율은 따로 표시한다. 케이스마다 통과·실패·실행 오류와 실패 이유, 히든 케이스는 함정에 빠졌는지(`fellIntoTrap`)를 보여 준다. 데이터는 backend 가 평가 데이터 API 와 같은 `EvaluationService.getBundle` 로 만든다(`resultEvaluation`). 목록에는 결과 점수·과정 총점 열이 있고 정렬된다. 생성팀 역량 기준의 AI 결과 채점은 아직 없다. 과정 평가(평가팀 평가표)는 "가정 · 팀 확인 필요" 표시가 붙어 있다.

화면·feature 를 추가하면 이 표를 갱신한다.

## 아직 없는 것 (추가 시 이 문서에 기록)

- 인증·권한: 현재 `/admin` 은 누구나 열 수 있다. 실제 보호는 backend 인증 + 라우트 `beforeLoad` 가드로 해야 한다.
- 서버 상태 관리(TanStack Query 등), 폼 라이브러리.
