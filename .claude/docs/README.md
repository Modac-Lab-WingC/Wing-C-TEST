# .claude/docs — 에이전트용 문서 인덱스

작업 대상에 맞는 문서만 읽는다. 각 앱 폴더의 `CLAUDE.md` 가 해당 문서를 자동으로 불러오므로,
앱 안의 파일을 다루기 시작하면 그 앱 문서는 이미 컨텍스트에 있다.

| 문서                                       | 언제 읽나                                                                                      |
| ------------------------------------------ | ---------------------------------------------------------------------------------------------- |
| [onboarding.md](./onboarding.md)           | 처음 세팅·매일 개발 흐름·Claude Code 환경·문제 해결 (새 팀원은 여기부터)                       |
| [architecture.md](./architecture.md)       | 전체 구조, 포트·경로, 요청 흐름(nginx / Vite proxy), 서비스 간 관계                            |
| [frontend.md](./frontend.md)               | admin-fe·service-fe 공통 — 폴더 구조, TanStack Router, 레이어 규칙, 코드 규칙                  |
| [admin-fe.md](./admin-fe.md)               | admin-fe 고유 사항 — `/admin` basepath, 포트, 현재 라우트·feature                              |
| [service-fe.md](./service-fe.md)           | service-fe 고유 사항 — `/admin` 경로 금지, 포트, 현재 라우트·feature                           |
| [backend.md](./backend.md)                 | NestJS — Clean Architecture 레이어, `#별칭`, 엔드포인트 추가 레시피, 테스트                    |
| [ui.md](./ui.md)                           | shadcn 사용법 — 컴포넌트·블록 추가 명령, 어디에 두나, 원본 유지, 사용 예, 테마·다크모드        |
| [exam.md](./exam.md)                       | 코딩 테스트 응시 — 과제 묶음(candidate/grader), Docker 실행·채점, Gemini AI 도우미             |
| [tooling.md](./tooling.md)                 | catalog·의존성 추가, ESLint/TS 설정 패키지, Turborepo, Docker, CI                              |
| [deploy.md](./deploy.md)                   | 배포 구성 — prod compose 덮어쓰기, 볼륨, SFTP 인박스(Task API 전달), 방화벽, 커밋 금지 파일    |
| [evaluation-data.md](./evaluation-data.md) | 평가 담당 팀원에게 넘기는 데이터 — `/api/admin/evaluations` 묶음 스키마, 테이블, 개인정보 주의 |
| [process-rubric.md](./process-rubric.md)   | 과정 평가표 — 역량별 1·3·5점 행동 기준, 신입/경력 적용, 총점, AI 채점·리포트 API JSON          |

## 프로젝트 스킬 (`.claude/skills/`)

| 스킬                 | 언제                                                                                                                              |
| -------------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| `clean-architecture` | backend 설계·리뷰·리팩토링 — 규칙을 어느 레이어에 둘지 판단 기준과 점검 순서                                                      |
| `refactor-loop`      | 한 번에 한 단위 리팩토링(로직 단순화·Toss Frontend Fundamentals·React 공식 문서·파일 분리). `/loop /refactor-loop [범위]` 로 반복 |

## 공통 원칙 (모든 작업)

- 루트에서 `pnpm --filter <앱>` 으로 실행한다. 앱 디렉터리로 `cd` 하지 않는다.
- 외부 의존성 버전은 `pnpm-workspace.yaml` 의 `catalog` 에만 적는다. package.json 은 `"catalog:"`.
- 끝내기 전에 `pnpm check` (lint + typecheck + build) 와 `pnpm format:check` 를 통과시킨다.
  lint 는 `--max-warnings 0` 이라 warning 도 실패다.
- ESLint 규칙을 `eslint-disable` 로 끄지 않는다. 규칙에 걸리면 구조를 고친다. 정말 예외가 필요하면
  `packages/eslint-config` 에 이유와 함께 추가하고 사용자에게 알린다.
- 버전이 학습 시점보다 새롭다(React 19.3, NestJS 12, Vite 8, Tailwind 4, TS 6, ESLint 10).
  API 가 확실하지 않으면 추측하지 말고 llms.txt 를 먼저 읽는다:
  - shadcn/ui https://ui.shadcn.com/llms.txt
  - NestJS https://docs.nestjs.com/llms.txt
  - React https://react.dev/llms.txt
  - Vite https://vite.dev/llms.txt
  - Turborepo https://turborepo.com/llms.txt
  - TanStack Router https://tanstack.com/router/latest/docs/framework/react/overview
