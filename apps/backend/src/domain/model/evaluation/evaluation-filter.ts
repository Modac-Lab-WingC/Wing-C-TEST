import type {
  EvaluationSessionFilter,
  EvaluationSummaryRecord,
} from '#domain/entity/evaluation/evaluation-record.entity.js';

export function hasFinalSubmission(summary: EvaluationSummaryRecord): boolean {
  return summary.finalSubmission !== null;
}

export function filterEvaluationSummaries(
  summaries: readonly EvaluationSummaryRecord[],
  filter: EvaluationSessionFilter,
): EvaluationSummaryRecord[] {
  return summaries.filter((summary) => !filter.finishedOnly || hasFinalSubmission(summary));
}
