import { readdir, readFile } from 'node:fs/promises';
import { join } from 'node:path';

import { Injectable } from '@nestjs/common';

import type { ExamAvailability, ExamCatalogEntry } from '#domain/entity/exam/exam-catalog.entity.js';
import type { ExamPackage, ExamReadme } from '#domain/entity/exam/exam-package.entity.js';
import type { ExamPackageRepository } from '#domain/repository/exam/exam-package.repository.js';

import { isDirectory, readJson, readLocalDelivery, toExamPackage } from './exam-package-files.js';
import { ExamRuntimeConfig } from './exam-runtime.config.js';
import { readTitle } from './facilitator-json.parser.js';

const PACKAGE_ID_PATTERN = /^[a-z0-9][a-z0-9-]*$/;

@Injectable()
export class FsExamPackageRepository implements ExamPackageRepository {
  constructor(private readonly paths: ExamRuntimeConfig) {}

  async list(): Promise<ExamCatalogEntry[]> {
    if (!(await isDirectory(this.paths.packagesDir))) {
      return [];
    }
    const entries = (await readdir(this.paths.packagesDir)).sort();
    const packages = await Promise.all(entries.map((entry) => this.findById(entry)));
    return packages
      .filter((item): item is ExamPackage => item !== null)
      .map((exam) => ({
        id: exam.id,
        title: exam.title,
        kind: exam.workspace.kind,
        timeLimitMin: exam.stageOne.timeLimitMin,
        stageTwoTimeLimitMin: exam.stageTwo.timeLimitMin,
        availability: 'ready',
      }));
  }

  async availabilityOf(id: string): Promise<ExamAvailability | null> {
    return (await this.rootOf(id)) === null ? null : 'ready';
  }

  async readmeOf(id: string): Promise<ExamReadme | null> {
    const root = await this.rootOf(id);
    if (root === null) {
      return null;
    }
    const markdown = await readFile(join(root, 'candidate', 'README.md'), 'utf8');
    return { markdown, discoverableSections: this.paths.readmeDiscoverableSections };
  }

  async findById(id: string): Promise<ExamPackage | null> {
    const root = await this.rootOf(id);
    if (root === null) {
      return null;
    }
    const candidate = await readJson(join(root, 'candidate', 'candidate.json'));
    const facilitator = await readJson(join(root, 'facilitator', 'facilitator.json'));
    const readme = await readFile(join(root, 'candidate', 'README.md'), 'utf8');
    const delivery = await readLocalDelivery(root, this.paths);
    return toExamPackage({ id, title: readTitle(candidate), readme, facilitator }, delivery, this.paths);
  }

  private async rootOf(id: string): Promise<string | null> {
    const root = join(this.paths.packagesDir, id);
    return PACKAGE_ID_PATTERN.test(id) && (await isDirectory(join(root, 'candidate'))) ? root : null;
  }
}
