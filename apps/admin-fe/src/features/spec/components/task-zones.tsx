import { Tabs, TabsContent, TabsList, TabsTrigger } from '@wing/ui/components/tabs';
import { cn } from '@wing/ui/lib/utils';
import { Eye, Lock } from 'lucide-react';
import type { ReactNode } from 'react';

import { ANCHOR_CLASS } from '@/shared/utils/scroll-to-anchor';

const KEEP_MOUNTED = 'data-[state=inactive]:hidden';

export function VisibleZone({ children }: { children: ReactNode }) {
  return <section className="flex flex-col gap-4 rounded-lg border p-4">{children}</section>;
}

export function HiddenZone({ note, children }: { note: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-4 rounded-lg border border-dashed bg-muted/40 p-4">
      <p className="text-sm text-muted-foreground">지원자에게 보이지 않습니다 — {note}</p>
      {children}
    </section>
  );
}

export interface TaskZone {
  value: string;
  label: string;
  hidden?: boolean;
  content: ReactNode;
}

export function TaskZoneTabs({ zones }: { zones: TaskZone[] }) {
  return (
    <Tabs defaultValue={zones[0]?.value} className="gap-3">
      <TabsList className="max-w-full justify-start overflow-x-auto">
        {zones.map((zone) => (
          <TabsTrigger key={zone.value} value={zone.value}>
            {zone.hidden ? <Lock aria-hidden /> : <Eye aria-hidden />}
            {zone.label}
          </TabsTrigger>
        ))}
      </TabsList>
      {zones.map((zone) => (
        <TabsContent key={zone.value} value={zone.value} forceMount className={KEEP_MOUNTED}>
          {zone.content}
        </TabsContent>
      ))}
    </Tabs>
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
