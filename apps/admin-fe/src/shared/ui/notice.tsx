import { Alert, AlertDescription, AlertTitle } from '@wing/ui/components/alert';
import { cn } from '@wing/ui/lib/utils';
import { CircleAlert, CircleCheck, Info } from 'lucide-react';
import type { ReactNode } from 'react';

type NoticeTone = 'info' | 'ok' | 'risk';

const TONE_ICON = {
  info: Info,
  ok: CircleCheck,
  risk: CircleAlert,
} as const;

export function Notice({ tone, title, children }: { tone: NoticeTone; title: string; children?: ReactNode }) {
  const Icon = TONE_ICON[tone];
  return (
    <Alert variant={tone === 'risk' ? 'destructive' : 'default'} className={cn(tone === 'info' && 'bg-muted/50')}>
      <Icon />
      <AlertTitle>{title}</AlertTitle>
      {children && <AlertDescription>{children}</AlertDescription>}
    </Alert>
  );
}
