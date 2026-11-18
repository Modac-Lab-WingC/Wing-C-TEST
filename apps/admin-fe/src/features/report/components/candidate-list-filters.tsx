import { Button } from '@wing/ui/components/button';

import { CriterionMinimumFilter } from '@/features/report/components/criterion-minimum-filter';
import { REPORT_STATUSES, STATUS_LABEL } from '@/features/report/constants/report-labels';
import type { CriterionColumns, ListFilters } from '@/features/report/types/candidate-list';

const ALL_VALUE = 'all';

const FIELD_CLASS_NAME = 'h-8 rounded-md border bg-background px-2 text-sm';

interface CandidateListFiltersProps {
  columns: CriterionColumns;
  filters: ListFilters;
  onChange: (patch: Partial<ListFilters>) => void;
  onReset: () => void;
}

export function CandidateListFilters({ columns, filters, onChange, onReset }: CandidateListFiltersProps) {
  return (
    <div className="flex flex-wrap items-end gap-3">
      <label className="flex flex-col gap-1 text-xs text-muted-foreground">
        검색
        <input
          type="search"
          value={filters.query}
          placeholder="C-01, 응시자 ID·이메일, 세션 ID, 직무, 과제명"
          onChange={(event) => {
            onChange({ query: event.target.value });
          }}
          className={`${FIELD_CLASS_NAME} w-48`}
        />
      </label>
      <label className="flex flex-col gap-1 text-xs text-muted-foreground">
        상태
        <select
          value={filters.status}
          onChange={(event) => {
            onChange({ status: REPORT_STATUSES.find((status) => status === event.target.value) ?? ALL_VALUE });
          }}
          className={FIELD_CLASS_NAME}
        >
          <option value={ALL_VALUE}>전체</option>
          {REPORT_STATUSES.map((status) => (
            <option key={status} value={status}>
              {STATUS_LABEL[status]}
            </option>
          ))}
        </select>
      </label>
      <CriterionMinimumFilter
        columns={columns}
        criterionId={filters.minimumCriterionId}
        minimumScore={filters.minimumScore}
        onChange={(minimumCriterionId, minimumScore) => {
          onChange({ minimumCriterionId, minimumScore });
        }}
      />
      <label className="flex h-8 items-center gap-1.5 text-sm">
        <input
          type="checkbox"
          checked={filters.onlyHeld}
          onChange={(event) => {
            onChange({ onlyHeld: event.target.checked });
          }}
        />
        보류 있는 지원자만
      </label>
      <Button variant="outline" onClick={onReset}>
        초기화
      </Button>
    </div>
  );
}
