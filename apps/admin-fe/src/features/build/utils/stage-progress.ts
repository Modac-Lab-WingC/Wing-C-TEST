import { BUILD_STAGES } from '@/features/build/constants/build-labels';
import type { BuildSummary, StageMark } from '@/features/build/types/build';
import { formatCost, formatDuration, isRunningStatus } from '@/features/build/utils/build-format';

const STAGE_COST_DIGITS = 3;

export type StageState = 'todo' | 'done' | 'now' | 'fail';

export interface StageCell {
  key: string;
  label: string;
  state: StageState;
  detail: string | null;
  at: string | null;
}

export type StageProgress =
  | { kind: 'none' }
  | { kind: 'waiting' }
  | {
      kind: 'progress';
      cells: StageCell[];
      review: StageState | null;
      total: string;
      running: boolean;
      attempt: number;
    };

interface StageContext {
  log: StageMark[];
  current: string;
  running: boolean;
  failed: boolean;
  end: number;
}

function stageState(key: string, context: StageContext): StageState {
  if (key !== context.current) {
    return 'done';
  }
  if (context.failed) {
    return 'fail';
  }
  return context.running ? 'now' : 'done';
}

function stageCell(stage: (typeof BUILD_STAGES)[number], context: StageContext): StageCell {
  const index = context.log.findLastIndex((mark) => mark.stage === stage.key);
  const mark = context.log[index];
  if (mark === undefined) {
    return { key: stage.key, label: stage.label, state: 'todo', detail: null, at: null };
  }
  const next = context.log[index + 1];
  const until = next === undefined ? context.end : Date.parse(next.at);
  const state = stageState(stage.key, context);
  const duration = formatDuration(until - Date.parse(mark.at));
  const cost = mark.cost_usd ? ` · ${formatCost(mark.cost_usd, STAGE_COST_DIGITS)}` : '';
  const detail = `${state === 'now' ? `${duration}째` : duration}${cost}`;
  return { key: stage.key, label: stage.label, state, detail, at: mark.at };
}

function totalOf(build: BuildSummary, end: number): string {
  const duration = build.started_at ? formatDuration(end - Date.parse(build.started_at)) : '';
  const cost = build.cost_usd ? ` · ${formatCost(build.cost_usd, STAGE_COST_DIGITS)}` : '';
  return `${duration}${cost}`;
}

function reviewState(failed: boolean, running: boolean): StageState | null {
  if (failed) {
    return null;
  }
  return running ? 'todo' : 'done';
}

export function stageProgress(build: BuildSummary, now: number): StageProgress {
  const { attempt } = build;
  const log = build.stage_log.filter((mark) => attempt === 0 || mark.attempt === attempt);
  const last = log.at(-1);
  if (last === undefined) {
    return build.status === 'pending' ? { kind: 'waiting' } : { kind: 'none' };
  }
  const running = isRunningStatus(build.status);
  const failed = build.status === 'failed';
  const end = build.finished_at ? Date.parse(build.finished_at) : now;
  const context: StageContext = { log, current: last.stage, running, failed, end };
  return {
    kind: 'progress',
    cells: BUILD_STAGES.map((stage) => stageCell(stage, context)),
    review: reviewState(failed, running),
    total: totalOf(build, end),
    running,
    attempt,
  };
}
