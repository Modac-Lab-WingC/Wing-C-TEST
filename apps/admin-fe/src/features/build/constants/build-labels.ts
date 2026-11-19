import type { ArtifactRole, BuildStatus, FlagVerdict } from '@/features/build/types/build';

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
