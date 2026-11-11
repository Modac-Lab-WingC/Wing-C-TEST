import { CANDIDATE_C01 } from '@/features/report/api/mock-reports/candidate-c01';
import { CANDIDATE_C02 } from '@/features/report/api/mock-reports/candidate-c02';
import {
  CANDIDATE_C03,
  CANDIDATE_C04,
  CANDIDATE_C05,
  CANDIDATE_C06,
} from '@/features/report/api/mock-reports/extra-candidates';
import type { CandidateReport, CandidateSummary } from '@/features/report/types/report';
import { toCandidateSummary } from '@/features/report/utils/report-format';

const MOCK_REPORTS: CandidateReport[] = [
  CANDIDATE_C02,
  CANDIDATE_C05,
  CANDIDATE_C01,
  CANDIDATE_C04,
  CANDIDATE_C06,
  CANDIDATE_C03,
];

export function getReportSummaries(): Promise<CandidateSummary[]> {
  return Promise.resolve(MOCK_REPORTS.map(toCandidateSummary));
}

export function getReport(sessionId: string): Promise<CandidateReport | null> {
  return Promise.resolve(MOCK_REPORTS.find((report) => report.sessionId === sessionId) ?? null);
}
