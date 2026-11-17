import { useNavigate } from '@tanstack/react-router';
import { useState } from 'react';

import { startExam } from '@/features/exam/api/exam-api';
import { toErrorMessage } from '@/features/exam/utils/error-message';

export interface ExamStart {
  startingId: string | null;
  error: string | null;
  start: (examId: string) => Promise<void>;
  open: (sessionId: string) => void;
  clearError: () => void;
}

export function useExamStart(candidateId: string | null): ExamStart {
  const navigate = useNavigate();
  const [startingId, setStartingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const open = (sessionId: string) => {
    void navigate({ to: '/exam-sessions/$sessionId', params: { sessionId } });
  };

  const start = async (examId: string) => {
    if (candidateId === null) {
      return;
    }
    setError(null);
    setStartingId(examId);
    try {
      const session = await startExam(examId, candidateId);
      open(session.id);
    } catch (reason) {
      setError(toErrorMessage(reason));
      setStartingId(null);
    }
  };

  return { startingId, error, start, open, clearError: () => setError(null) };
}
