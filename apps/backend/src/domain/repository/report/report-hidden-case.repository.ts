import type { TrapCaseResult } from '#domain/model/report/trap-case-scoring.js';

export const REPORT_HIDDEN_CASE_READER = Symbol('ReportHiddenCaseReader');

export interface ReportHiddenCaseReader {
  finalHiddenCases(sessionIds: readonly string[]): Promise<ReadonlyMap<string, readonly TrapCaseResult[]>>;
}
