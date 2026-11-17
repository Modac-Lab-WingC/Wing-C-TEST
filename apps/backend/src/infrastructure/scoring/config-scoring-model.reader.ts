import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

import type { ScoringModelReader } from '#domain/repository/scoring/scoring-model.repository.js';

const DEFAULT_GEMINI_MODEL = 'gemini-3.8-flash';

@Injectable()
export class ConfigScoringModelReader implements ScoringModelReader {
  private readonly model: string;

  constructor(config: ConfigService) {
    this.model = config.get<string>('GEMINI_MODEL', DEFAULT_GEMINI_MODEL).trim() || DEFAULT_GEMINI_MODEL;
  }

  modelName(): string {
    return this.model;
  }
}
