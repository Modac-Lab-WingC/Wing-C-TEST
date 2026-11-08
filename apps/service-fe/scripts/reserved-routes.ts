// ! service-fe 사용자는 admin 으로 갈 수 없다. 이 파일이 그 경계를 세 군데서 지킨다.
// !   1) 라우트 트리 검사 — /admin 이하 라우트가 생기면 lint·typecheck·build·dev 가 실패한다.
// !   2) 서버 차단 — service-fe 의 dev/preview 서버로 들어온 /admin 요청은 403.
// !   3) (eslint.config.js) — 라우트 생성·링크·이동 코드에 /admin 이 들어가면 error.
// ! 이 목록을 바꾸면 eslint.config.js 의 reservedPathPrefixes 도 같이 바꾼다.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

import type { Connect, Plugin } from 'vite';

export const RESERVED_ROUTE_PREFIXES = ['/admin'] as const;

const ROUTE_TREE_FILE = 'src/app/route-tree.gen.ts';
const FULL_PATH_BLOCK = /export interface FileRoutesByFullPath \{([\s\S]*?)\n\}/;
const ROUTE_KEY = /^\s*'([^']+)':/gm;

export function isReservedPath(path: string): boolean {
  const normalized = path.toLowerCase().replace(/\/+$/, '');
  return RESERVED_ROUTE_PREFIXES.some((prefix) => normalized === prefix || normalized.startsWith(`${prefix}/`));
}

/** route-tree.gen.ts 의 FileRoutesByFullPath(실제 URL 목록)에서 예약 경로를 찾는다. */
export function findReservedRoutes(routeTreeSource: string): string[] {
  const block = FULL_PATH_BLOCK.exec(routeTreeSource)?.[1];

  // ! 형식이 바뀌어 못 읽으면 통과시키지 않는다(조용히 검사를 건너뛰지 않기 위해).
  if (block === undefined) {
    throw new Error(
      `${ROUTE_TREE_FILE} 에서 FileRoutesByFullPath 를 찾지 못했습니다. TanStack Router 생성 형식을 확인하세요.`,
    );
  }

  return [...block.matchAll(ROUTE_KEY)].flatMap((match) => match[1] ?? []).filter(isReservedPath);
}

function formatError(paths: readonly string[]): string {
  return [
    `service-fe 에 예약된 경로의 라우트가 있습니다: ${paths.join(', ')}`,
    `${RESERVED_ROUTE_PREFIXES.join(', ')} 이하는 admin-fe 전용입니다. 해당 화면은 apps/admin-fe/src/routes 에 만드세요.`,
  ].join('\n');
}

export function assertNoReservedRoutes(root: string): void {
  const source = readFileSync(resolve(root, ROUTE_TREE_FILE), 'utf8');
  const found = findReservedRoutes(source);

  if (found.length > 0) {
    throw new Error(formatError(found));
  }
}

/** dev 서버·빌드에서 라우트 트리가 바뀔 때마다 검사한다. dev 에서는 에러 오버레이로 띄운다. */
export function reservedRoutesGuard(): Plugin {
  let root = process.cwd();

  return {
    name: 'wing:reserved-routes-guard',
    configResolved(config) {
      root = config.root;
    },
    buildStart() {
      assertNoReservedRoutes(root);
    },
    configureServer(server) {
      server.watcher.on('change', (file) => {
        if (!file.endsWith('route-tree.gen.ts')) {
          return;
        }
        try {
          assertNoReservedRoutes(root);
        } catch (error) {
          const message = error instanceof Error ? error.message : String(error);
          server.config.logger.error(message);
          server.ws.send({ type: 'error', err: { message, stack: '', plugin: 'wing:reserved-routes-guard' } });
        }
      });
    },
  };
}

const FORBIDDEN = 403;

function forbidReserved(): Connect.NextHandleFunction {
  return (req, res, next) => {
    const pathname = (req.originalUrl ?? req.url ?? '/').split(/[?#]/)[0] ?? '/';

    if (!isReservedPath(pathname)) {
      next();
      return;
    }
    res.statusCode = FORBIDDEN;
    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    res.end('403 Forbidden — service-fe 에서는 /admin 에 접근할 수 없습니다.');
  };
}

/** service-fe 의 dev·preview 서버에서 /admin 이하 요청을 403 으로 막는다(SPA fallback 보다 먼저). */
export function blockReservedPaths(): Plugin {
  return {
    name: 'wing:block-reserved-paths',
    configureServer(server) {
      server.middlewares.use(forbidReserved());
    },
    configurePreviewServer(server) {
      server.middlewares.use(forbidReserved());
    },
  };
}
