import { Inject, Injectable } from '@nestjs/common';

import type { ScoreConfirmationRecord } from '#domain/entity/report/score-confirmation.entity.js';
import type { ProcessScoringRecord } from '#domain/entity/scoring/process-scoring.entity.js';
import {
  SCORE_CONFIRMATION_REPOSITORY,
  type ScoreConfirmationRepository,
} from '#domain/repository/report/score-confirmation.repository.js';
import {
  PROCESS_SCORING_REPOSITORY,
  type ProcessScoringRepository,
} from '#domain/repository/scoring/process-scoring.repository.js';

export interface ReportScores {
  readonly scoring: ProcessScoringRecord | null;
  readonly confirmation: ScoreConfirmationRecord | null;
}

const NO_SCORES: ReportScores = { scoring: null, confirmation: null };

@Injectable()
export class ReportScoreReader {
  constructor(
    @Inject(PROCESS_SCORING_REPOSITORY) private readonly scorings: ProcessScoringRepository,
    @Inject(SCORE_CONFIRMATION_REPOSITORY) private readonly confirmations: ScoreConfirmationRepository,
  ) {}

  async load(sessionIds: readonly string[]): Promise<ReadonlyMap<string, ReportScores>> {
    const [scorings, confirmations] = await Promise.all([
      this.scorings.latestBySession(sessionIds),
      this.confirmations.latestBySession(sessionIds),
    ]);
    return new Map(
      sessionIds.map((sessionId) => {
        const scoring = scorings.get(sessionId) ?? null;
        const confirmation = confirmations.get(sessionId) ?? null;
        const current = scoring !== null && confirmation?.scoringVersion === scoring.version ? confirmation : null;
        return [sessionId, { scoring, confirmation: current }];
      }),
    );
  }

  static empty(): ReportScores {
    return NO_SCORES;
  }
}
