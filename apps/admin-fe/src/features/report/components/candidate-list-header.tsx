import { TableHead, TableHeader, TableRow } from '@wing/ui/components/table';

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
    <TableHeader className="bg-muted/40">
      <TableRow>
        <SortableHeader
          label="지원자"
          sortKey="displayId"
          sort={sort}
          onToggle={onToggleSort}
          rowSpan={HEADER_ROW_SPAN}
        />
        <TableHead rowSpan={HEADER_ROW_SPAN} className="hidden md:table-cell">
          직무 · 문제
        </TableHead>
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
          <TableHead colSpan={columns.result.length} className="hidden h-8 border-l text-center lg:table-cell">
            결과 평가
          </TableHead>
        )}
        {columns.process.length > 0 && (
          <TableHead colSpan={columns.process.length} className="hidden h-8 border-l text-center lg:table-cell">
            과정 평가
          </TableHead>
        )}
        <TableHead rowSpan={HEADER_ROW_SPAN} className="hidden border-l md:table-cell">
          채점 단계
        </TableHead>
      </TableRow>
      <TableRow className="text-xs">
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
      </TableRow>
    </TableHeader>
  );
}
