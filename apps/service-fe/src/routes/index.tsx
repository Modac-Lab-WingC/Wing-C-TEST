import { createFileRoute } from '@tanstack/react-router';
import { useCallback } from 'react';

import { CandidateBadge } from '@/features/exam/components/candidate-badge';
import { CandidateForm } from '@/features/exam/components/candidate-form';
import { CompletionBanner } from '@/features/exam/components/completion-banner';
import { ExamList } from '@/features/exam/components/exam-list';
import { useCandidateId } from '@/features/exam/hooks/use-candidate-id';
import { APP_NAME } from '@/shared/config/app';

interface HomeSearch {
  completed?: boolean;
}

export const Route = createFileRoute('/')({
  validateSearch: (search: Record<string, unknown>): HomeSearch =>
    search.completed === true ? { completed: true } : {},
  component: RouteComponent,
});

function RouteComponent() {
  const [candidateId, setCandidateId] = useCandidateId();
  const { completed } = Route.useSearch();
  const navigate = Route.useNavigate();
  const dismissCompleted = useCallback(() => {
    void navigate({ search: {}, replace: true });
  }, [navigate]);
  return (
    <div className="min-h-full bg-background text-foreground">
      <header className="border-b">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-4 gap-y-2 px-4 py-3 sm:px-6">
          <span className="font-heading text-base font-semibold">{APP_NAME}</span>
          {candidateId !== null && <CandidateBadge candidateId={candidateId} onChange={() => setCandidateId(null)} />}
        </div>
      </header>
      <main className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-8 sm:px-6">
        {completed === true && <CompletionBanner onDismiss={dismissCompleted} />}
        {candidateId === null ? (
          <div className="flex flex-col items-center gap-6 py-6 sm:py-12">
            <div className="flex flex-col gap-1 text-center">
              <h1 className="text-2xl font-semibold tracking-tight">{APP_NAME}에 오신 것을 환영합니다</h1>
              <p className="text-sm text-muted-foreground">응시자 ID를 확인한 뒤 과제를 골라 시작합니다.</p>
            </div>
            <CandidateForm onConfirm={setCandidateId} />
          </div>
        ) : (
          <>
            <div className="flex flex-col gap-1">
              <h1 className="text-2xl font-semibold tracking-tight">과제 선택</h1>
              <p className="text-sm text-muted-foreground">
                응시할 과제를 고르세요. 응시를 시작하면 과제 설명과 함께 타이머가 시작됩니다.
              </p>
            </div>
            <ExamList candidateId={candidateId} />
          </>
        )}
      </main>
    </div>
  );
}
