import { Inject, Injectable, Logger } from '@nestjs/common';

import type { WorkspaceFile } from '#domain/entity/exam/workspace-file.entity.js';
import { EXAM_PREVIEW_RUNNER, type ExamPreviewRunner } from '#domain/repository/exam/exam-preview.repository.js';
import { WORKSPACE_FILES, type WorkspaceFiles } from '#domain/repository/exam/workspace-files.repository.js';

@Injectable()
export class SessionWorkspace {
  private readonly logger = new Logger(SessionWorkspace.name);

  constructor(
    @Inject(WORKSPACE_FILES) private readonly files: WorkspaceFiles,
    @Inject(EXAM_PREVIEW_RUNNER) private readonly preview: ExamPreviewRunner,
  ) {}

  list(sessionId: string): Promise<string[]> {
    return this.files.list(sessionId);
  }

  read(sessionId: string, path: string): Promise<string | null> {
    return this.files.read(sessionId, path);
  }

  exists(sessionId: string, path: string): Promise<boolean> {
    return this.files.exists(sessionId, path);
  }

  snapshot(sessionId: string): Promise<WorkspaceFile[]> {
    return this.files.snapshot(sessionId);
  }

  async write(sessionId: string, path: string, content: string): Promise<void> {
    await this.files.write(sessionId, path, content);
    await this.refreshPreview(sessionId);
  }

  async remove(sessionId: string, path: string): Promise<void> {
    await this.files.remove(sessionId, path);
    await this.refreshPreview(sessionId);
  }

  async move(sessionId: string, from: string, to: string): Promise<void> {
    await this.files.move(sessionId, from, to);
    await this.refreshPreview(sessionId);
  }

  async copy(sessionId: string, from: string, to: string): Promise<void> {
    await this.files.copy(sessionId, from, to);
    await this.refreshPreview(sessionId);
  }

  async replaceAll(sessionId: string, files: readonly WorkspaceFile[]): Promise<void> {
    await this.files.replaceAll(sessionId, files);
    await this.refreshPreview(sessionId);
  }

  private async refreshPreview(sessionId: string): Promise<void> {
    if (!this.preview.isRunning(sessionId)) {
      return;
    }
    try {
      await this.preview.sync(sessionId, await this.files.snapshot(sessionId));
    } catch (error) {
      this.logger.warn(`미리보기 반영 실패: ${error instanceof Error ? error.message : String(error)}`);
    }
  }
}
