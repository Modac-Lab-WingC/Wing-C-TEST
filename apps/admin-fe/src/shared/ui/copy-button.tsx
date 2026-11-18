import { Button } from '@wing/ui/components/button';
import { useEffect, useState } from 'react';

const RESET_DELAY_MS = 1500;

type CopyState = 'idle' | 'copied' | 'failed';

const COPY_LABEL: Record<CopyState, string> = { idle: '복사', copied: '복사됨', failed: '복사 안 됨' };

export function CopyButton({ value }: { value: string }) {
  const [state, setState] = useState<CopyState>('idle');

  useEffect(() => {
    if (state === 'idle') {
      return undefined;
    }
    const timer = window.setTimeout(() => {
      setState('idle');
    }, RESET_DELAY_MS);
    return () => {
      window.clearTimeout(timer);
    };
  }, [state]);

  return (
    <Button
      variant="outline"
      size="xs"
      onClick={() => {
        navigator.clipboard.writeText(value).then(
          () => {
            setState('copied');
          },
          () => {
            setState('failed');
          },
        );
      }}
    >
      {COPY_LABEL[state]}
    </Button>
  );
}
