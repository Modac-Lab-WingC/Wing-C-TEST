import { SCORE_OPTIONS } from '@/features/report/constants/report-labels';
import type { CriterionColumns } from '@/features/report/types/candidate-list';

const NONE_VALUE = 'none';

const FIELD_CLASS_NAME = 'h-8 rounded-md border bg-background px-2 text-sm';

interface CriterionMinimumFilterProps {
  columns: CriterionColumns;
  criterionId: string | null;
  minimumScore: number | null;
  onChange: (criterionId: string | null, minimumScore: number | null) => void;
}

export function CriterionMinimumFilter({ columns, criterionId, minimumScore, onChange }: CriterionMinimumFilterProps) {
  return (
    <div className="flex flex-col gap-1 text-xs text-muted-foreground">
      <span>항목 점수</span>
      <div className="flex gap-1">
        <select
          aria-label="점수로 거를 항목"
          value={criterionId ?? NONE_VALUE}
          onChange={(event) => {
            const value = event.target.value;
            if (value === NONE_VALUE) {
              onChange(null, null);
              return;
            }
            onChange(value, minimumScore);
          }}
          className={FIELD_CLASS_NAME}
        >
          <option value={NONE_VALUE}>항목 선택</option>
          <optgroup label="결과 평가">
            {columns.result.map((column) => (
              <option key={column.criterionId} value={column.criterionId}>
                {column.shortLabel}
              </option>
            ))}
          </optgroup>
          <optgroup label="과정 평가">
            {columns.process.map((column) => (
              <option key={column.criterionId} value={column.criterionId}>
                {column.shortLabel}
              </option>
            ))}
          </optgroup>
        </select>
        <select
          aria-label="최소 점수"
          value={minimumScore === null ? NONE_VALUE : String(minimumScore)}
          onChange={(event) => {
            const value = event.target.value;
            onChange(criterionId, value === NONE_VALUE ? null : Number(value));
          }}
          className={FIELD_CLASS_NAME}
        >
          <option value={NONE_VALUE}>전체</option>
          {SCORE_OPTIONS.map((option) => (
            <option key={option} value={String(option)}>
              {option}점 이상
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}
