#!/bin/sh
# 사용법: entrypoint.sh <workspace 이름> [script=dev]
set -e

APP="$1"
SCRIPT="${2:-dev}"

pnpm config set store-dir /pnpm/store
# ! "<app>..." 은 앱과 그 앱이 쓰는 워크스페이스 패키지(@wing/ui, @wing/*-config)까지 설치한다.
pnpm install --filter "${APP}..." --frozen-lockfile

exec pnpm --filter "${APP}" run "${SCRIPT}"
