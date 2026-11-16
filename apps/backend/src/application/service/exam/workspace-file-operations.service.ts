import { Inject, Injectable } from '@nestjs/common';

import { ExamRuleViolationError } from '#domain/entity/exam/exam-rule-violation.error.js';
import { WorkspacePathTakenError } from '#domain/entity/exam/workspace-path-taken.error.js';
import {
  collidesWithExisting,
  isInside,
  isMutableWorkspacePath,
  isReadableSourcePath,
} from '#domain/model/exam/workspace-file-rules.js';
import {
  EXAM_PACKAGE_REPOSITORY,
  type ExamPackageRepository,
} from '#domain/repository/exam/exam-package.repository.js';
import {
  EXAM_SESSION_REPOSITORY,
  type ExamSessionRepository,
} from '#domain/repository/exam/exam-session.repository.js';
import { EXAM_RUNNER, type ExamRunner } from '#domain/repository/exam/exam-runner.repository.js';
import { assertSessionOpen } from '#domain/model/exam/session-rules.js';
import { describeEditableArea, type SourceLayout } from '#domain/model/exam/source-layout.js';

import { requireSessionContext } from './session-access.js';
import { SessionWorkspace } from './session-workspace.js';

interface Workspace {
  readonly sessionId: string;
  readonly lockedFiles: readonly string[];
  readonly layout: SourceLayout;
}

@Injectable()
export class WorkspaceFileOperationsService {
  constructor(
    @Inject(EXAM_PACKAGE_REPOSITORY) private readonly packages: ExamPackageRepository,
    @Inject(EXAM_SESSION_REPOSITORY) private readonly sessions: ExamSessionRepository,
    private readonly files: SessionWorkspace,
    @Inject(EXAM_RUNNER) private readonly runner: ExamRunner,
  ) {}

  async reset(sessionId: string): Promise<void> {
    const { session, exam } = await requireSessionContext(this.sessions, this.packages, sessionId);
    assertSessionOpen(session);
    await this.files.replaceAll(sessionId, await this.runner.starterFiles(exam));
  }

  async create(sessionId: string, path: string): Promise<void> {
    const workspace = await this.workspace(sessionId);
    this.requireMutable(workspace, path);
    if (collidesWithExisting(await this.files.list(workspace.sessionId), path)) {
      throw new WorkspacePathTakenError(path);
    }
    await this.files.write(workspace.sessionId, path, '');
  }

  async remove(sessionId: string, path: string): Promise<void> {
    const workspace = await this.workspace(sessionId);
    this.requireMutable(workspace, path);
    await this.requireExisting(workspace, path);
    await this.files.remove(workspace.sessionId, path);
  }

  async move(sessionId: string, from: string, to: string): Promise<void> {
    const workspace = await this.workspace(sessionId);
    this.requireMutable(workspace, from);
    await this.requireExisting(workspace, from);
    await this.requireFreeTarget(workspace, from, to);
    await this.files.move(workspace.sessionId, from, to);
  }

  async copy(sessionId: string, from: string, to: string): Promise<void> {
    const workspace = await this.workspace(sessionId);
    if (!isReadableSourcePath(from, workspace.layout)) {
      throw new ExamRuleViolationError(`복사할 수 없는 경로입니다: ${from}`);
    }
    await this.requireExisting(workspace, from);
    await this.requireFreeTarget(workspace, from, to);
    await this.files.copy(workspace.sessionId, from, to);
  }

  private requireMutable(workspace: Workspace, path: string): void {
    if (!isMutableWorkspacePath(path, workspace.lockedFiles, workspace.layout)) {
      throw new ExamRuleViolationError(
        `바꿀 수 없는 경로입니다: ${path} (${describeEditableArea(workspace.layout)}, 잠긴 파일 제외)`,
      );
    }
  }

  private async requireExisting(workspace: Workspace, path: string): Promise<void> {
    if (!(await this.files.exists(workspace.sessionId, path))) {
      throw new ExamRuleViolationError(`없는 경로입니다: ${path}`);
    }
  }

  private async requireFreeTarget(workspace: Workspace, from: string, to: string): Promise<void> {
    this.requireMutable(workspace, to);
    if (isInside(to, from)) {
      throw new ExamRuleViolationError('폴더를 자기 안으로 옮기거나 복사할 수 없습니다.');
    }
    if (await this.files.exists(workspace.sessionId, to)) {
      throw new ExamRuleViolationError(`이미 있는 경로입니다: ${to}`);
    }
  }

  private async workspace(sessionId: string): Promise<Workspace> {
    const { session, exam } = await requireSessionContext(this.sessions, this.packages, sessionId);
    assertSessionOpen(session);
    return { sessionId, lockedFiles: exam.lockedFiles, layout: await this.runner.sourceLayout(exam) };
  }
}
