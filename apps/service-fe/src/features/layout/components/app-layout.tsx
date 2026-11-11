import { Outlet } from '@tanstack/react-router';
import { TanStackRouterDevtools } from '@tanstack/react-router-devtools';

export function AppLayout() {
  return (
    <div className="flex h-svh flex-col">
      <div className="min-h-0 flex-1 overflow-auto">
        <Outlet />
      </div>
      {/* ! 개발 서버에서만 보인다. 운영 빌드에서는 TanStack 이 no-op 으로 바꾼다. */}
      {import.meta.env.DEV && <TanStackRouterDevtools position="bottom-right" />}
    </div>
  );
}
