import { Inject, Injectable } from '@nestjs/common';

import type { ExamPackage } from '#domain/entity/exam/exam-package.entity.js';
import type { WorkspaceFile } from '#domain/entity/exam/workspace-file.entity.js';
import type { TestRunReport } from '#domain/model/exam/test-report.js';
import {
  type CommandOutcome,
  EXAM_RUNNER,
  type ExamRunner,
  type GradeOutcome,
} from '#domain/repository/exam/exam-runner.repository.js';

import { SessionWorkspace } from './session-workspace.js';

export interface GradedWorkspace {
  readonly files: readonly WorkspaceFile[];
  readonly outcome: GradeOutcome;
}

@Injectable()
export class SessionRunner {
  constructor(
    @Inject(EXAM_RUNNER) private readonly runner: ExamRunner,
    private readonly workspace: SessionWorkspace,
  ) {}

  async runTests(exam: ExamPackage, sessionId: string): Promise<TestRunReport> {
    return this.runner.runTests(exam, await this.workspace.snapshot(sessionId));
  }

  async exec(exam: ExamPackage, sessionId: string, argv: readonly string[]): Promise<CommandOutcome> {
    return this.runner.exec(exam, await this.workspace.snapshot(sessionId), argv);
  }

  snapshot(sessionId: string): Promise<WorkspaceFile[]> {
    return this.workspace.snapshot(sessionId);
  }

  gradeFiles(exam: ExamPackage, files: readonly WorkspaceFile[]): Promise<GradeOutcome> {
    return this.runner.grade(exam, files);
  }

  async grade(exam: ExamPackage, sessionId: string): Promise<GradedWorkspace> {
    const files = await this.workspace.snapshot(sessionId);
    return { files, outcome: await this.runner.grade(exam, files) };
  }
}
