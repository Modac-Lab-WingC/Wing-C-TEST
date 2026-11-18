export interface TrapCaseResult {
  readonly passed: boolean;
  readonly trapId: string | null;
}

export function failedTrapIds(cases: readonly TrapCaseResult[]): ReadonlySet<string> {
  return new Set(cases.flatMap((item) => (item.passed || item.trapId === null ? [] : [item.trapId])));
}

export function countsAsPassed(item: TrapCaseResult, failedTraps: ReadonlySet<string>): boolean {
  return item.passed && (item.trapId === null || !failedTraps.has(item.trapId));
}

export function trapAwarePassedCount(cases: readonly TrapCaseResult[]): number {
  const failedTraps = failedTrapIds(cases);
  return cases.filter((item) => countsAsPassed(item, failedTraps)).length;
}
