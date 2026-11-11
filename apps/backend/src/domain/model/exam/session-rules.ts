import { ExamRuleViolationError } from '#domain/entity/exam/exam-rule-violation.error.js';
import type {
  ExamSession,
  ExamStage,
  LastCheckRecord,
  SubmissionRecord,
} from '#domain/entity/exam/exam-session.entity.js';

export interface StageSubmissionResult {
  readonly record: SubmissionRecord;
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

export function applyFinalSubmission(session: ExamSession, finishedAt: string): ExamSession {
  return { ...session, stage: 'stage2', finishedAt, lastCheck: null };
}

export function appendSubmissionRecord(session: ExamSession, record: SubmissionRecord): ExamSession {
  return { ...session, submissions: [...session.submissions, record] };
}

export function applyStageSubmission(session: ExamSession, result: StageSubmissionResult): ExamSession {
  const { submittedAt } = result.record;
  return {
    ...appendSubmissionRecord(session, result.record),
    stage: 'stage2',
    stageTwoStartedAt: session.stageTwoStartedAt ?? submittedAt,
    lastCheck: { kind: 'submit', finishedAt: submittedAt, report: result.report },
  };
}
