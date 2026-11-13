#!/bin/sh
set -eu

PUBLIC_HOST="${1:-}"
PUBLIC_PORT="${2:-${SFTP_INBOX_PORT:-2222}}"
CONTAINER="${SFTP_INBOX_CONTAINER:-}"
SFTP_USER="${SFTP_USER:-taskapi}"
REMOTE_DIR="${SFTP_REMOTE_DIR:-/inbox}"
TARGET_PREFIX="${SFTP_TARGET_PREFIX:-wing_prod}"
HOST_KEY_PUB=/etc/ssh/keys/ssh_host_ed25519_key.pub

if [ -z "$PUBLIC_HOST" ]; then
  echo "사용법: $0 <Task API 가 접속할 공인 호스트·IP> [포트]" >&2
  exit 1
fi

if [ -n "$CONTAINER" ]; then
  host_key="$(docker exec "$CONTAINER" cat "$HOST_KEY_PUB")"
else
  host_key="$(docker compose exec -T sftp-inbox cat "$HOST_KEY_PUB")"
fi
key_type="$(printf '%s\n' "$host_key" | cut -d' ' -f1)"
key_body="$(printf '%s\n' "$host_key" | cut -d' ' -f2)"
fingerprint="$(printf '%s %s\n' "$key_type" "$key_body" | ssh-keygen -lf - | cut -d' ' -f2)"

if [ "$PUBLIC_PORT" = "22" ]; then
  known_host="$PUBLIC_HOST $key_type $key_body"
else
  known_host="[$PUBLIC_HOST]:$PUBLIC_PORT $key_type $key_body"
fi

echo "호스트 키 지문: $fingerprint ($key_type)"
echo "known_hosts 줄: $known_host"
echo
for role in candidate grader eval_kit; do
  name="${TARGET_PREFIX}_${role}"
  echo "SFTP_TARGETS__${name}__ROLE=$role"
  echo "SFTP_TARGETS__${name}__HOST=$PUBLIC_HOST"
  echo "SFTP_TARGETS__${name}__PORT=$PUBLIC_PORT"
  echo "SFTP_TARGETS__${name}__USER=$SFTP_USER"
  echo "SFTP_TARGETS__${name}__REMOTE_DIR=$REMOTE_DIR"
  echo "SFTP_TARGETS__${name}__HOST_KEY=$key_type $key_body"
  echo "SFTP_TARGETS__${name}__HOST_KEY_FINGERPRINT=$fingerprint"
  echo
done
