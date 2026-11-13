import { createHash } from 'node:crypto';
import { createReadStream } from 'node:fs';
import { access, readFile, stat } from 'node:fs/promises';
import { isAbsolute, join, normalize } from 'node:path';

import { Injectable, Logger } from '@nestjs/common';

import { ExamRuntimeConfig } from './exam-runtime.config.js';

const REQUIRED_ROLES = ['candidate', 'grader'] as const;
const DONE_MARKER = '.done';
const SUM_LINE_PATTERN = /^([0-9a-fA-F]{64})\s+\*?(.+)$/;

interface ExpectedFile {
  readonly hash: string;
  readonly name: string;
}

async function exists(path: string): Promise<boolean> {
  try {
    await access(path);
    return true;
  } catch {
    return false;
  }
}

function isSafeName(name: string): boolean {
  const normalized = normalize(name);
  return !isAbsolute(normalized) && !normalized.startsWith('..');
}

async function readSums(roleDir: string): Promise<ExpectedFile[]> {
  try {
    const text = await readFile(join(roleDir, 'SHA256SUMS'), 'utf8');
    return text
      .split('\n')
      .map((line) => SUM_LINE_PATTERN.exec(line.trim()))
      .filter((match): match is RegExpExecArray => match !== null)
      .map((match) => ({ hash: (match[1] ?? '').toLowerCase(), name: (match[2] ?? '').trim() }));
  } catch {
    return [];
  }
}

function sha256Of(path: string): Promise<string> {
  return new Promise((resolve, reject) => {
    const hash = createHash('sha256');
    createReadStream(path)
      .on('data', (chunk) => hash.update(chunk))
      .on('error', reject)
      .on('end', () => resolve(hash.digest('hex')));
  });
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
    if (this.runtime.requireDoneMarker && !(await exists(join(roleDir, DONE_MARKER)))) {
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
