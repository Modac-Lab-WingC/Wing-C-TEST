import { Button } from '@wing/ui/components/button';
import { Pagination, PaginationContent, PaginationEllipsis, PaginationItem } from '@wing/ui/components/pagination';
import { ChevronLeft, ChevronRight } from 'lucide-react';

import type { Pagination as PaginationState } from '@/shared/hooks/use-pagination';

const SIBLING_COUNT = 1;

type PageSlot = number | 'gap-start' | 'gap-end';

function pageSlots(page: number, pageCount: number): PageSlot[] {
  const start = Math.max(2, page - SIBLING_COUNT);
  const end = Math.min(pageCount - 1, page + SIBLING_COUNT);
  const middle = Array.from({ length: Math.max(0, end - start + 1) }, (_, index) => start + index);
  const slots: PageSlot[] = [1];
  if (start > 2) {
    slots.push('gap-start');
  }
  slots.push(...middle);
  if (end < pageCount - 1) {
    slots.push('gap-end');
  }
  if (pageCount > 1) {
    slots.push(pageCount);
  }
  return slots;
}

interface ListPaginationProps {
  pagination: PaginationState<unknown>;
  unit: string;
}

export function ListPagination({ pagination, unit }: ListPaginationProps) {
  const { page, pageCount, firstIndex, pageItems, total } = pagination;
  const goTo = (next: number) => {
    pagination.goTo(next);
    window.scrollTo({ top: 0 });
  };
  if (total === 0) {
    return null;
  }
  const range = `${String(firstIndex + 1)}–${String(firstIndex + pageItems.length)}`;
  return (
    <div className="flex flex-wrap items-center justify-between gap-2">
      <p className="text-sm text-muted-foreground tabular-nums">
        전체 {total}
        {unit} 중 {range}
      </p>
      {pageCount > 1 && (
        <Pagination className="mx-0 w-auto">
          <PaginationContent>
            <PaginationItem>
              <Button
                variant="ghost"
                size="sm"
                disabled={page === 1}
                onClick={() => {
                  goTo(page - 1);
                }}
              >
                <ChevronLeft data-icon="inline-start" />
                이전
              </Button>
            </PaginationItem>
            {pageSlots(page, pageCount).map((slot) =>
              typeof slot === 'number' ? (
                <PaginationItem key={slot}>
                  <Button
                    variant={slot === page ? 'outline' : 'ghost'}
                    size="icon-sm"
                    aria-current={slot === page ? 'page' : undefined}
                    onClick={() => {
                      goTo(slot);
                    }}
                  >
                    {slot}
                  </Button>
                </PaginationItem>
              ) : (
                <PaginationItem key={slot}>
                  <PaginationEllipsis />
                </PaginationItem>
              ),
            )}
            <PaginationItem>
              <Button
                variant="ghost"
                size="sm"
                disabled={page === pageCount}
                onClick={() => {
                  goTo(page + 1);
                }}
              >
                다음
                <ChevronRight data-icon="inline-end" />
              </Button>
            </PaginationItem>
          </PaginationContent>
        </Pagination>
      )}
    </div>
  );
}
