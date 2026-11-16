import { randomUUID } from 'node:crypto';

import { Inject, Injectable } from '@nestjs/common';

import { ExamNotFoundError } from '#domain/entity/exam/exam-not-found.error.js';
import type { ExamSession } from '#domain/entity/exam/exam-session.entity.js';
import { assertExamReady } from '#domain/model/exam/exam-availability.js';
import {
  EXAM_PACKAGE_REPOSITORY,
  type ExamPackageRepository,
} from '#domain/repository/exam/exam-package.repository.js';
import { EXAM_RUNNER, type ExamRunner } from '#domain/repository/exam/exam-runner.repository.js';

import { toSessionView } from './exam-views.js';
import { nowIso, requireExam } from './session-access.js';
import { SessionAuthorizationService } from './session-authorization.service.js';
import { type SessionView, withSourceLayout } from './session-viewer.js';
import { SessionWorkspace } from './session-workspace.js';

export type StartedExamSessionView = SessionView & { readonly accessToken: string };

function newSession(examId: string, candidateId: string): ExamSession {
  return {
    id: randomUUID(),
    examId,
    candidateId,
    stage: 'stage1',
    startedAt: nowIso(),
    stageTwoStartedAt: null,
    materialRequests: [],
    questions: [],
    revealedUnits: [],
    submissions: [],
    lastCheck: null,
    finishedAt: null,
  };
}

@Injectable()
export class ExamStartService {
  constructor(
    @Inject(EXAM_PACKAGE_REPOSITORY) private readonly packages: ExamPackageRepository,
    @Inject(EXAM_RUNNER) private readonly runner: ExamRunner,
    private readonly workspace: SessionWorkspace,
    private readonly authorization: SessionAuthorizationService,
  ) {}

  async start(examId: string, candidateId: string): Promise<StartedExamSessionView> {
    const availability = await this.packages.availabilityOf(examId);
    if (availability === null) {
      throw new ExamNotFoundError(examId);
    }
    assertExamReady(availability);
    const exam = await requireExam(this.packages, examId);
    const session = newSession(exam.id, candidateId);
    const starter = await this.runner.starterFiles(exam);
    const accessToken = await this.authorization.register(session);
    await this.workspace.replaceAll(session.id, starter);
    const layout = await this.runner.sourceLayout(exam);
    return { ...withSourceLayout(toSessionView(session, exam), layout), accessToken };
  }
}
