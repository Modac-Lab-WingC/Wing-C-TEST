import { Inject, Injectable } from '@nestjs/common';

import type { ScoreConfirmationRecord } from '#domain/entity/report/score-confirmation.entity.js';
import { ScoreConfirmationError } from '#domain/entity/report/score-confirmation.error.js';
import { confirmScores, type ScoreDraftInput } from '#domain/model/report/score-confirmation-rules.js';
import {
  SCORE_CONFIRMATION_REPOSITORY,
  type ScoreConfirmationRepository,
} from '#domain/repository/report/score-confirmation.repository.js';
import {
  PROCESS_SCORING_REPOSITORY,
  type ProcessScoringRepository,
} from '#domain/repository/scoring/process-scoring.repository.js';

export interface ConfirmScoresRequest {
  readonly scoringVersion: number;
  readonly scores: readonly ScoreDraftInput[];
}

@Injectable()
export class ReportConfirmService {
  constructor(
    @Inject(PROCESS_SCORING_REPOSITORY) private readonly scorings: ProcessScoringRepository,
    @Inject(SCORE_CONFIRMATION_REPOSITORY) private readonly confirmations: ScoreConfirmationRepository,
  ) {}

  async confirm(sessionId: string, request: ConfirmScoresRequest): Promise<ScoreConfirmationRecord> {
    const scoring = await this.scorings.latest(sessionId);
    if (scoring?.status !== 'scored' || scoring.result === null) {
      throw new ScoreConfirmationError('not_scored', '확정할 AI 채점 결과가 없습니다.');
    }
    if (scoring.version !== request.scoringVersion) {
      throw new ScoreConfirmationError(
        'stale_scoring',
        `AI 채점이 바뀌었습니다(현재 버전 ${String(scoring.version)}). 새로고침한 뒤 다시 확정해 주세요.`,
      );
    }
    return this.confirmations.append({
      sessionId,
      scoringVersion: scoring.version,
      scores: confirmScores(scoring.result.processScores, request.scores),
      confirmedAt: new Date(),
    });
  }
}
