import { useEffect, useState } from 'react';

import { getReportProblem } from '@/features/report/api/get-reports';
import type { ReportProblem } from '@/features/report/types/report-problem';

export type ReportProblemState =
  { status: 'loading' } | { status: 'error'; message: string } | { status: 'ready'; problem: ReportProblem };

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
        if (active) {
          setState({ status: 'error', message: error instanceof Error ? error.message : String(error) });
        }
      });
    return () => {
      active = false;
    };
  }, [sessionId]);
  return state;
}
