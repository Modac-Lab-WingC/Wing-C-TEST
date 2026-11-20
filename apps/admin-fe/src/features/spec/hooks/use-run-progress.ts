import { useRouter } from '@tanstack/react-router';

import { getRun } from '@/features/spec/api/runs';
import type { RunView } from '@/features/spec/types/spec';
import { isRunning, type RunProgressState, runNode } from '@/features/spec/utils/run-progress';
import { usePolledProgress } from '@/shared/hooks/use-polled-progress';

export function useRunProgress(initial: RunView): RunProgressState {
  const router = useRouter();
  const runId = initial.run_id;
  return usePolledProgress({
    id: runId,
    initial,
    nodeOf: runNode,
    isActive: isRunning,
    load: (signal) => getRun(runId, signal),
    onSettled: () => {
      void router.invalidate();
    },
  });
}
