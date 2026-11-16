import { useEffect, useState } from 'react';

import { listExams } from '@/features/exam/api/exam-api';
import type { ExamSummary } from '@/features/exam/types/exam';
import { toErrorMessage } from '@/features/exam/utils/error-message';

const WARMING_POLL_MS = 10_000;

function nextAttempt(previous: number): number {
  return previous + 1;
}

interface CatalogState {
  data: ExamSummary[] | null;
  error: string | null;
}

export function useExamCatalog() {
  const [state, setState] = useState<CatalogState>({ data: null, error: null });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    let timer: ReturnType<typeof setTimeout> | undefined;
    listExams(controller.signal).then(
      (data) => {
        setState({ data, error: null });
        if (data.some((exam) => exam.availability === 'warming')) {
          timer = setTimeout(() => {
            setAttempt(nextAttempt);
          }, WARMING_POLL_MS);
        }
      },
      (caught: unknown) => {
        if (!controller.signal.aborted) {
          setState((previous) => (previous.data === null ? { data: null, error: toErrorMessage(caught) } : previous));
        }
      },
    );
    return () => {
      controller.abort();
      clearTimeout(timer);
    };
  }, [attempt]);

  return {
    data: state.data,
    error: state.error,
    retry: () => {
      setState({ data: null, error: null });
      setAttempt(nextAttempt);
    },
  };
}
