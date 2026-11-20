import { Link, Outlet } from '@tanstack/react-router';
import { TanStackRouterDevtools } from '@tanstack/react-router-devtools';
import type { ReactNode } from 'react';

import { APP_NAME } from '@/shared/config/app';

const NAV_ITEMS = [
  { to: '/', label: '홈' },
  { to: '/candidates', label: '지원자' },
  { to: '/companies', label: '회사' },
  { to: '/specs', label: '명세' },
  { to: '/builds', label: '빌드' },
  { to: '/about', label: '소개' },
] as const;

interface AppLayoutProps {
  actions: ReactNode;
}

export function AppLayout({ actions }: AppLayoutProps) {
  return (
    <div className="min-h-svh">
      <header className="border-b print:hidden">
        <nav className="mx-auto flex max-w-5xl items-center gap-6 p-4 text-sm">
          <span className="font-semibold">{APP_NAME}</span>
          {NAV_ITEMS.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              activeOptions={{ exact: true }}
              className="text-muted-foreground data-[status=active]:font-medium data-[status=active]:text-foreground"
            >
              {item.label}
            </Link>
          ))}
          <div className="ml-auto">{actions}</div>
        </nav>
      </header>
      <Outlet />
      {/* ! 개발 서버에서만 보인다. 운영 빌드에서는 TanStack 이 no-op 으로 바꾼다. */}
      {import.meta.env.DEV && (
        <div className="print:hidden">
          <TanStackRouterDevtools position="bottom-right" />
        </div>
      )}
    </div>
  );
}
