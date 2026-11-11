import type { ExamPackage } from '#domain/entity/exam/exam-package.entity.js';
import type { PublicCheckReport, TestRunReport } from '#domain/model/exam/test-report.js';

export interface CommandOutcome {
  readonly exitCode: number;
  readonly output: string;
  readonly durationMs: number;
}

export const EXAM_RUNNER = Symbol('ExamRunner');

export interface GradeOutcome {
  readonly resultPath: string;
  readonly result: unknown;
  readonly publicChecks: PublicCheckReport;
}

export interface ExamRunner {
  prepareWorkspace(exam: ExamPackage, workspaceDir: string): Promise<void>;
  runTests(exam: ExamPackage, workspaceDir: string, outDir: string): Promise<TestRunReport>;
  grade(exam: ExamPackage, workspaceDir: string, outDir: string): Promise<GradeOutcome>;
  exec(exam: ExamPackage, workspaceDir: string, argv: readonly string[]): Promise<CommandOutcome>;
}
