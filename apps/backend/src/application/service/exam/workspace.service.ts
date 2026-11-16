import { Inject, Injectable } from '@nestjs/common';

import { ExamRuleViolationError } from '#domain/entity/exam/exam-rule-violation.error.js';
import {
  isEditableWorkspacePath,
  isHiddenWorkspacePath,
  isSafeRelativePath,
} from '#domain/model/exam/workspace-file-rules.js';
import {
  EXAM_PACKAGE_REPOSITORY,
  type ExamPackageRepository,
} from '#domain/repository/exam/exam-package.repository.js';
import { EXAM_RUNNER, type ExamRunner } from '#domain/repository/exam/exam-runner.repository.js';
import {
  EXAM_SESSION_REPOSITORY,
  type ExamSessionRepository,
} from '#domain/repository/exam/exam-session.repository.js';
import { isSessionFinished } from '#domain/model/exam/session-rules.js';
import { describeEditableArea, type SourceLayout } from '#domain/model/exam/source-layout.js';

import { requireSessionContext } from './session-access.js';
import { SessionWorkspace } from './session-workspace.js';

const MAX_FILE_BYTES = 200_000;

export interface WorkspaceFileEntry {
  readonly path: string;
  readonly editable: boolean;
}

@Injectable()
export class WorkspaceService {
  constructor(
    @Inject(EXAM_PACKAGE_REPOSITORY) private readonly packages: ExamPackageRepository,
    @Inject(EXAM_SESSION_REPOSITORY) private readonly sessions: ExamSessionRepository,
    private readonly files: SessionWorkspace,
    @Inject(EXAM_RUNNER) private readonly runner: ExamRunner,
  ) {}

  async list(sessionId: string): Promise<WorkspaceFileEntry[]> {
    const workspace = await this.workspace(sessionId);
    const paths = await this.files.list(sessionId);
    return paths
      .filter((path) => !isHiddenWorkspacePath(path))
      .map((path) => ({ path, editable: isEditableWorkspacePath(path, workspace.lockedFiles, workspace.layout) }));
  }

  async read(sessionId: string, path: string): Promise<{ path: string; content: string; editable: boolean }> {
    if (!isSafeRelativePath(path) || isHiddenWorkspacePath(path)) {
      throw new ExamRuleViolationError('열 수 없는 파일입니다.');
    }
    const workspace = await this.workspace(sessionId);
    const content = await this.files.read(sessionId, path);
    if (content === null) {
      throw new ExamRuleViolationError(`파일이 없습니다: ${path}`);
    }
    return { path, content, editable: isEditableWorkspacePath(path, workspace.lockedFiles, workspace.layout) };
  }

  async write(sessionId: string, path: string, content: string): Promise<void> {
    const workspace = await this.workspace(sessionId);
    if (workspace.finished) {
      throw new ExamRuleViolationError('최종 제출을 마쳐 더 이상 바꿀 수 없습니다.');
    }
    if (!isEditableWorkspacePath(path, workspace.lockedFiles, workspace.layout)) {
      throw new ExamRuleViolationError(
        `수정할 수 없는 파일입니다: ${path} (${describeEditableArea(workspace.layout)}, 잠긴 파일 제외)`,
      );
    }
    if (Buffer.byteLength(content, 'utf8') > MAX_FILE_BYTES) {
      throw new ExamRuleViolationError('파일이 너무 큽니다.');
    }
    await this.files.write(sessionId, path, content);
  }

  private async workspace(
    sessionId: string,
  ): Promise<{ lockedFiles: readonly string[]; finished: boolean; layout: SourceLayout }> {
    const { session, exam } = await requireSessionContext(this.sessions, this.packages, sessionId);
    return {
      lockedFiles: exam.lockedFiles,
      layout: await this.runner.sourceLayout(exam),
      finished: isSessionFinished(session),
    };
  }
}
