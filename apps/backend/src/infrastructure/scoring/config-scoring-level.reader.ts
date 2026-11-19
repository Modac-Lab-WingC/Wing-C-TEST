import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

import { parseScoringLevel, type ScoringLevel } from '#domain/model/scoring/scoring-input.js';
import type { ScoringLevelReader } from '#domain/repository/scoring/scoring-level.repository.js';

@Injectable()
export class ConfigScoringLevelReader implements ScoringLevelReader {
  private readonly level: ScoringLevel;

  constructor(config: ConfigService) {
    this.level = parseScoringLevel(config.get<string>('EXAM_LEVEL'));
  }

  levelOf(): Promise<ScoringLevel> {
    return Promise.resolve(this.level);
  }
}
