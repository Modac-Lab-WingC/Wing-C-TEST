import { createFileRoute, Link } from '@tanstack/react-router';
import { useState } from 'react';

import { InterviewStartPanel } from '@/features/interview/components/interview-start-panel';
import { PSEUDONYM_NOTICE } from '@/features/interview/constants/interview-stages';
import { PostingSearch } from '@/features/spec/components/posting-search';
import type { PickedPosting } from '@/features/spec/hooks/use-new-run';
import { TaskApiLoadError } from '@/features/task-api-auth/components/task-api-load-error';
import { PageSection } from '@/shared/ui/page-section';

export const Route = createFileRoute('/companies/$companyId/interviews/new')({
  component: RouteComponent,
  errorComponent: TaskApiLoadError,
});

function RouteComponent() {
  const { companyId } = Route.useParams();
  const [picked, setPicked] = useState<PickedPosting | null>(null);
  return (
    <main className="mx-auto flex max-w-5xl flex-col gap-4 p-6">
      <Link
        to="/companies/$companyId"
        params={{ companyId }}
        hash="company-interviews"
        className="text-sm text-muted-foreground hover:text-foreground"
      >
        ← {companyId}
      </Link>
      <h1 className="text-2xl font-semibold">인터뷰로 과제 만들기</h1>
      <p className="text-sm text-muted-foreground">
        공고를 고르면 AI 가 팀 맥락과 실제 사례를 묻고, 그 답으로 과제를 만듭니다. {PSEUDONYM_NOTICE}
      </p>
      <PageSection id="interview-posting" title="① 공고 고르기" aside="직군이 확인된 이 회사 공고">
        <PostingSearch
          picked={picked}
          onPick={setPicked}
          onCareerSaved={(career) => {
            setPicked((previous) => (previous === null ? null : { ...previous, career }));
          }}
          onCompanySaved={(company) => {
            setPicked((previous) => (previous === null ? null : { ...previous, company }));
          }}
        />
        <InterviewStartPanel companyId={companyId} posting={picked} />
      </PageSection>
    </main>
  );
}
