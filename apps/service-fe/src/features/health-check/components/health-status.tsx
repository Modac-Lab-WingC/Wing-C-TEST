import { Button } from '@wing/ui/components/button';
import { useEffect, useState } from 'react';

import { getHealth, type HealthResponse } from '@/features/health-check/api/get-health';

type State = { kind: 'loading' } | { kind: 'success'; data: HealthResponse } | { kind: 'error'; message: string };

function toMessage(error: unknown): string {
  return error instanceof Error ? error.message : '알 수 없는 오류';
}

function describe(state: State): string {
  switch (state.kind) {
    case 'loading':
      return 'backend 확인 중…';
    case 'success':
      return `backend: ${state.data.status} (uptime ${String(state.data.uptimeSeconds)}s)`;
    case 'error':
      return `backend 연결 실패: ${state.message}`;
  }
}

export function HealthStatus() {
  const [state, setState] = useState<State>({ kind: 'loading' });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    getHealth(controller.signal).then(
      (data) => {
        setState({ kind: 'success', data });
      },
      (error: unknown) => {
        if (!controller.signal.aborted) {
          setState({ kind: 'error', message: toMessage(error) });
        }
      },
    );

    return () => {
      controller.abort();
    };
  }, [attempt]);

  const retry = () => {
    setState({ kind: 'loading' });
    setAttempt((prev) => prev + 1);
  };

  return (
    <section className="flex flex-col items-center gap-2 text-sm">
      <p className="text-muted-foreground">{describe(state)}</p>
      <Button variant="outline" size="sm" onClick={retry}>
        다시 확인
      </Button>
    </section>
  );
}
