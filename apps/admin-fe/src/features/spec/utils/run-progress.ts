import type { RunView } from '@/features/spec/types/spec';
import { normalizeNode } from '@/features/spec/utils/run-pipeline';

export interface RunProgressState {
  view: RunView;
  node: string | null;
  nodeStartedAt: number | null;
  durations: Record<string, number>;
}

export function initialRunProgress(view: RunView): RunProgressState {
  return {
    view,
    node: view.current_node ? normalizeNode(view.current_node) : null,
    nodeStartedAt: null,
    durations: {},
  };
}

export function advanceRunProgress(previous: RunProgressState, view: RunView, now: number): RunProgressState {
  const node = view.current_node ? normalizeNode(view.current_node) : previous.node;
  if (node === previous.node) {
    return { ...previous, view };
  }
  const durations =
    previous.node !== null && previous.nodeStartedAt !== null
      ? {
          ...previous.durations,
          [previous.node]: (previous.durations[previous.node] ?? 0) + now - previous.nodeStartedAt,
        }
      : previous.durations;
  return { view, node, nodeStartedAt: now, durations };
}
