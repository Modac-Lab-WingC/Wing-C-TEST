import { HELD_SCORE_LABEL, SCORE_OPTIONS } from '@/features/report/constants/report-labels';
import type { ScoreDraft } from '@/features/report/hooks/use-score-confirm';
import type { RubricScore } from '@/features/report/types/report';
import { formatScore } from '@/features/report/utils/report-format';

const HELD_VALUE = 'held';

const FIELD_CLASS_NAME = 'h-8 rounded-md border bg-background px-2 text-sm aria-invalid:border-destructive';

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
  return (
    <div className="grid grid-cols-[minmax(0,11rem)_3.5rem_5.5rem_minmax(0,1fr)] items-center gap-3 py-2 text-sm">
      <span>{criterion.label}</span>
      <span className="text-muted-foreground">{formatScore(criterion.aiScore)}</span>
      <select
        aria-label={`${criterion.label} 확정 점수`}
        value={toSelectValue(draft.score)}
        onChange={(event) => {
          onChange(criterion.criterionId, { score: fromSelectValue(event.target.value) });
        }}
        className={FIELD_CLASS_NAME}
      >
        {SCORE_OPTIONS.map((option) => (
          <option key={option} value={String(option)}>
            {option}
          </option>
        ))}
        <option value={HELD_VALUE}>{HELD_SCORE_LABEL}</option>
      </select>
      <div className="flex flex-col gap-1">
        <input
          type="text"
          aria-label={`${criterion.label} 수정 사유`}
          aria-invalid={isMissingReason}
          value={draft.editReason}
          placeholder={isChanged ? '왜 AI 점수와 다르게 골랐는지 적어 주세요' : ''}
          onChange={(event) => {
            onChange(criterion.criterionId, { editReason: event.target.value });
          }}
          className={FIELD_CLASS_NAME}
        />
        {isMissingReason && <span className="text-xs text-destructive">수정 사유가 필요합니다</span>}
      </div>
    </div>
  );
}
