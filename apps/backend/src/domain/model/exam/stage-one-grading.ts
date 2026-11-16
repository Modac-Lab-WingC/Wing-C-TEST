import type { ExamSession, ExamStage } from '#domain/entity/exam/exam-session.entity.js';

export type StageOneVerdict = 'skip_stage_two' | 'open_stage_two';

export interface HiddenCaseSummary {
  readonly passed: number;
  readonly total: number;
}

export function isStageOneGrading(session: ExamSession): boolean {
  return (
    session.finishedAt === null &&
    session.stage === 'stage1' &&
    session.submissions.some((submission) => submission.stage === 'stage1')
  );
}

export function startsStageOneGrading(session: ExamSession, stage: ExamStage, final: boolean): boolean {
  return !final && stage === 'stage1' && session.stage === 'stage1' && session.finishedAt === null;
}

export function stageOneVerdict(hidden: HiddenCaseSummary | null): StageOneVerdict {
  if (hidden === null || hidden.total <= 0) {
    return 'open_stage_two';
  }
  return hidden.passed >= hidden.total ? 'skip_stage_two' : 'open_stage_two';
}

export function resolveStageOneGrading(
  session: ExamSession,
  verdict: StageOneVerdict,
  resolvedAt: string,
): ExamSession | null {
  if (!isStageOneGrading(session)) {
    return null;
  }
  if (verdict === 'skip_stage_two') {
    return { ...session, finishedAt: resolvedAt, lastCheck: null };
  }
  return { ...session, stage: 'stage2', stageTwoStartedAt: session.stageTwoStartedAt ?? resolvedAt };
}

export function finishedWithoutStageTwo(session: ExamSession): boolean {
  return session.finishedAt !== null && session.stageTwoStartedAt === null;
}
