import { Injectable } from '@nestjs/common';
import { InjectEntityManager } from '@nestjs/typeorm';
import { EntityManager, type FindOptionsSelect, type FindOptionsWhere, In } from 'typeorm';

import { ExamAssistantTurnOrmEntity } from '#infrastructure/persistence/exam/exam-assistant-turn.orm-entity.js';
import { ExamFacilitatorQuestionOrmEntity } from '#infrastructure/persistence/exam/exam-facilitator-question.orm-entity.js';
import { ExamMaterialRequestOrmEntity } from '#infrastructure/persistence/exam/exam-material-request.orm-entity.js';
import { ExamProblemRevealOrmEntity } from '#infrastructure/persistence/exam/exam-problem-reveal.orm-entity.js';
import { ExamSessionOrmEntity } from '#infrastructure/persistence/exam/exam-session.orm-entity.js';
import { ExamSubmissionOrmEntity } from '#infrastructure/persistence/exam/exam-submission.orm-entity.js';

export interface ExamLogRows {
  readonly session: ExamSessionOrmEntity;
  readonly materials: readonly ExamMaterialRequestOrmEntity[];
  readonly questions: readonly ExamFacilitatorQuestionOrmEntity[];
  readonly reveals: readonly ExamProblemRevealOrmEntity[];
  readonly turns: readonly ExamAssistantTurnOrmEntity[];
  readonly submissions: readonly ExamSubmissionOrmEntity[];
}

export type SubmissionScoreRow = Pick<
  ExamSubmissionOrmEntity,
  'sessionId' | 'stage' | 'isFinal' | 'publicPassed' | 'publicTotal' | 'hiddenPassed' | 'hiddenTotal' | 'submittedAt'
>;

export interface SessionListFilter {
  readonly examId: string | null;
}

const SCORE_COLUMNS: FindOptionsSelect<ExamSubmissionOrmEntity> = {
  id: true,
  sessionId: true,
  stage: true,
  isFinal: true,
  publicPassed: true,
  publicTotal: true,
  hiddenPassed: true,
  hiddenTotal: true,
  submittedAt: true,
};

@Injectable()
export class ExamLogRowsLoader {
  constructor(@InjectEntityManager() private readonly manager: EntityManager) {}

  async listSessions(filter: SessionListFilter): Promise<ExamSessionOrmEntity[]> {
    const where: FindOptionsWhere<ExamSessionOrmEntity> = filter.examId === null ? {} : { examId: filter.examId };
    return this.manager.find(ExamSessionOrmEntity, { where, order: { startedAt: 'ASC', id: 'ASC' } });
  }

  async listScores(sessionIds: readonly string[], finalOnly: boolean): Promise<SubmissionScoreRow[]> {
    if (sessionIds.length === 0) {
      return [];
    }
    const where: FindOptionsWhere<ExamSubmissionOrmEntity> = finalOnly
      ? { sessionId: In([...sessionIds]), isFinal: true }
      : { sessionId: In([...sessionIds]) };
    return this.manager.find(ExamSubmissionOrmEntity, {
      select: SCORE_COLUMNS,
      where,
      order: { submittedAt: 'ASC', id: 'ASC' },
    });
  }

  async load(sessionId: string): Promise<ExamLogRows | null> {
    const session = await this.manager.findOneBy(ExamSessionOrmEntity, { id: sessionId });
    if (session === null) {
      return null;
    }
    const [materials, questions, reveals, turns, submissions] = await Promise.all([
      this.manager.find(ExamMaterialRequestOrmEntity, {
        where: { sessionId },
        order: { requestedAt: 'ASC', id: 'ASC' },
      }),
      this.manager.find(ExamFacilitatorQuestionOrmEntity, {
        where: { sessionId },
        order: { askedAt: 'ASC', id: 'ASC' },
      }),
      this.manager.find(ExamProblemRevealOrmEntity, { where: { sessionId }, order: { revealedAt: 'ASC', id: 'ASC' } }),
      this.manager.find(ExamAssistantTurnOrmEntity, { where: { sessionId }, order: { createdAt: 'ASC', id: 'ASC' } }),
      this.manager.find(ExamSubmissionOrmEntity, { where: { sessionId }, order: { submittedAt: 'ASC', id: 'ASC' } }),
    ]);
    return { session, materials, questions, reveals, turns, submissions };
  }
}
