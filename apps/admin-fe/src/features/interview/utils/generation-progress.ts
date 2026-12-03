import {
  CASE_CHANGE_MARK,
  FAILED_FALLBACK_REASON,
  GENERATION_NODES,
  INTERRUPTED_REASON,
} from '@/features/interview/constants/generation-phases';
import type { GenerationView, Interview, InterviewGeneration } from '@/features/interview/types/interview';
import type { PipelineNodeState } from '@/shared/types/pipeline';

export function initialGenerationView(interview: Interview, generation: InterviewGeneration): GenerationView {
  return {
    status: generation.status,
    current_node: null,
    started_at: generation.started_at,
    reason: generation.reason,
    revision: interview.revision,
  };
}

export function generationNode(view: GenerationView): string | null {
  return view.current_node;
}

export function isGenerating(view: GenerationView): boolean {
  return view.status === 'running';
}

function nodeIndex(view: GenerationView): number {
  return view.current_node === null ? -1 : GENERATION_NODES.indexOf(view.current_node);
}

export function generationNodeState(view: GenerationView, key: string): PipelineNodeState {
  const current = nodeIndex(view);
  const index = GENERATION_NODES.findIndex((node) => node === key);
  if (view.status === 'idle' || (current >= 0 && index < current)) {
    return 'done';
  }
  if (index !== current) {
    return 'wait';
  }
  return view.status === 'running' ? 'active' : 'failed';
}

export function generationFinishedCount(view: GenerationView): number {
  return view.status === 'idle' ? GENERATION_NODES.length : Math.max(0, nodeIndex(view));
}

export function generationTimeLabel(state: PipelineNodeState, duration: string | null): string {
  if (state === 'failed') {
    return '멈춤';
  }
  return state === 'active' ? '진행 중' : (duration ?? '');
}

export function stoppedReason(view: GenerationView): string | null {
  if (view.status === 'interrupted') {
    return INTERRUPTED_REASON;
  }
  if (view.status === 'failed') {
    return view.reason ?? FAILED_FALLBACK_REASON;
  }
  return null;
}

export function needsCaseChange(reason: string | null): boolean {
  return reason?.includes(CASE_CHANGE_MARK) === true;
}
