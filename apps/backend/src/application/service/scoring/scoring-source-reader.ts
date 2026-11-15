import { Inject, Injectable } from '@nestjs/common';

import type { ExamPackage } from '#domain/entity/exam/exam-package.entity.js';
import type { SubmittedFile } from '#domain/entity/exam/exam-record.entity.js';
import type { WorkspaceFile } from '#domain/entity/exam/workspace-file.entity.js';
import { isEditableWorkspacePath } from '#domain/model/exam/workspace-file-rules.js';
import { type ChangedFile, diffSourceFiles } from '#domain/model/scoring/changed-files.js';
import { EXAM_RUNNER, type ExamRunner } from '#domain/repository/exam/exam-runner.repository.js';
import { WORKSPACE_FILES, type WorkspaceFiles } from '#domain/repository/exam/workspace-files.repository.js';

function toSourceFiles(files: readonly WorkspaceFile[], lockedFiles: readonly string[]): SubmittedFile[] {
  const decoder = new TextDecoder();
  return files
    .filter((file) => isEditableWorkspacePath(file.path, lockedFiles))
    .map((file) => ({ path: file.path, content: decoder.decode(file.content) }));
}

@Injectable()
export class ScoringSourceReader {
  constructor(
    @Inject(WORKSPACE_FILES) private readonly files: WorkspaceFiles,
    @Inject(EXAM_RUNNER) private readonly runner: ExamRunner,
  ) {}

  async changedFiles(sessionId: string, exam: ExamPackage): Promise<ChangedFile[]> {
    const final = toSourceFiles(await this.files.snapshot(sessionId), exam.lockedFiles);
    if (final.length === 0) {
      return [];
    }
    const starter = toSourceFiles(await this.runner.starterFiles(exam), exam.lockedFiles);
    return diffSourceFiles(starter, final);
  }
}
