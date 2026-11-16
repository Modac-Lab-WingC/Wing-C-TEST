import { readFile, stat } from 'node:fs/promises';
import { isAbsolute, join, normalize } from 'node:path';

import { Injectable, Logger } from '@nestjs/common';

import { ExamRuntimeConfig } from './exam-runtime.config.js';
import { parseSha256Sums, pathExists, sha256Of } from './file-digests.js';

const REQUIRED_ROLES = ['candidate', 'grader'] as const;
const DONE_MARKER = '.done';

interface ExpectedFile {
  readonly hash: string;
  readonly name: string;
}

function isSafeName(name: string): boolean {
  const normalized = normalize(name);
  return !isAbsolute(normalized) && !normalized.startsWith('..');
}

async function readSums(roleDir: string): Promise<ExpectedFile[]> {
  try {
    const text = await readFile(join(roleDir, 'SHA256SUMS'), 'utf8');
    return [...parseSha256Sums(text)].map(([name, hash]) => ({ name, hash }));
  } catch {
    return [];
  }
}

@Injectable()
export class DeliveryVerifier {
  private readonly logger = new Logger(DeliveryVerifier.name);
  private readonly hashes = new Map<string, Promise<string>>();

  constructor(private readonly runtime: ExamRuntimeConfig) {}

  async isComplete(root: string): Promise<boolean> {
    for (const role of REQUIRED_ROLES) {
      if (!(await this.isRoleComplete(join(root, role)))) {
        return false;
      }
    }
    return true;
  }

  private async isRoleComplete(roleDir: string): Promise<boolean> {
    if (this.runtime.requireDoneMarker && !(await pathExists(join(roleDir, DONE_MARKER)))) {
      return false;
    }
    const expected = await readSums(roleDir);
    if (expected.length === 0 || !expected.every((file) => isSafeName(file.name))) {
      return false;
    }
    for (const file of expected) {
      if (!(await this.matches(join(roleDir, file.name), file.hash))) {
        this.logger.warn(`전달 파일 해시가 맞지 않거나 없습니다: ${join(roleDir, file.name)}`);
        return false;
      }
    }
    return true;
  }

  private async matches(path: string, expected: string): Promise<boolean> {
    try {
      return (await this.hashOf(path)) === expected;
    } catch {
      return false;
    }
  }

  private async hashOf(path: string): Promise<string> {
    const info = await stat(path);
    const key = `${path}:${String(info.size)}:${String(info.mtimeMs)}`;
    const known = this.hashes.get(key);
    if (known !== undefined) {
      return known;
    }
    const pending = sha256Of(path);
    this.hashes.set(key, pending);
    void pending.catch(() => this.hashes.delete(key));
    return pending;
  }
}
