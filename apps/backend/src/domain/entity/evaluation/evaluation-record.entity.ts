export type EvaluationStage = 'stage1' | 'stage2';

export interface EvaluationSession {
  readonly sessionId: string;
  readonly examId: string;
  readonly candidateId: string;
  readonly stage: EvaluationStage;
  readonly startedAt: Date;
  readonly stageTwoStartedAt: Date | null;
  readonly finishedAt: Date | null;
}

export interface EvaluationExam {
  readonly id: string;
  readonly title: string;
  readonly templateRef: string | null;
}

export interface EvaluationScore {
  readonly submittedAt: Date;
  readonly publicPassed: number;
  readonly publicTotal: number;
  readonly hiddenPassed: number;
  readonly hiddenTotal: number;
}

export interface EvaluationSummaryRecord {
  readonly session: EvaluationSession;
  readonly exam: EvaluationExam;
  readonly finalSubmission: EvaluationScore | null;
}

export interface EvaluationAssistantTurn {
  readonly turnId: string;
  readonly channel: string;
  readonly stage: EvaluationStage;
  readonly blocked: boolean;
  readonly createdAt: Date;
  readonly payload: Record<string, unknown>;
}

export interface EvaluationProblemQuestion {
  readonly questionId: string;
  readonly question: string;
  readonly answer: string;
  readonly topicId: string | null;
  readonly askedAt: Date;
  readonly revealedUnitIds: readonly string[];
  readonly matcher: Readonly<Record<string, unknown>> | null;
}

export interface EvaluationRevealedUnit {
  readonly unitId: string;
  readonly section: string | null;
  readonly questionId: string | null;
  readonly revealedAt: Date;
}

export interface EvaluationMaterialRequest {
  readonly stage: EvaluationStage;
  readonly materialId: string;
  readonly title: string | null;
  readonly requestedAt: Date;
}

export interface EvaluationLogs {
  readonly assistantTurns: readonly EvaluationAssistantTurn[];
  readonly problemQuestions: readonly EvaluationProblemQuestion[];
  readonly revealedUnits: readonly EvaluationRevealedUnit[];
  readonly materialRequests: readonly EvaluationMaterialRequest[];
}

export interface EvaluationCodeFile {
  readonly path: string;
  readonly content: string;
}

export interface EvaluationPublicCase {
  readonly id: string;
  readonly title: string;
  readonly criterion: string;
  readonly passed: boolean;
  readonly durationMs: number | null;
  readonly message: string | null;
  readonly reason: string | null;
}

export interface EvaluationHiddenCase {
  readonly id: string;
  readonly passed: boolean;
  readonly reason: string | null;
  readonly intendedReason: string | null;
  readonly trapId: string | null;
  readonly message: string | null;
}

export interface EvaluationSubmissionRaw {
  readonly publicChecks: unknown;
  readonly gradeResult: unknown;
}

export interface EvaluationSubmission extends EvaluationScore {
  readonly stage: EvaluationStage;
  readonly isFinal: boolean;
  readonly setup: string;
  readonly code: readonly EvaluationCodeFile[];
  readonly publicCases: readonly EvaluationPublicCase[];
  readonly hiddenCases: readonly EvaluationHiddenCase[];
  readonly raw: EvaluationSubmissionRaw;
}

export interface EvaluationRecord {
  readonly session: EvaluationSession;
  readonly exam: EvaluationExam;
  readonly logs: EvaluationLogs;
  readonly submissions: readonly EvaluationSubmission[];
}

export interface EvaluationSessionFilter {
  readonly finishedOnly: boolean;
  readonly examId: string | null;
}
