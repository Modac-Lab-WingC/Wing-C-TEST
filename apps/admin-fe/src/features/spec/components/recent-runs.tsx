import { Badge } from '@wing/ui/components/badge';
import { useState } from 'react';

import { RecentRunItem } from '@/features/spec/components/recent-run-item';
import { RunRows } from '@/features/spec/components/run-rows';
import type { RecentRuns as RecentRunsData } from '@/features/spec/types/spec';
import {
  groupRunsByCompany,
  matchesStatusFilter,
  RUN_STATUS_FILTER_CHOICES,
  type RunCompanyGroup,
  type RunStatusFilter,
  runStatusSummary,
} from '@/features/spec/utils/run-groups';
import type { CareerFilter } from '@/shared/types/career-level';
import { ChoiceButtons } from '@/shared/ui/choice-buttons';
import { CompanyLink } from '@/shared/ui/company-link';
import { Placeholder } from '@/shared/ui/page-section';
import { CAREER_FILTER_CHOICES, matchesCareerFilter } from '@/shared/utils/career-level';

type RecentView = 'company' | 'recent';

const VIEW_CHOICES = [
  { value: 'company', label: '회사별' },
  { value: 'recent', label: '최근 순' },
] as const;

function CompanyGroupItem({ group }: { group: RunCompanyGroup }) {
  return (
    <li>
      <details open className="flex flex-col gap-1">
        <summary className="flex cursor-pointer flex-wrap items-center gap-2 py-1 text-sm">
          <CompanyLink companyId={group.key} name={group.company} />
          {group.known === false && <Badge variant="outline">온톨로지에 없는 회사</Badge>}
          <span className="text-xs text-muted-foreground">
            {group.items.length}건 · {runStatusSummary(group.items)}
          </span>
        </summary>
        <ul className="mt-1 flex flex-col gap-1">
          {group.items.map((row) => (
            <RecentRunItem key={row.run.run_id} row={row} hideCompany />
          ))}
        </ul>
      </details>
    </li>
  );
}

function RunList({ data, view }: { data: RecentRunsData; view: RecentView }) {
  if (view === 'recent') {
    return <RunRows data={data} />;
  }
  return (
    <ul className="flex flex-col gap-2">
      {groupRunsByCompany(data.rows).map((group) => (
        <CompanyGroupItem key={group.key} group={group} />
      ))}
    </ul>
  );
}

export function RecentRuns({ data }: { data: RecentRunsData }) {
  const [view, setView] = useState<RecentView>('company');
  const [career, setCareer] = useState<CareerFilter>('all');
  const [status, setStatus] = useState<RunStatusFilter>('all');
  const shown = {
    ...data,
    rows: data.rows.filter((row) => matchesCareerFilter(row.run, career) && matchesStatusFilter(row, status)),
  };
  return (
    <section className="flex flex-col gap-3 rounded-xl border bg-card p-5 text-card-foreground">
      <div className="flex flex-col gap-0.5">
        <h2 className="text-base font-semibold">최근 실행</h2>
        <span className="text-xs text-muted-foreground">전체 {data.rows.length}건</span>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <ChoiceButtons<RecentView> label="보기" choices={VIEW_CHOICES} value={view} onChange={setView} />
        <ChoiceButtons<CareerFilter>
          label="신입·경력"
          choices={CAREER_FILTER_CHOICES}
          value={career}
          onChange={setCareer}
        />
        <ChoiceButtons<RunStatusFilter>
          label="상태"
          choices={RUN_STATUS_FILTER_CHOICES}
          value={status}
          onChange={setStatus}
        />
      </div>
      {shown.rows.length === 0 ? (
        <Placeholder>{data.rows.length === 0 ? '아직 없습니다.' : '조건에 맞는 실행이 없습니다.'}</Placeholder>
      ) : (
        <div className="max-h-[70svh] overflow-y-auto">
          <RunList data={shown} view={view} />
        </div>
      )}
    </section>
  );
}
