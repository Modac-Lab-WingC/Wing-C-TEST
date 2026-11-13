import { randomUUID } from 'node:crypto';

import { Inject, Injectable } from '@nestjs/common';

import type { ExamCatalogEntry } from '#domain/entity/exam/exam-catalog.entity.js';
import { ExamNotFoundError } from '#domain/entity/exam/exam-not-found.error.js';
import type { ExamSession } from '#domain/entity/exam/exam-session.entity.js';
import { assertExamReady } from '#domain/model/exam/exam-availability.js';
import { parseProblemDocument, publicReadme } from '#domain/model/exam/problem-document.js';
import {
  EXAM_PACKAGE_REPOSITORY,
  type ExamPackageRepository,
} from '#domain/repository/exam/exam-package.repository.js';
import { EXAM_RUNNER, type ExamRunner } from '#domain/repository/exam/exam-runner.repository.js';
import {
  EXAM_SESSION_REPOSITORY,
  type ExamSessionRepository,
} from '#domain/repository/exam/exam-session.repository.js';

import { toSessionView, type ExamSessionView } from './exam-views.js';
import { nowIso, requireExam, requireSessionContext } from './session-access.js';
import { SessionWorkspace } from './session-workspace.js';

@Injectable()
export class ExamService {
  constructor(
    @Inject(EXAM_PACKAGE_REPOSITORY) private readonly packages: ExamPackageRepository,
    @Inject(EXAM_SESSION_REPOSITORY) private readonly sessions: ExamSessionRepository,
    @Inject(EXAM_RUNNER) private readonly runner: ExamRunner,
    private readonly workspace: SessionWorkspace,
  ) {}

  list(): Promise<ExamCatalogEntry[]> {
    return this.packages.list();
  }

  async readme(examId: string): Promise<string> {
    const readme = await this.packages.readmeOf(examId);
    if (readme === null) {
      throw new ExamNotFoundError(examId);
    }
    return publicReadme(parseProblemDocument(readme.markdown, readme.discoverableSections));
  }

  async start(examId: string, candidateId: string): Promise<ExamSessionView> {
    const availability = await this.packages.availabilityOf(examId);
    if (availability === null) {
      throw new ExamNotFoundError(examId);
    }
    assertExamReady(availability);
    const exam = await requireExam(this.packages, examId);
    const session: ExamSession = {
      id: randomUUID(),
      examId: exam.id,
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
    const starter = await this.runner.starterFiles(exam);
    await this.sessions.create(session);
    await this.workspace.replaceAll(session.id, starter);
    return toSessionView(session, exam);
  }

  async latest(examId: string, candidateId: string): Promise<ExamSessionView | null> {
    const exam = await requireExam(this.packages, examId);
    const session = await this.sessions.findLatest(exam.id, candidateId);
    return session === null ? null : toSessionView(session, exam);
  }

  async view(sessionId: string): Promise<ExamSessionView> {
    const { session, exam } = await requireSessionContext(this.sessions, this.packages, sessionId);
    return toSessionView(session, exam);
  }
}
