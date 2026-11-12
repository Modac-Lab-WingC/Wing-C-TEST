import type { ExamPackage, MaterialItem } from '#domain/entity/exam/exam-package.entity.js';
import type { ExamSession, ExamStage, LastCheckRecord } from '#domain/entity/exam/exam-session.entity.js';
import {
  remainingMaterialRequests,
  remainingQuestions,
  requestedMaterialIds,
} from '#domain/model/exam/facilitator-rules.js';

export interface MaterialSummary {
  readonly id: string;
  readonly title: string;
}

export interface StageMaterialsView {
  readonly available: readonly MaterialSummary[];
  readonly received: readonly MaterialItem[];
  readonly remaining: number;
  readonly limit: number;
}

export interface ExamSessionView {
  readonly id: string;
  readonly examId: string;
  readonly title: string;
  readonly readme: string;
  readonly stage: ExamStage;
  readonly startedAt: string;
  readonly timeLimitMin: number;
  readonly materials: StageMaterialsView;
  readonly questions: ReadonlyArray<{ question: string; answer: string }>;
  readonly remainingQuestions: number;
  readonly questionLimit: number;
  readonly stageTwo: {
    readonly startedAt: string;
    readonly timeLimitMin: number;
    readonly scenario: string;
    readonly deliverables: readonly string[];
    readonly materials: StageMaterialsView;
  } | null;
  readonly submissions: number;
  readonly stageTwoTimeLimitMin: number;
  readonly lastCheck: LastCheckRecord | null;
  readonly finishedAt: string | null;
  readonly submittedStages: readonly ExamStage[];
}

function materialsView(
  session: ExamSession,
  stage: ExamStage,
  items: readonly MaterialItem[],
  limit: number,
): StageMaterialsView {
  const received = requestedMaterialIds(session, stage);
  return {
    available: items.map((item) => ({ id: item.id, title: item.title })),
    received: items.filter((item) => received.includes(item.id)),
    remaining: remainingMaterialRequests(session, stage, limit),
    limit,
  };
}

function stageTwoView(session: ExamSession, exam: ExamPackage): ExamSessionView['stageTwo'] {
  if (session.stage !== 'stage2' || session.stageTwoStartedAt === null) {
    return null;
  }
  const script = exam.stageTwo;
  return {
    startedAt: session.stageTwoStartedAt,
    timeLimitMin: script.timeLimitMin,
    scenario: script.scenario,
    deliverables: script.deliverables,
    materials: materialsView(session, 'stage2', script.materials, script.maxMaterialRequests),
  };
}

export function toSessionView(session: ExamSession, exam: ExamPackage): ExamSessionView {
  const script = exam.stageOne;
  return {
    id: session.id,
    examId: exam.id,
    title: exam.title,
    readme: exam.readme,
    stage: session.stage,
    startedAt: session.startedAt,
    timeLimitMin: script.timeLimitMin,
    materials: materialsView(session, 'stage1', script.materials, script.maxMaterialRequests),
    questions: session.questions.map((record) => ({ question: record.question, answer: record.answer })),
    remainingQuestions: remainingQuestions(session, script.maxQuestions),
    questionLimit: script.maxQuestions,
    stageTwo: stageTwoView(session, exam),
    submissions: session.submissions.length,
    stageTwoTimeLimitMin: exam.stageTwo.timeLimitMin,
    lastCheck: session.lastCheck ?? null,
    finishedAt: session.finishedAt ?? null,
    submittedStages: [...new Set(session.submissions.map((item) => item.stage))],
  };
}
