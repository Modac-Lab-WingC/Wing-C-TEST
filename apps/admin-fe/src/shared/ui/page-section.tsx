import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@wing/ui/components/card';
import { Empty, EmptyDescription } from '@wing/ui/components/empty';
import { cn } from '@wing/ui/lib/utils';
import type { ReactNode } from 'react';

import { ANCHOR_CLASS } from '@/shared/utils/scroll-to-anchor';

interface PageSectionProps {
  id: string;
  title: string;
  aside?: string;
  children: ReactNode;
}

export function PageSection({ id, title, aside, children }: PageSectionProps) {
  return (
    <Card id={id} className={cn(ANCHOR_CLASS)}>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        {aside && <CardDescription>{aside}</CardDescription>}
      </CardHeader>
      <CardContent className="flex flex-col gap-3">{children}</CardContent>
    </Card>
  );
}

export function Placeholder({ children }: { children: ReactNode }) {
  return (
    <Empty className="gap-0 border border-dashed p-4 md:p-5">
      <EmptyDescription className="text-sm">{children}</EmptyDescription>
    </Empty>
  );
}

export function Eyebrow({ children }: { children: ReactNode }) {
  return <div className="text-xs font-medium text-muted-foreground">{children}</div>;
}
