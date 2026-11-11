import { ExamRuleViolationError } from '#domain/entity/exam/exam-rule-violation.error.js';
import type { ExamSession, ExamStage, LastCheckRecord } from '#domain/entity/exam/exam-session.entity.js';

export interface SubmissionResult {
  readonly stage: ExamStage;
  readonly final: boolean;
  readonly submittedAt: string;
  readonly setup: string;
  readonly resultPath: string;
  readonly report: unknown;
}

export function isSessionFinished(session: ExamSession): boolean {
  return session.finishedAt !== undefined && session.finishedAt !== null;
}

export function assertSessionOpen(session: ExamSession): void {
  if (isSessionFinished(session)) {
    throw new ExamRuleViolationError('최종 제출을 마쳐 더 이상 바꿀 수 없습니다.');
  }
}

export function assertStageUnlocked(session: ExamSession, stage: ExamStage, message: string): void {
  if (stage === 'stage2' && session.stage !== 'stage2') {
    throw new ExamRuleViolationError(message);
  }
}

export function assertCanSubmit(session: ExamSession, stage: ExamStage, final: boolean): void {
  assertSessionOpen(session);
  assertStageUnlocked(session, stage, '2단계는 1단계를 제출한 뒤에 제출할 수 있습니다.');
  if (final && stage !== 'stage2') {
    throw new ExamRuleViolationError('최종 제출은 2단계에서만 할 수 있습니다.');
  }
}

export function withLastCheck(session: ExamSession, check: LastCheckRecord): ExamSession {
  return { ...session, lastCheck: check };
}

export function applySubmission(session: ExamSession, result: SubmissionResult): ExamSession {
  return {
    ...session,
    stage: 'stage2',
    stageTwoStartedAt: session.stageTwoStartedAt ?? result.submittedAt,
    finishedAt: result.final ? result.submittedAt : (session.finishedAt ?? null),
    submissions: [
      ...session.submissions,
      { stage: result.stage, submittedAt: result.submittedAt, setup: result.setup, resultPath: result.resultPath },
    ],
    lastCheck: { kind: 'submit', finishedAt: result.submittedAt, report: result.report },
  };
}
