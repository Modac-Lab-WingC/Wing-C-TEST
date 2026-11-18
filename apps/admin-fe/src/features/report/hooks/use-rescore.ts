import { useRouter } from '@tanstack/react-router';
import { useEffect, useState } from 'react';

import { getRescoreState, requestRescore } from '@/features/report/api/get-reports';

const POLL_INTERVAL_MS = 5000;
const MAX_POLLS = 72;

export type RescorePhase = 'idle' | 'running' | 'done' | 'error';

export interface RescoreState {
  phase: RescorePhase;
  message: string | null;
}

const RUNNING_MESSAGE = 'AI 가 다시 채점하고 있습니다. 끝나면 이 화면이 자동으로 새로 고쳐집니다 (보통 10초~1분).';

export function useRescore(sessionId: string) {
  const router = useRouter();
  const [state, setState] = useState<RescoreState>({ phase: 'idle', message: null });

  useEffect(() => {
    if (state.phase !== 'running') {
      return;
    }
    let polls = 0;
    const timer = window.setInterval(() => {
      polls += 1;
      void getRescoreState(sessionId)
        .then(async ({ running }) => {
          if (running && polls < MAX_POLLS) {
            return;
          }
          window.clearInterval(timer);
          await router.invalidate();
          setState({
            phase: 'done',
            message: running ? '아직 채점 중입니다. 잠시 뒤 새로고침해 주세요.' : '다시 채점이 끝났습니다.',
          });
        })
        .catch(() => undefined);
    }, POLL_INTERVAL_MS);
    return () => {
      window.clearInterval(timer);
    };
  }, [router, sessionId, state.phase]);

  const start = async () => {
    try {
      await requestRescore(sessionId);
      setState({ phase: 'running', message: RUNNING_MESSAGE });
    } catch (error) {
      setState({ phase: 'error', message: error instanceof Error ? error.message : String(error) });
    }
  };

  return { state, start };
}
