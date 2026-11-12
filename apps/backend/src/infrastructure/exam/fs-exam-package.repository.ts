import { readdir, readFile, stat } from 'node:fs/promises';
import { join } from 'node:path';

import { Injectable } from '@nestjs/common';

import type { ExamPackage } from '#domain/entity/exam/exam-package.entity.js';
import type { ExamPackageRepository } from '#domain/repository/exam/exam-package.repository.js';

import { parseAssistantTraps } from './eval-kit-json.parser.js';
import { ExamRuntimeConfig } from './exam-runtime.config.js';
import { parseStageOne, parseStageTwo, readImage, readTitle } from './facilitator-json.parser.js';

const PACKAGE_ID_PATTERN = /^[a-z0-9][a-z0-9-]*$/;
const SCREEN_PATH_PATTERN = /^###\s*화면\s*`(\/[^`\s]*)`/m;

function previewPathOf(readme: string): string {
  return SCREEN_PATH_PATTERN.exec(readme)?.[1] ?? '/';
}

async function readJson(path: string): Promise<unknown> {
  return JSON.parse(await readFile(path, 'utf8')) as unknown;
}

async function readOptionalJson(path: string): Promise<unknown> {
  try {
    return await readJson(path);
  } catch {
    return null;
  }
}

async function isDirectory(path: string): Promise<boolean> {
  try {
    return (await stat(path)).isDirectory();
  } catch {
    return false;
  }
}

@Injectable()
export class FsExamPackageRepository implements ExamPackageRepository {
  constructor(private readonly paths: ExamRuntimeConfig) {}

  async list(): Promise<ExamPackage[]> {
    if (!(await isDirectory(this.paths.packagesDir))) {
      return [];
    }
    const entries = await readdir(this.paths.packagesDir);
    const packages = await Promise.all(entries.map((entry) => this.findById(entry)));
    return packages.filter((item): item is ExamPackage => item !== null);
  }

  async findById(id: string): Promise<ExamPackage | null> {
    const root = join(this.paths.packagesDir, id);
    if (!PACKAGE_ID_PATTERN.test(id) || !(await isDirectory(join(root, 'candidate')))) {
      return null;
    }
    const candidate = await readJson(join(root, 'candidate', 'candidate.json'));
    const grader = await readJson(join(root, 'grader', 'grader.json'));
    const facilitator = await readJson(join(root, 'facilitator', 'facilitator.json'));
    const candidateImage = readImage(candidate);
    const readme = await readFile(join(root, 'candidate', 'README.md'), 'utf8');
    const graderImage = readImage(grader);
    const kit =
      this.paths.assistantMode === 'naive' ? await readOptionalJson(join(root, 'eval_kit', 'kit.json')) : null;
    return {
      id,
      title: readTitle(candidate),
      readme,
      candidateImage: { archivePath: join(root, 'candidate', candidateImage.file), name: candidateImage.name },
      graderImage: { archivePath: join(root, 'grader', graderImage.file), name: graderImage.name },
      stageOne: parseStageOne(facilitator),
      stageTwo: parseStageTwo(facilitator),
      lockedFiles: this.paths.lockedFiles,
      previewPath: previewPathOf(readme),
      assistantBlockedTerms: this.paths.assistantBlockedTerms,
      assistantMode: this.paths.assistantMode,
      assistantTraps: parseAssistantTraps(kit),
    };
  }
}
