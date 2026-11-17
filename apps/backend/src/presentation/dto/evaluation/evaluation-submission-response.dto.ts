import type { EvaluationCodeFile, EvaluationStage } from '#domain/entity/evaluation/evaluation-record.entity.js';
import type {
  AnnotatedHiddenCase,
  AnnotatedPublicCase,
  AnnotatedSubmission,
} from '#domain/model/evaluation/case-annotation.js';

export interface EvaluationSubmissionResponse {
  stage: EvaluationStage;
  isFinal: boolean;
  submittedAt: string;
  setup: string;
  publicPassed: number;
  publicTotal: number;
  hiddenPassed: number;
  hiddenTotal: number;
  code: EvaluationCodeFile[];
  publicCases: AnnotatedPublicCase[];
  hiddenCases: AnnotatedHiddenCase[];
  raw: { publicChecks: unknown; gradeResult: unknown };
}

export function toEvaluationSubmissionResponse(submission: AnnotatedSubmission): EvaluationSubmissionResponse {
  return {
    stage: submission.stage,
    isFinal: submission.isFinal,
    submittedAt: submission.submittedAt.toISOString(),
    setup: submission.setup,
    publicPassed: submission.publicPassed,
    publicTotal: submission.publicTotal,
    hiddenPassed: submission.hiddenPassed,
    hiddenTotal: submission.hiddenTotal,
    code: [...submission.code],
    publicCases: [...submission.publicCases],
    hiddenCases: [...submission.hiddenCases],
    raw: { publicChecks: submission.raw.publicChecks, gradeResult: submission.raw.gradeResult },
  };
}
