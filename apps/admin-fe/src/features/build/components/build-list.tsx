import { Badge } from '@wing/ui/components/badge';
import { Button } from '@wing/ui/components/button';
import { useState } from 'react';

import { BuildListTable } from '@/features/build/components/build-list-table';
import { BUILD_STATUS_FILTERS, BUILD_STATUS_LABEL, BUILD_STATUSES } from '@/features/build/constants/build-labels';
import type { BuildStatus, BuildSummary } from '@/features/build/types/build';
import type { CareerFilter } from '@/shared/types/career-level';
import { ChoiceButtons } from '@/shared/ui/choice-buttons';
import { CompanyLink } from '@/shared/ui/company-link';
import { CAREER_FILTER_CHOICES, matchesCareerFilter } from '@/shared/utils/career-level';
import { countSummary, groupByCompany } from '@/shared/utils/company-groups';

type BuildListView = 'company' | 'recent';

const VIEW_CHOICES = [
  { value: 'company', label: '회사별' },
  { value: 'recent', label: '최근 순' },
] as const;

function StatusFilter({
  value,
  onChange,
}: {
  value: BuildStatus | null;
  onChange: (value: BuildStatus | null) => void;
}) {
  return (
    <div className="flex flex-wrap items-center gap-1">
      {BUILD_STATUS_FILTERS.map((option) => (
        <Button
          key={option.label}
          size="sm"
          variant={option.value === value ? 'default' : 'outline'}
          aria-pressed={option.value === value}
          onClick={() => {
            onChange(option.value);
          }}
        >
          {option.label}
        </Button>
      ))}
    </div>
  );
}

function CompanyGroups({ rows }: { rows: BuildSummary[] }) {
  return (
    <div className="flex flex-col gap-4">
      {groupByCompany(rows, (build) => build).map((group) => (
        <section key={group.key} className="flex flex-col gap-2">
          <div className="flex flex-wrap items-center gap-2 text-sm">
            <h2>
              <CompanyLink companyId={group.key} name={group.company} />
            </h2>
            {group.known === false && <Badge variant="outline">온톨로지에 없는 회사</Badge>}
            <span className="text-xs text-muted-foreground">
              {group.items.length}건 ·{' '}
              {countSummary(group.items, (build) => build.status, BUILD_STATUSES, BUILD_STATUS_LABEL)}
            </span>
          </div>
          <BuildListTable rows={group.items} />
        </section>
      ))}
    </div>
  );
}

export function BuildList({ builds }: { builds: BuildSummary[] }) {
  const [view, setView] = useState<BuildListView>('company');
  const [filter, setFilter] = useState<BuildStatus | null>(null);
  const [career, setCareer] = useState<CareerFilter>('all');
  const rows = builds.filter(
    (build) => (filter === null || build.status === filter) && matchesCareerFilter(build, career),
  );
  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center gap-3">
        <ChoiceButtons<BuildListView> label="보기" choices={VIEW_CHOICES} value={view} onChange={setView} />
        <StatusFilter value={filter} onChange={setFilter} />
        <ChoiceButtons<CareerFilter>
          label="신입·경력"
          choices={CAREER_FILTER_CHOICES}
          value={career}
          onChange={setCareer}
        />
        <span className="text-xs text-muted-foreground">
          {rows.length} / {builds.length}
        </span>
      </div>
      {view === 'company' && rows.length > 0 ? <CompanyGroups rows={rows} /> : <BuildListTable rows={rows} />}
    </div>
  );
}
