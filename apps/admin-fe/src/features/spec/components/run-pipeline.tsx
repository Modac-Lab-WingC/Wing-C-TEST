import { NODE_ORDER, RUN_PHASES } from '@/features/spec/constants/run-pipeline';
import { currentNodeIndex, finishedNodeCount, nodeState, nodeTimeLabel } from '@/features/spec/utils/run-pipeline';
import type { RunProgressState } from '@/features/spec/utils/run-progress';
import { PipelineProgress } from '@/shared/ui/pipeline-progress';
import { formatShortDuration } from '@/shared/utils/format-duration';

export function RunPipeline({ progress }: { progress: RunProgressState }) {
  const { status } = progress.view;
  const current = currentNodeIndex(progress.view.current_node, status);
  const durationOf = (key: string): string | null => {
    const ms = progress.durations[key];
    return ms === undefined ? null : formatShortDuration(ms);
  };
  return (
    <PipelineProgress
      phases={RUN_PHASES}
      live={status === 'running'}
      finishedCount={finishedNodeCount(current, status)}
      stateOf={(key) => nodeState(NODE_ORDER.indexOf(key), current, status)}
      timeOf={(key, state) => nodeTimeLabel(key, state, status, durationOf(key))}
    />
  );
}
