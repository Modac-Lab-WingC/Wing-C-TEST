import { Inject, Injectable, Logger } from '@nestjs/common';

import type {
  ReflectionKind,
  ReflectionQuestion,
  ReflectionStatus,
} from '#domain/entity/exam/reflection-question.entity.js';
import {
  assertKnownPosition,
  assertReflectionAvailable,
  assertReflectionEditable,
  needsReflectionCompletion,
  reflectionStatus,
} from '#domain/model/exam/reflection-rules.js';
import {
  REFLECTION_QUESTION_REPOSITORY,
  type ReflectionQuestionRepository,
} from '#domain/repository/exam/reflection-question.repository.js';

import { ProcessScoringService } from '#application/service/scoring/process-scoring.service.js';

import { ReflectionSourceLoader } from './reflection-source.js';
import { ReflectionWriter } from './reflection-writer.js';

export interface ReflectionQuestionView {
  readonly position: number;
  readonly kind: ReflectionKind;
  readonly question: string;
  readonly answer: string | null;
  readonly context: string | null;
}

export interface ReflectionView {
  readonly status: ReflectionStatus;
  readonly submittedAt: string | null;
  readonly questions: readonly ReflectionQuestionView[];
}

function toQuestionView(question: ReflectionQuestion, stageTwoScenario: string): ReflectionQuestionView {
  return {
    position: question.position,
    kind: question.kind,
    question: question.question,
    answer: question.answer,
    context: question.kind === 'prevention' ? stageTwoScenario : null,
  };
}

@Injectable()
export class ReflectionService {
  private readonly logger = new Logger(ReflectionService.name);
  private readonly generating = new Set<string>();

  constructor(
    private readonly sources: ReflectionSourceLoader,
    private readonly writer: ReflectionWriter,
    @Inject(REFLECTION_QUESTION_REPOSITORY) private readonly questions: ReflectionQuestionRepository,
    private readonly scoring: ProcessScoringService,
  ) {}

  startGeneration(sessionId: string): void {
    if (this.generating.has(sessionId)) {
      return;
    }
    this.generating.add(sessionId);
    void this.generate(sessionId)
      .catch((error: unknown) => {
        this.logger.error(`마무리 질문 저장 실패: ${error instanceof Error ? error.message : String(error)}`);
      })
      .finally(() => {
        this.generating.delete(sessionId);
      });
  }

  async view(sessionId: string): Promise<ReflectionView> {
    const { session, exam } = await this.sources.requireContext(sessionId);
    assertReflectionAvailable(session);
    const questions = await this.questions.list(sessionId);
    if (questions.length === 0) {
      this.startGeneration(sessionId);
    }
    return {
      status: reflectionStatus(questions),
      submittedAt: session.finishedAt,
      questions: questions.map((question) => toQuestionView(question, exam.stageTwo.scenario)),
    };
  }

  async saveAnswer(sessionId: string, position: number, answer: string): Promise<void> {
    const questions = await this.editableQuestions(sessionId);
    assertKnownPosition(questions, position);
    await this.questions.saveAnswer(sessionId, position, answer);
  }

  async complete(sessionId: string): Promise<ReflectionView> {
    const session = await this.sources.requireSession(sessionId);
    const questions = await this.questions.list(sessionId);
    if (needsReflectionCompletion(session, questions)) {
      await this.questions.complete(sessionId, new Date());
      this.scoring.start(sessionId);
    }
    return this.view(sessionId);
  }

  private async editableQuestions(sessionId: string): Promise<ReflectionQuestion[]> {
    const session = await this.sources.requireSession(sessionId);
    const questions = await this.questions.list(sessionId);
    assertReflectionEditable(session, questions);
    return questions;
  }

  private async generate(sessionId: string): Promise<void> {
    if ((await this.questions.list(sessionId)).length > 0) {
      return;
    }
    const source = await this.sources.load(sessionId);
    const written = await this.writer.write(source);
    await this.questions.createSet({
      sessionId,
      drafts: written.drafts,
      generatedBy: written.generatedBy,
      createdAt: new Date(),
    });
    this.logger.log(`마무리 질문 ${String(written.drafts.length)}개 생성 (${written.generatedBy}) — ${sessionId}`);
  }
}
