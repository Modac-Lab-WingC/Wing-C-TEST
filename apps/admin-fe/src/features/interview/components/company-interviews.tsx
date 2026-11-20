import { Badge } from '@wing/ui/components/badge';
import { Button } from '@wing/ui/components/button';
import { Link } from '@tanstack/react-router';
import { useEffect } from 'react';

import { listInterviews } from '@/features/interview/api/interviews';
import { STAGE_LABEL } from '@/features/interview/constants/interview-stages';
import type { InterviewSummary } from '@/features/interview/types/interview';
import { clearRememberedInterviews } from '@/features/interview/utils/remembered-interviews';
import { useAsyncResource } from '@/shared/hooks/use-async-resource';
import { PageSection, Placeholder } from '@/shared/ui/page-section';
import { formatKst } from '@/shared/utils/format-kst';

const CLOSED_STAGES = new Set(['approved', 'discarded']);

function stateText(item: InterviewSummary): string {
  if (item.approval !== null) {
    return `${item.approval.reviewer} 승인 · ${formatKst(item.approval.at)}`;
  }
  if (item.discard_reason === 'stale') {
    return '30일 동안 진행이 없어 폐기됨';
  }
  return `최근 진행 ${formatKst(item.updated_at)}`;
}

function InterviewRow({ companyId, item }: { companyId: string; item: InterviewSummary }) {
  return (
    <li className="flex flex-wrap items-center gap-2 rounded-lg border px-3 py-2 text-sm">
      <Link
        to="/companies/$companyId/interviews/$interviewId"
        params={{ companyId, interviewId: item.interview_id }}
        className="font-medium hover:underline"
      >
        {item.title || item.interview_id}
      </Link>
      <Badge variant={CLOSED_STAGES.has(item.stage) ? 'outline' : 'secondary'}>{STAGE_LABEL[item.stage]}</Badge>
      <span className="ml-auto text-xs text-muted-foreground">{stateText(item)}</span>
    </li>
  );
}

function InterviewList({ companyId }: { companyId: string }) {
  const list = useAsyncResource(companyId, (signal) => listInterviews(companyId, signal));
  if (list.error !== null) {
    return <p className="text-sm text-destructive">인터뷰 목록을 불러오지 못했습니다. ({list.error})</p>;
  }
  if (list.data === null) {
    return <Placeholder>불러오는 중…</Placeholder>;
  }
  if (list.data.length === 0) {
    return <Placeholder>이 회사에서 시작한 인터뷰가 없습니다.</Placeholder>;
  }
  return (
    <ul className="flex flex-col gap-1">
      {list.data.map((item) => (
        <InterviewRow key={item.interview_id} companyId={companyId} item={item} />
      ))}
    </ul>
  );
}

export function CompanyInterviews({ companyId }: { companyId: string }) {
  useEffect(() => {
    clearRememberedInterviews();
  }, []);
  return (
    <PageSection id="company-interviews" title="채용담당자 인터뷰" aside="최근 진행 순">
      <div>
        <Button asChild>
          <Link to="/companies/$companyId/interviews/new" params={{ companyId }}>
            인터뷰로 과제 만들기
          </Link>
        </Button>
      </div>
      <InterviewList companyId={companyId} />
    </PageSection>
  );
}
