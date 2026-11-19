import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import type {
  ExamSession,
  MaterialRequestRecord,
  ProblemRevealRecord,
  QuestionRecord,
} from '#domain/entity/exam/exam-session.entity.js';
import type { SessionAccessRecord } from '#domain/model/exam/session-access-rules.js';
import type { ExamSessionRepository } from '#domain/repository/exam/exam-session.repository.js';

import { ExamFacilitatorQuestionOrmEntity } from './exam-facilitator-question.orm-entity.js';
import { ExamMaterialRequestOrmEntity } from './exam-material-request.orm-entity.js';
import { ExamProblemRevealOrmEntity } from './exam-problem-reveal.orm-entity.js';
import { toExamSession, toProgressColumns } from './exam-session.mapper.js';
import { ExamSessionOrmEntity } from './exam-session.orm-entity.js';
import { ExamSubmissionOrmEntity } from './exam-submission.orm-entity.js';

const SESSION_ID_PATTERN = /^[a-f0-9-]{36}$/;
const ACCESS_COLUMNS = { id: true, accessTokenHash: true } as const;

function toAccessRecord(row: Pick<ExamSessionOrmEntity, 'id' | 'accessTokenHash'>): SessionAccessRecord {
  return { sessionId: row.id, accessTokenHash: row.accessTokenHash };
}

@Injectable()
export class TypeOrmExamSessionRepository implements ExamSessionRepository {
  constructor(
    @InjectRepository(ExamSessionOrmEntity) private readonly sessions: Repository<ExamSessionOrmEntity>,
    @InjectRepository(ExamMaterialRequestOrmEntity)
    private readonly materials: Repository<ExamMaterialRequestOrmEntity>,
    @InjectRepository(ExamFacilitatorQuestionOrmEntity)
    private readonly questions: Repository<ExamFacilitatorQuestionOrmEntity>,
    @InjectRepository(ExamSubmissionOrmEntity) private readonly submissions: Repository<ExamSubmissionOrmEntity>,
  ) {}

  async findById(id: string): Promise<ExamSession | null> {
    if (!SESSION_ID_PATTERN.test(id)) {
      return null;
    }
    const row = await this.sessions.findOneBy({ id });
    return row === null ? null : this.load(row);
  }

  async findAccess(sessionId: string): Promise<SessionAccessRecord | null> {
    if (!SESSION_ID_PATTERN.test(sessionId)) {
      return null;
    }
    const row = await this.sessions.findOne({ where: { id: sessionId }, select: ACCESS_COLUMNS });
    return row === null ? null : toAccessRecord(row);
  }

  async listAccess(examId: string, candidateId: string): Promise<SessionAccessRecord[]> {
    const rows = await this.sessions.find({
      where: { examId, candidateId },
      select: ACCESS_COLUMNS,
      order: { startedAt: 'DESC' },
    });
    return rows.map(toAccessRecord);
  }

  async create(session: ExamSession, accessTokenHash: string): Promise<void> {
    await this.sessions.save(
      this.sessions.create({
        id: session.id,
        examId: session.examId,
        candidateId: session.candidateId,
        startedAt: new Date(session.startedAt),
        accessTokenHash,
        ...toProgressColumns(session),
      }),
    );
  }

  async saveProgress(session: ExamSession): Promise<void> {
    await this.sessions.save(this.sessions.create({ id: session.id, ...toProgressColumns(session) }));
  }

  async addMaterialRequest(sessionId: string, record: MaterialRequestRecord): Promise<void> {
    await this.materials.insert({
      sessionId,
      stage: record.stage,
      materialId: record.materialId,
      requestedAt: new Date(record.requestedAt),
    });
  }

  async addQuestion(sessionId: string, record: QuestionRecord): Promise<string> {
    const saved = await this.questions.save(
      this.questions.create({
        sessionId,
        question: record.question,
        topicId: record.topicId,
        answer: record.answer,
        askedAt: new Date(record.askedAt),
        matcher: record.matcher ? { ...record.matcher } : null,
      }),
    );
    return saved.id;
  }

  async addProblemReveals(sessionId: string, records: readonly ProblemRevealRecord[]): Promise<void> {
    if (records.length === 0) {
      return;
    }
    await this.reveals
      .createQueryBuilder()
      .insert()
      .values(
        records.map((record) => ({
          sessionId,
          unitId: record.unitId,
          questionId: record.questionId,
          revealedAt: new Date(record.revealedAt),
        })),
      )
      .orIgnore()
      .execute();
  }

  private get reveals(): Repository<ExamProblemRevealOrmEntity> {
    return this.sessions.manager.getRepository(ExamProblemRevealOrmEntity);
  }

  private async load(session: ExamSessionOrmEntity): Promise<ExamSession> {
    const where = { sessionId: session.id };
    const [materials, questions, reveals, submissions] = await Promise.all([
      this.materials.find({ where, order: { requestedAt: 'ASC', id: 'ASC' } }),
      this.questions.find({ where, order: { askedAt: 'ASC', id: 'ASC' } }),
      this.reveals.find({ where, order: { revealedAt: 'ASC', id: 'ASC' } }),
      this.submissions.find({ where, select: { stage: true, submittedAt: true }, order: { submittedAt: 'ASC' } }),
    ]);
    return toExamSession({ session, materials, questions, reveals, submissions });
  }
}
