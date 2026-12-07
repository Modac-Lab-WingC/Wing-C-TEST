import type {
  ArtifactRole,
  ComparisonBrief,
  PostingCheck,
  PostingSection,
  ReviseTarget,
  RunStatus,
  TaskKind,
} from '@/features/spec/types/spec';

export const RUN_STATUS_LABEL: Record<RunStatus, string> = {
  awaiting_approval: '승인 대기',
  running: '진행 중',
  interrupted: '중단됨',
  done: '완료',
  rejected: '반려',
  failed: '실패',
};

export const RUN_STATUSES = Object.keys(RUN_STATUS_LABEL) as RunStatus[];

export const TERMINAL_RUN_STATUSES: readonly RunStatus[] = ['done', 'rejected', 'failed', 'interrupted'];

export const RESUMABLE_RUN_STATUSES: readonly RunStatus[] = ['failed', 'interrupted'];

export const POSTING_SECTION_LABEL: Record<PostingSection, string> = {
  duties: '담당업무',
  required: '자격요건',
  preferred: '우대사항',
  other: '기타·제외',
};

export const POSTING_SECTIONS = Object.keys(POSTING_SECTION_LABEL) as PostingSection[];

export const ARTIFACT_ROLE_LABEL: Record<ArtifactRole, string> = { key: '핵심', support: '보조', distractor: '방해' };

export const TASK_KIND_LABEL: Record<TaskKind, string> = { incident: '이슈 해결형', feature: '기능 개발형' };

type Relatedness = NonNullable<NonNullable<ComparisonBrief['applicant_only']>[number]['relatedness']>;

export const RELATEDNESS_LABEL: Record<Relatedness, string> = {
  strong: '관계 강함',
  medium: '관계 중간',
  weak: '관계 약함',
};

export const CHECK_LABEL: Record<NonNullable<PostingCheck['check_label']>, string> = {
  action: '행동',
  related: '관련',
  mention: '기술 언급',
  none: '없음',
};

export const PLACE_LABEL: Record<PostingCheck['status'], string> = {
  overlap: '겹침',
  related: '관련 경험',
  posting_only: '공고에만',
};

export const SOURCE_LABEL: Record<NonNullable<PostingCheck['source']>, string> = {
  both: '두 경로 일치',
  verify: '공고 역량 확인',
  promoted: '승인자가 올림',
  select: '선택만 일치(예전 실행) — 확인 필요',
};

export const SELECT_ONLY_LABEL = '선택만 일치(확인 경로 근거 없음)';

export const CLAIM_ROLE_LABEL: Record<NonNullable<PostingCheck['role']>, string> = {
  design: '설계',
  lead: '주도',
  participate: '참여',
};

export const CHECK_STATUS_NOTE: Partial<Record<NonNullable<ComparisonBrief['check_status']>, string>> = {
  failed: '공고 역량 확인이 실패해 선택 경로만으로 대조했습니다.',
  partial: '일부 공고 역량은 확인 답이 없어 선택 경로만으로 대조했습니다 (판정 칸이 비어 있는 행).',
};

interface ReviseTargetOption {
  value: ReviseTarget;
  label: string;
}

export const REVISE_TARGET_OPTIONS: readonly ReviseTargetOption[] = [
  { value: 'verification', label: '경험 검증만 (공통 과제 유지)' },
  { value: 'common', label: '공통 과제·슬롯 (공고 단위 새 판)' },
  { value: 'all', label: '전부' },
];

export const SPEC_SECTION_IDS = {
  summary: 'spec-summary',
  compare: 'spec-compare',
  common: 'spec-common',
  slots: 'spec-slots',
  verify: 'spec-verify',
  decision: 'spec-decision',
} as const;

export const REVIEW_CHECKLIST_ID = 'spec-review-checklist';

export const DOCUMENT_ACCEPT = '.pdf,.docx,.hwpx,.txt';
export const UPLOAD_MAX_BYTES = 10_485_760;
