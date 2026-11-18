import { SortableHeader } from '@/features/report/components/sortable-header';
import type { CriterionColumns, SortKey, SortState } from '@/features/report/types/candidate-list';
import { criterionSortKey } from '@/features/report/utils/candidate-list-view';

const HEADER_ROW_SPAN = 2;

interface CandidateListHeaderProps {
  columns: CriterionColumns;
  sort: SortState;
  onToggleSort: (key: SortKey) => void;
}

export function CandidateListHeader({ columns, sort, onToggleSort }: CandidateListHeaderProps) {
  const criterionColumns = [...columns.result, ...columns.process];
  return (
    <thead className="border-b text-left text-muted-foreground">
      <tr>
        <SortableHeader
          label="지원자"
          sortKey="displayId"
          sort={sort}
          onToggle={onToggleSort}
          rowSpan={HEADER_ROW_SPAN}
        />
        <th rowSpan={HEADER_ROW_SPAN} className="px-4 py-2 font-medium">
          직무 · 문제
        </th>
        <SortableHeader label="상태" sortKey="status" sort={sort} onToggle={onToggleSort} rowSpan={HEADER_ROW_SPAN} />
        <SortableHeader
          label="결과 점수"
          sortKey="resultTotal"
          sort={sort}
          onToggle={onToggleSort}
          rowSpan={HEADER_ROW_SPAN}
        />
        <SortableHeader
          label="과정 총점"
          sortKey="processTotal"
          sort={sort}
          onToggle={onToggleSort}
          rowSpan={HEADER_ROW_SPAN}
        />
        {columns.result.length > 0 && (
          <th colSpan={columns.result.length} className="border-l px-2 pt-2 text-center font-medium">
            결과 평가
          </th>
        )}
        {columns.process.length > 0 && (
          <th colSpan={columns.process.length} className="border-l px-2 pt-2 text-center font-medium">
            과정 평가
          </th>
        )}
        <th rowSpan={HEADER_ROW_SPAN} className="border-l px-4 py-2 font-medium">
          점수
        </th>
      </tr>
      <tr className="text-xs">
        {criterionColumns.map((column) => (
          <SortableHeader
            key={column.criterionId}
            label={column.shortLabel}
            title={column.label}
            sortKey={criterionSortKey(column.criterionId)}
            sort={sort}
            onToggle={onToggleSort}
            isCompact
          />
        ))}
      </tr>
    </thead>
  );
}
