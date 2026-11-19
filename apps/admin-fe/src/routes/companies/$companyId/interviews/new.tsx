import { createFileRoute, Link } from '@tanstack/react-router';
import { useState } from 'react';

import { type InterviewPosting, InterviewStartPanel } from '@/features/interview/components/interview-start-panel';
import { PSEUDONYM_NOTICE } from '@/features/interview/constants/interview-stages';
import { PostingRegister } from '@/features/spec/components/posting-register';
import { PostingSearch } from '@/features/spec/components/posting-search';
import { usePostingRegister } from '@/features/spec/hooks/use-posting-register';
import type { PickedPosting } from '@/features/spec/hooks/use-new-run';
import { TaskApiLoadError } from '@/features/task-api-auth/components/task-api-load-error';
import { ChoiceButtons } from '@/shared/ui/choice-buttons';
import { PageSection } from '@/shared/ui/page-section';

export const Route = createFileRoute('/companies/$companyId/interviews/new')({
  component: RouteComponent,
  errorComponent: TaskApiLoadError,
});

type PostingMode = 'pick' | 'register';

const MODE_CHOICES = [
  { value: 'pick', label: '올린 공고에서 고르기' },
  { value: 'register', label: '아직 공고가 없어요' },
] as const;

const DRAFT_PLACEHOLDER =
  '공고를 올리기 전이면 맡을 일과 필요한 경험을 몇 줄로 적으세요.\n예: 회원·결제 API 개발과 운영, 장애 대응. Java/Spring 3년 이상.';

function PickPosting({ companyId }: { companyId: string }) {
  const [picked, setPicked] = useState<PickedPosting | null>(null);
  const posting: InterviewPosting | null =
    picked === null ? null : { id: picked.id, label: picked.label, company: picked.company };
  return (
    <>
      <PostingSearch
        company={companyId}
        picked={picked}
        onPick={setPicked}
        onCareerSaved={(career) => {
          setPicked((previous) => (previous === null ? null : { ...previous, career }));
        }}
        onCompanySaved={(company) => {
          setPicked((previous) => (previous === null ? null : { ...previous, company }));
        }}
      />
      <InterviewStartPanel companyId={companyId} posting={posting} />
    </>
  );
}

function RegisterPosting({ companyId }: { companyId: string }) {
  const register = usePostingRegister(companyId);
  const posting: InterviewPosting | null =
    register.confirmed === null
      ? null
      : { id: register.confirmed.posting_id, label: register.draftLabel, company: companyId };
  return (
    <>
      <p className="text-sm text-muted-foreground">
        임시 공고를 만들어 바로 인터뷰합니다. 승인한 과제는 이 임시 공고의 과제가 됩니다.
      </p>
      <PostingRegister register={register} textPlaceholder={DRAFT_PLACEHOLDER} />
      <InterviewStartPanel companyId={companyId} posting={posting} />
    </>
  );
}

function RouteComponent() {
  const { companyId } = Route.useParams();
  const [mode, setMode] = useState<PostingMode>('pick');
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
      <PageSection id="interview-posting" title="① 공고" aside={`${companyId} 공고만`}>
        <ChoiceButtons<PostingMode> label="공고" choices={MODE_CHOICES} value={mode} onChange={setMode} />
        {mode === 'pick' ? <PickPosting companyId={companyId} /> : <RegisterPosting companyId={companyId} />}
      </PageSection>
    </main>
  );
}
