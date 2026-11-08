import { createRootRoute } from '@tanstack/react-router';

import { AppLayout } from '@/features/layout/components/app-layout';
import { RouteNotFound } from '@/shared/ui/route-not-found';

export const Route = createRootRoute({
  component: AppLayout,
  notFoundComponent: RouteNotFound,
});
