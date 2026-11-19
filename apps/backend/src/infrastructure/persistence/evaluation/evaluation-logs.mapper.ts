import type {
  EvaluationExam,
  EvaluationLogs,
  EvaluationSession,
} from '#domain/entity/evaluation/evaluation-record.entity.js';
import { sectionOfProblemUnit } from '#domain/model/evaluation/problem-unit-section.js';
import type { ExamSessionOrmEntity } from '#infrastructure/persistence/exam/exam-session.orm-entity.js';
import type { ExamBuildSummary } from '#infrastructure/persistence/report/exam-build-lookup.js';

import { toEvaluationStage } from './evaluation-submission.parser.js';
import type { ExamLogRows } from './exam-log-rows.loader.js';

export function toEvaluationSession(row: ExamSessionOrmEntity): EvaluationSession {
  return {
    sessionId: row.id,
    examId: row.examId,
    candidateId: row.candidateId,
    stage: toEvaluationStage(row.stage),
    startedAt: row.startedAt,
    stageTwoStartedAt: row.stageTwoStartedAt,
    finishedAt: row.finishedAt,
  };
}

export function toEvaluationExam(examId: string, build: ExamBuildSummary | null): EvaluationExam {
  return { id: examId, title: build?.title ?? examId, templateRef: build?.templateRef ?? null };
}

function revealedUnitIdsByQuestion(rows: ExamLogRows): Map<string, string[]> {
  const byQuestion = new Map<string, string[]>();
  for (const reveal of rows.reveals) {
    if (reveal.questionId !== null) {
      byQuestion.set(reveal.questionId, [...(byQuestion.get(reveal.questionId) ?? []), reveal.unitId]);
    }
  }
  return byQuestion;
}

export function toEvaluationLogs(rows: ExamLogRows, materialTitles: ReadonlyMap<string, string>): EvaluationLogs {
  const unitsByQuestion = revealedUnitIdsByQuestion(rows);
  return {
    assistantTurns: rows.turns.map((turn) => ({
      turnId: turn.id,
      channel: turn.channel,
      stage: toEvaluationStage(turn.stage),
      blocked: turn.blocked,
      createdAt: turn.createdAt,
      payload: turn.payload,
    })),
    problemQuestions: rows.questions.map((question) => ({
      questionId: question.id,
      question: question.question,
      answer: question.answer,
      topicId: question.topicId,
      askedAt: question.askedAt,
      revealedUnitIds: unitsByQuestion.get(question.id) ?? [],
      matcher: question.matcher,
    })),
    revealedUnits: rows.reveals.map((reveal) => ({
      unitId: reveal.unitId,
      section: sectionOfProblemUnit(reveal.unitId),
      questionId: reveal.questionId,
      revealedAt: reveal.revealedAt,
    })),
    materialRequests: rows.materials.map((request) => ({
      stage: toEvaluationStage(request.stage),
      materialId: request.materialId,
      title: materialTitles.get(request.materialId) ?? null,
      requestedAt: request.requestedAt,
    })),
  };
}
