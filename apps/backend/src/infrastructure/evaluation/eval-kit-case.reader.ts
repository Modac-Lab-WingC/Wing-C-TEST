import { readdir, readFile } from 'node:fs/promises';
import { join } from 'node:path';

import { Injectable } from '@nestjs/common';

import type { CaseCatalog } from '#domain/entity/evaluation/case-catalog.entity.js';
import { ExamRuntimeConfig } from '#infrastructure/exam/exam-runtime.config.js';

import { parseCaseCatalog } from './case-catalog.parser.js';

const KIT_PATH = ['eval_kit', 'kit.json'];

async function readJson(path: string): Promise<unknown> {
  try {
    return JSON.parse(await readFile(path, 'utf8')) as unknown;
  } catch {
    return null;
  }
}

async function listDirectories(root: string): Promise<string[]> {
  try {
    return (await readdir(root)).sort().reverse();
  } catch {
    return [];
  }
}

@Injectable()
export class EvalKitCaseReader {
  constructor(private readonly runtime: ExamRuntimeConfig) {}

  async find(examId: string, commonId: string | null): Promise<CaseCatalog | null> {
    const names = await listDirectories(this.runtime.packagesDir);
    const candidates = [examId, ...names.filter((name) => commonId !== null && name.startsWith(`${commonId}-`))];
    for (const name of new Set(candidates)) {
      const catalog = parseCaseCatalog(await readJson(join(this.runtime.packagesDir, name, ...KIT_PATH)), 'eval_kit');
      if (catalog !== null) {
        return catalog;
      }
    }
    return null;
  }
}
