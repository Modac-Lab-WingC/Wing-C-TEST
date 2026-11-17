import { Injectable } from '@nestjs/common';

import type { ExamAvailability, ExamCatalogEntry } from '#domain/entity/exam/exam-catalog.entity.js';
import type { ExamPackage, ExamReadme } from '#domain/entity/exam/exam-package.entity.js';
import { workspaceKindOf } from '#domain/model/exam/workspace-profile.js';
import type { ExamPackageRepository } from '#domain/repository/exam/exam-package.repository.js';
import type { CachedTaskBuild } from '#infrastructure/persistence/exam/task-build-cache.js';

import { readLocalDelivery, toExamPackage } from './exam-package-files.js';
import { ExamRuntimeConfig } from './exam-runtime.config.js';
import { parseStageOne, parseStageTwo } from './facilitator-json.parser.js';
import { TaskBuildCatalog } from './task-build-catalog.js';
import { ExamImageWarmer } from './exam-image-warmer.js';
import { TaskBuildDelivery } from './task-build-delivery.js';

const BUILD_ID_PATTERN = /^ct-[0-9a-f]{12}-b[0-9]+$/;

function positiveOrNull(value: number): number | null {
  return value > 0 ? value : null;
}

function timeLimits(build: CachedTaskBuild): Pick<ExamCatalogEntry, 'timeLimitMin' | 'stageTwoTimeLimitMin'> {
  const facilitator = build.content?.facilitator ?? null;
  if (facilitator === null) {
    return { timeLimitMin: null, stageTwoTimeLimitMin: null };
  }
  return {
    timeLimitMin: positiveOrNull(parseStageOne(facilitator).timeLimitMin),
    stageTwoTimeLimitMin: positiveOrNull(parseStageTwo(facilitator).timeLimitMin),
  };
}

@Injectable()
export class TaskApiExamPackageRepository implements ExamPackageRepository {
  constructor(
    private readonly runtime: ExamRuntimeConfig,
    private readonly catalog: TaskBuildCatalog,
    private readonly delivery: TaskBuildDelivery,
    private readonly warmer: ExamImageWarmer,
  ) {}

  async list(): Promise<ExamCatalogEntry[]> {
    const entries: ExamCatalogEntry[] = [];
    for (const build of await this.catalog.current()) {
      entries.push({
        id: build.buildId,
        title: build.title,
        kind: workspaceKindOf(build.templateRef),
        ...timeLimits(build),
        availability: await this.availabilityOfBuild(build),
      });
    }
    return entries;
  }

  async availabilityOf(id: string): Promise<ExamAvailability | null> {
    const build = await this.findBuild(id);
    return build === null ? null : this.availabilityOfBuild(build);
  }

  async readmeOf(id: string): Promise<ExamReadme | null> {
    const build = await this.findBuild(id);
    if (build === null) {
      return null;
    }
    const { readme } = await this.catalog.content(build);
    return { markdown: readme, discoverableSections: this.runtime.readmeDiscoverableSections };
  }

  async findById(id: string): Promise<ExamPackage | null> {
    const build = await this.findBuild(id);
    const root = build === null ? null : await this.delivery.readyRoot(build);
    if (build === null || root === null) {
      return null;
    }
    const content = await this.catalog.content(build);
    const delivery = await readLocalDelivery(root, this.runtime, build.templateRef);
    return toExamPackage({ id: build.buildId, title: build.title, ...content }, delivery, this.runtime);
  }

  private async findBuild(id: string): Promise<CachedTaskBuild | null> {
    return BUILD_ID_PATTERN.test(id) ? this.catalog.find(id) : null;
  }

  private async availabilityOfBuild(build: CachedTaskBuild): Promise<ExamAvailability> {
    const root = await this.delivery.readyRoot(build);
    if (root === null) {
      return 'preparing';
    }
    const delivery = await readLocalDelivery(root, this.runtime, build.templateRef);
    return this.warmer.stateOf([delivery.candidateImage, delivery.graderImage]);
  }
}
