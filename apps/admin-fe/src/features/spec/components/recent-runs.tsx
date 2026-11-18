import { Badge } from '@wing/ui/components/badge';
import { useState } from 'react';

import { RecentRunItem } from '@/features/spec/components/recent-run-item';
import type { RecentRuns as RecentRunsData } from '@/features/spec/types/spec';
import { groupRunsByCompany, type RunCompanyGroup, runStatusSummary } from '@/features/spec/utils/run-groups';
import { ChoiceButtons } from '@/shared/ui/choice-buttons';
import { Placeholder } from '@/shared/ui/page-section';

type RecentView = 'company' | 'recent';

const VIEW_CHOICES = [
  { value: 'company', label: '회사별' },
  { value: 'recent', label: '최근 순' },
] as const;

function CompanyGroupItem({ group, checkedAt }: { group: RunCompanyGroup; checkedAt: number }) {
  return (
    <li>
      <details open className="flex flex-col gap-1">
        <summary className="flex cursor-pointer flex-wrap items-center gap-2 py-1 text-sm">
          <span className="font-semibold">{group.company}</span>
          {group.known === false && <Badge variant="outline">온톨로지에 없는 회사</Badge>}
          <span className="text-xs text-muted-foreground">
            {group.items.length}건 · {runStatusSummary(group.items)}
          </span>
        </summary>
        <ul className="mt-1 flex flex-col gap-1">
          {group.items.map((row) => (
            <RecentRunItem key={row.run.run_id} row={row} checkedAt={checkedAt} />
          ))}
        </ul>
      </details>
    </li>
  );
}

function RunList({ data, view }: { data: RecentRunsData; view: RecentView }) {
  if (view === 'recent') {
    return (
      <ul className="flex flex-col gap-1">
        {data.rows.map((row) => (
          <RecentRunItem key={row.run.run_id} row={row} checkedAt={data.checkedAt} />
        ))}
      </ul>
    );
  }
  return (
    <ul className="flex flex-col gap-2">
      {groupRunsByCompany(data.rows).map((group) => (
        <CompanyGroupItem key={group.key} group={group} checkedAt={data.checkedAt} />
      ))}
    </ul>
  );
}

export function RecentRuns({ data }: { data: RecentRunsData }) {
  const [view, setView] = useState<RecentView>('company');
  return (
    <section className="flex flex-col gap-3 rounded-xl border bg-card p-5 text-card-foreground">
      <div className="flex flex-col gap-0.5">
        <h2 className="text-base font-semibold">최근 실행</h2>
        <span className="text-xs text-muted-foreground">
          전체 {data.rows.length}건 · 30분 넘게 진행이 없는 실행은 멈춤 의심으로 표시합니다
        </span>
      </div>
      <ChoiceButtons<RecentView> label="보기" choices={VIEW_CHOICES} value={view} onChange={setView} />
      {data.rows.length === 0 ? (
        <Placeholder>아직 없습니다.</Placeholder>
      ) : (
        <div className="max-h-[70svh] overflow-y-auto">
          <RunList data={data} view={view} />
        </div>
      )}
    </section>
  );
}
