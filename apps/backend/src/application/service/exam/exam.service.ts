import { Inject, Injectable } from '@nestjs/common';

import type { ExamCatalogEntry } from '#domain/entity/exam/exam-catalog.entity.js';
import { ExamNotFoundError } from '#domain/entity/exam/exam-not-found.error.js';
import { parseProblemDocument, publicReadme } from '#domain/model/exam/problem-document.js';
import {
  EXAM_PACKAGE_REPOSITORY,
  type ExamPackageRepository,
} from '#domain/repository/exam/exam-package.repository.js';
import {
  EXAM_SESSION_REPOSITORY,
  type ExamSessionRepository,
} from '#domain/repository/exam/exam-session.repository.js';

import { requireExam, requireSessionContext } from './session-access.js';
import { SessionAuthorizationService } from './session-authorization.service.js';
import { SessionViewer, type SessionView } from './session-viewer.js';

@Injectable()
export class ExamService {
  constructor(
    @Inject(EXAM_PACKAGE_REPOSITORY) private readonly packages: ExamPackageRepository,
    @Inject(EXAM_SESSION_REPOSITORY) private readonly sessions: ExamSessionRepository,
    private readonly authorization: SessionAuthorizationService,
    private readonly viewer: SessionViewer,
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

  async latest(examId: string, candidateId: string, presentedToken: string | null): Promise<SessionView | null> {
    const exam = await requireExam(this.packages, examId);
    const sessionId = await this.authorization.findOwnSessionId(exam.id, candidateId, presentedToken);
    const session = sessionId === null ? null : await this.sessions.findById(sessionId);
    return session === null ? null : this.viewer.view(session, exam);
  }

  async view(sessionId: string): Promise<SessionView> {
    const { session, exam } = await requireSessionContext(this.sessions, this.packages, sessionId);
    return this.viewer.view(session, exam);
  }
}
