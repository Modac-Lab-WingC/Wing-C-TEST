import { Injectable, Logger } from '@nestjs/common';

import type { ExamPackage } from '#domain/entity/exam/exam-package.entity.js';
import type { ExamStage } from '#domain/entity/exam/exam-session.entity.js';
import type { WorkspaceFile } from '#domain/entity/exam/workspace-file.entity.js';
import { stageOneVerdict, type HiddenCaseSummary } from '#domain/model/exam/stage-one-grading.js';

import { ReflectionService } from './reflection.service.js';
import { SessionRunner } from './session-runner.js';
import { StageOneResolution } from './stage-one-resolution.js';
import { SubmissionArchiver } from './submission-archiver.js';

export interface SubmissionRequest {
  readonly sessionId: string;
  readonly exam: ExamPackage;
  readonly stage: ExamStage;
  readonly isFinal: boolean;
  readonly decidesStageTwo: boolean;
}

@Injectable()
export class SubmissionGrading {
  private readonly logger = new Logger(SubmissionGrading.name);

  constructor(
    private readonly runner: SessionRunner,
    private readonly archiver: SubmissionArchiver,
    private readonly reflection: ReflectionService,
    private readonly stageOne: StageOneResolution,
  ) {}

  async accept(request: SubmissionRequest, submittedAt: Date): Promise<void> {
    if (request.decidesStageTwo) {
      this.stageOne.track(request.sessionId);
    }
    try {
      const files = await this.runner.snapshot(request.sessionId);
      const submissionId = await this.archiver.open({ ...request, files }, submittedAt);
      void this.gradeLater(submissionId, request, files);
    } catch (error) {
      this.stageOne.release(request.sessionId);
      throw error;
    }
  }

  afterFinalSubmission(sessionId: string): void {
    this.reflection.startGeneration(sessionId);
  }

  private async gradeLater(
    submissionId: string,
    request: SubmissionRequest,
    files: readonly WorkspaceFile[],
  ): Promise<void> {
    const hidden = await this.grade(submissionId, request.exam, files);
    if (request.decidesStageTwo) {
      await this.stageOne.settle({ sessionId: request.sessionId, submissionId, verdict: stageOneVerdict(hidden) });
    }
  }

  private async grade(
    submissionId: string,
    exam: ExamPackage,
    files: readonly WorkspaceFile[],
  ): Promise<HiddenCaseSummary | null> {
    try {
      return await this.archiver.recordGrade(submissionId, await this.runner.gradeFiles(exam, files));
    } catch (error) {
      this.logger.error(`제출 채점 실패 (${submissionId}): ${error instanceof Error ? error.message : String(error)}`);
      await this.archiver.markGradeFailed(submissionId).catch(() => undefined);
      return null;
    }
  }
}
