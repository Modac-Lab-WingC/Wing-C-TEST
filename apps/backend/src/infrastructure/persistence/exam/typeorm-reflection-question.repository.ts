import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { IsNull, Repository } from 'typeorm';

import type {
  ReflectionAuthor,
  ReflectionKind,
  ReflectionQuestion,
} from '#domain/entity/exam/reflection-question.entity.js';
import type {
  ReflectionQuestionRepository,
  ReflectionQuestionSet,
} from '#domain/repository/exam/reflection-question.repository.js';

import { ExamReflectionQuestionOrmEntity } from './exam-reflection-question.orm-entity.js';

const DUPLICATE_ENTRY = 'ER_DUP_ENTRY';

function toKind(value: string): ReflectionKind {
  if (value === 'diagnosis' || value === 'prevention' || value === 'design') {
    return value;
  }
  return 'ai_collaboration';
}

function toAuthor(value: string): ReflectionAuthor {
  return value === 'llm' ? 'llm' : 'fallback';
}

function toDomain(row: ExamReflectionQuestionOrmEntity): ReflectionQuestion {
  return {
    position: row.position,
    kind: toKind(row.kind),
    question: row.question,
    answer: row.answer,
    generatedBy: toAuthor(row.generatedBy),
    createdAt: row.createdAt.toISOString(),
    answeredAt: row.answeredAt === null ? null : row.answeredAt.toISOString(),
  };
}

function isDuplicateEntry(error: unknown): boolean {
  return (
    typeof error === 'object' &&
    error !== null &&
    'code' in error &&
    (error as { code?: unknown }).code === DUPLICATE_ENTRY
  );
}

@Injectable()
export class TypeOrmReflectionQuestionRepository implements ReflectionQuestionRepository {
  constructor(
    @InjectRepository(ExamReflectionQuestionOrmEntity)
    private readonly questions: Repository<ExamReflectionQuestionOrmEntity>,
  ) {}

  async list(sessionId: string): Promise<ReflectionQuestion[]> {
    const rows = await this.questions.find({ where: { sessionId }, order: { position: 'ASC' } });
    return rows.map(toDomain);
  }

  async createSet(set: ReflectionQuestionSet): Promise<void> {
    const rows = set.drafts.map((draft) =>
      this.questions.create({
        sessionId: set.sessionId,
        position: draft.position,
        kind: draft.kind,
        question: draft.question,
        answer: null,
        generatedBy: set.generatedBy,
        createdAt: set.createdAt,
        answeredAt: null,
      }),
    );
    try {
      await this.questions.manager.transaction(async (manager) => {
        await manager.save(rows);
      });
    } catch (error) {
      if (!isDuplicateEntry(error)) {
        throw error;
      }
    }
  }

  async saveAnswer(sessionId: string, position: number, answer: string): Promise<void> {
    await this.questions.update({ sessionId, position, answeredAt: IsNull() }, { answer });
  }

  async complete(sessionId: string, answeredAt: Date): Promise<void> {
    await this.questions.update({ sessionId, answeredAt: IsNull() }, { answeredAt });
  }
}
