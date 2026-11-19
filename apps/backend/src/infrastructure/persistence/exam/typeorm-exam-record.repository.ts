import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import {
  type AssistantChannel,
  type AssistantTurnRecord,
  type PendingSubmissionRecord,
  type SubmissionGradeRecord,
  type SubmissionRecord,
  SUBMISSION_GRADING_SETUP,
} from '#domain/entity/exam/exam-record.entity.js';
import type { ExamRecordRepository } from '#domain/repository/exam/exam-record.repository.js';

import { ExamAssistantTurnOrmEntity } from './exam-assistant-turn.orm-entity.js';
import { toStage } from './exam-session.mapper.js';
import { ExamSubmissionOrmEntity } from './exam-submission.orm-entity.js';

function toAssistantTurnRecord(row: ExamAssistantTurnOrmEntity): AssistantTurnRecord {
  return {
    sessionId: row.sessionId,
    examId: row.examId,
    stage: toStage(row.stage),
    channel: row.channel === 'problem' ? 'problem' : 'coding',
    blocked: row.blocked,
    createdAt: row.createdAt,
    payload: row.payload,
  };
}

@Injectable()
export class TypeOrmExamRecordRepository implements ExamRecordRepository {
  constructor(
    @InjectRepository(ExamAssistantTurnOrmEntity) private readonly turns: Repository<ExamAssistantTurnOrmEntity>,
    @InjectRepository(ExamSubmissionOrmEntity) private readonly submissions: Repository<ExamSubmissionOrmEntity>,
  ) {}

  async saveAssistantTurn(record: AssistantTurnRecord): Promise<void> {
    await this.turns.save(
      this.turns.create({
        sessionId: record.sessionId,
        examId: record.examId,
        stage: record.stage,
        channel: record.channel,
        blocked: record.blocked,
        payload: record.payload,
        createdAt: record.createdAt,
      }),
    );
  }

  async listAssistantTurns(sessionId: string, channel: AssistantChannel): Promise<AssistantTurnRecord[]> {
    const rows = await this.turns.find({ where: { sessionId, channel }, order: { createdAt: 'ASC', id: 'ASC' } });
    return rows.map(toAssistantTurnRecord);
  }

  async listRecentUnblockedAssistantTurns(
    sessionId: string,
    channel: AssistantChannel,
    limit: number,
  ): Promise<AssistantTurnRecord[]> {
    const newestFirst = await this.turns.find({
      where: { sessionId, channel, blocked: false },
      order: { createdAt: 'DESC', id: 'DESC' },
      take: limit,
    });
    return newestFirst.reverse().map(toAssistantTurnRecord);
  }

  async saveSubmission(record: SubmissionRecord): Promise<void> {
    await this.submissions.save(
      this.submissions.create({
        sessionId: record.sessionId,
        examId: record.examId,
        stage: record.stage,
        isFinal: record.isFinal,
        setup: record.setup,
        publicPassed: record.publicPassed,
        publicTotal: record.publicTotal,
        hiddenPassed: record.hiddenPassed,
        hiddenTotal: record.hiddenTotal,
        code: { files: record.code },
        publicChecks: record.publicChecks,
        gradeResult: record.gradeResult,
        submittedAt: record.submittedAt,
      }),
    );
  }

  async openSubmission(record: PendingSubmissionRecord): Promise<string> {
    const saved = await this.submissions.save(
      this.submissions.create({
        sessionId: record.sessionId,
        examId: record.examId,
        stage: record.stage,
        isFinal: record.isFinal,
        setup: SUBMISSION_GRADING_SETUP,
        publicPassed: 0,
        publicTotal: 0,
        hiddenPassed: 0,
        hiddenTotal: 0,
        code: { files: record.code },
        publicChecks: { setup: SUBMISSION_GRADING_SETUP, checks: [] },
        gradeResult: {},
        submittedAt: record.submittedAt,
      }),
    );
    return saved.id;
  }

  async recordGrade(submissionId: string, grade: SubmissionGradeRecord): Promise<void> {
    await this.submissions.update(
      { id: submissionId },
      {
        setup: grade.setup,
        publicPassed: grade.publicPassed,
        publicTotal: grade.publicTotal,
        hiddenPassed: grade.hiddenPassed,
        hiddenTotal: grade.hiddenTotal,
        publicChecks: grade.publicChecks as object,
        gradeResult: grade.gradeResult as object,
      },
    );
  }

  async markFinal(submissionId: string): Promise<void> {
    await this.submissions.update({ id: submissionId }, { isFinal: true });
  }
}
