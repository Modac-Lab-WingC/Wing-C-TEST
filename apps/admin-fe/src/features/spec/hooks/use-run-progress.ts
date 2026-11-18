import { useRouter } from '@tanstack/react-router';
import { useEffect, useState } from 'react';

import { getRun } from '@/features/spec/api/runs';
import type { RunView } from '@/features/spec/types/spec';
import { advanceRunProgress, initialRunProgress, type RunProgressState } from '@/features/spec/utils/run-progress';

const POLL_INTERVAL_MS = 2500;

function ignoreFailure(): undefined {
  return undefined;
}

export function useRunProgress(initial: RunView): RunProgressState {
  const router = useRouter();
  const [progress, setProgress] = useState(() => initialRunProgress(initial));
  const running = progress.view.status === 'running';
  const runId = initial.run_id;

  useEffect(() => {
    if (!running) {
      return undefined;
    }
    const controller = new AbortController();
    const apply = (view: RunView) => {
      const now = Date.now();
      setProgress((previous) => advanceRunProgress(previous, view, now));
      if (view.status !== 'running') {
        void router.invalidate();
      }
    };
    const timer = window.setInterval(() => {
      if (!document.hidden) {
        getRun(runId, controller.signal).then(apply, ignoreFailure);
      }
    }, POLL_INTERVAL_MS);
    return () => {
      window.clearInterval(timer);
      controller.abort();
    };
  }, [running, runId, router]);

  return progress;
}
