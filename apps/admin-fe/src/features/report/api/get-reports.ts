import type { CandidateReport, CandidateSummary } from '@/features/report/types/report';
import type { ReportProblem } from '@/features/report/types/report-problem';
import { getJson, HttpError, postJson } from '@/shared/api/http-client';

const REPORTS_PATH = '/admin/reports';
const NOT_FOUND_STATUS = 404;

export interface ConfirmScoresRequest {
  scoringVersion: number;
  scores: Array<{ criterionId: string; score: number | null; editReason: string }>;
}

export function confirmScores(sessionId: string, request: ConfirmScoresRequest): Promise<unknown> {
  return postJson(`${REPORTS_PATH}/${encodeURIComponent(sessionId)}/confirmations`, request);
}

export interface RescoreResult {
  status: 'started' | 'already_running';
}

export function requestRescore(sessionId: string): Promise<RescoreResult> {
  return postJson<RescoreResult>(`${REPORTS_PATH}/${encodeURIComponent(sessionId)}/rescore`, {});
}

export function getRescoreState(sessionId: string): Promise<{ running: boolean }> {
  return getJson<{ running: boolean }>(`${REPORTS_PATH}/${encodeURIComponent(sessionId)}/rescore`);
}

export function getReportProblem(sessionId: string): Promise<ReportProblem> {
  return getJson<ReportProblem>(`${REPORTS_PATH}/${encodeURIComponent(sessionId)}/problem`);
}

export function getReportSummaries(): Promise<CandidateSummary[]> {
  return getJson<CandidateSummary[]>(REPORTS_PATH);
}

export async function getReport(sessionId: string): Promise<CandidateReport | null> {
  try {
    return await getJson<CandidateReport>(`${REPORTS_PATH}/${encodeURIComponent(sessionId)}`);
  } catch (error) {
    if (error instanceof HttpError && error.status === NOT_FOUND_STATUS) {
      return null;
    }
    throw error;
  }
}
