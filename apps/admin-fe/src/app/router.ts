import { createRouter } from '@tanstack/react-router';

import type { BreadcrumbOf } from '@/shared/types/breadcrumb';
import { RoutePending } from '@/shared/ui/route-pending';

import { routeTree } from './route-tree.gen';

// ! Vite base('/admin/' 등)와 라우터 basepath 를 BASE_URL 한 곳에서 맞춘다.
const trimmedBase = import.meta.env.BASE_URL.replace(/\/$/, '');

export const router = createRouter({
  routeTree,
  basepath: trimmedBase === '' ? '/' : trimmedBase,
  defaultPreload: false,
  scrollRestoration: true,
  defaultPendingComponent: RoutePending,
  defaultPendingMs: 300,
});

// ! Link·useNavigate·getRouteApi 의 경로/params 타입이 이 선언으로 전역에 잡힌다.
declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router;
  }
  interface StaticDataRouteOption {
    breadcrumb?: BreadcrumbOf;
  }
}
