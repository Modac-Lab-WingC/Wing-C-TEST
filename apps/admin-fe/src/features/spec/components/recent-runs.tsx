import { Input } from '@wing/ui/components/input';
import { Search } from 'lucide-react';
import { useState } from 'react';

import { RunTable } from '@/features/spec/components/run-table';
import { RUN_STATUS_LABEL } from '@/features/spec/constants/spec-labels';
import type { RecentRunRow, RecentRuns as RecentRunsData, RunStatus } from '@/features/spec/types/spec';
import { usePagination } from '@/shared/hooks/use-pagination';
import type { CareerFilter } from '@/shared/types/career-level';
import { ChoiceButtons } from '@/shared/ui/choice-buttons';
import { CompanySelect } from '@/shared/ui/company-select';
import { ListPagination } from '@/shared/ui/list-pagination';
import { CAREER_FILTER_CHOICES, matchesCareerFilter } from '@/shared/utils/career-level';
import { ALL_COMPANIES, matchesCompany } from '@/shared/utils/company-groups';

type StatusChoice = RunStatus | 'all';

const STATUS_ORDER: RunStatus[] = ['awaiting_approval', 'running', 'done', 'rejected', 'failed'];

function statusChoices(rows: RecentRunRow[]): Array<{ value: StatusChoice; label: string }> {
  return [
    { value: 'all', label: `전체 ${String(rows.length)}` },
    ...STATUS_ORDER.flatMap((status) => {
      const count = rows.filter((row) => row.run.status === status).length;
      return count > 0 ? [{ value: status, label: `${RUN_STATUS_LABEL[status]} ${String(count)}` }] : [];
    }),
  ];
}

function matchesQuery(row: RecentRunRow, query: string): boolean {
  const needle = query.trim().toLowerCase();
  if (needle === '') {
    return true;
  }
  return [row.postingLabel, row.run.run_id, row.run.company, row.run.posting_id]
    .filter((value): value is string => typeof value === 'string')
    .some((value) => value.toLowerCase().includes(needle));
}

interface RecentRunsProps {
  data: RecentRunsData;
  status: StatusChoice;
  onStatusChange: (status: StatusChoice) => void;
}

export function RecentRuns({ data, status, onStatusChange: setStatus }: RecentRunsProps) {
  const [query, setQuery] = useState('');
  const [career, setCareer] = useState<CareerFilter>('all');
  const [company, setCompany] = useState(ALL_COMPANIES);
  const rows = data.rows.filter(
    (row) =>
      (status === 'all' || row.run.status === status) &&
      matchesCareerFilter(row.run, career) &&
      matchesCompany(row.run, company) &&
      matchesQuery(row, query),
  );
  const pagination = usePagination(rows, [query, status, career, company].join('|'));
  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center gap-2">
        <div className="relative">
          <Search className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="search"
            aria-label="실행 검색"
            value={query}
            placeholder="공고, 회사, 실행 ID"
            onChange={(event) => {
              setQuery(event.target.value);
            }}
            className="w-64 pl-8"
          />
        </div>
        <ChoiceButtons<StatusChoice>
          label="상태"
          choices={statusChoices(data.rows)}
          value={status}
          onChange={setStatus}
        />
        <ChoiceButtons<CareerFilter>
          label="신입·경력"
          choices={CAREER_FILTER_CHOICES}
          value={career}
          onChange={setCareer}
        />
        <CompanySelect items={data.rows.map((row) => row.run)} value={company} onChange={setCompany} />
      </div>
      <RunTable rows={pagination.pageItems} checkedAt={data.checkedAt} />
      <ListPagination pagination={pagination} unit="건" />
      <p className="text-xs text-muted-foreground">30분 넘게 진행이 없는 실행은 멈춤 의심으로 표시합니다.</p>
    </div>
  );
}
