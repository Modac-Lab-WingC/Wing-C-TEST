import { Injectable } from '@nestjs/common';

import { type ScoringLevel, scoringLevelOfCareer } from '#domain/model/scoring/scoring-input.js';
import type { ScoringLevelReader } from '#domain/repository/scoring/scoring-level.repository.js';
import { TaskBuildCache } from '#infrastructure/persistence/exam/task-build-cache.js';

import { ConfigScoringLevelReader } from './config-scoring-level.reader.js';

@Injectable()
export class TaskBuildScoringLevelReader implements ScoringLevelReader {
  constructor(
    private readonly cache: TaskBuildCache,
    private readonly fallback: ConfigScoringLevelReader,
  ) {}

  async levelOf(examId: string): Promise<ScoringLevel> {
    const build = await this.cache.find(examId);
    return scoringLevelOfCareer(build?.careerLevel ?? null) ?? this.fallback.levelOf();
  }
}
