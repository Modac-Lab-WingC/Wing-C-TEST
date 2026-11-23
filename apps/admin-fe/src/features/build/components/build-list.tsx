import { Input } from '@wing/ui/components/input';
import { Search } from 'lucide-react';
import { useState } from 'react';

import { BuildListTable } from '@/features/build/components/build-list-table';
import { BUILD_STATUS_FILTERS, BUILD_STATUS_LABEL } from '@/features/build/constants/build-labels';
import type { BuildStatus, BuildSummary } from '@/features/build/types/build';
import { usePagination } from '@/shared/hooks/use-pagination';
import type { CareerFilter } from '@/shared/types/career-level';
import { ChoiceButtons } from '@/shared/ui/choice-buttons';
import { CompanySelect } from '@/shared/ui/company-select';
import { ListPagination } from '@/shared/ui/list-pagination';
import { CAREER_FILTER_CHOICES, matchesCareerFilter } from '@/shared/utils/career-level';
import { ALL_COMPANIES, matchesCompany } from '@/shared/utils/company-groups';

export type BuildStatusChoice = BuildStatus | 'all';
type StatusChoice = BuildStatusChoice;

function filterOptions(selected: StatusChoice) {
  if (selected === 'all' || BUILD_STATUS_FILTERS.some((option) => option.value === selected)) {
    return BUILD_STATUS_FILTERS;
  }
  return [...BUILD_STATUS_FILTERS, { value: selected, label: BUILD_STATUS_LABEL[selected] }];
}

function statusChoices(builds: BuildSummary[], selected: StatusChoice) {
  return filterOptions(selected).map((option) => {
    const value: StatusChoice = option.value ?? 'all';
    const count = option.value === null ? builds.length : builds.filter((b) => b.status === option.value).length;
    return { value, label: `${option.label} ${String(count)}` };
  });
}

function matchesQuery(build: BuildSummary, query: string): boolean {
  const needle = query.trim().toLowerCase();
  if (needle === '') {
    return true;
  }
  return [build.title, build.build_id, build.company, build.posting_id, build.common_id]
    .filter((value): value is string => typeof value === 'string')
    .some((value) => value.toLowerCase().includes(needle));
}

interface BuildListProps {
  builds: BuildSummary[];
  status: StatusChoice;
  onStatusChange: (status: StatusChoice) => void;
}

export function BuildList({ builds, status, onStatusChange: setStatus }: BuildListProps) {
  const [query, setQuery] = useState('');
  const [career, setCareer] = useState<CareerFilter>('all');
  const [company, setCompany] = useState(ALL_COMPANIES);
  const rows = builds.filter(
    (build) =>
      (status === 'all' || build.status === status) &&
      matchesCareerFilter(build, career) &&
      matchesCompany(build, company) &&
      matchesQuery(build, query),
  );
  const pagination = usePagination(rows, [query, status, career, company].join('|'));
  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center gap-2">
        <div className="relative">
          <Search className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="search"
            aria-label="빌드 검색"
            value={query}
            placeholder="과제 제목, 빌드 ID, 공고"
            onChange={(event) => {
              setQuery(event.target.value);
            }}
            className="w-64 pl-8"
          />
        </div>
        <ChoiceButtons<StatusChoice>
          label="상태"
          choices={statusChoices(builds, status)}
          value={status}
          onChange={setStatus}
        />
        <ChoiceButtons<CareerFilter>
          label="신입·경력"
          choices={CAREER_FILTER_CHOICES}
          value={career}
          onChange={setCareer}
        />
        <CompanySelect items={builds} value={company} onChange={setCompany} />
      </div>
      <BuildListTable rows={pagination.pageItems} />
      <ListPagination pagination={pagination} unit="건" />
    </div>
  );
}
