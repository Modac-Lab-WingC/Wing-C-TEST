import type {
  EvaluationAssistantTurn,
  EvaluationLogs,
  EvaluationProblemQuestion,
  EvaluationSession,
  EvaluationStage,
} from '#domain/entity/evaluation/evaluation-record.entity.js';
import { type JsonObject, asArray, asRecord, asString } from '#domain/model/common/json-value.js';

export type LogAgent = 'coding' | 'problem';

export interface AgentLogFilter {
  readonly agent: LogAgent | null;
  readonly stage: EvaluationStage | null;
}

export interface AgentLogItem {
  readonly agent: LogAgent;
  readonly id: string;
  readonly at: Date;
  readonly stage: EvaluationStage;
  readonly question: string;
  readonly answer: string;
  readonly blocked: boolean;
  readonly detail: JsonObject;
}

const CODING_CHANNEL = 'coding';

function valueOrNull(value: unknown): unknown {
  return value === undefined ? null : value;
}

function stageAt(session: EvaluationSession, at: Date): EvaluationStage {
  const stageTwoStartedAt = session.stageTwoStartedAt;
  return stageTwoStartedAt !== null && at.getTime() >= stageTwoStartedAt.getTime() ? 'stage2' : 'stage1';
}

function codingDetail(payload: JsonObject): JsonObject {
  const request = asRecord(payload.request);
  const response = asRecord(payload.response);
  return {
    edits: asArray(response.edits).map((value) => {
      const edit = asRecord(value);
      return { path: asString(edit.path), summary: asString(edit.summary), content: asString(edit.content) };
    }),
    toolCalls: asArray(payload.toolCalls),
    blockReason: valueOrNull(response.blockReason),
    leaked: valueOrNull(response.leaked),
    leakedOriginal: valueOrNull(response.leakedOriginal),
    activeFile: valueOrNull(request.activeFile),
    assistantMode: valueOrNull(payload.assistantMode),
  };
}

function toCodingItem(turn: EvaluationAssistantTurn): AgentLogItem {
  return {
    agent: 'coding',
    id: turn.turnId,
    at: turn.createdAt,
    stage: turn.stage,
    question: asString(asRecord(turn.payload.request).message),
    answer: asString(asRecord(turn.payload.response).reply),
    blocked: turn.blocked,
    detail: codingDetail(turn.payload),
  };
}

function toProblemItem(
  logs: EvaluationLogs,
  session: EvaluationSession,
  question: EvaluationProblemQuestion,
): AgentLogItem {
  const revealedUnits = logs.revealedUnits
    .filter((unit) => unit.questionId === question.questionId)
    .map((unit) => ({ unitId: unit.unitId, section: unit.section }));
  return {
    agent: 'problem',
    id: question.questionId,
    at: question.askedAt,
    stage: stageAt(session, question.askedAt),
    question: question.question,
    answer: question.answer,
    blocked: false,
    detail: { topicId: question.topicId, revealedUnits },
  };
}

function itemsOf(logs: EvaluationLogs, session: EvaluationSession, agent: LogAgent): AgentLogItem[] {
  if (agent === 'coding') {
    return logs.assistantTurns.filter((turn) => turn.channel === CODING_CHANNEL).map(toCodingItem);
  }
  return logs.problemQuestions.map((question) => toProblemItem(logs, session, question));
}

export function buildAgentLog(
  logs: EvaluationLogs,
  session: EvaluationSession,
  filter: AgentLogFilter,
): AgentLogItem[] {
  const agents: readonly LogAgent[] = filter.agent === null ? ['coding', 'problem'] : [filter.agent];
  return agents
    .flatMap((agent) => itemsOf(logs, session, agent))
    .filter((item) => filter.stage === null || item.stage === filter.stage)
    .sort((left, right) => left.at.getTime() - right.at.getTime());
}
