import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from '@wing/ui/components/select';

import { SCORE_OPTIONS } from '@/features/report/constants/report-labels';
import type { CriterionColumns } from '@/features/report/types/candidate-list';

const NONE_VALUE = 'none';

interface CriterionMinimumFilterProps {
  columns: CriterionColumns;
  criterionId: string | null;
  minimumScore: number | null;
  onChange: (criterionId: string | null, minimumScore: number | null) => void;
}

export function CriterionMinimumFilter({ columns, criterionId, minimumScore, onChange }: CriterionMinimumFilterProps) {
  return (
    <div className="flex gap-1">
      <Select
        value={criterionId ?? NONE_VALUE}
        onValueChange={(value) => {
          if (value === NONE_VALUE) {
            onChange(null, null);
            return;
          }
          onChange(value, minimumScore);
        }}
      >
        <SelectTrigger aria-label="점수로 거를 항목" className="w-36">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value={NONE_VALUE}>모든 항목</SelectItem>
          <SelectGroup>
            <SelectLabel>결과 평가</SelectLabel>
            {columns.result.map((column) => (
              <SelectItem key={column.criterionId} value={column.criterionId}>
                {column.shortLabel}
              </SelectItem>
            ))}
          </SelectGroup>
          <SelectGroup>
            <SelectLabel>과정 평가</SelectLabel>
            {columns.process.map((column) => (
              <SelectItem key={column.criterionId} value={column.criterionId}>
                {column.shortLabel}
              </SelectItem>
            ))}
          </SelectGroup>
        </SelectContent>
      </Select>
      <Select
        disabled={criterionId === null}
        value={minimumScore === null ? NONE_VALUE : String(minimumScore)}
        onValueChange={(value) => {
          onChange(criterionId, value === NONE_VALUE ? null : Number(value));
        }}
      >
        <SelectTrigger aria-label="최소 점수" className="w-28">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value={NONE_VALUE}>점수 무관</SelectItem>
          {SCORE_OPTIONS.map((option) => (
            <SelectItem key={option} value={String(option)}>
              {option}점 이상
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
