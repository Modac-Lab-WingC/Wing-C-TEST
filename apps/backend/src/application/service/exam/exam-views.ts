import { hintBudgetOf, type HintBudget } from '#domain/model/exam/problem-hints.js';
import { HINT_TOPIC_ID } from '#domain/model/exam/question-topics.js';
import type { ExamPackage, MaterialItem, WorkspaceKind } from '#domain/entity/exam/exam-package.entity.js';
import type { ExamSession, ExamStage, LastCheckRecord } from '#domain/entity/exam/exam-session.entity.js';
import { remainingMaterialRequests, requestedMaterialIds } from '#domain/model/exam/facilitator-rules.js';
import { finishedWithoutStageTwo, isStageOneGrading } from '#domain/model/exam/stage-one-grading.js';
import { buildTerminalAllowlist, terminalCommandList } from '#domain/model/exam/terminal-commands.js';

import { maskLastCheck, toProblemView, type ProblemView } from './problem-view.js';

export interface MaterialSummary {
  readonly id: string;
  readonly title: string;
}

export interface StageMaterialsView {
  readonly available: readonly MaterialSummary[];
  readonly received: readonly MaterialItem[];
  readonly remaining: number | null;
  readonly limit: number | null;
}

export interface WorkspaceView {
  readonly kind: WorkspaceKind;
  readonly preview: boolean;
  readonly terminalCommands: readonly string[];
}

export interface ExamSessionView {
  readonly id: string;
  readonly examId: string;
  readonly title: string;
  readonly problem: ProblemView;
  readonly stage: ExamStage;
  readonly startedAt: string;
  readonly timeLimitMin: number;
  readonly materials: StageMaterialsView;
  readonly questions: ReadonlyArray<{ question: string; answer: string; hint: boolean }>;
  readonly hints: HintBudget;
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
  readonly stageOneGrading: boolean;
  readonly stageTwoSkipped: boolean;
  readonly submittedStages: readonly ExamStage[];
  readonly workspace: WorkspaceView;
}

function materialsView(
  session: ExamSession,
  stage: ExamStage,
  items: readonly MaterialItem[],
  limit: number | null,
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

function workspaceView(exam: ExamPackage): WorkspaceView {
  const { kind, preview } = exam.workspace;
  return { kind, preview, terminalCommands: terminalCommandList(buildTerminalAllowlist(exam.workspace)) };
}

export function toSessionView(session: ExamSession, exam: ExamPackage): ExamSessionView {
  const script = exam.stageOne;
  return {
    id: session.id,
    examId: exam.id,
    title: exam.title,
    problem: toProblemView(exam, session),
    stage: session.stage,
    startedAt: session.startedAt,
    timeLimitMin: script.timeLimitMin,
    materials: materialsView(session, 'stage1', script.materials, script.maxMaterialRequests),
    questions: session.questions.map((record) => ({
      question: record.question,
      answer: record.answer,
      hint: record.topicId === HINT_TOPIC_ID,
    })),
    hints: hintBudgetOf(session, exam.stageOne.facts),
    stageTwo: stageTwoView(session, exam),
    submissions: session.submissions.length,
    stageTwoTimeLimitMin: exam.stageTwo.timeLimitMin,
    lastCheck: maskLastCheck(exam, session),
    finishedAt: session.finishedAt,
    stageOneGrading: isStageOneGrading(session),
    stageTwoSkipped: finishedWithoutStageTwo(session),
    submittedStages: [...new Set(session.submissions.map((item) => item.stage))],
    workspace: workspaceView(exam),
  };
}
