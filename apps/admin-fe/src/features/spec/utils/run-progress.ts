import type { RunView } from '@/features/spec/types/spec';
import { normalizeNode } from '@/features/spec/utils/run-pipeline';
import type { PolledProgress } from '@/shared/utils/polled-progress';

export type RunProgressState = PolledProgress<RunView>;

export function runNode(view: RunView): string | null {
  return view.current_node ? normalizeNode(view.current_node) : null;
}

export function isRunning(view: RunView): boolean {
  return view.status === 'running';
}
