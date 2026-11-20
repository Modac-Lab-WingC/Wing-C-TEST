import { createRootRoute } from '@tanstack/react-router';

import { AppLayout } from '@/features/layout/components/app-layout';
import { SiteAccessGate } from '@/features/site-access/components/site-access-gate';
import { RouteNotFound } from '@/shared/ui/route-not-found';

export const Route = createRootRoute({
  component: RootComponent,
  notFoundComponent: RouteNotFound,
});

function RootComponent() {
  return (
    <SiteAccessGate>
      <AppLayout />
    </SiteAccessGate>
  );
}
