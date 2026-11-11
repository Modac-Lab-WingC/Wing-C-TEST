export const REPORT_DISPLAY_NUMBER_REPOSITORY = Symbol('ReportDisplayNumberRepository');

export interface ReportDisplayNumberRepository {
  ensureNumbers(orderedSessionIds: readonly string[], assignedAt: Date): Promise<ReadonlyMap<string, number>>;
}
