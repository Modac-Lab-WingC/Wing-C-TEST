import { createReactAppConfig } from '@wing/eslint-config/react';

export default createReactAppConfig({
  tsconfigRootDir: import.meta.dirname,
  // ! 서비스 사용자는 admin 으로 갈 수 없다. /admin 라우트 생성, /admin 으로 가는 링크·이동·URL 문자열 모두 error.
  // ! (scripts/reserved-routes.ts 의 RESERVED_ROUTE_PREFIXES 와 같은 목록)
  reservedPathPrefixes: ['admin'],
});
