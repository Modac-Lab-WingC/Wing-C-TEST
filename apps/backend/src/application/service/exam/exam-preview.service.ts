import { Inject, Injectable } from '@nestjs/common';

import {
  EXAM_PACKAGE_REPOSITORY,
  type ExamPackageRepository,
} from '#domain/repository/exam/exam-package.repository.js';
import { EXAM_PREVIEW_RUNNER, type ExamPreviewRunner } from '#domain/repository/exam/exam-preview.repository.js';
import {
  EXAM_SESSION_REPOSITORY,
  type ExamSessionRepository,
} from '#domain/repository/exam/exam-session.repository.js';

import { requireSessionContext } from './session-access.js';

export interface PreviewView {
  readonly baseUrl: string;
  readonly defaultPath: string;
  readonly expiresAt: string;
}

@Injectable()
export class ExamPreviewService {
  constructor(
    @Inject(EXAM_PACKAGE_REPOSITORY) private readonly packages: ExamPackageRepository,
    @Inject(EXAM_SESSION_REPOSITORY) private readonly sessions: ExamSessionRepository,
    @Inject(EXAM_PREVIEW_RUNNER) private readonly runner: ExamPreviewRunner,
  ) {}

  async start(sessionId: string): Promise<PreviewView> {
    const { exam } = await requireSessionContext(this.sessions, this.packages, sessionId);
    const server = await this.runner.start(exam, this.sessions.workspaceDir(sessionId), sessionId);
    return { ...server, defaultPath: exam.previewPath };
  }

  async stop(sessionId: string): Promise<void> {
    await requireSessionContext(this.sessions, this.packages, sessionId);
    await this.runner.stop(sessionId);
  }
}
