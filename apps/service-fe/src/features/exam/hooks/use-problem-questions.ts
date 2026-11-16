import { useState } from 'react';

import { askFacilitator, requestProblemHint } from '@/features/exam/api/exam-api';
import type { ExamSession } from '@/features/exam/types/exam';
import { toErrorMessage } from '@/features/exam/utils/error-message';

export function useProblemQuestions(session: ExamSession, onSessionChanged: () => void) {
  const [pendingQuestion, setPendingQuestion] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const run = async (label: string, request: () => Promise<unknown>) => {
    setPendingQuestion(label);
    setError(null);
    try {
      await request();
      onSessionChanged();
    } catch (caught) {
      setError(toErrorMessage(caught));
    } finally {
      setPendingQuestion(null);
    }
  };

  const ask = (question: string) => run(question, () => askFacilitator(session.id, question));
  const takeHint = (section: string) => run(`힌트: ${section}`, () => requestProblemHint(session.id, section));

  return { pendingQuestion, error, ask, takeHint };
}
