# 배포 구성 — 서비스·볼륨·SFTP 인박스

운영 서버는 로컬 개발용 `docker-compose.yml` 위에 `docker-compose.prod.yml` 을 겹쳐서 띄운다.
`docker compose up` (덮어쓰기 파일 없이) 은 지금과 똑같이 동작한다 — SFTP 인박스는 `sftp` 프로필이라 켜지지 않는다.

```bash
docker compose -f docker-compose.yml -f docker-compose.prod.yml up -d --build
docker compose -f docker-compose.yml -f docker-compose.prod.yml config
```

## 서비스

| 서비스       | 이미지·빌드                      | 포트(호스트)               | 하는 일                                                      |
| ------------ | -------------------------------- | -------------------------- | ------------------------------------------------------------ |
| `nginx`      | `nginx:1.29-alpine`              | 80                         | `/api/` → backend, `/admin/` → admin-fe, 나머지 → service-fe |
| `backend`    | `.compose/node/Dockerfile`       | 3000                       | NestJS API. `docker.sock` 으로 응시·채점 컨테이너 실행       |
| `service-fe` | `.compose/node/Dockerfile`       | 5173                       | 사용자 SPA                                                   |
| `admin-fe`   | `.compose/node/Dockerfile`       | 5174                       | 관리자 SPA                                                   |
| `mysql`      | `mysql:8.4`                      | 3306                       | DB (`wing_mysql-data`)                                       |
| `sftp-inbox` | `.compose/sftp-inbox/Dockerfile` | `${SFTP_INBOX_PORT:-2222}` | Task API 가 과제 묶음을 밀어 넣는 SFTP 수신함 (키 인증 전용) |

운영에서 3000·3306·5173·5174 는 방화벽으로 막고 80(또는 443 프록시)과 SFTP 포트만 연다. 보안 헤더는 아래 절. HTTPS 는 걸지 않는다(테스트 단계).

## 볼륨

| 볼륨                  | 마운트                                                                                  | 내용                                                                                   |
| --------------------- | --------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------- |
| `wing_exam-packages`  | sftp-inbox `/srv/sftp/inbox` (쓰기), backend `/app/exam-packages` (쓰기 — `/pull` 받기) | SFTP 로 온 `<common_id>-r<rev>/<role>/`, `/pull` 로 받은 `<common_id>-rb<seq>/<role>/` |
| `wing_sftp-host-keys` | sftp-inbox `/etc/ssh/keys`                                                              | SSH 호스트 키. **지우면 지문이 바뀐다**                                                |
| `wing_mysql-data`     | mysql                                                                                   | DB                                                                                     |

- 로컬(`--profile sftp`)에서는 인박스가 `./exam-packages` 바인드라 backend(`.:/app`)가 바로 본다.
- 운영 덮어쓰기는 같은 경로를 명명 볼륨 `exam-packages` 로 바꾼다. backend 는 `/pull` 로 받은 묶음을 쓰므로 읽기·쓰기로 붙인다
  (`PULL_TOKENS__*` 가 없으면 backend 는 이 폴더에 쓰지 않는다). `/pull` 은 [exam.md](./exam.md#문제-출처--로컬-폴더--task-api).
- 호스트 키 볼륨은 백업해 둔다: `docker run --rm -v wing_sftp-host-keys:/k -v "$PWD":/b alpine:3.24.3 tar czf /b/sftp-host-keys.tgz -C /k .`
  (이 tgz 는 비밀키다 — 레포 밖에 보관).

## 환경 변수 (compose, 레포 루트 `.env` 또는 셸)

| 변수                         | 기본값    | 뜻                                                                     |
| ---------------------------- | --------- | ---------------------------------------------------------------------- |
| `SFTP_INBOX_PORT`            | `2222`    | SFTP 를 여는 호스트 포트                                               |
| `SFTP_USER`                  | `taskapi` | 업로드 전용 사용자 (하나뿐)                                            |
| `SFTP_UID` / `SFTP_GID`      | `1000`    | 업로드 파일 소유자. backend 는 root 라 상관없고, node(1000)여도 읽힌다 |
| `SFTP_AUTHORIZED_KEYS`       | (없음)    | 공개키 문자열. 있으면 `authorized_keys` 파일 대신 쓴다                 |
| `EXAM_PACKAGES_REQUIRE_DONE` | `true`    | backend 가 `.done` 이 있는 역할 폴더만 쓰게 한다 (prod 파일에서 고정)  |

backend 의 Task API 설정(`TASK_API_*`)은 `apps/backend/.env` → [exam.md](./exam.md#환경-변수).

## SFTP 인박스

`.compose/sftp-inbox/` — `alpine:3.24.3` + 배포판 `openssh-server~10.3`. 서드파티 SFTP 이미지는 쓰지 않는다.

- 공개키 인증만 (`AuthenticationMethods publickey`, 비밀번호·키보드 대화형 끔), `AllowUsers taskapi`, root 로그인 금지.
- `ForceCommand internal-sftp` — 셸·명령 실행·TTY 없음. 포워딩(TCP·소켓·에이전트·X11·터널) 전부 끔.
- chroot `/srv/sftp` (root 소유, 쓰기 불가) 안에서 `/inbox` 만 `taskapi` 가 쓸 수 있다. 접속하면 `/inbox` 에서 시작한다.
- umask `0022` — 파일 `644`, 폴더 `755`, 소유자 `SFTP_UID:SFTP_GID`.
- 호스트 키는 ed25519 하나. 처음 뜰 때 볼륨에 없으면 만들고, 이후엔 그대로 쓴다 → 컨테이너를 새로 만들어도 지문이 같다.
- 공개키는 `.compose/sftp-inbox/authorized_keys`(gitignore)를 읽기 전용으로 마운트하면 시작할 때 `/etc/ssh/authorized_keys/taskapi`
  (root 소유 644)로 복사한다. 없으면 컨테이너가 오류로 멈춘다. 키를 바꾸면 sftp-inbox 를 재시작한다.
- 로그: `docker compose logs sftp-inbox` (접속·인증·파일 열기/이름 바꾸기 기록).

### 처음 설정

```bash
cp .compose/sftp-inbox/authorized_keys.example .compose/sftp-inbox/authorized_keys
# Task API 운영자에게 받은 공개키(ssh-ed25519 ... 한 줄)로 내용을 바꾼다
docker compose -f docker-compose.yml -f docker-compose.prod.yml up -d --build sftp-inbox
.compose/sftp-inbox/print-handoff.sh <공인 IP 또는 도메인> [포트]
```

로컬에서 시험해 보려면 `docker compose --profile sftp up -d --build sftp-inbox` (인박스 = `./exam-packages`).
프로필로 띄운 서비스는 `docker compose --profile sftp down` 으로 같이 내린다.

### Task API 운영자에게 넘길 것

`print-handoff.sh` 가 지문, known_hosts 줄, 대상별 환경 변수를 찍는다. 대상 하나가 역할 하나를 받으므로 역할마다 대상을 만든다
(`wing_prod_candidate`, `wing_prod_grader`, `wing_prod_eval_kit` — 접두어는 `SFTP_TARGET_PREFIX`).

```
호스트 키 지문: SHA256:… (ssh-ed25519)
known_hosts 줄: [<host>]:2222 ssh-ed25519 AAAA…
SFTP_TARGETS__wing_prod_candidate__ROLE=candidate
SFTP_TARGETS__wing_prod_candidate__HOST=<host>
SFTP_TARGETS__wing_prod_candidate__PORT=2222
SFTP_TARGETS__wing_prod_candidate__USER=taskapi
SFTP_TARGETS__wing_prod_candidate__REMOTE_DIR=/inbox
SFTP_TARGETS__wing_prod_candidate__HOST_KEY=ssh-ed25519 AAAA…
SFTP_TARGETS__wing_prod_candidate__HOST_KEY_FINGERPRINT=SHA256:…
```

- 키 이름(`__ROLE` 등)은 Task API 쪽 설정 형식에 맞춰 바꿔 전달한다. `REMOTE_DIR` 은 chroot 기준 경로라 `/inbox` 다.
- 지문은 메신저 등 다른 경로로 한 번 더 맞춰 본다. 호스트 키 볼륨을 잃으면 새 지문을 다시 넘겨야 한다.
- 전달 흐름: `/inbox/<common_id>-r<rev>/<role>/` 에 `*.part` 로 올리고 이름을 바꾼 뒤, `SHA256SUMS`, 마지막에 빈 `.done`.
  `.done` 이 있으면 Task API 는 다시 보내지 않는다 → 다시 받으려면 그 역할 폴더(또는 `.done`)를 지운다.

## 보안 헤더 (nginx)

`.compose/nginx/nginx.conf` 의 `server` 레벨에서 모든 응답에 붙인다. `server_tokens off` 로 nginx 버전을 숨기고,
`proxy_hide_header X-Powered-By` 와 backend `main.ts` 의 `app.disable('x-powered-by')` 로 Express 표시를 없앤다.

| 경로               | 헤더                                                                                                                                                                 |
| ------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `/` 및 프록시 기본 | `Content-Security-Policy`(아래), `X-Frame-Options: SAMEORIGIN`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`                |
| `/api/`            | `Cache-Control: no-store`, `Content-Security-Policy: default-src 'none'; frame-ancestors 'none'`, `X-Frame-Options: DENY`, `nosniff`, `Referrer-Policy: no-referrer` |

- nginx 는 `location` 안에 `add_header` 가 하나라도 있으면 server 레벨 것을 상속하지 않는다. 그래서 `/api/` 는 보안 헤더를 다시 적는다.
  `location` 에 `add_header` 를 더할 땐 필요한 보안 헤더를 같이 적는다.
- 지금 CSP 는 **개발 compose(Vite dev server)용**이다: `script-src 'self' 'unsafe-inline'`(React Refresh 프리앰블이 인라인 스크립트),
  `style-src 'self' 'unsafe-inline'`(Vite·Monaco 가 style 태그를 넣음), `connect-src 'self' ws: wss:`(HMR WebSocket),
  `worker-src 'self' blob:`(Monaco 웹 워커), `frame-src 'self' http: https:`(화면 미리보기 iframe — 미리보기 서버 주소가 `http://<host>:<port>` 이거나 `/preview/`),
  `frame-ancestors 'self'`, `object-src 'none'`, `base-uri`·`form-action` 은 `'self'`.
- 운영에서 정적 빌드를 서빙하게 되면 인라인 허용이 필요 없다. 그때 `script-src 'self'`(인라인 제거), `connect-src 'self'`(ws 제거)로 조인다.
  `style-src 'unsafe-inline'` 는 Monaco 때문에 남을 수 있다. `frame-src` 는 미리보기 출처 하나로 좁힌다.
- 확인: `curl -sI http://localhost/` · `curl -sI http://localhost/api/health`.

## 운영 정적 서빙 계획 (미구현)

지금 운영 덮어쓰기도 Vite dev server 를 그대로 띄운다(소스 `/src/...`·`/@vite/client`·HMR 이 노출). 정적 빌드로 바꾸는 계획:

1. `.compose/nginx/Dockerfile.static`: node 단계에서 `pnpm install --frozen-lockfile` 후 `pnpm --filter service-fe build`,
   nginx 단계에서 `apps/service-fe/dist` → `/usr/share/nginx/html`.
2. `.compose/nginx/nginx.prod.conf`: `location /api/` 는 그대로 backend, `/` 는 `try_files $uri /index.html`,
   해시 붙은 `/assets/` 는 `Cache-Control: public, max-age=31536000, immutable`, `index.html` 은 `no-cache`. 위 조인 CSP 사용.
3. `docker-compose.prod.yml`: `nginx` 를 위 이미지로 `build`, `service-fe` 서비스는 `profiles: [dev]` 로 빼서 운영에선 안 뜨게 하고,
   backend `depends_on` 만 남긴다. 5173 호스트 포트도 사라진다.
4. 라우터 Devtools 는 이미 `import.meta.env.DEV` 로 감싸 있어 운영 빌드에서 렌더되지 않는다. 빌드 후 `dist` 에서 `TanStack Router` 문자열이 번들에 남는지 한 번 확인한다
   (남으면 `React.lazy` 동적 import 로 바꾼다).

## 방화벽

SFTP 포트는 **Task API 서버 IP `180.80.194.21` 에서만** 열어 둔다.

```bash
sudo ufw allow from 180.80.194.21 to any port 2222 proto tcp
sudo ufw deny 2222/tcp
```

Docker 가 게시한 포트는 ufw 규칙을 우회할 수 있다(`iptables` 의 `DOCKER` 체인). 그래서 `DOCKER-USER` 체인에도 건다:

```bash
sudo iptables -I DOCKER-USER -p tcp -m conntrack --ctorigdstport 2222 --ctdir ORIGINAL ! -s 180.80.194.21 -j DROP
```

클라우드라면 보안 그룹에서 같은 규칙(TCP 2222, 소스 `180.80.194.21/32`)을 거는 것이 가장 간단하다.

## 커밋하지 않는 것 (`.gitignore`)

| 경로                                  | 이유                                       |
| ------------------------------------- | ------------------------------------------ |
| `.compose/sftp-inbox/authorized_keys` | 운영 공개키 목록 (`.example` 만 커밋)      |
| `.compose/sftp-inbox/host-keys/`      | 호스트 키를 바인드로 둘 경우 대비 (비밀키) |
| `exam-packages/`                      | 숨은 테스트·정답 방향                      |
| `.env`, `apps/backend/.env`           | Task API·Gemini 인증 정보                  |

## 검증한 것 (로컬, 임시 컨테이너)

- 공개키 + 고정 known_hosts(`StrictHostKeyChecking=yes`)로 `mkdir` → `put *.part` → `rename` → `SHA256SUMS` → `.done` 성공, 파일 `644 1000:1000`.
- 비밀번호 로그인·root 로그인 거부(`Permission denied (publickey)`), 명령 실행은 `This service allows sftp connections only.`,
  TTY 요청 실패, 로컬 포워딩 `administratively prohibited`, chroot 루트 쓰기 `Permission denied`, 틀린 호스트 키는 `Host key verification failed`.
- 인박스 볼륨을 `:ro` 로 붙인 uid 0·1000·65534 모두 읽기·`sha256sum -c` 성공, 쓰기는 `Read-only file system`.
- 컨테이너를 지우고 같은 키 볼륨으로 다시 만들어도 지문이 같다.
