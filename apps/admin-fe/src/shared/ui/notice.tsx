import { cn } from '@wing/ui/lib/utils';
import type { ReactNode } from 'react';

type NoticeTone = 'info' | 'ok' | 'risk';

const TONE_CLASS: Record<NoticeTone, string> = {
  info: 'bg-muted/50',
  ok: 'border-primary/40',
  risk: 'border-destructive/50 text-destructive',
};

export function Notice({ tone, title, children }: { tone: NoticeTone; title: string; children?: ReactNode }) {
  return (
    <div className={cn('flex flex-col gap-0.5 rounded-lg border p-3 text-sm', TONE_CLASS[tone])}>
      <strong className="font-semibold">{title}</strong>
      {children && <span className={tone === 'risk' ? undefined : 'text-muted-foreground'}>{children}</span>}
    </div>
  );
}
