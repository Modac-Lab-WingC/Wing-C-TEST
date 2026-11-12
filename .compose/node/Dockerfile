# ! 로컬 개발 전용 이미지. 소스는 바인드 마운트되고, 의존성은 컨테이너 안(linux 바이너리)에서 설치한다.
FROM node:24-alpine

ENV PNPM_HOME="/pnpm"
ENV PATH="$PNPM_HOME:$PATH"
# ! CI=true 면 pnpm 이 node_modules 재생성 여부를 묻지 않는다(비대화형).
ENV CI=true

RUN apk add --no-cache libc6-compat docker-cli
# ! pnpm 버전은 루트 package.json 의 packageManager 필드가 결정한다.
RUN corepack enable pnpm

WORKDIR /app

# ! packageManager 에 적힌 pnpm 을 이미지에 미리 받아 둔다.
COPY package.json ./
RUN corepack install

COPY .compose/node/entrypoint.sh /entrypoint.sh
RUN chmod +x /entrypoint.sh

ENTRYPOINT ["/entrypoint.sh"]
