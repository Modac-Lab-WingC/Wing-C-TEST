import { Inject, Injectable } from '@nestjs/common';

import { ReportResultReader } from '#application/service/report/report-result-reader.js';
import type { EvaluationScore } from '#domain/entity/evaluation/evaluation-record.entity.js';
import type { ScoreConfirmationRecord } from '#domain/entity/report/score-confirmation.entity.js';
import type { ProcessScoringRecord } from '#domain/entity/scoring/process-scoring.entity.js';
import type { AnnotatedSubmission } from '#domain/model/evaluation/case-annotation.js';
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
  readonly finalScore: EvaluationScore | null;
}

const NO_SCORES: ReportScores = { scoring: null, confirmation: null, finalScore: null };

@Injectable()
export class ReportScoreReader {
  constructor(
    @Inject(PROCESS_SCORING_REPOSITORY) private readonly scorings: ProcessScoringRepository,
    @Inject(SCORE_CONFIRMATION_REPOSITORY) private readonly confirmations: ScoreConfirmationRepository,
    private readonly results: ReportResultReader,
  ) {}

  async load(sessionIds: readonly string[]): Promise<ReadonlyMap<string, ReportScores>> {
    const [scorings, confirmations, finalScores] = await Promise.all([
      this.scorings.latestBySession(sessionIds),
      this.confirmations.latestBySession(sessionIds),
      this.results.finalScores(),
    ]);
    return new Map(
      sessionIds.map((sessionId) => {
        const scoring = scorings.get(sessionId) ?? null;
        const confirmation = confirmations.get(sessionId) ?? null;
        const current = scoring !== null && confirmation?.scoringVersion === scoring.version ? confirmation : null;
        return [sessionId, { scoring, confirmation: current, finalScore: finalScores.get(sessionId) ?? null }];
      }),
    );
  }

  finalSubmission(sessionId: string): Promise<AnnotatedSubmission | null> {
    return this.results.finalSubmission(sessionId);
  }

  static empty(): ReportScores {
    return NO_SCORES;
  }
}
