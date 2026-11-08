# 온보딩 — 새 팀원 · 새 PC 에서 같은 개발 환경 만들기

이 문서대로 하면 레포를 처음 받은 사람도 기존 팀원과 **같은 실행 환경 + 같은 Claude Code 환경**을 갖는다.
Claude 에게 "온보딩 문서대로 환경 세팅해줘" 라고 하면 이 문서를 따라 진행한다.

## 1. 필수 설치 (한 번)

| 도구           | 버전                               | 확인 명령                | 비고                                                      |
| -------------- | ---------------------------------- | ------------------------ | --------------------------------------------------------- |
| Docker Desktop | 최신 (Compose v2.32+)              | `docker compose version` | `--watch` 의 `restart` 액션에 2.32 이상 필요              |
| Node.js        | 24 (`.nvmrc`)                      | `node -v`                | nvm·mise·fnm 아무거나. `nvm use` / `mise use`             |
| pnpm           | `package.json` 의 `packageManager` | `pnpm -v`                | `corepack enable` 하면 레포가 정한 버전이 자동으로 쓰인다 |
| Claude Code    | 최신                               | `claude --version`       |                                                           |
| Git            |                                    |                          |                                                           |

Windows 는 WSL2 안(리눅스 파일시스템, 예: `~/code`)에 clone 한다. `C:\` 아래에 두면 Docker 파일 변경 감지가 안 돼서 HMR·watch 가 멈춘다.

## 2. 처음 세팅

```bash
git clone <repo> && cd <repo>
corepack enable
pnpm install                                     # 에디터(TS·ESLint)용. 컨테이너는 따로 설치한다
cp apps/backend/.env.example apps/backend/.env   # 호스트에서 마이그레이션 명령을 돌릴 때 필요
pnpm docker:up                                   # 처음엔 이미지 빌드 + 의존성 설치로 몇 분 걸린다
```

`pnpm install` 끝에 "Agent skills awaiting approval … pnpm approve" 가 보여도 무시해도 된다(빌드·실행과 무관).

### 확인

| 주소                          | 기대 결과                            |
| ----------------------------- | ------------------------------------ |
| <http://localhost>            | Wing Service, "backend: ok"          |
| <http://localhost/admin>      | Wing Admin, "backend: ok"            |
| <http://localhost/api/health> | `{"status":"ok",...}`                |
| <http://localhost/api/users>  | `[]` 또는 사용자 목록                |
| `docker compose ps`           | 5개 서비스 Up, backend·mysql healthy |

```bash
pnpm check && pnpm format:check   # lint + typecheck + build 통과해야 한다
```

### 에디터 (VS Code · Cursor)

레포를 열면 `.vscode/extensions.json` 의 추천 확장(ESLint, Prettier, Tailwind CSS, EditorConfig, Docker)을 설치하라고 뜬다 — 설치한다.
`.vscode/settings.json` 이 저장 시 Prettier 포맷 + ESLint 자동 수정, Tailwind 자동완성(`cn`·`cva` 포함)을 켠다.

## 3. 매일 개발

```bash
pnpm docker:up      # 띄워두고 코드만 고친다 (Ctrl+C 로 종료, 또는 다른 터미널에서 pnpm docker:down)
```

- 코드 변경 → 자동 반영 (backend watch ~1초, FE HMR 새로고침 없음, `@wing/ui` 포함)
- 의존성(`pnpm-lock.yaml`·`pnpm-workspace.yaml`)·`apps/backend/.env` 변경 → 해당 컨테이너 자동 재시작
- Dockerfile·`.compose/` 변경 → `pnpm docker:up` 다시 실행
- 커밋 전: `pnpm check && pnpm format:check`
- DB 초기화: `pnpm db:reset` (데이터 전부 삭제)

호스트에서 하는 작업(Docker 안이 아님): `pnpm check`, `pnpm format`, `pnpm ui:add <컴포넌트>` · `pnpm ui:block:admin|service <블록>`(→ [ui.md](./ui.md)),
`pnpm --filter backend migration:*`(Docker 의 MySQL `localhost:3306` 에 붙는다), 의존성 추가(`pnpm install`).

Docker 없이 하려면: `pnpm db:up` (MySQL 만) → `pnpm dev` → `localhost:5173`, `localhost:5174/admin/`, `localhost:3000/api`.

## 4. Claude Code 환경

### 레포에 들어 있어서 clone 만 하면 같아지는 것

| 파일                                       | 역할                                                                               |
| ------------------------------------------ | ---------------------------------------------------------------------------------- |
| `CLAUDE.md`                                | 항상 로드. `AGENTS.md` + 문서 인덱스 + 아키텍처를 불러온다                         |
| `apps/*/CLAUDE.md`, `packages/*/CLAUDE.md` | 그 폴더 파일을 다룰 때 자동 로드. 해당 서비스 문서(`.claude/docs/*.md`)를 불러온다 |
| `.claude/docs/*.md`                        | 서비스별 구조·규칙·레시피. **에이전트가 참고하는 원본**                            |
| `.claude/settings.json`                    | 팀 공용 설정 — 주석 금지 훅(PreToolUse · Stop)                                     |
| `.claude/hooks/no-comments.mjs`            | 주석 금지 훅 본체                                                                  |
| `AGENTS.md`                                | Claude 외 다른 에이전트용 요약 + 문서 목록                                         |

### 처음 Claude Code 를 열었을 때

1. 레포 루트에서 `claude` 실행 → 폴더 신뢰(trust) 확인에 **승인**한다. 승인해야 `.claude/settings.json` 의 훅이 동작한다.
2. `/hooks` — `PreToolUse (Write|Edit|MultiEdit)` 와 `Stop` 에 `no-comments.mjs` 가 보이면 정상.
3. `/memory` — 루트 `CLAUDE.md` 와 import 된 `.claude/docs/*` 가 보이면 정상.
4. 확인용으로 "service-fe 폴더 구조 설명해줘" 라고 물어 `.claude/docs/service-fe.md` 내용대로 답하는지 본다.

### 각자 PC 에만 있는 것 (레포에 없음, 공유되지 않음)

- `.claude/settings.local.json` — 개인 권한·설정 (gitignore). 개인적으로 더 허용하고 싶은 명령은 여기에 둔다.
- `~/.claude/` — 개인 전역 설정, 개인 메모리, 개인 MCP 서버·플러그인. 팀 규칙은 여기에 두지 않는다.
- 팀 전체가 알아야 하는 규칙·결정은 **반드시 `.claude/docs` 에 적고 커밋**한다. 개인 메모리에만 두면 다른 사람의 Claude 는 모른다.

### 팀 규칙 (Claude 가 자동으로 지키는 것 / 지켜야 하는 것)

- 주석 금지 — 훅이 새 주석이 들어간 수정을 거부한다. 의도는 이름으로 드러낸다.
- 테스트 코드·테스트 도구 없음. 동작 확인은 `pnpm docker:up` 후 실제 화면·API 로.
- 의존성 버전은 `pnpm-workspace.yaml` catalog 에만.
- 레이어 규칙(FE `app → routes → features → shared`, BE Clean Architecture)과 service-fe 의 `/admin` 금지는 lint 가 error 로 막는다.
  `eslint-disable` 로 끄지 않는다.
- 구조·규칙·API 를 바꾸면 **같은 커밋에서 해당 `.claude/docs/*.md` 를 갱신**한다. 문서가 낡으면 다음 사람의 Claude 가 틀린 걸 배운다.

## 5. 문제 해결

| 증상                                                 | 해결                                                                                                     |
| ---------------------------------------------------- | -------------------------------------------------------------------------------------------------------- |
| `port is already allocated` (80·3000·3306·5173·5174) | 해당 포트를 쓰는 프로세스·다른 compose 프로젝트를 끈다 (`lsof -i :80`)                                   |
| 코드를 바꿔도 반영이 안 됨                           | Windows 면 WSL 파일시스템에 clone 했는지 확인. `docker compose logs -f <서비스>` 로 변경 감지 로그 확인  |
| backend 가 `unhealthy` / DB 연결 실패                | `docker compose logs backend mysql`. 스키마가 꼬였으면 `pnpm db:reset`                                   |
| 의존성 추가 후 컨테이너에서 모듈 없음                | `pnpm docker:up` 으로 띄웠는지(`--watch`) 확인. 아니면 `docker compose restart <서비스>`                 |
| `ERR_PNPM_OUTDATED_LOCKFILE` (컨테이너)              | 호스트에서 `pnpm install` 로 lockfile 갱신 후 저장 — watch 가 재시작한다                                 |
| 훅이 동작하지 않음                                   | 폴더 신뢰 승인 여부, `/hooks` 확인. Node 가 PATH 에 있어야 한다(`node -v`)                               |
| lint 의 `boundaries/…` error                         | 레이어 규칙 위반. [frontend.md](./frontend.md) / [backend.md](./backend.md) 의 표대로 파일 위치를 옮긴다 |
