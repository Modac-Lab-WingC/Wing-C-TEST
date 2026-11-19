import { Inject, Injectable } from '@nestjs/common';

import { EvaluationService } from '#application/service/evaluation/evaluation.service.js';
import type { EvaluationScore } from '#domain/entity/evaluation/evaluation-record.entity.js';
import type { AnnotatedSubmission } from '#domain/model/evaluation/case-annotation.js';
import { type TrapCaseResult, trapAwarePassedCount } from '#domain/model/report/trap-case-scoring.js';
import {
  REPORT_HIDDEN_CASE_READER,
  type ReportHiddenCaseReader,
} from '#domain/repository/report/report-hidden-case.repository.js';

function latestOf(submissions: readonly AnnotatedSubmission[]): AnnotatedSubmission | null {
  const ordered = [...submissions].sort((left, right) => left.submittedAt.getTime() - right.submittedAt.getTime());
  const finals = ordered.filter((submission) => submission.isFinal);
  return finals.at(-1) ?? ordered.at(-1) ?? null;
}

function withTrapRule(score: EvaluationScore, cases: readonly TrapCaseResult[] | undefined): EvaluationScore {
  if (cases === undefined || cases.length === 0) {
    return score;
  }
  return { ...score, hiddenPassed: trapAwarePassedCount(cases) };
}

@Injectable()
export class ReportResultReader {
  constructor(
    private readonly evaluations: EvaluationService,
    @Inject(REPORT_HIDDEN_CASE_READER) private readonly hiddenCases: ReportHiddenCaseReader,
  ) {}

  async finalScores(): Promise<ReadonlyMap<string, EvaluationScore>> {
    const summaries = await this.evaluations.list({ finishedOnly: false, examId: null });
    const scored = summaries.flatMap((summary) =>
      summary.finalSubmission === null ? [] : [[summary.session.sessionId, summary.finalSubmission] as const],
    );
    const cases = await this.hiddenCases.finalHiddenCases(scored.map(([sessionId]) => sessionId));
    return new Map(scored.map(([sessionId, score]) => [sessionId, withTrapRule(score, cases.get(sessionId))]));
  }

  async finalSubmission(sessionId: string): Promise<AnnotatedSubmission | null> {
    const bundle = await this.evaluations.getBundle(sessionId);
    return latestOf(bundle.submissions);
  }
}
