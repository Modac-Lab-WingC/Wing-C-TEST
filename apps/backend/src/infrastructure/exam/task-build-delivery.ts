import { Injectable } from '@nestjs/common';

import type { CachedTaskBuild } from '#infrastructure/persistence/exam/task-build-cache.js';

import { DeliveryFolderLocator } from './delivery-folder-locator.js';
import { DeliveryVerifier } from './delivery-verifier.js';
import { TaskBuildCatalog } from './task-build-catalog.js';

@Injectable()
export class TaskBuildDelivery {
  constructor(
    private readonly catalog: TaskBuildCatalog,
    private readonly locator: DeliveryFolderLocator,
    private readonly verifier: DeliveryVerifier,
  ) {}

  async readyRoot(build: CachedTaskBuild): Promise<string | null> {
    if (!(await this.locator.hasNamedFolder(build.commonId)) && build.candidateHashes === null) {
      return null;
    }
    const hashes = await this.catalog.candidateHashes(build);
    const root = await this.locator.locate({ commonId: build.commonId, candidateHashes: hashes });
    return root !== null && (await this.verifier.isComplete(root)) ? root : null;
  }
}
