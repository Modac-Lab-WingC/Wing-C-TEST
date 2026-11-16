import { Inject, Injectable, Logger } from '@nestjs/common';

import type { ExamPackage } from '#domain/entity/exam/exam-package.entity.js';
import type { SubmittedFile } from '#domain/entity/exam/exam-record.entity.js';
import type { WorkspaceFile } from '#domain/entity/exam/workspace-file.entity.js';
import { DEFAULT_SOURCE_LAYOUT, isInSourceLayout, type SourceLayout } from '#domain/model/exam/source-layout.js';
import { isHiddenWorkspacePath } from '#domain/model/exam/workspace-file-rules.js';
import { summarizeWorkspaceChanges, type WorkspaceChangeSummary } from '#domain/model/exam/workspace-change-summary.js';
import { EXAM_RUNNER, type ExamRunner } from '#domain/repository/exam/exam-runner.repository.js';
import { WORKSPACE_FILES, type WorkspaceFiles } from '#domain/repository/exam/workspace-files.repository.js';

const TEST_FILE_PATTERN = /\.(test|spec)\.[cm]?[jt]sx?$/;

export interface ReflectionWorkspace {
  readonly code: readonly SubmittedFile[];
  readonly changes: WorkspaceChangeSummary | null;
}

function byReadingOrder(left: SubmittedFile, right: SubmittedFile): number {
  const testOrder = Number(TEST_FILE_PATTERN.test(left.path)) - Number(TEST_FILE_PATTERN.test(right.path));
  return testOrder === 0 ? left.path.localeCompare(right.path) : testOrder;
}

function toCandidateFiles(files: readonly WorkspaceFile[], exam: ExamPackage, layout: SourceLayout): SubmittedFile[] {
  const decoder = new TextDecoder();
  const locked = new Set(exam.lockedFiles);
  return files
    .filter(
      (file) => isInSourceLayout(layout, file.path) && !isHiddenWorkspacePath(file.path) && !locked.has(file.path),
    )
    .map((file) => ({ path: file.path, content: decoder.decode(file.content) }))
    .sort(byReadingOrder);
}

@Injectable()
export class ReflectionWorkspaceReader {
  private readonly logger = new Logger(ReflectionWorkspaceReader.name);

  constructor(
    @Inject(WORKSPACE_FILES) private readonly files: WorkspaceFiles,
    @Inject(EXAM_RUNNER) private readonly runner: ExamRunner,
  ) {}

  async read(sessionId: string, exam: ExamPackage): Promise<ReflectionWorkspace> {
    const layout = await this.layoutOf(exam);
    const code = toCandidateFiles(await this.files.snapshot(sessionId), exam, layout);
    const starter = await this.starterFiles(exam, layout);
    return { code, changes: starter === null ? null : summarizeWorkspaceChanges(starter, code) };
  }

  private async layoutOf(exam: ExamPackage): Promise<SourceLayout> {
    try {
      return await this.runner.sourceLayout(exam);
    } catch (error) {
      this.logger.warn(
        `시작 코드 구조를 읽지 못해 src/ 기준으로 읽습니다: ${error instanceof Error ? error.message : String(error)}`,
      );
      return DEFAULT_SOURCE_LAYOUT;
    }
  }

  private async starterFiles(exam: ExamPackage, layout: SourceLayout): Promise<SubmittedFile[] | null> {
    try {
      return toCandidateFiles(await this.runner.starterFiles(exam), exam, layout);
    } catch (error) {
      this.logger.warn(
        `시작 코드를 읽지 못해 변경 요약을 건너뜁니다: ${error instanceof Error ? error.message : String(error)}`,
      );
      return null;
    }
  }
}
