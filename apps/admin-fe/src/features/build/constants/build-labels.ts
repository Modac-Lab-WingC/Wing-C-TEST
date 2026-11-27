import type { ArtifactRole, BuildStatus, FlagVerdict } from '@/features/build/types/build';
import type { NotATrapKind } from '@/features/build/utils/not-a-trap';

export const BUILD_STATUS_LABEL: Record<BuildStatus, string> = {
  pending: '대기',
  generating: '생성 중',
  verifying: '검증 중',
  review: '검토 대기',
  approved: '승인',
  published: '전달됨',
  failed: '실패',
};

export const BUILD_STATUSES = Object.keys(BUILD_STATUS_LABEL) as BuildStatus[];

export const RUNNING_BUILD_STATUSES: readonly BuildStatus[] = ['pending', 'generating', 'verifying'];
export const CONTENT_BUILD_STATUSES: readonly BuildStatus[] = ['review', 'approved', 'published'];

interface StatusFilterOption {
  value: BuildStatus | null;
  label: string;
}

export const BUILD_STATUS_FILTERS: readonly StatusFilterOption[] = [
  { value: null, label: '전체' },
  { value: 'review', label: '검토 대기' },
  { value: 'approved', label: '승인' },
  { value: 'failed', label: '실패' },
];

export const ARTIFACT_ROLE_LABEL: Record<ArtifactRole, string> = {
  candidate: '응시용',
  grader: '채점용',
  eval_kit: '평가 키트',
};

export const FLAG_VERDICT_LABEL: Record<FlagVerdict, string> = {
  confirmed: '확인',
  fixed: '고침',
  accepted_risk: '알고 받아들임',
};

export const NOT_A_TRAP_KIND_LABEL: Record<NotATrapKind, string> = {
  overlap: '함정 아님 · 겹침',
  neutralized: '함정 아님 · 무력화',
  unknown: '함정 아님',
};

export const NOT_A_TRAP_REASON: Record<NotATrapKind, string> = {
  overlap: '숨은 요구가 공개 테스트에 이미 드러나, 흔한 구현이 공개 테스트에서 먼저 떨어짐',
  neutralized: '이 과제의 숨은 요구는 AI가 처음 내놓는 답(흔한 구현)도 통과함',
  unknown: '이 과제의 숨은 요구는 AI가 처음 내놓는 답도 통과함 (또는 공개 테스트에 이미 드러남)',
};

export const BUILD_STAGES = [
  { key: 'contract', label: '계약' },
  { key: 'build', label: '시작 코드·테스트' },
  { key: 'files', label: '파일 저장' },
  { key: 'images', label: '이미지' },
  { key: 'package', label: '묶음' },
] as const;

export const BUILD_SECTION_IDS = {
  verify: 'build-verify',
  cases: 'build-cases',
  flags: 'build-flags',
  decision: 'build-decision',
  problem: 'build-problem',
  artifacts: 'build-artifacts',
  deliveries: 'build-deliveries',
} as const;

export const SUPERSEDED_ERROR = 'superseded';
export const SUPERSEDED_MESSAGE = '대기 중에 공고의 새 판이 승인되어 만들지 않았습니다 (superseded)';
