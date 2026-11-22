import { TableHead } from '@wing/ui/components/table';
import { cn } from '@wing/ui/lib/utils';
import { ArrowDown, ArrowUp, ArrowUpDown } from 'lucide-react';

import type { SortDirection, SortKey, SortState } from '@/features/report/types/candidate-list';

const ARIA_SORT: Record<SortDirection, 'ascending' | 'descending'> = {
  asc: 'ascending',
  desc: 'descending',
};

function SortIcon({ direction }: { direction: SortDirection | null }) {
  if (direction === 'asc') {
    return <ArrowUp className="size-3.5" aria-hidden />;
  }
  if (direction === 'desc') {
    return <ArrowDown className="size-3.5" aria-hidden />;
  }
  return <ArrowUpDown className="size-3.5 opacity-40" aria-hidden />;
}

interface SortableHeaderProps {
  label: string;
  sortKey: SortKey;
  sort: SortState;
  onToggle: (key: SortKey) => void;
  title?: string;
  rowSpan?: number;
  isCompact?: boolean;
}

export function SortableHeader({
  label,
  sortKey,
  sort,
  onToggle,
  title,
  rowSpan,
  isCompact = false,
}: SortableHeaderProps) {
  const direction = sort?.key === sortKey ? sort.direction : null;
  return (
    <TableHead
      rowSpan={rowSpan}
      title={title}
      aria-sort={direction === null ? 'none' : ARIA_SORT[direction]}
      className={cn(isCompact && 'hidden text-center lg:table-cell')}
    >
      <button
        type="button"
        onClick={() => {
          onToggle(sortKey);
        }}
        className="inline-flex items-center gap-1 rounded-sm whitespace-nowrap hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none"
      >
        {label}
        <SortIcon direction={direction} />
      </button>
    </TableHead>
  );
}
