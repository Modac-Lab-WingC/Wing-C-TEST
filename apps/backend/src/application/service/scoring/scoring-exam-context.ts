import { Inject, Injectable } from '@nestjs/common';

import { requireSessionContext } from '#application/service/exam/session-access.js';
import type { ExamPackage } from '#domain/entity/exam/exam-package.entity.js';
import type { ScoringLevel } from '#domain/model/scoring/scoring-input.js';
import {
  EXAM_PACKAGE_REPOSITORY,
  type ExamPackageRepository,
} from '#domain/repository/exam/exam-package.repository.js';
import {
  EXAM_SESSION_REPOSITORY,
  type ExamSessionRepository,
} from '#domain/repository/exam/exam-session.repository.js';
import { SCORING_LEVEL_READER, type ScoringLevelReader } from '#domain/repository/scoring/scoring-level.repository.js';

export interface ScoringExamContext {
  readonly exam: ExamPackage;
  readonly level: ScoringLevel;
  readonly stageTwoSkipped: boolean;
}

@Injectable()
export class ScoringExamContextLoader {
  constructor(
    @Inject(EXAM_SESSION_REPOSITORY) private readonly sessions: ExamSessionRepository,
    @Inject(EXAM_PACKAGE_REPOSITORY) private readonly packages: ExamPackageRepository,
    @Inject(SCORING_LEVEL_READER) private readonly levels: ScoringLevelReader,
  ) {}

  async load(sessionId: string): Promise<ScoringExamContext> {
    const { session, exam } = await requireSessionContext(this.sessions, this.packages, sessionId);
    const level = await this.levels.levelOf(exam.id);
    return { exam, level, stageTwoSkipped: session.stageTwoStartedAt === null };
  }
}
