import type { EvaluationStage } from '#domain/entity/evaluation/evaluation-record.entity.js';
import type { AgentLogFilter, LogAgent } from '#domain/model/evaluation/agent-log.js';
import { validationError } from '#presentation/filter/api-error.js';

const AGENTS: readonly LogAgent[] = ['coding', 'problem'];
const STAGES: readonly EvaluationStage[] = ['stage1', 'stage2'];

function isOmitted(value: unknown): boolean {
  return value === undefined || value === '';
}

function parseAgent(value: unknown): LogAgent | null {
  if (isOmitted(value)) {
    return null;
  }
  const agent = AGENTS.find((item) => item === value);
  if (agent === undefined) {
    throw validationError('agent 는 coding 또는 problem 으로 입력해 주세요.');
  }
  return agent;
}

function parseStage(value: unknown): EvaluationStage | null {
  if (isOmitted(value)) {
    return null;
  }
  const stage = STAGES.find((item) => item === value);
  if (stage === undefined) {
    throw validationError('stage 는 stage1 또는 stage2 로 입력해 주세요.');
  }
  return stage;
}

export function parseAgentLogFilter(agent: unknown, stage: unknown): AgentLogFilter {
  return { agent: parseAgent(agent), stage: parseStage(stage) };
}
