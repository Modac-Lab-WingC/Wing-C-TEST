# AGENTS.md

pnpm workspace + Turborepo 모노레포.

- `apps/admin-fe` — 관리자 SPA (React 19 · Vite · TanStack Router · shadcn), `http://localhost/admin`
- `apps/service-fe` — 사용자 SPA (같은 스택), `http://localhost/` — **`/admin` 경로·링크·이동 금지**
- `apps/backend` — NestJS 12 REST API (Clean Architecture), `http://localhost/api`
- `packages/ui` · `packages/eslint-config` · `packages/typescript-config` — 공용 UI·린트·TS 설정

## 문서 (작업 전에 해당 문서를 읽는다)

| 문서                                                               | 내용                                                           |
| ------------------------------------------------------------------ | -------------------------------------------------------------- |
| [.claude/docs/onboarding.md](.claude/docs/onboarding.md)           | 처음 세팅, 매일 개발 흐름, Claude Code 환경, 문제 해결         |
| [.claude/docs/README.md](.claude/docs/README.md)                   | 문서 인덱스, 모든 작업의 공통 원칙, llms.txt 링크              |
| [.claude/docs/architecture.md](.claude/docs/architecture.md)       | 전체 구조, 경로·포트, 요청 흐름                                |
| [.claude/docs/frontend.md](.claude/docs/frontend.md)               | FE 공통 폴더 구조, TanStack Router, 레이어·코드 규칙           |
| [.claude/docs/admin-fe.md](.claude/docs/admin-fe.md)               | admin-fe 고유 사항                                             |
| [.claude/docs/service-fe.md](.claude/docs/service-fe.md)           | service-fe 고유 사항 (`/admin` 금지)                           |
| [.claude/docs/backend.md](.claude/docs/backend.md)                 | NestJS 레이어, `#별칭`, 엔드포인트 추가 레시피                 |
| [.claude/docs/ui.md](.claude/docs/ui.md)                           | shadcn 사용법 (추가·블록·사용·테마)                            |
| [.claude/docs/exam.md](.claude/docs/exam.md)                       | 코딩 테스트 응시 (과제 묶음, Docker 채점, AI 도우미)           |
| [.claude/docs/tooling.md](.claude/docs/tooling.md)                 | catalog, 설정 패키지, Turborepo, Docker, CI, 훅                |
| [.claude/docs/deploy.md](.claude/docs/deploy.md)                   | 배포 구성 (prod compose, 볼륨, SFTP 인박스, 방화벽)            |
| [.claude/docs/evaluation-data.md](.claude/docs/evaluation-data.md) | 평가 넘김 데이터 (로그·공개/숨은 케이스·마무리 답, API·스키마) |

## 꼭 지킬 것

- 루트에서 `pnpm --filter <앱> <script>` 로 실행한다. 끝내기 전에 `pnpm check` 와 `pnpm format:check`.
- 외부 의존성 버전은 `pnpm-workspace.yaml` 의 `catalog` 에만 적는다.
- **주석을 쓰지 않는다.** Claude Code 훅(`.claude/hooks/no-comments.mjs`)이 새 주석이 들어간 수정을 거부한다.
- ESLint 규칙을 `eslint-disable` 로 끄지 않는다. 레이어 규칙에 걸리면 구조를 고친다.
