# 툴링 — 의존성 · 설정 패키지 · Turborepo · Docker · CI

## 명령

```bash
pnpm install
pnpm dev                       # 3개 앱 동시 실행 (turbo)
pnpm check                     # lint + typecheck + build  ← 끝내기 전에 반드시
pnpm format / format:check     # prettier
pnpm ui:add <c> / ui:block:admin <b> / ui:block:service <b> / ui:docs <c> / ui:search   # shadcn → ui.md
pnpm --filter <앱> <script>    # 앱 하나만 (admin-fe | service-fe | backend | @wing/ui)
pnpm docker:up                 # 전체를 http://localhost 로 (포그라운드 + 자동 재시작 감시)
pnpm docker:up:bg              # 백그라운드로만 띄움 (감시 없음)
pnpm docker:down
pnpm db:up                     # MySQL 만 (로컬 pnpm dev 용)
pnpm db:reset                  # MySQL 데이터 초기화
```

## 의존성 (pnpm catalog)

- **모든 외부 패키지 버전은 `pnpm-workspace.yaml` 의 `catalog:` 에만 적는다.** package.json 에는 `"catalog:"`.
- `catalogMode: strict` — catalog 에 없는 버전은 설치되지 않는다.
- 추가 순서:
  1. `npm view <pkg> version` 으로 최신 버전 확인
  2. `pnpm-workspace.yaml` 의 알맞은 섹션(toolchain / lint / react / routing / shadcn / nestjs / database)에 추가
  3. 앱 package.json 에 `"<pkg>": "catalog:"` 추가 후 `pnpm install`
- 내부 패키지는 `"workspace:*"`.
- 설치 스크립트가 필요한 패키지는 `allowBuilds` 에 추가해야 실행된다.
- 버전을 올릴 땐 catalog 한 줄만 바꾸면 모든 앱이 같이 오른다.

## 설정 패키지

| 패키지                    | 내보내는 것                                                    | 쓰는 곳 |
| ------------------------- | -------------------------------------------------------------- | ------- |
| `@wing/eslint-config`     | `./react` → `createReactAppConfig`, `createReactLibraryConfig` | FE, ui  |
|                           | `./nest` → `createNestConfig`                                  | backend |
|                           | `./base` → 공통 규칙 조각                                      | 위 둘   |
| `@wing/typescript-config` | `base.json`, `react.json`, `react-library.json`, `node.json`   | 전부    |

- 규칙을 바꿔야 하면 앱의 eslint.config.js 가 아니라 **이 패키지**를 고친다(두 FE 가 같은 규칙을 쓰도록).
- 앱 고유 옵션은 프리셋 인자로: `createReactAppConfig({ tsconfigRootDir, reservedPathPrefixes: ['admin'] })`.
- 플러그인: typescript-eslint(strictTypeChecked + stylisticTypeChecked), boundaries(레이어), check-file(kebab-case),
  react-hooks v7, react-refresh, eslint-config-prettier.
- TS: `strict` + `noUncheckedIndexedAccess`, `noImplicitOverride`, `noImplicitReturns`, `noUnused*`.
  FE 는 `verbatimModuleSyntax`, `erasableSyntaxOnly`. TS 버전은 typescript-eslint 지원 범위 때문에 6.0.x.

## Turborepo (`turbo.json`)

- 태스크: `dev`(cache 없음, persistent), `build`(outputs `dist/**`), `lint`, `typecheck`.
- 새 스크립트를 모든 앱에 돌리려면 각 package.json 에 같은 이름으로 추가하고 turbo.json `tasks` 에 등록.
- `.env*` 가 바뀌면 build 캐시가 무효화된다. 빌드에 쓰는 환경 변수는 `env` 에 추가.

## Docker (로컬 개발 전용)

- `docker-compose.yml` (프로젝트 이름 `wing`): mysql(3306) + nginx(80) + backend + service-fe + admin-fe.
  backend 는 mysql healthy 를 기다리고, 부팅 시 마이그레이션을 적용한다. MySQL 데이터는 `wing_mysql-data` 볼륨.
- 레포 전체를 `/app` 에 마운트하고
  `node_modules` 는 익명 볼륨(linux 바이너리). 컨테이너 시작 시 `pnpm install --filter "<앱>..."`.
- `.compose/node/Dockerfile` + `entrypoint.sh <앱> [script]` — 세 앱이 같은 이미지를 쓴다.
- `.compose/nginx/nginx.conf`: `/api/` → backend, `/admin/` → admin-fe, 나머지 → service-fe. HMR WebSocket 통과.
- **코드 변경은 재시작 없이 반영된다** (macOS Docker Desktop 에서 확인함):
  - backend: `nest start --watch` — 저장 후 약 1초 안에 재컴파일·재시작, 부팅 때 새 마이그레이션 적용
  - admin-fe·service-fe: Vite HMR — 라우트·feature·`@wing/ui` 수정이 새로고침 없이 반영된다(nginx 경유·직접 포트 모두).
    새 라우트 파일을 만들면 컨테이너 안의 플러그인이 기본 코드와 `route-tree.gen.ts` 를 만든다.
- **의존성·설정 변경은 Compose Watch 가 컨테이너를 자동 재시작한다** (`pnpm docker:up` = `up --watch`):
  `pnpm-lock.yaml`·`pnpm-workspace.yaml` 이 바뀌면 세 앱이, `apps/backend/.env` 가 바뀌면 backend 가 재시작되고
  entrypoint 가 `pnpm install` 을 다시 한다. `docker:up:bg` 로 띄웠다면 `docker compose watch --no-up` 을 따로 켠다.
- Dockerfile·`.compose/` 를 바꿨을 때만 `pnpm docker:up` 을 다시 실행한다(이미지 재빌드). 새 workspace 패키지를 만들면
  `docker-compose.yml` 의 익명 볼륨 목록에 `/app/packages/<새패키지>/node_modules` 를 추가한다.

## CI (`.github/workflows/ci.yml`)

앱별 job 으로 나뉘고, **바뀐 앱만** 돈다(`dorny/paths-filter`). 공통 설치는 `.github/actions/setup`(composite action).

| job          | 언제 도나                                               | 하는 일                                                                       |
| ------------ | ------------------------------------------------------- | ----------------------------------------------------------------------------- |
| `format`     | 항상                                                    | `pnpm format:check`                                                           |
| `admin-fe`   | `apps/admin-fe/**` 또는 공용 파일 변경                  | lint → typecheck → build (`--filter=admin-fe...`, `@wing/ui` 포함)            |
| `service-fe` | `apps/service-fe/**` 또는 공용 파일 변경                | `/admin` 라우트 검사 → lint → typecheck → build                               |
| `backend`    | `apps/backend/**` 또는 공용 파일 변경                   | MySQL 서비스 + lint → typecheck → build → `migration:run` → `migration:check` |
| `dev-env`    | `docker-compose.yml`·`.compose/**`·`.dockerignore` 변경 | compose 로 전체를 띄워 `/`, `/admin/`, `/api/health`, `5173/admin`=403 확인   |
| `CI OK`      | 항상 (마지막)                                           | 위 job 이 모두 success 또는 skipped 면 통과                                   |

- 공용 파일: `packages/**`, 루트 `package.json`, `pnpm-lock.yaml`, `pnpm-workspace.yaml`, `turbo.json`, `.nvmrc`, `.github/**`.
  이것들이 바뀌면 세 앱 job 이 모두 돈다.
- 브랜치 보호 규칙의 required check 는 **`CI OK` 하나만** 걸면 된다(건너뛴 job 때문에 PR 이 막히지 않는다).
- 새 앱을 추가하면 `changes` 의 filter·outputs, 앱 job, `CI OK` 의 `needs` 에 같이 추가한다.

로컬에서 같은 검사: `pnpm check && pnpm format:check && pnpm --filter backend migration:check` (`pnpm db:up` 필요).

## Claude Code 훅 (`.claude/settings.json`)

- **주석 금지**: 에이전트는 코드·설정 파일에 새 주석을 쓸 수 없다. → `.claude/hooks/no-comments.mjs`
  - PreToolUse(Edit·Write·MultiEdit): 결과물에 새 주석이 있으면 그 수정을 거부한다.
  - Stop: Bash 등으로 들어간 새 주석을 `git diff` 기준으로 찾아 남아 있으면 종료를 막는다.
  - 설명이 필요하면 주석 대신 이름(함수·변수·타입)으로 드러내고, 문서는 `.claude/docs` 나 PR 설명에 쓴다.
