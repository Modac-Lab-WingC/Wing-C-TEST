import { SidebarMenuButton, SidebarMenuItem } from '@wing/ui/components/sidebar';
import { cn } from '@wing/ui/lib/utils';
import { Activity, CircleAlert, LoaderCircle } from 'lucide-react';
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
      return `backend: ${state.data.status} (uptime ${String(state.data.uptimeSeconds)}s) · 눌러서 다시 확인`;
    case 'error':
      return `backend 연결 실패: ${state.message} · 눌러서 다시 확인`;
  }
}

function shortLabel(state: State): string {
  switch (state.kind) {
    case 'loading':
      return '서버 확인 중';
    case 'success':
      return state.data.status === 'ok' ? '서버 정상' : '서버 일부 장애';
    case 'error':
      return '서버 연결 실패';
  }
}

function StatusIcon({ state }: { state: State }) {
  if (state.kind === 'loading') {
    return <LoaderCircle className="animate-spin" />;
  }
  if (state.kind === 'success' && state.data.status === 'ok') {
    return <Activity className="text-chart-2" />;
  }
  return <CircleAlert className="text-destructive" />;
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
    <SidebarMenuItem>
      <SidebarMenuButton
        onClick={retry}
        tooltip={describe(state)}
        title={describe(state)}
        className={cn('text-muted-foreground', state.kind === 'error' && 'text-destructive')}
      >
        <StatusIcon state={state} />
        <span>{shortLabel(state)}</span>
      </SidebarMenuButton>
    </SidebarMenuItem>
  );
}
