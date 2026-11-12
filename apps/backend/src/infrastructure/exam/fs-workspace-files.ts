import { cp, mkdir, readdir, readFile, rename, rm, stat, writeFile } from 'node:fs/promises';
import { dirname, join, relative } from 'node:path';

import { Injectable } from '@nestjs/common';

import type { WorkspaceFiles } from '#domain/repository/exam/workspace-files.repository.js';

const SKIPPED_DIRECTORIES = new Set(['node_modules', 'dist', '.vite', 'coverage', '.git']);
const MAX_LISTED_FILES = 500;

@Injectable()
export class FsWorkspaceFiles implements WorkspaceFiles {
  async list(workspaceDir: string): Promise<string[]> {
    const entries = await readdir(workspaceDir, { recursive: true, withFileTypes: true });
    return entries
      .filter((entry) => entry.isFile())
      .map((entry) => relative(workspaceDir, join(entry.parentPath, entry.name)).split('\\').join('/'))
      .filter((path) => !path.split('/').some((segment) => SKIPPED_DIRECTORIES.has(segment)))
      .sort()
      .slice(0, MAX_LISTED_FILES);
  }

  async read(workspaceDir: string, path: string): Promise<string | null> {
    try {
      return await readFile(join(workspaceDir, path), 'utf8');
    } catch {
      return null;
    }
  }

  async write(workspaceDir: string, path: string, content: string): Promise<void> {
    const target = join(workspaceDir, path);
    await mkdir(dirname(target), { recursive: true });
    await writeFile(target, content, 'utf8');
  }

  async exists(workspaceDir: string, path: string): Promise<boolean> {
    try {
      await stat(join(workspaceDir, path));
      return true;
    } catch {
      return false;
    }
  }

  async remove(workspaceDir: string, path: string): Promise<void> {
    await rm(join(workspaceDir, path), { recursive: true, force: true });
  }

  async move(workspaceDir: string, from: string, to: string): Promise<void> {
    const target = join(workspaceDir, to);
    await mkdir(dirname(target), { recursive: true });
    await rename(join(workspaceDir, from), target);
  }

  async copy(workspaceDir: string, from: string, to: string): Promise<void> {
    const target = join(workspaceDir, to);
    await mkdir(dirname(target), { recursive: true });
    await cp(join(workspaceDir, from), target, { recursive: true, errorOnExist: true, force: false });
  }
}
