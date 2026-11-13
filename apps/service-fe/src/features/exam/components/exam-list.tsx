import { type ReactNode, useState } from 'react';

import { listExams } from '@/features/exam/api/exam-api';
import { ExamCard } from '@/features/exam/components/exam-card';
import { ExamCatalogToolbar } from '@/features/exam/components/exam-catalog-toolbar';
import { EmptyState, ExamCardSkeletons, ServerErrorBanner } from '@/features/exam/components/exam-catalog-states';
import { ExamReadmeDialog } from '@/features/exam/components/exam-readme-dialog';
import { ExamStartDialog, type StartRequest } from '@/features/exam/components/exam-start-dialog';
import { useExamStart } from '@/features/exam/hooks/use-exam-start';
import type { ExamSummary } from '@/features/exam/types/exam';
import { filterExams, type KindFilter } from '@/features/exam/utils/exam-catalog';
import { useAsyncResource } from '@/shared/hooks/use-async-resource';

interface ExamListProps {
  candidateId: string;
}

function ExamGrid({ exams, children }: { exams: readonly ExamSummary[]; children: (exam: ExamSummary) => ReactNode }) {
  return <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{exams.map(children)}</div>;
}

export function ExamList({ candidateId }: ExamListProps) {
  const [attempt, setAttempt] = useState(0);
  const exams = useAsyncResource(`exams:${String(attempt)}`, listExams);
  const [filter, setFilter] = useState<KindFilter>('all');
  const [query, setQuery] = useState('');
  const [preview, setPreview] = useState<ExamSummary | null>(null);
  const [request, setRequest] = useState<StartRequest | null>(null);
  const starter = useExamStart(candidateId);

  if (exams.error !== null) {
    return <ServerErrorBanner onRetry={() => setAttempt((value) => value + 1)} />;
  }
  if (exams.data === null) {
    return <ExamCardSkeletons />;
  }
  if (exams.data.length === 0) {
    return <EmptyState title="등록된 과제가 없습니다">진행자에게 응시할 과제를 확인해 주세요.</EmptyState>;
  }
  const visible = filterExams(exams.data, filter, query);
  return (
    <div className="flex flex-col gap-4">
      <ExamCatalogToolbar
        exams={exams.data}
        filter={filter}
        query={query}
        onFilterChange={setFilter}
        onQueryChange={setQuery}
      />
      {visible.length === 0 ? (
        <EmptyState title="조건에 맞는 과제가 없습니다">다른 직무를 고르거나 검색어를 바꿔 보세요.</EmptyState>
      ) : (
        <ExamGrid exams={visible}>
          {(exam) => (
            <ExamCard
              key={exam.id}
              exam={exam}
              candidateId={candidateId}
              busy={starter.startingId !== null}
              onStart={(next) => {
                starter.clearError();
                setRequest(next);
              }}
              onOpen={starter.open}
              onPreview={setPreview}
            />
          )}
        </ExamGrid>
      )}
      <ExamReadmeDialog exam={preview} onClose={() => setPreview(null)} />
      <ExamStartDialog
        request={request}
        starting={starter.startingId !== null}
        error={starter.error}
        onConfirm={(examId) => void starter.start(examId)}
        onClose={() => setRequest(null)}
      />
    </div>
  );
}
