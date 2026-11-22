import { Separator } from '@wing/ui/components/separator';
import { SidebarInset, SidebarProvider, SidebarTrigger } from '@wing/ui/components/sidebar';
import { TooltipProvider } from '@wing/ui/components/tooltip';
import { Outlet } from '@tanstack/react-router';
import { TanStackRouterDevtools } from '@tanstack/react-router-devtools';
import type { ReactNode } from 'react';

import { AppSidebar } from '@/features/layout/components/app-sidebar';
import { CurrentSectionTitle } from '@/features/layout/components/current-section-title';

const SIDEBAR_COOKIE = 'sidebar_state';
const WIDE_SCREEN_PX = 1280;

function initialSidebarOpen(): boolean {
  const saved = document.cookie
    .split('; ')
    .find((entry) => entry.startsWith(`${SIDEBAR_COOKIE}=`))
    ?.split('=')[1];
  if (saved === 'true' || saved === 'false') {
    return saved === 'true';
  }
  return window.innerWidth >= WIDE_SCREEN_PX;
}

interface AppLayoutProps {
  actions: ReactNode;
}

export function AppLayout({ actions }: AppLayoutProps) {
  return (
    <TooltipProvider delayDuration={0}>
      <SidebarProvider defaultOpen={initialSidebarOpen()}>
        <AppSidebar footer={actions} />
        <SidebarInset className="min-w-0">
          <header className="sticky top-0 z-10 flex h-14 shrink-0 items-center gap-2 border-b bg-background/95 px-4 backdrop-blur print:hidden">
            <SidebarTrigger className="-ml-1" />
            <Separator orientation="vertical" className="mr-2 data-[orientation=vertical]:h-4" />
            <CurrentSectionTitle />
          </header>
          <Outlet />
        </SidebarInset>
      </SidebarProvider>
      {import.meta.env.DEV && (
        <div className="print:hidden">
          <TanStackRouterDevtools position="bottom-right" />
        </div>
      )}
    </TooltipProvider>
  );
}
