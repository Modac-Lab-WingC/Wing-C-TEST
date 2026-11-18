import type { NodeError, RunView, TaskSpec } from '@/features/spec/types/spec';

const CLAIM_ID_PREVIEW_LENGTH = 10;
const RETRY_CODE_SUFFIX = 'invalid';

export interface PlacedFlag {
  where: string;
  text: string;
}

function placed(where: string, flags: string[] | undefined): PlacedFlag[] {
  return (flags ?? []).map((text) => ({ where, text }));
}

function taskFlags(spec: TaskSpec): PlacedFlag[] {
  return (spec.common_tasks ?? []).flatMap((task) => [
    ...placed('공통 과제', task.review_flags),
    ...(task.slots ?? []).flatMap((slot) => placed(slot.task_id, slot.review_flags)),
  ]);
}

export function collectFlags(view: RunView, spec: TaskSpec | null): PlacedFlag[] {
  if (spec === null) {
    return placed('명세', view.approval_summary?.review_flags);
  }
  return [
    ...placed('명세', spec.review_flags),
    ...taskFlags(spec),
    ...(spec.slot_assignments ?? []).flatMap((assignment) =>
      placed(assignment.claim_id.slice(0, CLAIM_ID_PREVIEW_LENGTH), assignment.review_flags),
    ),
  ];
}

export function splitErrors(errors: NodeError[]): { failed: NodeError[]; retries: NodeError[] } {
  return {
    failed: errors.filter((error) => !error.code.endsWith(RETRY_CODE_SUFFIX)),
    retries: errors.filter((error) => error.code.endsWith(RETRY_CODE_SUFFIX)),
  };
}
