import { Button } from '@wing/ui/components/button';
import { Link } from '@tanstack/react-router';
import { useState } from 'react';

import { forgetInterview, loadRememberedInterviews } from '@/features/interview/utils/remembered-interviews';
import { PageSection, Placeholder } from '@/shared/ui/page-section';
import { formatKst } from '@/shared/utils/format-kst';

export function CompanyInterviews({ companyId }: { companyId: string }) {
  const [items, setItems] = useState(() => loadRememberedInterviews().filter((item) => item.companyId === companyId));
  return (
    <PageSection id="company-interviews" title="채용담당자 인터뷰" aside="이 브라우저에서 시작한 인터뷰만 보입니다">
      <div>
        <Button asChild>
          <Link to="/companies/$companyId/interviews/new" params={{ companyId }}>
            인터뷰로 과제 만들기
          </Link>
        </Button>
      </div>
      {items.length === 0 ? (
        <Placeholder>이 브라우저에서 시작한 인터뷰가 없습니다.</Placeholder>
      ) : (
        <ul className="flex flex-col gap-1">
          {items.map((item) => (
            <li
              key={item.interviewId}
              className="flex flex-wrap items-center gap-2 rounded-lg border px-3 py-2 text-sm"
            >
              <Link
                to="/companies/$companyId/interviews/$interviewId"
                params={{ companyId, interviewId: item.interviewId }}
                className="font-medium hover:underline"
              >
                {item.title || item.interviewId}
              </Link>
              <span className="text-xs text-muted-foreground">{formatKst(item.startedAt)}</span>
              <Button
                type="button"
                variant="link"
                size="xs"
                className="ml-auto"
                onClick={() => {
                  forgetInterview(item.interviewId);
                  setItems((previous) => previous.filter((known) => known.interviewId !== item.interviewId));
                }}
              >
                목록에서 빼기
              </Button>
            </li>
          ))}
        </ul>
      )}
    </PageSection>
  );
}
