import { SidebarMenu } from '@wing/ui/components/sidebar';
import { createRootRoute } from '@tanstack/react-router';

import { AdminAuthGate } from '@/features/admin-auth/components/admin-auth-gate';
import { LogoutButton } from '@/features/admin-auth/components/logout-button';
import { HealthStatus } from '@/features/health-check/components/health-status';
import { AppLayout } from '@/features/layout/components/app-layout';
import { RouteNotFound } from '@/shared/ui/route-not-found';

export const Route = createRootRoute({
  component: RootComponent,
  notFoundComponent: RouteNotFound,
});

function RootComponent() {
  return (
    <AdminAuthGate>
      <AppLayout
        actions={
          <SidebarMenu>
            <HealthStatus />
            <LogoutButton />
          </SidebarMenu>
        }
      />
    </AdminAuthGate>
  );
}
