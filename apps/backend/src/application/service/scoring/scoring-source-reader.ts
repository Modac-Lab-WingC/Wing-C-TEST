import { Inject, Injectable, Logger } from '@nestjs/common';

import type { ExamPackage } from '#domain/entity/exam/exam-package.entity.js';
import type { SubmittedFile } from '#domain/entity/exam/exam-record.entity.js';
import type { WorkspaceFile } from '#domain/entity/exam/workspace-file.entity.js';
import { DEFAULT_SOURCE_LAYOUT, type SourceLayout } from '#domain/model/exam/source-layout.js';
import { isEditableWorkspacePath } from '#domain/model/exam/workspace-file-rules.js';
import { type ChangedFile, diffSourceFiles } from '#domain/model/scoring/changed-files.js';
import { EXAM_RUNNER, type ExamRunner } from '#domain/repository/exam/exam-runner.repository.js';
import { WORKSPACE_FILES, type WorkspaceFiles } from '#domain/repository/exam/workspace-files.repository.js';

function toSourceFiles(
  files: readonly WorkspaceFile[],
  lockedFiles: readonly string[],
  layout: SourceLayout,
): SubmittedFile[] {
  const decoder = new TextDecoder();
  return files
    .filter((file) => isEditableWorkspacePath(file.path, lockedFiles, layout))
    .map((file) => ({ path: file.path, content: decoder.decode(file.content) }));
}

function reasonOf(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

@Injectable()
export class ScoringSourceReader {
  private readonly logger = new Logger(ScoringSourceReader.name);

  constructor(
    @Inject(WORKSPACE_FILES) private readonly files: WorkspaceFiles,
    @Inject(EXAM_RUNNER) private readonly runner: ExamRunner,
  ) {}

  async changedFiles(sessionId: string, exam: ExamPackage): Promise<ChangedFile[]> {
    const layout = await this.layoutOf(exam);
    const final = toSourceFiles(await this.files.snapshot(sessionId), exam.lockedFiles, layout);
    if (final.length === 0) {
      return [];
    }
    const starter = await this.starterFiles(exam, layout);
    return starter === null ? [] : diffSourceFiles(starter, final);
  }

  private async layoutOf(exam: ExamPackage): Promise<SourceLayout> {
    try {
      return await this.runner.sourceLayout(exam);
    } catch (error) {
      this.logger.warn(`시작 코드 구조를 읽지 못해 src/ 기준으로 비교합니다: ${reasonOf(error)}`);
      return DEFAULT_SOURCE_LAYOUT;
    }
  }

  private async starterFiles(exam: ExamPackage, layout: SourceLayout): Promise<SubmittedFile[] | null> {
    try {
      return toSourceFiles(await this.runner.starterFiles(exam), exam.lockedFiles, layout);
    } catch (error) {
      this.logger.warn(`시작 코드를 읽지 못해 변경 파일 비교를 건너뜁니다: ${reasonOf(error)}`);
      return null;
    }
  }
}
