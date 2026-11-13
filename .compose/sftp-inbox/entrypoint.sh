#!/bin/sh
set -eu

SFTP_USER="${SFTP_USER:-taskapi}"
SFTP_UID="${SFTP_UID:-1000}"
SFTP_GID="${SFTP_GID:-1000}"
KEY_DIR=/etc/ssh/keys
HOST_KEY="$KEY_DIR/ssh_host_ed25519_key"
CHROOT_DIR=/srv/sftp
INBOX_DIR="$CHROOT_DIR/inbox"
AUTHORIZED_SOURCE=/run/sftp-inbox/authorized_keys
AUTHORIZED_DIR=/etc/ssh/authorized_keys
AUTHORIZED_TARGET="$AUTHORIZED_DIR/$SFTP_USER"

fail() {
  echo "sftp-inbox: $1" >&2
  exit 1
}

group_name="$(getent group "$SFTP_GID" | cut -d: -f1 || true)"
if [ -z "$group_name" ]; then
  addgroup -g "$SFTP_GID" "$SFTP_USER"
  group_name="$SFTP_USER"
fi
if ! id "$SFTP_USER" >/dev/null 2>&1; then
  adduser -D -H -h /inbox -s /sbin/nologin -u "$SFTP_UID" -G "$group_name" "$SFTP_USER"
fi
sed -i "s/^$SFTP_USER:!*:/$SFTP_USER:*:/" /etc/shadow

mkdir -p "$KEY_DIR"
if [ ! -f "$HOST_KEY" ]; then
  ssh-keygen -q -t ed25519 -N '' -C "sftp-inbox" -f "$HOST_KEY"
  echo "sftp-inbox: 새 호스트 키를 만들었습니다" >&2
fi
chown -R root:root "$KEY_DIR"
chmod 700 "$KEY_DIR"
chmod 600 "$HOST_KEY"
chmod 644 "$HOST_KEY.pub"

mkdir -p "$AUTHORIZED_DIR"
if [ -n "${SFTP_AUTHORIZED_KEYS:-}" ]; then
  printf '%s\n' "$SFTP_AUTHORIZED_KEYS" > "$AUTHORIZED_TARGET"
elif [ -f "$AUTHORIZED_SOURCE" ] && [ -s "$AUTHORIZED_SOURCE" ]; then
  cp "$AUTHORIZED_SOURCE" "$AUTHORIZED_TARGET"
else
  fail "공개키가 없습니다. $AUTHORIZED_SOURCE 를 마운트하거나 SFTP_AUTHORIZED_KEYS 를 주세요"
fi
grep -Eq '^(ssh-ed25519|ssh-rsa|ecdsa-sha2-|sk-)' "$AUTHORIZED_TARGET" || fail "authorized_keys 에 공개키 줄이 없습니다"
chown root:root "$AUTHORIZED_DIR" "$AUTHORIZED_TARGET"
chmod 755 "$AUTHORIZED_DIR"
chmod 644 "$AUTHORIZED_TARGET"

mkdir -p "$INBOX_DIR"
chown root:root "$CHROOT_DIR"
chmod 755 "$CHROOT_DIR"
chown "$SFTP_UID:$SFTP_GID" "$INBOX_DIR"
chmod 755 "$INBOX_DIR"

/usr/sbin/sshd -t -f /etc/ssh/sshd_config
exec /usr/sbin/sshd -D -e -f /etc/ssh/sshd_config -o "AllowUsers=$SFTP_USER"
