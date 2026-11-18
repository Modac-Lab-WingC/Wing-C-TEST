import { Injectable } from '@nestjs/common';

import { EvaluationService } from '#application/service/evaluation/evaluation.service.js';
import type { EvaluationScore } from '#domain/entity/evaluation/evaluation-record.entity.js';
import type { AnnotatedSubmission } from '#domain/model/evaluation/case-annotation.js';

function latestOf(submissions: readonly AnnotatedSubmission[]): AnnotatedSubmission | null {
  const ordered = [...submissions].sort((left, right) => left.submittedAt.getTime() - right.submittedAt.getTime());
  const finals = ordered.filter((submission) => submission.isFinal);
  return finals.at(-1) ?? ordered.at(-1) ?? null;
}

@Injectable()
export class ReportResultReader {
  constructor(private readonly evaluations: EvaluationService) {}

  async finalScores(): Promise<ReadonlyMap<string, EvaluationScore>> {
    const summaries = await this.evaluations.list({ finishedOnly: false, examId: null });
    return new Map(
      summaries.flatMap((summary) =>
        summary.finalSubmission === null ? [] : [[summary.session.sessionId, summary.finalSubmission] as const],
      ),
    );
  }

  async finalSubmission(sessionId: string): Promise<AnnotatedSubmission | null> {
    const bundle = await this.evaluations.getBundle(sessionId);
    return latestOf(bundle.submissions);
  }
}
