import { randomUUID } from 'node:crypto';

import { Inject, Injectable } from '@nestjs/common';

import type { ExamSession } from '#domain/entity/exam/exam-session.entity.js';
import {
  EXAM_PACKAGE_REPOSITORY,
  type ExamPackageRepository,
} from '#domain/repository/exam/exam-package.repository.js';
import { EXAM_RECORD_REPOSITORY, type ExamRecordRepository } from '#domain/repository/exam/exam-record.repository.js';
import { EXAM_RUNNER, type ExamRunner } from '#domain/repository/exam/exam-runner.repository.js';
import {
  EXAM_SESSION_REPOSITORY,
  type ExamSessionRepository,
} from '#domain/repository/exam/exam-session.repository.js';

import { toSessionView, type ExamSessionView } from './exam-views.js';
import { nowIso, requireExam, requireSessionContext } from './session-access.js';

export interface ExamSummary {
  readonly id: string;
  readonly title: string;
  readonly timeLimitMin: number;
}

@Injectable()
export class ExamService {
  constructor(
    @Inject(EXAM_PACKAGE_REPOSITORY) private readonly packages: ExamPackageRepository,
    @Inject(EXAM_SESSION_REPOSITORY) private readonly sessions: ExamSessionRepository,
    @Inject(EXAM_RUNNER) private readonly runner: ExamRunner,
    @Inject(EXAM_RECORD_REPOSITORY) private readonly records: ExamRecordRepository,
  ) {}

  async list(): Promise<ExamSummary[]> {
    const exams = await this.packages.list();
    return exams.map((exam) => ({ id: exam.id, title: exam.title, timeLimitMin: exam.stageOne.timeLimitMin }));
  }

  async start(examId: string, candidateId: string): Promise<ExamSessionView> {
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
      assistantLog: [],
      submissions: [],
    };
    await this.runner.prepareWorkspace(exam, this.sessions.workspaceDir(session.id));
    await this.sessions.save(session);
    await this.records.saveSessionIndex({
      sessionId: session.id,
      examId: exam.id,
      candidateId,
      startedAt: new Date(session.startedAt),
    });
    return toSessionView(session, exam);
  }

  async latest(examId: string, candidateId: string): Promise<ExamSessionView | null> {
    const exam = await requireExam(this.packages, examId);
    const sessionId = await this.records.findLatestSessionId(exam.id, candidateId);
    if (sessionId === null) {
      return null;
    }
    const session = await this.sessions.findById(sessionId);
    return session === null ? null : toSessionView(session, exam);
  }

  async view(sessionId: string): Promise<ExamSessionView> {
    const { session, exam } = await requireSessionContext(this.sessions, this.packages, sessionId);
    return toSessionView(session, exam);
  }
}
