import { cn } from '@wing/ui/lib/utils';
import { Eye, Lock } from 'lucide-react';
import type { ReactNode } from 'react';

import { ANCHOR_CLASS } from '@/shared/utils/scroll-to-anchor';

export function VisibleZone({ children }: { children: ReactNode }) {
  return (
    <section className="flex flex-col gap-4 rounded-lg border p-4">
      <h4 className="flex items-center gap-1.5 text-sm font-semibold">
        <Eye className="size-4" aria-hidden />
        지원자에게 보이는 것
      </h4>
      {children}
    </section>
  );
}

export function HiddenZone({ note, children }: { note: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-4 rounded-lg border border-dashed bg-muted/40 p-4">
      <h4 className="flex flex-wrap items-center gap-1.5 text-sm font-semibold">
        <Lock className="size-4" aria-hidden />
        숨김 — 승인자·진행자만
        <span className="text-xs font-normal text-muted-foreground">{note}</span>
      </h4>
      {children}
    </section>
  );
}

interface SubBlockProps {
  title: string;
  note?: string;
  id?: string;
  className?: string;
  children: ReactNode;
}

export function SubBlock({ title, note, id, className, children }: SubBlockProps) {
  return (
    <div id={id} className={cn('flex flex-col gap-2 rounded-md', id && ANCHOR_CLASS, className)}>
      <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
        <span className="text-sm font-medium">{title}</span>
        {note && <span className="text-xs text-muted-foreground">{note}</span>}
      </div>
      {children}
    </div>
  );
}

export function Prose({ children, className }: { children: ReactNode; className?: string }) {
  return <p className={cn('max-w-3xl text-sm leading-relaxed whitespace-pre-wrap', className)}>{children}</p>;
}
