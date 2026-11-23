import { Badge } from '@wing/ui/components/badge';
import { Card, CardDescription, CardFooter, CardHeader, CardTitle } from '@wing/ui/components/card';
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
        className="block h-full rounded-xl focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none"
      >
        <Card size="sm" className="h-full transition-colors hover:bg-muted/40">
          <CardHeader>
            <CardTitle className="flex flex-wrap items-center gap-2">
              {summary.company}
              {summary.known === false && <Badge variant="outline">온톨로지에 없는 회사</Badge>}
            </CardTitle>
            <CardDescription>
              {summary.latestAt ? `최근 활동 ${DATE_FORMAT.format(new Date(summary.latestAt))}` : '활동 기록 없음'}
            </CardDescription>
          </CardHeader>
          <CardFooter className="flex flex-wrap gap-2 text-sm">
            <span>명세 실행 {summary.runs}</span>
            {summary.awaitingRuns > 0 && <Badge>승인 대기 {summary.awaitingRuns}</Badge>}
            <span>빌드 {summary.builds}</span>
            {summary.reviewBuilds > 0 && <Badge>검토 대기 {summary.reviewBuilds}</Badge>}
          </CardFooter>
        </Card>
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
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
          {companies.map((summary) => (
            <CompanyCard key={summary.key} summary={summary} />
          ))}
        </ul>
      )}
      {unassigned.runs + unassigned.builds > 0 && (
        <p className="text-sm text-muted-foreground">
          회사 정보가 없는 명세 실행 {unassigned.runs}건, 빌드 {unassigned.builds}건은 명세·빌드 목록의 회사 선택에서
          &quot;회사 정보 없음&quot;을 고르면 볼 수 있습니다.
        </p>
      )}
    </div>
  );
}
