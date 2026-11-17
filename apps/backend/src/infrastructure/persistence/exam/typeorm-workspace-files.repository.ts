import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';

import type { WorkspaceFile } from '#domain/entity/exam/workspace-file.entity.js';
import { isInside } from '#domain/model/exam/workspace-file-rules.js';
import type { WorkspaceFiles } from '#domain/repository/exam/workspace-files.repository.js';

import { ExamWorkspaceFileOrmEntity } from './exam-workspace-file.orm-entity.js';

const MAX_LISTED_FILES = 500;

function renamedRows(
  sessionId: string,
  rows: readonly ExamWorkspaceFileOrmEntity[],
  move: { from: string; to: string },
): Array<Pick<ExamWorkspaceFileOrmEntity, 'sessionId' | 'path' | 'content' | 'updatedAt'>> {
  const updatedAt = new Date();
  return rows.map((row) => ({
    sessionId,
    path: `${move.to}${row.path.slice(move.from.length)}`,
    content: row.content,
    updatedAt,
  }));
}

@Injectable()
export class TypeOrmWorkspaceFiles implements WorkspaceFiles {
  constructor(
    @InjectRepository(ExamWorkspaceFileOrmEntity) private readonly files: Repository<ExamWorkspaceFileOrmEntity>,
  ) {}

  async list(sessionId: string): Promise<string[]> {
    return (await this.paths(sessionId)).slice(0, MAX_LISTED_FILES);
  }

  async read(sessionId: string, path: string): Promise<string | null> {
    const row = await this.files.findOneBy({ sessionId, path });
    return row === null ? null : row.content.toString('utf8');
  }

  async write(sessionId: string, path: string, content: string): Promise<void> {
    await this.files.upsert({ sessionId, path, content: Buffer.from(content, 'utf8'), updatedAt: new Date() }, [
      'sessionId',
      'path',
    ]);
  }

  async exists(sessionId: string, path: string): Promise<boolean> {
    return (await this.paths(sessionId)).some((item) => isInside(item, path));
  }

  async remove(sessionId: string, path: string): Promise<void> {
    const targets = (await this.paths(sessionId)).filter((item) => isInside(item, path));
    if (targets.length > 0) {
      await this.files.delete({ sessionId, path: In(targets) });
    }
  }

  async move(sessionId: string, from: string, to: string): Promise<void> {
    const rows = await this.rowsInside(sessionId, from);
    await this.files.manager.transaction(async (manager) => {
      await manager.delete(ExamWorkspaceFileOrmEntity, { sessionId, path: In(rows.map((row) => row.path)) });
      await manager.insert(ExamWorkspaceFileOrmEntity, renamedRows(sessionId, rows, { from, to }));
    });
  }

  async copy(sessionId: string, from: string, to: string): Promise<void> {
    const rows = await this.rowsInside(sessionId, from);
    await this.files.insert(renamedRows(sessionId, rows, { from, to }));
  }

  async snapshot(sessionId: string): Promise<WorkspaceFile[]> {
    const rows = await this.files.find({ where: { sessionId }, order: { path: 'ASC' } });
    return rows.map((row) => ({ path: row.path, content: row.content }));
  }

  async replaceAll(sessionId: string, files: readonly WorkspaceFile[]): Promise<void> {
    const updatedAt = new Date();
    await this.files.manager.transaction(async (manager) => {
      await manager.delete(ExamWorkspaceFileOrmEntity, { sessionId });
      if (files.length > 0) {
        await manager.insert(
          ExamWorkspaceFileOrmEntity,
          files.map((file) => ({ sessionId, path: file.path, content: Buffer.from(file.content), updatedAt })),
        );
      }
    });
  }

  private async paths(sessionId: string): Promise<string[]> {
    const rows = await this.files.find({ where: { sessionId }, select: { path: true }, order: { path: 'ASC' } });
    return rows.map((row) => row.path);
  }

  private async rowsInside(sessionId: string, folder: string): Promise<ExamWorkspaceFileOrmEntity[]> {
    const paths = (await this.paths(sessionId)).filter((item) => isInside(item, folder));
    return paths.length === 0 ? [] : this.files.findBy({ sessionId, path: In(paths) });
  }
}
