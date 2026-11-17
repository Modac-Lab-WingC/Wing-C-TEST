import { Inject, Injectable } from '@nestjs/common';

import { jarRunCommand } from '#domain/model/exam/terminal-commands.js';
import { assertPreviewAvailable } from '#domain/model/exam/workspace-profile.js';
import {
  EXAM_PACKAGE_REPOSITORY,
  type ExamPackageRepository,
} from '#domain/repository/exam/exam-package.repository.js';
import {
  EXAM_PREVIEW_RUNNER,
  type ExamPreviewRunner,
  type PreviewRequest,
  type PreviewResponse,
} from '#domain/repository/exam/exam-preview.repository.js';
import {
  EXAM_SESSION_REPOSITORY,
  type ExamSessionRepository,
} from '#domain/repository/exam/exam-session.repository.js';

import { requireSessionContext } from './session-access.js';
import { SessionWorkspace } from './session-workspace.js';

export interface PreviewView {
  readonly baseUrl: string;
  readonly defaultPath: string;
  readonly expiresAt: string;
  readonly api: boolean;
}

@Injectable()
export class ExamPreviewService {
  constructor(
    @Inject(EXAM_PACKAGE_REPOSITORY) private readonly packages: ExamPackageRepository,
    @Inject(EXAM_SESSION_REPOSITORY) private readonly sessions: ExamSessionRepository,
    @Inject(EXAM_PREVIEW_RUNNER) private readonly runner: ExamPreviewRunner,
    private readonly workspace: SessionWorkspace,
  ) {}

  async start(sessionId: string): Promise<PreviewView> {
    const { exam } = await requireSessionContext(this.sessions, this.packages, sessionId);
    assertPreviewAvailable(exam.workspace);
    const server = await this.runner.start(exam, await this.workspace.snapshot(sessionId), sessionId);
    return { ...server, defaultPath: exam.previewPath };
  }

  async request(sessionId: string, request: PreviewRequest): Promise<PreviewResponse> {
    const { exam } = await requireSessionContext(this.sessions, this.packages, sessionId);
    assertPreviewAvailable(exam.workspace);
    return this.runner.request(sessionId, request);
  }

  async jarRun(sessionId: string): Promise<string | null> {
    const [settings, build] = await Promise.all([
      this.workspace.read(sessionId, 'settings.gradle'),
      this.workspace.read(sessionId, 'build.gradle'),
    ]);
    return jarRunCommand(settings, build);
  }

  async stop(sessionId: string): Promise<void> {
    const { exam } = await requireSessionContext(this.sessions, this.packages, sessionId);
    assertPreviewAvailable(exam.workspace);
    await this.runner.stop(sessionId);
  }
}
