import type { GenerationNode } from '@/features/interview/types/interview';
import type { PipelinePhase } from '@/shared/types/pipeline';

export const GENERATION_PHASES: readonly PipelinePhase[] = [
  { no: '①', name: '준비', nodes: [{ key: 'seed', label: '재료 정리' }] },
  {
    no: '②',
    name: '과제 쓰기',
    llmFrom: 'feature',
    nodes: [
      { key: 'feature', label: '기능형 초안' },
      { key: 'request', label: '요청 글' },
      { key: 'slots', label: '확장 슬롯' },
    ],
  },
  { no: '③', name: '마무리', nodes: [{ key: 'finish', label: '질문·저장' }] },
];

export const GENERATION_NODES: readonly GenerationNode[] = ['seed', 'feature', 'request', 'slots', 'finish'];

export const GENERATION_TYPICAL_DURATION = '보통 10~15분';

export const INTERRUPTED_REASON = '서버가 다시 시작돼 과제 만들기가 멈췄습니다.';

export const FAILED_FALLBACK_REASON = '과제를 만들지 못했습니다.';

export const CASE_CHANGE_MARK = '다른 사례를 골라 주세요';
