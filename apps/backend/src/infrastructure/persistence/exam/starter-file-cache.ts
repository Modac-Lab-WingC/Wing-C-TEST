import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import type { WorkspaceFile } from '#domain/entity/exam/workspace-file.entity.js';

import { ExamStarterFileOrmEntity } from './exam-starter-file.orm-entity.js';

@Injectable()
export class StarterFileCache {
  constructor(
    @InjectRepository(ExamStarterFileOrmEntity) private readonly files: Repository<ExamStarterFileOrmEntity>,
  ) {}

  async find(image: string): Promise<WorkspaceFile[]> {
    const rows = await this.files.find({ where: { image }, order: { path: 'ASC' } });
    return rows.map((row) => ({ path: row.path, content: row.content }));
  }

  async save(image: string, files: readonly WorkspaceFile[]): Promise<void> {
    await this.files.manager.transaction(async (manager) => {
      await manager.delete(ExamStarterFileOrmEntity, { image });
      await manager.insert(
        ExamStarterFileOrmEntity,
        files.map((file) => ({ image, path: file.path, content: Buffer.from(file.content) })),
      );
    });
  }
}
