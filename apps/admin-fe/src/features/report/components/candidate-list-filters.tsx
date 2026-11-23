import { Button } from '@wing/ui/components/button';
import { Checkbox } from '@wing/ui/components/checkbox';
import { Input } from '@wing/ui/components/input';
import { Label } from '@wing/ui/components/label';
import { Search } from 'lucide-react';

import { CriterionMinimumFilter } from '@/features/report/components/criterion-minimum-filter';
import { REPORT_STATUSES, STATUS_LABEL } from '@/features/report/constants/report-labels';
import type { CriterionColumns, ListFilters } from '@/features/report/types/candidate-list';
import type { ReportStatus } from '@/features/report/types/report';
import { ChoiceButtons } from '@/shared/ui/choice-buttons';

const ALL_VALUE = 'all' as const;

interface CandidateListFiltersProps {
  columns: CriterionColumns;
  total: number;
  statusCounts: Record<ReportStatus, number>;
  filters: ListFilters;
  onChange: (patch: Partial<ListFilters>) => void;
  onReset: () => void;
}

export function CandidateListFilters({
  columns,
  total,
  statusCounts,
  filters,
  onChange,
  onReset,
}: CandidateListFiltersProps) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <div className="relative">
        <Search className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          type="search"
          aria-label="지원자 검색"
          value={filters.query}
          placeholder="번호, 응시자 ID, 세션 ID, 직무, 과제명"
          onChange={(event) => {
            onChange({ query: event.target.value });
          }}
          className="w-72 pl-8"
        />
      </div>
      <ChoiceButtons<ListFilters['status']>
        label="상태"
        choices={[
          { value: ALL_VALUE, label: `전체 ${String(total)}` },
          ...REPORT_STATUSES.map((status) => ({
            value: status,
            label: `${STATUS_LABEL[status]} ${String(statusCounts[status])}`,
          })),
        ]}
        value={filters.status}
        onChange={(status) => {
          onChange({ status });
        }}
      />
      <CriterionMinimumFilter
        columns={columns}
        criterionId={filters.minimumCriterionId}
        minimumScore={filters.minimumScore}
        onChange={(minimumCriterionId, minimumScore) => {
          onChange({ minimumCriterionId, minimumScore });
        }}
      />
      <div className="flex items-center gap-2 px-1">
        <Checkbox
          id="candidate-only-held"
          checked={filters.onlyHeld}
          onCheckedChange={(checked) => {
            onChange({ onlyHeld: checked === true });
          }}
        />
        <Label htmlFor="candidate-only-held">보류 있는 지원자만</Label>
      </div>
      <Button variant="ghost" onClick={onReset}>
        초기화
      </Button>
    </div>
  );
}
