import { NODE_ALIAS, NODE_ORDER } from '@/features/spec/constants/run-pipeline';
import type { RunStatus } from '@/features/spec/types/spec';
import type { PipelineNodeState } from '@/shared/types/pipeline';

export function normalizeNode(node: string): string {
  return NODE_ALIAS[node] ?? node;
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
  if (status === 'failed') {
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
    return '멈춤';
  }
  if (state !== 'active') {
    return duration ?? '';
  }
  return key === 'approval' && status === 'awaiting_approval' ? '대기' : '진행 중';
}
