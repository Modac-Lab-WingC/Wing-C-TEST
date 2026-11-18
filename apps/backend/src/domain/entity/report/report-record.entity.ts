export type ReportStage = 'stage1' | 'stage2';

export type ReportActivityKind =
  | 'material_request'
  | 'facilitator_question'
  | 'candidate_message'
  | 'assistant_reply'
  | 'assistant_blocked'
  | 'assistant_code_edit'
  | 'reflection_answer';

export type ReportEventTag = 'hint' | 'trap_answer' | 'blocked';

export interface ReportSessionRecord {
  readonly sessionId: string;
  readonly examId: string;
  readonly candidateId: string;
  readonly startedAt: Date;
  readonly finishedAt: Date | null;
}

export interface ReportSubmissionRecord {
  readonly stage: ReportStage;
  readonly isFinal: boolean;
  readonly submittedAt: Date;
  readonly publicPassed: number;
  readonly publicTotal: number;
  readonly hiddenPassed: number;
  readonly hiddenTotal: number;
}

export interface ReportActivityRecord {
  readonly kind: ReportActivityKind;
  readonly stage: ReportStage;
  readonly occurredAt: Date;
  readonly title: string;
  readonly detail: string | null;
  readonly tag: ReportEventTag | null;
}

export interface ReportFollowUpRecord {
  readonly position: number;
  readonly kind: string;
  readonly question: string;
  readonly answer: string | null;
}

export interface ReportSessionRecords {
  readonly session: ReportSessionRecord;
  readonly submissions: readonly ReportSubmissionRecord[];
  readonly activities: readonly ReportActivityRecord[];
  readonly followUps: readonly ReportFollowUpRecord[];
}
