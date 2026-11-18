import { cn } from '@wing/ui/lib/utils';

import { HELD_SCORE_LABEL, SCORE_OPTIONS } from '@/features/report/constants/report-labels';
import type { ScoreDraft } from '@/features/report/hooks/use-score-confirm';
import type { RubricScore } from '@/features/report/types/report';
import { formatPoints, weightedPoints } from '@/features/report/utils/process-total';
import { formatScore } from '@/features/report/utils/report-format';

const HELD_VALUE = 'held';

const FIELD_CLASS_NAME = 'h-9 rounded-md border bg-background px-2 text-sm aria-invalid:border-destructive';

export const CONFIRM_GRID_CLASS_NAME =
  'grid grid-cols-[minmax(0,1fr)_3.5rem_3.5rem_5.5rem_5.5rem] items-center gap-x-3 gap-y-2';

function toSelectValue(score: number | null): string {
  return score === null ? HELD_VALUE : String(score);
}

function fromSelectValue(value: string): number | null {
  return value === HELD_VALUE ? null : Number(value);
}

interface ScoreConfirmRowProps {
  criterion: RubricScore;
  draft: ScoreDraft;
  isMissingReason: boolean;
  onChange: (criterionId: string, patch: Partial<ScoreDraft>) => void;
}

export function ScoreConfirmRow({ criterion, draft, isMissingReason, onChange }: ScoreConfirmRowProps) {
  const isChanged = draft.score !== criterion.aiScore;
  const weight = criterion.weight ?? 0;
  return (
    <div className={cn(CONFIRM_GRID_CLASS_NAME, 'px-2 py-3 text-sm', isChanged && 'rounded-md bg-muted/50')}>
      <span className="font-medium">{criterion.label}</span>
      <span className="text-muted-foreground tabular-nums">{weight}</span>
      <span className="text-muted-foreground">{formatScore(criterion.aiScore)}</span>
      <select
        aria-label={`${criterion.label} 확정 점수`}
        value={toSelectValue(draft.score)}
        onChange={(event) => {
          const score = fromSelectValue(event.target.value);
          onChange(criterion.criterionId, score === criterion.aiScore ? { score, editReason: '' } : { score });
        }}
        className={cn(FIELD_CLASS_NAME, isChanged && 'border-primary font-semibold')}
      >
        {SCORE_OPTIONS.map((option) => (
          <option key={option} value={String(option)}>
            {option}
          </option>
        ))}
        <option value={HELD_VALUE}>{HELD_SCORE_LABEL}</option>
      </select>
      <span className="tabular-nums">{formatPoints(weightedPoints(draft.score, weight), weight)}</span>
      {isChanged && (
        <div className="col-span-full flex flex-col gap-1">
          <label className="text-xs font-medium" htmlFor={`edit-reason-${criterion.criterionId}`}>
            수정 사유 <span className="text-destructive">(필수)</span> · AI {formatScore(criterion.aiScore)} →{' '}
            {formatScore(draft.score)}
          </label>
          <input
            id={`edit-reason-${criterion.criterionId}`}
            type="text"
            aria-label={`${criterion.label} 수정 사유`}
            aria-invalid={isMissingReason}
            value={draft.editReason}
            placeholder="왜 AI 점수와 다르게 골랐는지 적어 주세요"
            onChange={(event) => {
              onChange(criterion.criterionId, { editReason: event.target.value });
            }}
            className={FIELD_CLASS_NAME}
          />
          {isMissingReason && <span className="text-xs text-destructive">수정 사유를 적어야 확정할 수 있습니다</span>}
        </div>
      )}
    </div>
  );
}
