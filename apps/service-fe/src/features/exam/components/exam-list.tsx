import { useNavigate } from '@tanstack/react-router';
import { useState } from 'react';

import { listExams, startExam } from '@/features/exam/api/exam-api';
import { CandidateForm } from '@/features/exam/components/candidate-form';
import { ExamCard } from '@/features/exam/components/exam-card';
import { toErrorMessage } from '@/features/exam/utils/error-message';
import { useAsyncResource } from '@/shared/hooks/use-async-resource';

const EXAMS_KEY = 'exams';

export function ExamList() {
  const navigate = useNavigate();
  const examsResource = useAsyncResource(EXAMS_KEY, listExams);
  const exams = examsResource.data;
  const [startError, setError] = useState<string | null>(null);
  const error = startError ?? examsResource.error;
  const [startingId, setStartingId] = useState<string | null>(null);
  const [candidateId, setCandidateId] = useState<string | null>(null);

  const start = async (examId: string) => {
    if (candidateId === null) {
      return;
    }
    setStartingId(examId);
    try {
      const session = await startExam(examId, candidateId);
      await navigate({ to: '/exam-sessions/$sessionId', params: { sessionId: session.id } });
    } catch (reason) {
      setError(toErrorMessage(reason));
      setStartingId(null);
    }
  };

  return (
    <div className="space-y-4">
      <CandidateForm candidateId={candidateId} onConfirm={setCandidateId} />
      {error !== null && <p className="text-sm text-destructive">{error}</p>}
      {exams?.length === 0 && (
        <p className="text-sm text-muted-foreground">등록된 문제가 없습니다. exam-packages/ 에 묶음을 풀어 두세요.</p>
      )}
      {exams?.map((exam) => (
        <ExamCard
          key={exam.id}
          exam={exam}
          candidateId={candidateId}
          starting={startingId === exam.id}
          disabled={startingId !== null || candidateId === null}
          onStart={(examId) => void start(examId)}
        />
      ))}
    </div>
  );
}
