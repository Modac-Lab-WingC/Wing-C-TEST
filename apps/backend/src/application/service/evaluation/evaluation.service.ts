import { Inject, Injectable } from '@nestjs/common';

import type { EvaluationBundleView, EvaluationSummaryView } from '#application/service/evaluation/evaluation-views.js';
import type { EvaluationRecord, EvaluationSessionFilter } from '#domain/entity/evaluation/evaluation-record.entity.js';
import type { ReflectionQuestionRecord } from '#domain/entity/evaluation/reflection-question.entity.js';
import { ReportSessionNotFoundError } from '#domain/entity/report/report-session-not-found.error.js';
import { annotateSubmission, completeCatalogTitles } from '#domain/model/evaluation/case-annotation.js';
import { type AgentLogFilter, type AgentLogItem, buildAgentLog } from '#domain/model/evaluation/agent-log.js';
import { filterEvaluationSummaries } from '#domain/model/evaluation/evaluation-filter.js';
import { decideReflectionStatus, orderReflectionQuestions } from '#domain/model/evaluation/reflection-status.js';
import { CASE_CATALOG_READER, type CaseCatalogReader } from '#domain/repository/evaluation/case-catalog.repository.js';
import {
  EVALUATION_RECORD_REPOSITORY,
  type EvaluationRecordRepository,
} from '#domain/repository/evaluation/evaluation-record.repository.js';
import {
  REFLECTION_QUESTION_READER,
  type ReflectionQuestionReader,
} from '#domain/repository/evaluation/reflection-question.repository.js';

function groupBySession(questions: readonly ReflectionQuestionRecord[]): Map<string, ReflectionQuestionRecord[]> {
  const grouped = new Map<string, ReflectionQuestionRecord[]>();
  for (const question of questions) {
    grouped.set(question.sessionId, [...(grouped.get(question.sessionId) ?? []), question]);
  }
  return grouped;
}

@Injectable()
export class EvaluationService {
  constructor(
    @Inject(EVALUATION_RECORD_REPOSITORY) private readonly records: EvaluationRecordRepository,
    @Inject(REFLECTION_QUESTION_READER) private readonly reflections: ReflectionQuestionReader,
    @Inject(CASE_CATALOG_READER) private readonly caseCatalogs: CaseCatalogReader,
  ) {}

  async list(filter: EvaluationSessionFilter): Promise<EvaluationSummaryView[]> {
    const summaries = filterEvaluationSummaries(await this.records.listSummaries(filter.examId), filter);
    const questions = groupBySession(
      await this.reflections.listForSessions(summaries.map((summary) => summary.session.sessionId)),
    );
    return summaries.map((summary) => ({
      ...summary,
      reflectionStatus: decideReflectionStatus(questions.get(summary.session.sessionId) ?? []),
    }));
  }

  async getBundle(sessionId: string): Promise<EvaluationBundleView> {
    const record = await this.findRecord(sessionId);
    const questions = orderReflectionQuestions(await this.reflections.listForSessions([sessionId]));
    const caseCatalog = completeCatalogTitles(
      await this.caseCatalogs.findForExam(record.session.examId),
      record.submissions,
    );
    return {
      ...record,
      submissions: record.submissions.map((submission) => annotateSubmission(submission, caseCatalog)),
      caseCatalog,
      reflection: { status: decideReflectionStatus(questions), questions },
    };
  }

  async getAgentLog(sessionId: string, filter: AgentLogFilter): Promise<AgentLogItem[]> {
    const record = await this.findRecord(sessionId);
    return buildAgentLog(record.logs, record.session, filter);
  }

  private async findRecord(sessionId: string): Promise<EvaluationRecord> {
    const record = await this.records.findRecord(sessionId);
    if (record === null) {
      throw new ReportSessionNotFoundError(sessionId);
    }
    return record;
  }
}
