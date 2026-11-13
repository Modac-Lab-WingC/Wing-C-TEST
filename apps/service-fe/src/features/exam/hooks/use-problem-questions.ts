import { useState } from 'react';

import { askFacilitator } from '@/features/exam/api/exam-api';
import type { ExamSession } from '@/features/exam/types/exam';
import { toErrorMessage } from '@/features/exam/utils/error-message';

export function useProblemQuestions(session: ExamSession, onSessionChanged: () => void) {
  const [pendingQuestion, setPendingQuestion] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const ask = async (question: string) => {
    setPendingQuestion(question);
    setError(null);
    try {
      await askFacilitator(session.id, question);
      onSessionChanged();
    } catch (caught) {
      setError(toErrorMessage(caught));
    } finally {
      setPendingQuestion(null);
    }
  };

  return { pendingQuestion, error, ask };
}
