import { mkdir, readFile, rename, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

import { Injectable } from '@nestjs/common';

import type { ExamSession } from '#domain/entity/exam/exam-session.entity.js';
import type { ExamSessionRepository } from '#domain/repository/exam/exam-session.repository.js';

import { ExamRuntimeConfig } from './exam-runtime.config.js';

const SESSION_ID_PATTERN = /^[a-f0-9-]{36}$/;

@Injectable()
export class FsExamSessionRepository implements ExamSessionRepository {
  constructor(private readonly paths: ExamRuntimeConfig) {}

  async findById(id: string): Promise<ExamSession | null> {
    if (!SESSION_ID_PATTERN.test(id)) {
      return null;
    }
    try {
      return JSON.parse(await readFile(this.sessionFile(id), 'utf8')) as ExamSession;
    } catch {
      return null;
    }
  }

  async save(session: ExamSession): Promise<void> {
    await mkdir(this.sessionDir(session.id), { recursive: true });
    const target = this.sessionFile(session.id);
    const temporary = `${target}.tmp`;
    await writeFile(temporary, JSON.stringify(session, null, 2), 'utf8');
    await rename(temporary, target);
  }

  workspaceDir(id: string): string {
    return join(this.sessionDir(id), 'workspace');
  }

  async outputDir(id: string, label: string): Promise<string> {
    const dir = join(this.sessionDir(id), 'runs', label);
    await mkdir(dir, { recursive: true });
    return dir;
  }

  private sessionDir(id: string): string {
    return join(this.paths.dataDir, 'sessions', id);
  }

  private sessionFile(id: string): string {
    return join(this.sessionDir(id), 'session.json');
  }
}
