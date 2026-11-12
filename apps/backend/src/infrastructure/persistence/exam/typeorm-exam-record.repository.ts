import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import type {
  AssistantTurnRecord,
  SessionIndexRecord,
  SubmissionRecord,
} from '#domain/entity/exam/exam-record.entity.js';
import type { ExamRecordRepository } from '#domain/repository/exam/exam-record.repository.js';

import { ExamAssistantTurnOrmEntity } from './exam-assistant-turn.orm-entity.js';
import { ExamSessionIndexOrmEntity } from './exam-session-index.orm-entity.js';
import { ExamSubmissionOrmEntity } from './exam-submission.orm-entity.js';

@Injectable()
export class TypeOrmExamRecordRepository implements ExamRecordRepository {
  constructor(
    @InjectRepository(ExamAssistantTurnOrmEntity) private readonly turns: Repository<ExamAssistantTurnOrmEntity>,
    @InjectRepository(ExamSubmissionOrmEntity) private readonly submissions: Repository<ExamSubmissionOrmEntity>,
    @InjectRepository(ExamSessionIndexOrmEntity) private readonly sessions: Repository<ExamSessionIndexOrmEntity>,
  ) {}

  async saveSessionIndex(record: SessionIndexRecord): Promise<void> {
    await this.sessions.insert({
      id: record.sessionId,
      examId: record.examId,
      candidateId: record.candidateId,
      startedAt: record.startedAt,
      finishedAt: null,
    });
  }

  async markSessionFinished(sessionId: string, finishedAt: Date): Promise<void> {
    await this.sessions.update({ id: sessionId }, { finishedAt });
  }

  async findLatestSessionId(examId: string, candidateId: string): Promise<string | null> {
    const row = await this.sessions.findOne({ where: { examId, candidateId }, order: { startedAt: 'DESC' } });
    return row?.id ?? null;
  }

  async saveAssistantTurn(record: AssistantTurnRecord): Promise<void> {
    await this.turns.save(
      this.turns.create({
        sessionId: record.sessionId,
        examId: record.examId,
        stage: record.stage,
        blocked: record.blocked,
        payload: record.payload,
        createdAt: record.createdAt,
      }),
    );
  }

  async listAssistantTurns(sessionId: string): Promise<AssistantTurnRecord[]> {
    const rows = await this.turns.find({ where: { sessionId }, order: { createdAt: 'ASC', id: 'ASC' } });
    return rows.map((row) => ({
      sessionId: row.sessionId,
      examId: row.examId,
      stage: row.stage === 'stage2' ? 'stage2' : 'stage1',
      blocked: row.blocked,
      createdAt: row.createdAt,
      payload: row.payload,
    }));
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
}
