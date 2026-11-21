import { NODE_ALIAS, NODE_ORDER, RUN_PHASES } from '@/features/spec/constants/run-pipeline';
import { RESUMABLE_RUN_STATUSES } from '@/features/spec/constants/spec-labels';
import type { RunStatus } from '@/features/spec/types/spec';
import type { PipelineNodeState } from '@/shared/types/pipeline';

export function normalizeNode(node: string): string {
  return NODE_ALIAS[node] ?? node;
}

export function nodeLabel(node: string): string {
  const key = normalizeNode(node);
  const found = RUN_PHASES.flatMap((phase) => phase.nodes).find((item) => item.key === key);
  return found?.label ?? node;
}

export function currentNodeIndex(currentNode: string | null | undefined, status: RunStatus): number {
  if (currentNode) {
    return NODE_ORDER.indexOf(normalizeNode(currentNode));
  }
  if (status === 'done') {
    return NODE_ORDER.length;
  }
  return status === 'rejected' ? NODE_ORDER.indexOf('approval') : -1;
}

export function nodeState(index: number, current: number, status: RunStatus): PipelineNodeState {
  if (status === 'done' || (current >= 0 && index < current)) {
    return 'done';
  }
  if (index !== current) {
    return 'wait';
  }
  if (RESUMABLE_RUN_STATUSES.includes(status)) {
    return 'failed';
  }
  return status === 'rejected' ? 'done' : 'active';
}

export function finishedNodeCount(current: number, status: RunStatus): number {
  return status === 'done' ? NODE_ORDER.length : Math.max(0, current);
}

export function nodeTimeLabel(
  key: string,
  state: PipelineNodeState,
  status: RunStatus,
  duration: string | null,
): string {
  if (state === 'failed') {
    return status === 'interrupted' ? '중단' : '멈춤';
  }
  if (state !== 'active') {
    return duration ?? '';
  }
  return key === 'approval' && status === 'awaiting_approval' ? '대기' : '진행 중';
}
