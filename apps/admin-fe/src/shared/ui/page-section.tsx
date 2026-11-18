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
    <section id={id} className={cn(ANCHOR_CLASS, 'rounded-xl border bg-card p-5 text-card-foreground')}>
      <header className="mb-3 flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <h2 className="text-base font-semibold">{title}</h2>
        {aside && <span className="text-xs text-muted-foreground">{aside}</span>}
      </header>
      <div className="flex flex-col gap-3">{children}</div>
    </section>
  );
}

export function Placeholder({ children }: { children: ReactNode }) {
  return <p className="text-sm text-muted-foreground">{children}</p>;
}

export function Eyebrow({ children }: { children: ReactNode }) {
  return <div className="text-xs font-medium text-muted-foreground">{children}</div>;
}
