import type { CaseCatalog } from '#domain/entity/evaluation/case-catalog.entity.js';
import type { EvaluationRecord, EvaluationSummaryRecord } from '#domain/entity/evaluation/evaluation-record.entity.js';
import type { ReflectionQuestionRecord } from '#domain/entity/evaluation/reflection-question.entity.js';
import type { AnnotatedSubmission } from '#domain/model/evaluation/case-annotation.js';
import type { ReflectionStatus } from '#domain/model/evaluation/reflection-status.js';

export interface EvaluationSummaryView extends EvaluationSummaryRecord {
  readonly reflectionStatus: ReflectionStatus;
}

export interface EvaluationReflectionView {
  readonly status: ReflectionStatus;
  readonly questions: readonly ReflectionQuestionRecord[];
}

export interface EvaluationBundleView extends Omit<EvaluationRecord, 'submissions'> {
  readonly submissions: readonly AnnotatedSubmission[];
  readonly caseCatalog: CaseCatalog;
  readonly reflection: EvaluationReflectionView;
}
