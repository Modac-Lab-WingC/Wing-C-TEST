import type { NodeError, RunView, TaskItem, TaskSpec } from '@/features/spec/types/spec';
import { isAnalysisFlag } from '@/features/spec/utils/analysis-flags';
import { claimAnchor, leaksAnchor, slotAnchor, taskAnchor } from '@/features/spec/utils/spec-anchors';

const CLAIM_ID_PREVIEW_LENGTH = 10;
const RETRY_CODE_SUFFIX = 'invalid';

export interface PlacedFlag {
  where: string;
  text: string;
  target: string | null;
}

function placed(where: string, flags: string[] | undefined, targetOf: (text: string) => string | null): PlacedFlag[] {
  return (flags ?? []).map((text) => ({ where, text, target: targetOf(text) }));
}

function taskFlags(task: TaskItem): PlacedFlag[] {
  return [
    ...placed('공통 과제', task.review_flags, (text) =>
      isAnalysisFlag(text) ? leaksAnchor(task.task_id) : taskAnchor(task.task_id),
    ),
    ...(task.slots ?? []).flatMap((slot) => placed(slot.task_id, slot.review_flags, () => slotAnchor(slot.task_id))),
  ];
}

export function collectFlags(view: RunView, spec: TaskSpec | null): PlacedFlag[] {
  if (spec === null) {
    return placed('명세', view.approval_summary?.review_flags, () => null);
  }
  return [
    ...placed('명세', spec.review_flags, () => null),
    ...(spec.common_tasks ?? []).flatMap(taskFlags),
    ...(spec.slot_assignments ?? []).flatMap((assignment) =>
      placed(assignment.claim_id.slice(0, CLAIM_ID_PREVIEW_LENGTH), assignment.review_flags, () =>
        claimAnchor(assignment.claim_id),
      ),
    ),
  ];
}

export function splitErrors(errors: NodeError[]): { failed: NodeError[]; retries: NodeError[] } {
  return {
    failed: errors.filter((error) => !error.code.endsWith(RETRY_CODE_SUFFIX)),
    retries: errors.filter((error) => error.code.endsWith(RETRY_CODE_SUFFIX)),
  };
}
