import type { EvaluationRecord, EvaluationSummaryRecord } from '#domain/entity/evaluation/evaluation-record.entity.js';

export const EVALUATION_RECORD_REPOSITORY = Symbol('EvaluationRecordRepository');

export interface EvaluationRecordRepository {
  listSummaries(examId: string | null): Promise<EvaluationSummaryRecord[]>;
  findRecord(sessionId: string): Promise<EvaluationRecord | null>;
}
