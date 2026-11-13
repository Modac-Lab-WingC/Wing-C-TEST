import type { EvaluationStage } from '#domain/entity/evaluation/evaluation-record.entity.js';
import type { AgentLogFilter, AgentLogItem, LogAgent } from '#domain/model/evaluation/agent-log.js';
import { EVALUATION_SCHEMA_VERSION } from '#presentation/dto/evaluation/evaluation-response.dto.js';

export interface AgentLogItemResponse {
  agent: LogAgent;
  id: string;
  at: string;
  stage: EvaluationStage;
  question: string;
  answer: string;
  blocked: boolean;
  detail: Record<string, unknown>;
}

export interface AgentLogResponse {
  schemaVersion: number;
  sessionId: string;
  agent: LogAgent | 'all';
  items: AgentLogItemResponse[];
}

export function toAgentLogResponse(
  sessionId: string,
  filter: AgentLogFilter,
  items: readonly AgentLogItem[],
): AgentLogResponse {
  return {
    schemaVersion: EVALUATION_SCHEMA_VERSION,
    sessionId,
    agent: filter.agent ?? 'all',
    items: items.map((item) => ({ ...item, at: item.at.toISOString() })),
  };
}
