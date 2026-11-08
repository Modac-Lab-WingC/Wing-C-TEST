// ! CLI: lint·typecheck·build 스크립트에서 `tsr generate` 직후 실행한다.
import { assertNoReservedRoutes } from './reserved-routes.ts';

try {
  assertNoReservedRoutes(process.cwd());
  console.info('✓ 예약 경로(/admin) 라우트 없음');
} catch (error) {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
}
