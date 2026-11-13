import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';

import type { ReflectionQuestionRecord } from '#domain/entity/evaluation/reflection-question.entity.js';
import type { ReflectionQuestionReader } from '#domain/repository/evaluation/reflection-question.repository.js';
import { ExamReflectionQuestionOrmEntity } from '#infrastructure/persistence/exam/exam-reflection-question.orm-entity.js';

function toRecord(row: ExamReflectionQuestionOrmEntity): ReflectionQuestionRecord {
  return {
    sessionId: row.sessionId,
    position: row.position,
    kind: row.kind,
    question: row.question,
    answer: row.answer,
    generatedBy: row.generatedBy === '' ? null : row.generatedBy,
    createdAt: row.createdAt,
    answeredAt: row.answeredAt,
  };
}

@Injectable()
export class TypeOrmReflectionQuestionReader implements ReflectionQuestionReader {
  constructor(
    @InjectRepository(ExamReflectionQuestionOrmEntity)
    private readonly questions: Repository<ExamReflectionQuestionOrmEntity>,
  ) {}

  async listForSessions(sessionIds: readonly string[]): Promise<ReflectionQuestionRecord[]> {
    if (sessionIds.length === 0) {
      return [];
    }
    const rows = await this.questions.find({
      where: { sessionId: In([...sessionIds]) },
      order: { sessionId: 'ASC', position: 'ASC' },
    });
    return rows.map(toRecord);
  }
}
