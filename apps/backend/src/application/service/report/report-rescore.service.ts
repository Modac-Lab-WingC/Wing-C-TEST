import { Inject, Injectable } from '@nestjs/common';

import { ProcessScoringService } from '#application/service/scoring/process-scoring.service.js';
import { ExamRuleViolationError } from '#domain/entity/exam/exam-rule-violation.error.js';
import { ReportSessionNotFoundError } from '#domain/entity/report/report-session-not-found.error.js';
import {
  EXAM_SESSION_REPOSITORY,
  type ExamSessionRepository,
} from '#domain/repository/exam/exam-session.repository.js';

export type RescoreStatus = 'started' | 'already_running';

@Injectable()
export class ReportRescoreService {
  constructor(
    @Inject(EXAM_SESSION_REPOSITORY) private readonly sessions: ExamSessionRepository,
    private readonly scoring: ProcessScoringService,
  ) {}

  async rescore(sessionId: string): Promise<RescoreStatus> {
    const session = await this.sessions.findById(sessionId);
    if (session === null) {
      throw new ReportSessionNotFoundError(sessionId);
    }
    if (session.finishedAt === null) {
      throw new ExamRuleViolationError('응시를 마친 세션만 다시 채점할 수 있습니다.');
    }
    return this.scoring.start(sessionId) ? 'started' : 'already_running';
  }

  isRunning(sessionId: string): boolean {
    return this.scoring.isRunning(sessionId);
  }
}
