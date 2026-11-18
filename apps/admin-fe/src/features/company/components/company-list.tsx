import { Badge } from '@wing/ui/components/badge';
import { Link } from '@tanstack/react-router';

import type { CompanyOverview, CompanySummary } from '@/features/company/utils/company-summary';
import { Placeholder } from '@/shared/ui/page-section';

const DATE_FORMAT = new Intl.DateTimeFormat('ko-KR', { dateStyle: 'medium' });

function CompanyCard({ summary }: { summary: CompanySummary }) {
  return (
    <li>
      <Link
        to="/companies/$companyId"
        params={{ companyId: summary.key }}
        className="flex h-full flex-col gap-2 rounded-xl border bg-card p-4 text-card-foreground hover:bg-muted/50"
      >
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-base font-semibold">{summary.company}</span>
          {summary.known === false && <Badge variant="outline">온톨로지에 없는 회사</Badge>}
        </div>
        <div className="flex flex-wrap gap-2 text-sm">
          <span>실행 {summary.runs}</span>
          {summary.awaitingRuns > 0 && <Badge>승인 대기 {summary.awaitingRuns}</Badge>}
          <span className="text-muted-foreground">·</span>
          <span>빌드 {summary.builds}</span>
          {summary.reviewBuilds > 0 && <Badge>검토 {summary.reviewBuilds}</Badge>}
        </div>
        {summary.latestAt && (
          <span className="text-xs text-muted-foreground">최근 {DATE_FORMAT.format(new Date(summary.latestAt))}</span>
        )}
      </Link>
    </li>
  );
}

export function CompanyList({ overview }: { overview: CompanyOverview }) {
  const { companies, unassigned } = overview;
  return (
    <div className="flex flex-col gap-3">
      {companies.length === 0 ? (
        <Placeholder>회사가 없습니다.</Placeholder>
      ) : (
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {companies.map((summary) => (
            <CompanyCard key={summary.key} summary={summary} />
          ))}
        </ul>
      )}
      {unassigned.runs + unassigned.builds > 0 && (
        <Placeholder>
          회사 정보가 없는 항목: 실행 {unassigned.runs} · 빌드 {unassigned.builds} (명세·빌드 목록의 "회사 정보
          없음"에서 볼 수 있습니다)
        </Placeholder>
      )}
    </div>
  );
}
