import { Inject, Injectable } from '@nestjs/common';

import type { ExamStage } from '#domain/entity/exam/exam-session.entity.js';
import { applyFinalSubmission, assertCanSubmit, withLastCheck } from '#domain/model/exam/session-rules.js';
import { startsStageOneGrading } from '#domain/model/exam/stage-one-grading.js';
import type { PublicCheckReportView, TestRunReport } from '#domain/model/exam/test-report.js';
import {
  EXAM_PACKAGE_REPOSITORY,
  type ExamPackageRepository,
} from '#domain/repository/exam/exam-package.repository.js';
import {
  EXAM_SESSION_REPOSITORY,
  type ExamSessionRepository,
} from '#domain/repository/exam/exam-session.repository.js';

import { maskReport } from './problem-view.js';
import { nowIso, requireSessionContext } from './session-access.js';
import { SessionRunner } from './session-runner.js';
import { SubmissionGrading } from './submission-grading.js';

export interface SubmissionReceipt {
  readonly stage: ExamStage;
  readonly final: boolean;
  readonly submittedAt: string;
  readonly finishedAt: string | null;
}

export interface SubmitRequest {
  readonly stage: ExamStage | null;
  readonly final: boolean;
}

@Injectable()
export class ExamRunService {
  constructor(
    @Inject(EXAM_PACKAGE_REPOSITORY) private readonly packages: ExamPackageRepository,
    @Inject(EXAM_SESSION_REPOSITORY) private readonly sessions: ExamSessionRepository,
    private readonly runner: SessionRunner,
    private readonly grading: SubmissionGrading,
  ) {}

  async runTests(sessionId: string): Promise<TestRunReport> {
    const { exam } = await requireSessionContext(this.sessions, this.packages, sessionId);
    return this.runner.runTests(exam, sessionId);
  }

  async checkPublic(sessionId: string): Promise<PublicCheckReportView> {
    const { session, exam } = await requireSessionContext(this.sessions, this.packages, sessionId);
    const { outcome } = await this.runner.grade(exam, sessionId);
    const latest = await this.sessions.findById(sessionId);
    if (latest !== null) {
      await this.sessions.saveProgress(
        withLastCheck(latest, { kind: 'test', finishedAt: nowIso(), report: outcome.publicChecks }),
      );
    }
    return maskReport(outcome.publicChecks, exam, latest ?? session);
  }

  async submit(sessionId: string, request: SubmitRequest): Promise<SubmissionReceipt> {
    const { session, exam } = await requireSessionContext(this.sessions, this.packages, sessionId);
    const stage = request.stage ?? session.stage;
    assertCanSubmit(session, stage, request.final);
    const submittedAt = new Date();
    const iso = submittedAt.toISOString();
    const decidesStageTwo = startsStageOneGrading(session, stage, request.final);
    await this.grading.accept({ sessionId, exam, stage, isFinal: request.final, decidesStageTwo }, submittedAt);
    if (request.final) {
      await this.sessions.saveProgress(applyFinalSubmission(session, iso));
      this.grading.afterFinalSubmission(sessionId);
    }
    return { stage, final: request.final, submittedAt: iso, finishedAt: request.final ? iso : null };
  }
}
