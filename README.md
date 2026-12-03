# Wing-C

**실무형 코딩 테스트 플랫폼.** 채용 공고와 회사의 실제 사례로 과제를 만들고, 지원자가 AI 도우미와 함께 과제를 푸는 과정을 기록해
결과와 과정을 함께 평가한다.

```mermaid
flowchart LR
  subgraph make["과제 만들기 · /admin"]
    A1[채용담당자 인터뷰] --> A2[과제 명세] --> A3[빌드 검토·승인]
  end
  subgraph solve["응시 · /"]
    B1[과제 고르기] --> B2[질문·자료 요청] --> B3[코드 작성·테스트] --> B4[제출] --> B5[마무리 질문]
  end
  subgraph grade["평가 · /admin"]
    C1[테스트 채점·과정 채점] --> C2[평가 리포트] --> C3[점수 확정]
  end
  A3 --> B1
  B5 --> C1
```

| 누가        | 어디서               | 무엇을                                                             |
| ----------- | -------------------- | ------------------------------------------------------------------ |
| 채용담당자  | 관리자 화면 `/admin` | 회사 사례 인터뷰 → 과제 명세 → 과제 빌드 검토·승인                 |
| 지원자      | 응시 화면 `/`        | 과제 읽기 → 질문·자료 요청 → 코드 작성·테스트 → 제출 → 마무리 질문 |
| 평가 담당자 | 관리자 화면 `/admin` | 지원자 리포트(결과·과정 점수, 타임라인) → 점수 확정                |

> 아래 화면의 회사·응시자·담당자 이름은 가짜 값으로 바꿨다(`윙게임즈`, `candidate-01`, `김윙` 등).

## 화면으로 보는 흐름

### 1. 과제 만들기 (관리자)

채용담당자와 AI가 대화하며 회사가 실제로 겪은 사례를 모은다. AI가 증상·원인·처음 대응처럼 빠진 내용을 하나씩 묻는다.

![채용담당자 인터뷰 — 사례 대화](docs/images/admin-interview.png)

모은 사례와 고른 역량으로 AI가 공통 과제를 만들고, 담당자가 검토해 승인한다.

![인터뷰 — 과제 검토](docs/images/admin-interview-task.png)

공고와 이력서로 과제 명세를 만들 수도 있다. 승인할 때 확인할 것을 "검토할 것"으로 모아 보여 준다.

![명세 실행](docs/images/admin-spec-run.png)

승인된 명세로 과제 서버(Task API)가 시작 코드·테스트·실행 이미지를 빌드한다. 시작 코드·흔한 구현은 숨은 테스트에서 떨어지고,
허용 구현은 모두 통과하는지 확인한 뒤 승인한다.

![과제 빌드 검토](docs/images/admin-build-review.png)

과제 하나는 두 시점으로 보인다 — 지원자가 받는 과제 설명과, 지원자의 질문에 답하는 진행자(AI)의 답변 규칙.

| 지원자 과제 설명                                        | 진행자 보기                                        |
| ------------------------------------------------------- | -------------------------------------------------- |
| ![지원자 과제 설명](docs/images/assignment-student.png) | ![진행자 보기](docs/images/assignment-teacher.png) |

### 2. 응시 (지원자)

응시자 ID 로 들어와 과제를 고른다. 시작하면 타이머가 돈다.

| 과제 고르기                             | 응시 시작                                |
| --------------------------------------- | ---------------------------------------- |
| ![과제 목록](docs/images/exam-list.png) | ![응시 시작](docs/images/exam-start.png) |

응시 화면은 IDE 다. 왼쪽 과제 설명, 가운데 편집기·테스트 결과·터미널, 오른쪽 두 AI 에이전트.
"테스트 실행"은 공개 테스트만 돌려 보여 주고, 숨은 테스트는 제출 뒤 채점에만 쓴다.

![응시 화면 — 테스트 실행](docs/images/exam-test-run.png)

과제 설명에 모든 조건이 적혀 있지 않다. 지원자는 **문제정의 에이전트**에게 묻고 자료를 요청해 숨은 요구를 찾아내고,
**코딩 에이전트**에게 구현을 맡기거나 도움을 받는다. 모든 질문·대화·코드 수정은 평가 기록으로 남는다.

| 문제정의 에이전트 — 알아낸 요구                        | 코딩 에이전트 — 코드 수정                        | 자료 요청                                    |
| ------------------------------------------------------ | ------------------------------------------------ | -------------------------------------------- |
| ![문제정의 에이전트](docs/images/exam-facilitator.png) | ![코딩 에이전트](docs/images/exam-assistant.png) | ![자료 요청](docs/images/exam-materials.png) |

최종 제출 뒤에는 제출한 코드와 대화 기록으로 만든 마무리 질문(원인 진단·설계 이유·AI 활용)에 답한다.

![마무리 질문](docs/images/exam-reflection.png)

### 3. 평가 (관리자)

제출 코드는 공개·숨은 테스트로 결과 점수를 내고, 질문·AI 대화·코드 수정 기록으로 과정 점수를 낸다(AI 초안).

![지원자 목록](docs/images/admin-candidates.png)

![평가 리포트](docs/images/admin-report.png)

| 점수 확정                                        | 문제 정보                                          |
| ------------------------------------------------ | -------------------------------------------------- |
| ![점수 확정](docs/images/admin-report-score.png) | ![문제 정보](docs/images/admin-report-problem.png) |

### 관리자 화면 둘러보기

| 대시보드                                           | 회사                                          |
| -------------------------------------------------- | --------------------------------------------- |
| ![대시보드](docs/images/admin-dashboard.png)       | ![회사 목록](docs/images/admin-companies.png) |
| **회사 상세**                                      | **빌드 목록**                                 |
| ![회사 상세](docs/images/admin-company-detail.png) | ![빌드 목록](docs/images/admin-builds.png)    |

## 구성

```mermaid
flowchart LR
  user((브라우저)) --> web[nginx]
  web -->|/| svc[service-fe<br/>지원자 SPA]
  web -->|/admin| adm[admin-fe<br/>관리자 SPA]
  web -->|/api| be[backend<br/>NestJS]
  be --> db[(MySQL)]
  be --> gemini[Gemini<br/>AI 도우미·채점]
  be --> box[응시·채점 컨테이너]
  be --> task[Task API<br/>과제 명세·빌드]
  adm -. 명세·빌드·인터뷰 .-> task
```

```
apps/
├── admin-fe/     관리자 SPA        React 19 · Vite 8 · TanStack Router · shadcn/ui   /admin
├── service-fe/   지원자 SPA        (같은 스택)                                       /
└── backend/      REST API          NestJS 12 · TypeORM · MySQL 8.4                   /api
packages/
├── ui/                 공용 shadcn/ui 컴포넌트 + Tailwind v4 테마
├── eslint-config/      레이어 규칙 포함 ESLint 프리셋
└── typescript-config/  공용 tsconfig
```

- 프론트는 백엔드와 `/api/*` HTTP 로만 통신한다. 관리자 화면의 과제 명세·빌드·인터뷰만 과제 서버(Task API)를 직접 부른다.
- 응시 코드는 Docker 컨테이너 안에서 실행·채점한다. AI 도우미·채점은 Gemini 를 쓴다.
- pnpm workspace + Turborepo 모노레포. 외부 의존성 버전은 `pnpm-workspace.yaml` 의 `catalog` 한 곳에서 관리한다.

## 빠른 시작

필요한 것: Docker (Compose v2.32+), Node.js 24 (`.nvmrc`), Git. pnpm 은 corepack 이 레포가 정한 버전을 쓴다.

```bash
git clone git@github.com:Modac-Lab-WingC/Wing-C-TEST.git && cd Wing-C-TEST
corepack enable
pnpm install
cp apps/backend/.env.example apps/backend/.env
pnpm docker:up
```

| 주소                          | 화면                  |
| ----------------------------- | --------------------- |
| <http://localhost>            | 지원자 응시 화면      |
| <http://localhost/admin>      | 관리자 화면           |
| <http://localhost/api/health> | `{"status":"ok",...}` |

Docker 없이: `pnpm db:up` (MySQL 만) → `pnpm dev` → `localhost:5173`, `localhost:5174/admin/`, `localhost:3000/api`.

AI 도우미·과제 서버 연동에는 `apps/backend/.env` 의 `GEMINI_API_KEY`, `TASK_API_*` 값이 필요하다. 값은 팀에 문의한다.

## 자주 쓰는 명령

| 명령                                  | 내용                                    |
| ------------------------------------- | --------------------------------------- |
| `pnpm docker:up` / `pnpm docker:down` | 전체 실행(코드 변경 자동 반영) / 종료   |
| `pnpm dev`                            | Docker 없이 세 앱 개발 서버             |
| `pnpm check`                          | lint + typecheck + build (커밋 전 필수) |
| `pnpm format` / `pnpm format:check`   | Prettier                                |
| `pnpm db:reset`                       | DB 초기화 (데이터 전부 삭제)            |
| `pnpm ui:add <컴포넌트>`              | shadcn 컴포넌트를 `packages/ui` 에 추가 |
| `pnpm --filter <앱> <script>`         | 앱 하나만 실행                          |

## 개발 규칙

- 끝내기 전에 `pnpm check && pnpm format:check`. lint 는 warning 도 실패다.
- 외부 의존성 버전은 `pnpm-workspace.yaml` 의 `catalog` 에만 적고, `package.json` 은 `"catalog:"` 로 참조한다.
- 코드에 주석을 쓰지 않는다. 의도는 이름으로 드러낸다.
- ESLint 규칙을 `eslint-disable` 로 끄지 않는다. 레이어 규칙에 걸리면 구조를 고친다.
- 지원자 화면(service-fe)에는 `/admin` 경로·링크를 만들지 않는다.
- 테스트 코드는 아직 없다. 동작 확인은 `pnpm docker:up` 후 실제 화면·API 로 한다.

## 문서

자세한 내용은 [`.claude/docs/`](.claude/docs/README.md) 에 있다. Claude Code 도 같은 문서를 읽고 작업한다.

| 문서                                                  | 내용                                              |
| ----------------------------------------------------- | ------------------------------------------------- |
| [onboarding.md](.claude/docs/onboarding.md)           | 처음 세팅, 매일 개발, Claude Code 환경, 문제 해결 |
| [architecture.md](.claude/docs/architecture.md)       | 전체 구조, 요청 흐름, API·DB 목록                 |
| [frontend.md](.claude/docs/frontend.md)               | 프론트 공통 구조·레이어·코드 규칙                 |
| [admin-fe.md](.claude/docs/admin-fe.md)               | 관리자 화면                                       |
| [service-fe.md](.claude/docs/service-fe.md)           | 지원자 화면                                       |
| [backend.md](.claude/docs/backend.md)                 | NestJS 레이어, 엔드포인트 추가 방법               |
| [exam.md](.claude/docs/exam.md)                       | 응시·채점·AI 도우미                               |
| [ui.md](.claude/docs/ui.md)                           | shadcn/ui 사용법                                  |
| [tooling.md](.claude/docs/tooling.md)                 | catalog, Turborepo, Docker, CI                    |
| [deploy.md](.claude/docs/deploy.md)                   | 운영 배포                                         |
| [evaluation-data.md](.claude/docs/evaluation-data.md) | 평가 데이터 API                                   |
| [process-rubric.md](.claude/docs/process-rubric.md)   | 과정 평가표                                       |

## 배포

운영은 rootless podman pod 하나에 backend 와 정적 파일 서버(`wing-web`)를 띄우고, 앞단 nginx 가 TLS·인증을 맡는다.
→ [deploy.md](.claude/docs/deploy.md)
