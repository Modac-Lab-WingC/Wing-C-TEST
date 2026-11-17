export type TestStatus = 'passed' | 'failed' | 'skipped';

export interface TestCaseReport {
  readonly file: string;
  readonly name: string;
  readonly status: TestStatus;
  readonly durationMs: number;
  readonly failureMessage: string | null;
}

export interface TestRunReport {
  readonly ok: boolean;
  readonly typecheckOk: boolean;
  readonly typecheckLog: string;
  readonly totalDurationMs: number;
  readonly cases: readonly TestCaseReport[];
  readonly log: string;
}

export interface GradeCaseView {
  readonly id: string;
  readonly passed: boolean;
}

export interface GradeView {
  readonly setup: string;
  readonly seconds: number;
  readonly publicCases: readonly GradeCaseView[];
  readonly hiddenTotal: number;
}

export interface PublicCheck {
  readonly id: string;
  readonly criterion: string;
  readonly title: string;
  readonly passed: boolean;
  readonly durationMs: number;
  readonly message: string | null;
}

export interface PublicCheckReport {
  readonly setup: string;
  readonly seconds: number;
  readonly checks: readonly PublicCheck[];
  readonly hiddenTotal: number;
}

export interface PublicCheckView extends PublicCheck {
  readonly unitId: string | null;
  readonly revealed: boolean;
}

export interface PublicCheckReportView extends Omit<PublicCheckReport, 'checks'> {
  readonly checks: readonly PublicCheckView[];
}
