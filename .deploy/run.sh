#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."

POD="${WING_POD:-wing}"
BIND="${WING_BIND:-127.0.0.1:8080}"
STATE="${WING_STATE:-$HOME/.config/wing}"
MYSQL_IMAGE="${WING_MYSQL_IMAGE:-docker.io/library/mysql:8.4}"
TAG="${WING_TAG:-$(git rev-parse --short HEAD)}"

BACKEND_IMAGE="localhost/wing-backend:$TAG"
WEB_IMAGE="localhost/wing-web:$TAG"
MYSQL_ENV="$STATE/mysql.env"
BACKEND_ENV="$STATE/backend.env"
EXAM_ROOT="${WING_EXAM_ROOT:-$HOME/.local/share/wing}"
ENGINE_SOCKET="${WING_ENGINE_SOCKET:-/run/user/$(id -u)/podman/podman.sock}"
PREVIEW_PORTS="${WING_PREVIEW_PORTS:-20000-20019}"
DEFAULT_PREVIEW_URL_TEMPLATE='https://p{port}.180-80-194-21.sslip.io:8443'
PREVIEW_URL_TEMPLATE="${WING_PREVIEW_URL_TEMPLATE:-$DEFAULT_PREVIEW_URL_TEMPLATE}"
TASK_API_PUBLIC_URL="${WING_TASK_API_URL:-https://180.80.194.21}"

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

install -d -m 700 "$STATE"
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
  echo "비밀번호 생성: $STATE"
fi

[[ -S "$ENGINE_SOCKET" ]] || {
  echo "podman 소켓이 없습니다: $ENGINE_SOCKET — systemctl --user enable --now podman.socket" >&2
  exit 1
}
install -d -m 700 "$EXAM_ROOT" "$EXAM_ROOT/exam-packages" "$EXAM_ROOT/exam-data"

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
  -v "$EXAM_ROOT/exam-packages:$EXAM_ROOT/exam-packages:ro" \
  -v "$EXAM_ROOT/exam-data:$EXAM_ROOT/exam-data" \
  -e EXAM_PACKAGES_DIR="$EXAM_ROOT/exam-packages" \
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
