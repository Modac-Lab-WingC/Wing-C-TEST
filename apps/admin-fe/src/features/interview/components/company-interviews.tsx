import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@wing/ui/components/table';
import { Badge } from '@wing/ui/components/badge';
import { Button } from '@wing/ui/components/button';
import { Link } from '@tanstack/react-router';
import { useEffect } from 'react';

import { listInterviews } from '@/features/interview/api/interviews';
import { STAGE_LABEL } from '@/features/interview/constants/interview-stages';
import type { InterviewSummary } from '@/features/interview/types/interview';
import { clearRememberedInterviews } from '@/features/interview/utils/remembered-interviews';
import { useAsyncResource } from '@/shared/hooks/use-async-resource';
import { Placeholder } from '@/shared/ui/page-section';
import { formatKst } from '@/shared/utils/format-kst';
import { LoadingBlock } from '@/shared/ui/loading-block';
import { Notice } from '@/shared/ui/notice';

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
    <TableRow className="relative has-[a:focus-visible]:bg-muted/60">
      <TableCell className="max-w-96">
        <Link
          to="/companies/$companyId/interviews/$interviewId"
          params={{ companyId, interviewId: item.interview_id }}
          title={item.interview_id}
          className="block truncate font-medium underline-offset-4 outline-none after:absolute after:inset-0 hover:underline focus-visible:underline"
        >
          {item.title || item.interview_id}
        </Link>
      </TableCell>
      <TableCell>
        <Badge variant={CLOSED_STAGES.has(item.stage) ? 'outline' : 'secondary'}>{STAGE_LABEL[item.stage]}</Badge>
      </TableCell>
      <TableCell className="hidden text-right text-muted-foreground md:table-cell">{stateText(item)}</TableCell>
    </TableRow>
  );
}

function InterviewList({ companyId }: { companyId: string }) {
  const list = useAsyncResource(companyId, (signal) => listInterviews(companyId, signal));
  if (list.error !== null) {
    return (
      <Notice tone="risk" title="인터뷰 목록을 불러오지 못했습니다">
        {list.error}
      </Notice>
    );
  }
  if (list.data === null) {
    return <LoadingBlock label="인터뷰 목록을 불러오는 중" />;
  }
  if (list.data.length === 0) {
    return <Placeholder>이 회사에서 시작한 인터뷰가 없습니다.</Placeholder>;
  }
  return (
    <div className="overflow-hidden rounded-xl border bg-card">
      <Table>
        <TableHeader className="bg-muted/40">
          <TableRow>
            <TableHead>인터뷰</TableHead>
            <TableHead>단계</TableHead>
            <TableHead className="hidden text-right md:table-cell">상태</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {list.data.map((item) => (
            <InterviewRow key={item.interview_id} companyId={companyId} item={item} />
          ))}
        </TableBody>
      </Table>
    </div>
  );
}

export function CompanyInterviews({ companyId }: { companyId: string }) {
  useEffect(() => {
    clearRememberedInterviews();
  }, []);
  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-sm text-muted-foreground">최근 진행 순</span>
        <Button asChild size="sm" className="ml-auto">
          <Link to="/companies/$companyId/interviews/new" params={{ companyId }}>
            인터뷰로 과제 만들기
          </Link>
        </Button>
      </div>
      <InterviewList companyId={companyId} />
    </div>
  );
}
