import { Inject, Injectable, Logger } from '@nestjs/common';

import type { ExamSession } from '#domain/entity/exam/exam-session.entity.js';
import {
  finishedWithoutStageTwo,
  resolveStageOneGrading,
  type StageOneVerdict,
} from '#domain/model/exam/stage-one-grading.js';
import {
  EXAM_SESSION_REPOSITORY,
  type ExamSessionRepository,
} from '#domain/repository/exam/exam-session.repository.js';

import { ReflectionService } from './reflection.service.js';
import { nowIso } from './session-access.js';
import { SubmissionArchiver } from './submission-archiver.js';

export interface StageOneSettlement {
  readonly sessionId: string;
  readonly submissionId: string;
  readonly verdict: StageOneVerdict;
}

@Injectable()
export class StageOneResolution {
  private readonly logger = new Logger(StageOneResolution.name);
  private readonly gradingSessions = new Set<string>();

  constructor(
    @Inject(EXAM_SESSION_REPOSITORY) private readonly sessions: ExamSessionRepository,
    private readonly archiver: SubmissionArchiver,
    private readonly reflection: ReflectionService,
  ) {}

  track(sessionId: string): void {
    this.gradingSessions.add(sessionId);
  }

  release(sessionId: string): void {
    this.gradingSessions.delete(sessionId);
  }

  async settle(settlement: StageOneSettlement): Promise<void> {
    const { sessionId, submissionId, verdict } = settlement;
    try {
      const session = await this.sessions.findById(sessionId);
      const next = session === null ? null : resolveStageOneGrading(session, verdict, nowIso());
      if (next === null) {
        return;
      }
      const skippedStageTwo = finishedWithoutStageTwo(next);
      if (skippedStageTwo) {
        await this.archiver.markFinal(submissionId);
      }
      await this.sessions.saveProgress(next);
      if (skippedStageTwo) {
        this.reflection.startGeneration(sessionId);
      }
      this.logger.log(`1단계 채점 결과 반영 (${verdict}) — ${sessionId}`);
    } catch (error) {
      this.logger.error(
        `1단계 채점 결과 반영 실패 (${sessionId}): ${error instanceof Error ? error.message : String(error)}`,
      );
    } finally {
      this.release(sessionId);
    }
  }

  async recoverOrphan(session: ExamSession): Promise<ExamSession> {
    if (this.gradingSessions.has(session.id)) {
      return session;
    }
    const next = resolveStageOneGrading(session, 'open_stage_two', nowIso());
    if (next === null) {
      return session;
    }
    await this.sessions.saveProgress(next);
    this.logger.warn(`채점이 끊긴 1단계 제출을 2단계로 넘깁니다 — ${session.id}`);
    return next;
  }
}
