import { useEffect, useState } from 'react';

import { getReportProblem } from '@/features/report/api/get-reports';
import type { ReportProblem } from '@/features/report/types/report-problem';
import { HttpError } from '@/shared/api/http-client';

const NOT_FOUND_STATUS = 404;

export type ReportProblemState =
  | { status: 'loading' }
  | { status: 'missing' }
  | { status: 'error'; message: string }
  | { status: 'ready'; problem: ReportProblem };

export function useReportProblem(sessionId: string): ReportProblemState {
  const [state, setState] = useState<ReportProblemState>({ status: 'loading' });
  useEffect(() => {
    let active = true;
    getReportProblem(sessionId)
      .then((problem) => {
        if (active) {
          setState({ status: 'ready', problem });
        }
      })
      .catch((error: unknown) => {
        if (!active) {
          return;
        }
        if (error instanceof HttpError && error.status === NOT_FOUND_STATUS) {
          setState({ status: 'missing' });
          return;
        }
        setState({ status: 'error', message: error instanceof Error ? error.message : String(error) });
      });
    return () => {
      active = false;
    };
  }, [sessionId]);
  return state;
}
