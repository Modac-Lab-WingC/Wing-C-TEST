import { Injectable, Logger } from '@nestjs/common';

import type { ExamPackage } from '#domain/entity/exam/exam-package.entity.js';
import type { ExamStage } from '#domain/entity/exam/exam-session.entity.js';
import type { WorkspaceFile } from '#domain/entity/exam/workspace-file.entity.js';

import { ReflectionService } from './reflection.service.js';
import { SessionRunner } from './session-runner.js';
import { SubmissionArchiver } from './submission-archiver.js';

export interface SubmissionRequest {
  readonly sessionId: string;
  readonly exam: ExamPackage;
  readonly stage: ExamStage;
  readonly isFinal: boolean;
}

@Injectable()
export class SubmissionGrading {
  private readonly logger = new Logger(SubmissionGrading.name);

  constructor(
    private readonly runner: SessionRunner,
    private readonly archiver: SubmissionArchiver,
    private readonly reflection: ReflectionService,
  ) {}

  async accept(request: SubmissionRequest, submittedAt: Date): Promise<void> {
    const files = await this.runner.snapshot(request.sessionId);
    const submissionId = await this.archiver.open({ ...request, files }, submittedAt);
    void this.gradeLater(submissionId, request.exam, files);
  }

  afterFinalSubmission(sessionId: string): void {
    this.reflection.startGeneration(sessionId);
  }

  private async gradeLater(submissionId: string, exam: ExamPackage, files: readonly WorkspaceFile[]): Promise<void> {
    try {
      await this.archiver.recordGrade(submissionId, await this.runner.gradeFiles(exam, files));
    } catch (error) {
      this.logger.error(`제출 채점 실패 (${submissionId}): ${error instanceof Error ? error.message : String(error)}`);
      await this.archiver.markGradeFailed(submissionId).catch(() => undefined);
    }
  }
}
