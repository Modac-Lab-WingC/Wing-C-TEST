#!/usr/bin/env bash
set -euo pipefail

CERT_NAME="${WING_CERT_NAME:-wing}"
CERTS="${WING_CERTS_DIR:-/etc/task-spec/certs/wing}"
OWNER="${WING_USER:-yunseong}"
NGINX="${WING_NGINX_NAME:-task-nginx}"
SRC="${RENEWED_LINEAGE:?certbot deploy hook 으로만 실행 (RENEWED_LINEAGE 없음)}"

[[ "$(basename "$SRC")" == "$CERT_NAME" ]] || exit 0

install -d -o "$OWNER" -g "$OWNER" -m 700 "$CERTS"
install -o "$OWNER" -g "$OWNER" -m 644 "$SRC/fullchain.pem" "$CERTS/fullchain.pem"
install -o "$OWNER" -g "$OWNER" -m 600 "$SRC/privkey.pem" "$CERTS/privkey.pem"

uid="$(id -u "$OWNER")"
if runuser -u "$OWNER" -- env XDG_RUNTIME_DIR="/run/user/$uid" podman exec "$NGINX" nginx -s reload; then
  echo "wing: 인증서 갱신 → $NGINX reload"
else
  echo "wing: 인증서 복사함, $NGINX reload 실패 — nginx 설정에 wing server 블록이 있는지 확인" >&2
fi
