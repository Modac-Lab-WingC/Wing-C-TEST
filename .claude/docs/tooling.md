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
- backend 만 `/var/run/docker.sock` 을 마운트한다(코딩 테스트 응시·채점 컨테이너 실행용, 이미지에 `docker-cli`). → [exam.md](./exam.md)
  그래서 backend 는 `volumes` 목록을 따로 갖는다 — 익명 볼륨을 추가할 땐 backend 목록에도 넣는다.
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

## 운영 배포 (`.deploy/`, rootless podman)

- 서버에서 `.deploy/run.sh` 한 번이면 이미지 빌드부터 교체까지 끝난다. 이미지 태그는 `git rev-parse --short HEAD`.
- `.deploy/Dockerfile` 멀티 스테이지: `build`(전체 `pnpm build`) → `backend`(prod 의존성 + `dist` + `docker-cli`, `node dist/main.js`)
  / `web`(nginx 1.27 + 두 SPA 의 `dist`, 설정 `.deploy/nginx/default.conf`).
- podman pod `wing` 하나에 `wing-mysql`(8.4, 볼륨 `wing-mysql-data`) · `wing-backend`(:3000) · `wing-web`(:8080) 이 같은
  네트워크 네임스페이스로 뜬다. 그래서 web → backend, backend → mysql 은 모두 `127.0.0.1`. 외부로는 pod 가
  `127.0.0.1:8080` 만 연다(`WING_BIND`). 호스트에 이미 mysqld(3306) 가 있어도 충돌하지 않는다.
- 비밀번호는 첫 실행 때 생성된다(권한 600): MySQL 은 레포의 `.deploy/.env.mysql`(`WING_MYSQL_ENV`), backend 는 레포의
  `apps/backend/.env`(`WING_BACKEND_ENV`). 둘 다 git(`.gitignore` 의 `.env`·`.env.*`)과 빌드 이미지(`.dockerignore` 의 `**/.env*`)에서 빠진다.
  운영 서버에서는 `apps/backend/.env` 가 운영 값(DB `127.0.0.1:3306` = pod 안 `wing-mysql`)이라, 같은 서버에서 `pnpm dev` 를 돌리면
  호스트 3306 의 다른 mysqld 에 붙는다 — 운영 서버에서 로컬 개발을 하지 않는다. `PULL_TOKENS__*` 는 넣지 않는다(`/pull` 수신이 켜진다).
- 다시 실행하면 backend·web 만 새 이미지로 바꾸고 mysql·볼륨은 그대로 둔다. 마이그레이션은 backend 부팅 때 적용된다.
- `--restart always` 라 재부팅 후에는 사용자 `podman-restart.service` 가 다시 띄운다.
- 외부 공개는 서버의 공용 nginx 컨테이너 `task-nginx`(다른 레포 `p1-task-spec/docker/nginx/nginx.conf`) 가 맡는다:
  `https://<서버 IP>` (443) → TLS(task-spec 과 같은 IP 인증서) + Basic 인증(같은 htpasswd) → `127.0.0.1:8080`.
  Task API 는 같은 443 의 `/task-api/` 아래에 있다(앞의 `/task-api` 를 떼고 넘김). 옛 주소 `https://<서버 IP>:8443` 은 443 으로 301.
  80 으로 들어오면 https 로 301.
- `task-nginx` 는 `nginx.conf` 파일 하나를 바인드 마운트한다. 파일을 새 파일로 바꾸는 편집(git checkout 등)은
  컨테이너에 보이지 않으므로, 그때는 그 레포의 `docker/nginx/run.sh` 로 컨테이너를 다시 만든다.
- 코딩 테스트(→ [exam.md](./exam.md)): backend 는 `docker` CLI 를 **rootless podman 소켓**에 붙여 응시·채점 컨테이너를 띄운다
  (`DOCKER_HOST=unix:///run/podman.sock` ← 호스트 `/run/user/<uid>/podman/podman.sock`, `systemctl --user enable --now podman.socket`).
  호스트 docker.sock 은 쓰지 않는다(인터넷에 열린 앱에 root 권한을 주지 않기 위해). 소켓 접근 때문에 backend 는 컨테이너 root 로
  돈다 — rootless 라 호스트에서는 배포 사용자 권한이다.
- 과제 묶음·응시 데이터는 호스트 `~/.local/share/wing/{exam-packages,exam-data}`(`WING_EXAM_ROOT`) 를 backend 에 **같은 경로**로
  마운트한다. 그래서 `EXAM_DOCKER_HOST_DATA_DIR` 는 비워 둔다. 새 묶음은
  `tar -xf ct-….tar -C ~/.local/share/wing/exam-packages` 로 풀면 재배포 없이 목록에 나온다.
- `GEMINI_API_KEY` 등 비밀 값은 `apps/backend/.env` 에 넣고 `.deploy/run.sh` 를 다시 실행한다.
- 배포 선택값은 레포의 `.deploy/.env`(git·빌드 이미지 제외)에 `WING_…=값` 으로 두면 `run.sh` 가 매번 읽는다(셸에서 넘긴 값보다 뒤에 읽혀 덮어쓴다).
- 운영 서버 주소는 레포에 두지 않는다. `.deploy/.env` 에 아래 두 줄이 없으면 `run.sh` 가 바로 멈춘다.

  ```bash
  WING_TASK_API_URL=https://<운영 서버 IP>/task-api
  WING_PREVIEW_URL_TEMPLATE='https://p{port}.<서버 IP 대시 표기>.sslip.io:8443'
  ```

- **task-builder 묶음을 복사 없이 쓰기**: `.deploy/.env` 에 `WING_BUILDER_IMAGES_DIR=/srv/task-spec/images` 를 두면 그 폴더를 backend 에
  같은 경로로 **읽기 전용** 마운트하고 `EXAM_PACKAGES_DIR` 로 쓴다. Task API 모드(`apps/backend/.env` 의 `TASK_API_BASE_URL`·`TASK_API_USERNAME`·
  `TASK_API_PASSWORD`)일 때만 허용한다 — 목록·승인 상태·README·진행자 보기는 Task API 가, 이미지·`candidate.json`·`grader.json` 은
  builder 폴더(`<build_id>/{candidate,grader,eval_kit}`)가 준다. builder 는 `.done` 을 만들지 않으므로 `EXAM_PACKAGES_REQUIRE_DONE=false`
  로 `SHA256SUMS` 해시가 다 맞을 때만 `ready`(생성·확정 중이면 `preparing`). 배포 사용자는 그 폴더의 기본 ACL(`u:<배포 사용자>:rx`)로 읽는다.
  backend 재시작 뒤 첫 목록에서 승인된 빌드 파일 해시를 한 번씩 다시 계산한다(빌드당 약 0.8GB 읽기).
- 로컬 폴더 모드에서 Task API 모드로 바꾸면 시험 id 가 폴더 이름(`…-rb2`, `…-r1`)에서 `build_id`(`…-b2`)로 바뀐다. 기존 세션의
  `exam_sessions`·`exam_submissions`·`exam_assistant_turns.examId` 를 같은 묶음(`SHA256SUMS` 일치 확인)의 `build_id` 로 바꿔야 이어서 응시·채점이 된다.
- admin-fe 가 브라우저에서 부를 Task API 주소는 빌드 때 들어간다: `run.sh` 가 `--build-arg VITE_TASK_API_BASE_URL`
  (`.deploy/.env` 의 `WING_TASK_API_URL`, 필수)을 넘긴다. 운영 Wing 과 같은 출처라 CORS 는 필요 없다.
  backend 의 `TASK_API_BASE_URL`(`apps/backend/.env`)도 같은 주소다.
- 채점 시간 때문에 `wing-web` `/api/` 와 `task-nginx` 443 `/` 의 `proxy_read_timeout` 은 1300s 다.
- 미리보기: 응시자 앱은 루트(`/`)·절대 경로 `/api/v1`·루트 범위 MSW service worker 를 전제로 하고 그 파일들이 잠겨 있어,
  경로 prefix 로는 못 붙인다(Wing 과 같은 출처가 되면 Wing API·화면까지 건드린다). 그래서 **미리보기마다 별도 호스트명**을 쓴다.
  backend 가 `EXAM_PREVIEW_PORTS=20000-20019` 에서 빈 포트를 골라 `127.0.0.1:<포트>` 에 붙이고
  `https://p<포트>.<서버 IP 대시 표기>.sslip.io:8443` 를 돌려준다(`WING_PREVIEW_PORTS`, `.deploy/.env` 의 `WING_PREVIEW_URL_TEMPLATE`).
  `task-nginx` 의 8443 미리보기 server 블록이 `server_name` 정규식으로 그 범위 포트만 넘긴다(범위 밖 로컬 포트 접근 차단),
  Host 는 `localhost` 로 바꾸고(Vite 호스트 검사) WebSocket(HMR) 을 통과시킨다. Basic 인증은 걸지 않는다(iframe).
- 미리보기 인증서: certbot(root, snap) `--cert-name wing-preview`, 호스트명 20개, webroot `/etc/task-spec/acme`.
  갱신 훅 `/etc/letsencrypt/renewal-hooks/deploy/wing-preview.sh`(= `.deploy/certbot-deploy-hook.sh` 를 root 소유로 복사) 가
  `/etc/task-spec/certs/wing-preview/` 로 복사하고 reload 한다. 훅 디렉터리 스크립트는 모든 인증서 갱신에 돌므로
  각 훅은 `RENEWED_LINEAGE` 이름이 자기 것일 때만 동작한다(task-spec 훅도 같은 검사를 한다).
- `wing-web` 의 `/admin` 403 차단은 없다. Vite dev/preview 서버에만 있는 기능이고, 운영에서는 nginx 의
  `location /admin/` 이 admin-fe 를 서빙한다.

## CI (`.github/workflows/ci.yml`)

앱별 job 으로 나뉘고, **바뀐 앱만** 돈다(`dorny/paths-filter`). 공통 설치는 `.github/actions/setup`(composite action).

| job          | 언제 도나                                | 하는 일                                                                       |
| ------------ | ---------------------------------------- | ----------------------------------------------------------------------------- |
| `format`     | 항상                                     | `pnpm format:check`                                                           |
| `admin-fe`   | `apps/admin-fe/**` 또는 공용 파일 변경   | lint → typecheck → build (`--filter=admin-fe...`, `@wing/ui` 포함)            |
| `service-fe` | `apps/service-fe/**` 또는 공용 파일 변경 | `/admin` 라우트 검사 → lint → typecheck → build                               |
| `backend`    | `apps/backend/**` 또는 공용 파일 변경    | MySQL 서비스 + lint → typecheck → build → `migration:run` → `migration:check` |
| `CI OK`      | 항상 (마지막)                            | 위 job 이 모두 success 또는 skipped 면 통과                                   |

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
