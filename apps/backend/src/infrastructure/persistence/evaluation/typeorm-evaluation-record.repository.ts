import { Injectable } from '@nestjs/common';

import type {
  EvaluationRecord,
  EvaluationScore,
  EvaluationSummaryRecord,
} from '#domain/entity/evaluation/evaluation-record.entity.js';
import type { EvaluationRecordRepository } from '#domain/repository/evaluation/evaluation-record.repository.js';
import { ExamBuildLookup } from '#infrastructure/persistence/report/exam-build-lookup.js';

import { toEvaluationExam, toEvaluationLogs, toEvaluationSession } from './evaluation-logs.mapper.js';
import { toEvaluationSubmission } from './evaluation-submission.parser.js';
import { ExamLogRowsLoader, type SubmissionScoreRow } from './exam-log-rows.loader.js';

function toScore(row: SubmissionScoreRow): EvaluationScore {
  const { submittedAt, publicPassed, publicTotal, hiddenPassed, hiddenTotal } = row;
  return { submittedAt, publicPassed, publicTotal, hiddenPassed, hiddenTotal };
}

function latestFinalScores(rows: readonly SubmissionScoreRow[]): Map<string, EvaluationScore> {
  return new Map(rows.map((row) => [row.sessionId, toScore(row)]));
}

@Injectable()
export class TypeOrmEvaluationRecordRepository implements EvaluationRecordRepository {
  constructor(
    private readonly loader: ExamLogRowsLoader,
    private readonly builds: ExamBuildLookup,
  ) {}

  async listSummaries(examId: string | null): Promise<EvaluationSummaryRecord[]> {
    const sessions = await this.loader.listSessions({ examId });
    const scores = latestFinalScores(
      await this.loader.listScores(
        sessions.map((session) => session.id),
        true,
      ),
    );
    const index = await this.builds.loadIndex();
    return sessions.map((row) => ({
      session: toEvaluationSession(row),
      exam: toEvaluationExam(row.examId, index.find(row.examId)),
      finalSubmission: scores.get(row.id) ?? null,
    }));
  }

  async findRecord(sessionId: string): Promise<EvaluationRecord | null> {
    const rows = await this.loader.load(sessionId);
    if (rows === null) {
      return null;
    }
    const build = (await this.builds.loadIndex()).find(rows.session.examId);
    return {
      session: toEvaluationSession(rows.session),
      exam: toEvaluationExam(rows.session.examId, build),
      logs: toEvaluationLogs(rows, build?.materialTitles ?? new Map()),
      submissions: rows.submissions.map(toEvaluationSubmission),
    };
  }
}
