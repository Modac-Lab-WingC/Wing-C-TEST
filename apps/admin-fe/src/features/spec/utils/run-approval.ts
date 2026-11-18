import type {
  ApprovalDecision,
  DecisionStatus,
  PostingCheck,
  ReviseTarget,
  TaskKind,
} from '@/features/spec/types/spec';

export const NO_SLOT = '__none__';

export interface RunApprovalDraft {
  status: DecisionStatus;
  reviewer: string;
  comment: string;
  reviseTarget: ReviseTarget;
  taskKind: TaskKind | '';
  reassign: Record<string, string>;
  lower: string[];
  restore: string[];
  promote: string[];
}

function changesOverlap(draft: RunApprovalDraft): boolean {
  return draft.lower.length + draft.restore.length + draft.promote.length > 0;
}

function reviseProblem(draft: RunApprovalDraft): string | null {
  if (draft.comment.trim() === '') {
    return '수정 요청에는 고칠 점이 필요합니다.';
  }
  if (draft.taskKind !== '' && draft.reviseTarget === 'verification') {
    return "과제 유형을 바꾸면 공통 과제를 다시 만들어야 합니다 — '공통 과제·슬롯' 또는 '전부'를 고르세요.";
  }
  if (changesOverlap(draft) && draft.reviseTarget === 'common') {
    return "겹침을 낮추거나 되돌리거나 올리면 경험 검증을 다시 만들어야 합니다 — '경험 검증만' 또는 '전부'를 고르세요.";
  }
  return null;
}

export function runApprovalProblem(draft: RunApprovalDraft): string | null {
  if (draft.reviewer.trim() === '') {
    return '승인자 이름을 적으세요.';
  }
  return draft.status === 'revise' ? reviseProblem(draft) : null;
}

function reassignOf(draft: RunApprovalDraft): Record<string, string | null> {
  return Object.fromEntries(
    Object.entries(draft.reassign)
      .filter(([, slot]) => slot !== '')
      .map(([claimId, slot]) => [claimId, slot === NO_SLOT ? null : slot]),
  );
}

export function runApprovalDecision(draft: RunApprovalDraft, at: string): ApprovalDecision {
  const comment = draft.comment.trim();
  const base: ApprovalDecision = {
    status: draft.status,
    reviewer: draft.reviewer.trim(),
    comment: comment === '' ? null : comment,
    revise_target: draft.reviseTarget,
    at,
  };
  if (draft.status !== 'revise') {
    return base;
  }
  return {
    ...base,
    ...(draft.taskKind === '' ? {} : { task_kind: draft.taskKind }),
    reassign: reassignOf(draft),
    downgrade_overlap: draft.lower,
    restore_overlap: draft.restore,
    promote_overlap: draft.promote,
  };
}

export interface OverlapChoices {
  lowerable: PostingCheck[];
  restorable: PostingCheck[];
  promotable: PostingCheck[];
}

export function overlapChoices(checks: PostingCheck[]): OverlapChoices {
  return {
    lowerable: checks.filter((check) => check.status === 'overlap'),
    restorable: checks.filter((check) => check.downgraded),
    promotable: checks.filter((check) => check.select_only && check.status !== 'overlap'),
  };
}
