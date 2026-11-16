import type { ExamPackage } from '#domain/entity/exam/exam-package.entity.js';
import type { WorkspaceFile } from '#domain/entity/exam/workspace-file.entity.js';
import type { SourceLayout } from '#domain/model/exam/source-layout.js';
import type { PublicCheckReport, TestRunReport } from '#domain/model/exam/test-report.js';

export interface CommandOutcome {
  readonly exitCode: number;
  readonly output: string;
  readonly durationMs: number;
}

export const EXAM_RUNNER = Symbol('ExamRunner');

export interface GradeOutcome {
  readonly result: unknown;
  readonly publicChecks: PublicCheckReport;
}

export interface ExamRunner {
  starterFiles(exam: ExamPackage): Promise<WorkspaceFile[]>;
  sourceLayout(exam: ExamPackage): Promise<SourceLayout>;
  runTests(exam: ExamPackage, files: readonly WorkspaceFile[]): Promise<TestRunReport>;
  grade(exam: ExamPackage, files: readonly WorkspaceFile[]): Promise<GradeOutcome>;
  exec(exam: ExamPackage, files: readonly WorkspaceFile[], argv: readonly string[]): Promise<CommandOutcome>;
}
