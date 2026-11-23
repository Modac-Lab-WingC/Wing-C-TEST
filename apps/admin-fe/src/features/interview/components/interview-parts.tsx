import { CircleAlert, Info, LoaderCircle } from 'lucide-react';
import { Alert, AlertAction, AlertDescription, AlertTitle } from '@wing/ui/components/alert';
import { Badge } from '@wing/ui/components/badge';
import { Button } from '@wing/ui/components/button';
import { cn } from '@wing/ui/lib/utils';
import { Fragment, useEffect, useState } from 'react';

import type { InterviewController } from '@/features/interview/hooks/use-interview';

const PSEUDONYM_SPLIT = /(\[[A-Z]+_\d+\])/;
const PSEUDONYM_TOKEN = /^\[[A-Z]+_\d+\]$/;
const TICK_MS = 1000;
const MS_PER_SECOND = 1000;

export function PseudonymText({ text, className }: { text: string; className?: string }) {
  const parts = text.split(PSEUDONYM_SPLIT);
  return (
    <span className={cn('whitespace-pre-wrap', className)}>
      {parts.map((part, index) =>
        PSEUDONYM_TOKEN.test(part) ? (
          <span
            key={String(index)}
            className="rounded bg-muted px-1 font-mono text-xs text-muted-foreground"
            title="가려진 이름·연락처·회사명"
          >
            {part}
          </span>
        ) : (
          <Fragment key={String(index)}>{part}</Fragment>
        ),
      )}
    </span>
  );
}

export type Visibility = 'visible' | 'on_request' | 'hidden';

const VISIBILITY_LABEL: Readonly<Record<Visibility, string>> = {
  visible: '지원자에게 보임',
  on_request: '물으면·요청하면 보임',
  hidden: '지원자에게 보이지 않음',
};

const VISIBILITY_VARIANT: Readonly<Record<Visibility, 'secondary' | 'outline' | 'destructive'>> = {
  visible: 'secondary',
  on_request: 'outline',
  hidden: 'destructive',
};

export function VisibilityBadge({ kind }: { kind: Visibility }) {
  return <Badge variant={VISIBILITY_VARIANT[kind]}>{VISIBILITY_LABEL[kind]}</Badge>;
}

function Elapsed({ since }: { since: number }) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = window.setInterval(() => {
      setNow(Date.now());
    }, TICK_MS);
    return () => {
      window.clearInterval(id);
    };
  }, []);
  return <span className="tabular-nums">{Math.max(0, Math.round((now - since) / MS_PER_SECOND))}초</span>;
}

export function InterviewStatus({ controller }: { controller: InterviewController }) {
  const { busy, error, notice } = controller;
  return (
    <div className="flex flex-col gap-2" aria-live="polite">
      {busy !== null && (
        <Alert>
          <LoaderCircle className="animate-spin" />
          <AlertTitle>{busy.label}</AlertTitle>
          <AlertDescription>
            AI 단계는 수십 초 걸릴 수 있습니다 · <Elapsed since={busy.since} />
          </AlertDescription>
        </Alert>
      )}
      {notice !== null && (
        <Alert className="bg-muted/50">
          <Info />
          <AlertDescription>{notice}</AlertDescription>
        </Alert>
      )}
      {error !== null && (
        <Alert variant="destructive">
          <CircleAlert />
          <AlertTitle>{error.text}</AlertTitle>
          {error.retry !== null && (
            <AlertAction>
              <Button type="button" size="sm" variant="outline" onClick={error.retry}>
                다시 시도
              </Button>
            </AlertAction>
          )}
        </Alert>
      )}
    </div>
  );
}
