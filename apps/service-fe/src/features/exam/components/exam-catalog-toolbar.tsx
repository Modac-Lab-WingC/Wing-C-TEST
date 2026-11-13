import { Input } from '@wing/ui/components/input';
import { Tabs, TabsList, TabsTrigger } from '@wing/ui/components/tabs';
import { Search } from 'lucide-react';

import type { ExamSummary } from '@/features/exam/types/exam';
import { availableKinds, countOf, KIND_LABELS, type KindFilter } from '@/features/exam/utils/exam-catalog';

interface ExamCatalogToolbarProps {
  exams: readonly ExamSummary[];
  filter: KindFilter;
  query: string;
  onFilterChange: (filter: KindFilter) => void;
  onQueryChange: (query: string) => void;
}

function isKindFilter(value: string): value is KindFilter {
  return value === 'all' || value === 'frontend' || value === 'backend' || value === 'other';
}

export function ExamCatalogToolbar({ exams, filter, query, onFilterChange, onQueryChange }: ExamCatalogToolbarProps) {
  const options: KindFilter[] = ['all', ...availableKinds(exams)];
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <Tabs
        value={filter}
        onValueChange={(value) => {
          if (isKindFilter(value)) {
            onFilterChange(value);
          }
        }}
      >
        <TabsList aria-label="직무">
          {options.map((option) => (
            <TabsTrigger key={option} value={option} className="px-3">
              {option === 'all' ? '전체' : KIND_LABELS[option]}
              <span className="text-xs text-muted-foreground tabular-nums">{countOf(exams, option)}</span>
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>
      <div className="relative sm:w-64">
        <Search
          className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground"
          aria-hidden
        />
        <Input
          type="search"
          value={query}
          aria-label="과제 검색"
          placeholder="과제 이름 검색"
          className="pl-8"
          onChange={(event) => {
            onQueryChange(event.target.value);
          }}
        />
      </div>
    </div>
  );
}
