import { Inject, Injectable } from '@nestjs/common';

import { ExamRuleViolationError } from '#domain/entity/exam/exam-rule-violation.error.js';
import { isInside, isMutableWorkspacePath, isReadableSourcePath } from '#domain/model/exam/workspace-file-rules.js';
import {
  EXAM_PACKAGE_REPOSITORY,
  type ExamPackageRepository,
} from '#domain/repository/exam/exam-package.repository.js';
import {
  EXAM_SESSION_REPOSITORY,
  type ExamSessionRepository,
} from '#domain/repository/exam/exam-session.repository.js';
import { EXAM_RUNNER, type ExamRunner } from '#domain/repository/exam/exam-runner.repository.js';
import { WORKSPACE_FILES, type WorkspaceFiles } from '#domain/repository/exam/workspace-files.repository.js';
import { assertSessionOpen } from '#domain/model/exam/session-rules.js';

import { requireSessionContext } from './session-access.js';

interface Workspace {
  readonly dir: string;
  readonly lockedFiles: readonly string[];
}

@Injectable()
export class WorkspaceFileOperationsService {
  constructor(
    @Inject(EXAM_PACKAGE_REPOSITORY) private readonly packages: ExamPackageRepository,
    @Inject(EXAM_SESSION_REPOSITORY) private readonly sessions: ExamSessionRepository,
    @Inject(WORKSPACE_FILES) private readonly files: WorkspaceFiles,
    @Inject(EXAM_RUNNER) private readonly runner: ExamRunner,
  ) {}

  async reset(sessionId: string): Promise<void> {
    const { session, exam } = await requireSessionContext(this.sessions, this.packages, sessionId);
    assertSessionOpen(session);
    const dir = this.sessions.workspaceDir(sessionId);
    await this.files.remove(dir, 'src');
    await this.runner.prepareWorkspace(exam, dir);
  }

  async remove(sessionId: string, path: string): Promise<void> {
    const workspace = await this.workspace(sessionId);
    this.requireMutable(workspace, path);
    await this.requireExisting(workspace, path);
    await this.files.remove(workspace.dir, path);
  }

  async move(sessionId: string, from: string, to: string): Promise<void> {
    const workspace = await this.workspace(sessionId);
    this.requireMutable(workspace, from);
    await this.requireExisting(workspace, from);
    await this.requireFreeTarget(workspace, from, to);
    await this.files.move(workspace.dir, from, to);
  }

  async copy(sessionId: string, from: string, to: string): Promise<void> {
    const workspace = await this.workspace(sessionId);
    if (!isReadableSourcePath(from)) {
      throw new ExamRuleViolationError(`복사할 수 없는 경로입니다: ${from}`);
    }
    await this.requireExisting(workspace, from);
    await this.requireFreeTarget(workspace, from, to);
    await this.files.copy(workspace.dir, from, to);
  }

  private requireMutable(workspace: Workspace, path: string): void {
    if (!isMutableWorkspacePath(path, workspace.lockedFiles)) {
      throw new ExamRuleViolationError(`바꿀 수 없는 경로입니다: ${path} (src/ 아래, 잠긴 파일 제외)`);
    }
  }

  private async requireExisting(workspace: Workspace, path: string): Promise<void> {
    if (!(await this.files.exists(workspace.dir, path))) {
      throw new ExamRuleViolationError(`없는 경로입니다: ${path}`);
    }
  }

  private async requireFreeTarget(workspace: Workspace, from: string, to: string): Promise<void> {
    this.requireMutable(workspace, to);
    if (isInside(to, from)) {
      throw new ExamRuleViolationError('폴더를 자기 안으로 옮기거나 복사할 수 없습니다.');
    }
    if (await this.files.exists(workspace.dir, to)) {
      throw new ExamRuleViolationError(`이미 있는 경로입니다: ${to}`);
    }
  }

  private async workspace(sessionId: string): Promise<Workspace> {
    const { session, exam } = await requireSessionContext(this.sessions, this.packages, sessionId);
    assertSessionOpen(session);
    return { dir: this.sessions.workspaceDir(sessionId), lockedFiles: exam.lockedFiles };
  }
}
