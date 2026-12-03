#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."

POD="${WING_POD:-wing}"
BIND="${WING_BIND:-127.0.0.1:8080}"
RUN_ENV="${WING_RUN_ENV:-$PWD/.deploy/.env}"
if [[ -f "$RUN_ENV" ]]; then
  source "$RUN_ENV"
fi
MYSQL_IMAGE="${WING_MYSQL_IMAGE:-docker.io/library/mysql:8.4}"
TAG="${WING_TAG:-$(git rev-parse --short HEAD)}"

BACKEND_IMAGE="localhost/wing-backend:$TAG"
WEB_IMAGE="localhost/wing-web:$TAG"
MYSQL_ENV="${WING_MYSQL_ENV:-$PWD/.deploy/.env.mysql}"
BACKEND_ENV="${WING_BACKEND_ENV:-$PWD/apps/backend/.env}"
EXAM_ROOT="${WING_EXAM_ROOT:-$HOME/.local/share/wing}"
ENGINE_SOCKET="${WING_ENGINE_SOCKET:-/run/user/$(id -u)/podman/podman.sock}"
PREVIEW_PORTS="${WING_PREVIEW_PORTS:-20000-20019}"
# 운영 서버 주소는 레포에 두지 않는다 — .deploy/.env(gitignore)에 적는다
PREVIEW_URL_TEMPLATE="${WING_PREVIEW_URL_TEMPLATE:?.deploy/.env 에 WING_PREVIEW_URL_TEMPLATE 를 지정하세요 — 형식은 .claude/docs/tooling.md}"
TASK_API_PUBLIC_URL="${WING_TASK_API_URL:?.deploy/.env 에 WING_TASK_API_URL 을 지정하세요 — 형식은 .claude/docs/tooling.md}"
BUILDER_IMAGES_DIR="${WING_BUILDER_IMAGES_DIR:-}"

wait_healthy() {
  local name="$1" tries="$2"
  for _ in $(seq "$tries"); do
    if podman healthcheck run "$name" >/dev/null 2>&1; then
      echo "healthy: $name"
      return 0
    fi
    sleep 2
  done
  echo "healthy 가 되지 않았습니다: $name — podman logs $name" >&2
  podman logs --tail 50 "$name" >&2 || true
  exit 1
}

replace_container() {
  local name="$1"
  shift
  podman rm -f "$name" >/dev/null 2>&1 || true
  podman run -d --pod "$POD" --name "$name" --restart always "$@" >/dev/null
}

if [[ ! -s "$MYSQL_ENV" || ! -s "$BACKEND_ENV" ]]; then
  [[ ! -e "$MYSQL_ENV" && ! -e "$BACKEND_ENV" ]] || {
    echo "$MYSQL_ENV 와 $BACKEND_ENV 중 하나만 있습니다. 둘 다 지우거나 둘 다 채우세요." >&2
    exit 1
  }
  app_password="$(openssl rand -hex 24)"
  root_password="$(openssl rand -hex 24)"
  umask 077
  printf 'MYSQL_DATABASE=wing\nMYSQL_USER=wing\nMYSQL_PASSWORD=%s\nMYSQL_ROOT_PASSWORD=%s\nTZ=UTC\n' \
    "$app_password" "$root_password" > "$MYSQL_ENV"
  printf 'PORT=3000\nDATABASE_HOST=127.0.0.1\nDATABASE_PORT=3306\nDATABASE_USERNAME=wing\nDATABASE_PASSWORD=%s\nDATABASE_NAME=wing\nDATABASE_MIGRATIONS_RUN=true\n' \
    "$app_password" > "$BACKEND_ENV"
  echo "비밀번호 생성: $MYSQL_ENV, $BACKEND_ENV"
fi

[[ -S "$ENGINE_SOCKET" ]] || {
  echo "podman 소켓이 없습니다: $ENGINE_SOCKET — systemctl --user enable --now podman.socket" >&2
  exit 1
}
install -d -m 700 "$EXAM_ROOT" "$EXAM_ROOT/exam-packages" "$EXAM_ROOT/exam-data"

if [[ -n "$BUILDER_IMAGES_DIR" ]]; then
  [[ -d "$BUILDER_IMAGES_DIR" && -r "$BUILDER_IMAGES_DIR" ]] || {
    echo "builder 묶음 폴더를 읽을 수 없습니다: $BUILDER_IMAGES_DIR" >&2
    exit 1
  }
  grep -q '^TASK_API_BASE_URL=.' "$BACKEND_ENV" || {
    echo "WING_BUILDER_IMAGES_DIR 는 Task API 모드에서만 씁니다 — $BACKEND_ENV 에 TASK_API_BASE_URL 을 넣으세요" >&2
    exit 1
  }
  PACKAGES_DIR="$BUILDER_IMAGES_DIR"
  PACKAGE_ARGS=(-e EXAM_PACKAGES_REQUIRE_DONE=false)
else
  PACKAGES_DIR="$EXAM_ROOT/exam-packages"
  PACKAGE_ARGS=()
fi

podman build -f .deploy/Dockerfile --target backend --build-arg VITE_TASK_API_BASE_URL="$TASK_API_PUBLIC_URL" -t "$BACKEND_IMAGE" .
podman build -f .deploy/Dockerfile --target web --build-arg VITE_TASK_API_BASE_URL="$TASK_API_PUBLIC_URL" -t "$WEB_IMAGE" .

podman pod exists "$POD" || podman pod create --name "$POD" -p "$BIND:8080" >/dev/null
podman volume exists wing-mysql-data || podman volume create wing-mysql-data >/dev/null

if ! podman container exists wing-mysql; then
  podman run -d --pod "$POD" --name wing-mysql --restart always \
    --env-file "$MYSQL_ENV" \
    -v wing-mysql-data:/var/lib/mysql \
    --health-cmd 'mysqladmin ping -h 127.0.0.1 --silent' --health-interval 30s \
    "$MYSQL_IMAGE" \
    --character-set-server=utf8mb4 --collation-server=utf8mb4_unicode_ci >/dev/null
fi
podman start wing-mysql >/dev/null
wait_healthy wing-mysql 90

replace_container wing-backend \
  --env-file "$BACKEND_ENV" \
  -v "$ENGINE_SOCKET:/run/podman.sock" \
  -e DOCKER_HOST=unix:///run/podman.sock \
  -v "$PACKAGES_DIR:$PACKAGES_DIR:ro" \
  -v "$EXAM_ROOT/exam-data:$EXAM_ROOT/exam-data" \
  -e EXAM_PACKAGES_DIR="$PACKAGES_DIR" \
  "${PACKAGE_ARGS[@]}" \
  -e EXAM_DATA_DIR="$EXAM_ROOT/exam-data" \
  -e EXAM_PREVIEW_PORTS="$PREVIEW_PORTS" \
  -e EXAM_PREVIEW_URL_TEMPLATE="$PREVIEW_URL_TEMPLATE" \
  --health-cmd 'wget -qO /dev/null http://127.0.0.1:3000/api/health' --health-interval 30s \
  "$BACKEND_IMAGE"
wait_healthy wing-backend 60

replace_container wing-web \
  --health-cmd 'wget -qO /dev/null http://127.0.0.1:8080/' --health-interval 30s \
  "$WEB_IMAGE"
wait_healthy wing-web 30

echo "배포 완료: $TAG → http://$BIND"
