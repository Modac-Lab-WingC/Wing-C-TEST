import { cn } from '@wing/ui/lib/utils';

import { INTERVIEW_STEPS, STAGE_STEP } from '@/features/interview/constants/interview-stages';
import type { Interview } from '@/features/interview/types/interview';

const TRAP_STEP = 4;
const SUCCESS_STEP = 5;
const PICKED_SOURCE_SKIPS = new Set([TRAP_STEP, SUCCESS_STEP]);

function stepState(no: number, current: number, skipped: boolean): 'done' | 'current' | 'todo' | 'skipped' {
  if (skipped) {
    return 'skipped';
  }
  if (no < current) {
    return 'done';
  }
  return no === current ? 'current' : 'todo';
}

const STEP_CLASS = {
  done: 'border-primary/40 text-foreground',
  current: 'border-primary bg-primary text-primary-foreground',
  todo: 'text-muted-foreground',
  skipped: 'text-muted-foreground line-through',
} as const;

export function InterviewStepper({ interview }: { interview: Interview }) {
  const current = STAGE_STEP[interview.stage];
  const picked = interview.incident_source !== 'known_problem';
  return (
    <ol className="flex flex-wrap gap-1.5" aria-label="인터뷰 단계">
      {INTERVIEW_STEPS.map((step) => {
        const state = stepState(step.no, current, picked && PICKED_SOURCE_SKIPS.has(step.no));
        return (
          <li
            key={step.no}
            aria-current={state === 'current' ? 'step' : undefined}
            className={cn('rounded-full border px-2.5 py-0.5 text-xs', STEP_CLASS[state])}
          >
            {step.no} {step.label}
          </li>
        );
      })}
    </ol>
  );
}
