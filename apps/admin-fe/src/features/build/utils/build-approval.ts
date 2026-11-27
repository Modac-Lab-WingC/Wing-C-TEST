import type { BuildApprovalDecision, FlagVerdict, FlagView } from '@/features/build/types/build';
import { isNotATrap, NOT_A_TRAP_VERDICT } from '@/features/build/utils/not-a-trap';

export type BuildDecisionStatus = BuildApprovalDecision['status'];

export interface FlagInput {
  verdict: FlagVerdict | '';
  note: string;
}

export const EMPTY_FLAG_INPUT: FlagInput = { verdict: '', note: '' };

export function initialFlagInputs(flags: readonly FlagView[]): Record<string, FlagInput> {
  return Object.fromEntries(
    flags
      .filter((flag) => isNotATrap(flag.text))
      .map((flag) => [flag.flag_id, { verdict: NOT_A_TRAP_VERDICT, note: '' }]),
  );
}

export function allowedVerdicts(text: string, verdicts: readonly FlagVerdict[]): readonly FlagVerdict[] {
  return isNotATrap(text) ? [NOT_A_TRAP_VERDICT] : verdicts;
}

export interface BuildApprovalDraft {
  status: BuildDecisionStatus;
  reviewer: string;
  comment: string;
  flags: FlagView[];
  inputs: Record<string, FlagInput>;
}

function inputOf(draft: BuildApprovalDraft, flagId: string): FlagInput {
  return draft.inputs[flagId] ?? EMPTY_FLAG_INPUT;
}

export function buildApprovalProblem(draft: BuildApprovalDraft): string | null {
  if (draft.reviewer.trim() === '') {
    return '승인자 이름을 적으세요.';
  }
  if (draft.status === 'rejected' && draft.comment.trim() === '') {
    return '반려에는 사유가 필요합니다.';
  }
  if (draft.status !== 'approved') {
    return null;
  }
  if (draft.flags.some((flag) => inputOf(draft, flag.flag_id).verdict === '')) {
    return '검토 표시마다 판단을 고르세요.';
  }
  if (
    draft.flags.some((flag) => isNotATrap(flag.text) && inputOf(draft, flag.flag_id).verdict !== NOT_A_TRAP_VERDICT)
  ) {
    return "'함정 아님' 표시는 '알고 받아들임'으로만 승인할 수 있습니다.";
  }
  return null;
}

export function buildApprovalDecision(draft: BuildApprovalDraft, at: string): BuildApprovalDecision {
  const reviewer = draft.reviewer.trim();
  const decisions = draft.flags.flatMap((flag) => {
    const { verdict, note } = inputOf(draft, flag.flag_id);
    return verdict === '' ? [] : [{ flag_id: flag.flag_id, flag: flag.text, verdict, note: note.trim(), reviewer }];
  });
  const comment = draft.comment.trim();
  return {
    status: draft.status,
    reviewer,
    at,
    decisions: draft.status === 'approved' ? decisions : [],
    comment: comment === '' ? null : comment,
  };
}
