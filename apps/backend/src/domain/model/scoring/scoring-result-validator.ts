import { asArray, asRecord, asString } from '#domain/model/common/json-value.js';
import { criteriaFor, type CriterionId } from '#domain/model/scoring/process-rubric.js';
import type { ScoringInput } from '#domain/model/scoring/scoring-input.js';
import type {
  AiScore,
  CommunicationResult,
  CriterionScore,
  EventSummary,
  InterviewQuestion,
  ScoringValidation,
} from '#domain/model/scoring/scoring-result.js';

const MIN_SCORE = 1;
const MAX_SCORE = 5;
const MIN_QUESTIONS = 3;
const MAX_QUESTIONS = 5;
const SUMMARY_LENGTH = 40;
const CODE_FENCE = /^```(?:json)?\s*|\s*```\s*$/gu;

export interface ScoringExpectation {
  readonly eventIds: readonly string[];
  readonly criterionIds: readonly CriterionId[];
}

interface Check {
  readonly eventIds: ReadonlySet<string>;
  readonly errors: string[];
  readonly warnings: string[];
}

export function scoringExpectationOf(input: ScoringInput): ScoringExpectation {
  return {
    eventIds: input.timeline.map((event) => event.eventId),
    criterionIds: criteriaFor(input.level).map((criterion) => criterion.id),
  };
}

function parseJson(rawText: string): unknown {
  const text = rawText.trim().replace(CODE_FENCE, '');
  const start = text.indexOf('{');
  const end = text.lastIndexOf('}');
  if (start < 0 || end < start) {
    return undefined;
  }
  try {
    return JSON.parse(text.slice(start, end + 1));
  } catch {
    return undefined;
  }
}

function knownEvidence(value: unknown, label: string, check: Check): string[] {
  const ids = asArray(value).filter((id): id is string => typeof id === 'string');
  const unknown = ids.filter((id) => !check.eventIds.has(id));
  if (unknown.length > 0) {
    check.warnings.push(`${label}: 응시 기록에 없는 근거 번호를 뺐다 (${unknown.join(', ')})`);
  }
  return [...new Set(ids.filter((id) => check.eventIds.has(id)))];
}

function requiredReason(value: unknown, label: string, check: Check): string {
  const reason = asString(value).trim();
  if (reason === '') {
    check.errors.push(`${label}: reason 이 비어 있다`);
  }
  return reason;
}

function isAiScore(value: unknown): value is AiScore {
  return typeof value === 'number' && Number.isInteger(value) && value >= MIN_SCORE && value <= MAX_SCORE;
}

function scoreOf(value: unknown, label: string, check: Check): AiScore | null {
  if (value === null || isAiScore(value)) {
    return value;
  }
  const received = value === undefined ? '없음' : JSON.stringify(value);
  check.errors.push(`${label}: aiScore 는 1~5 정수 또는 null 이어야 한다 (받은 값: ${received})`);
  return null;
}

function withEvidence<T>(value: T | null, evidenceIds: readonly string[], label: string, check: Check): T | null {
  if (value !== null && evidenceIds.length === 0) {
    check.warnings.push(`${label}: 근거 번호가 없어 판정 보류(null)로 바꿨다`);
    return null;
  }
  return value;
}

function communicationOf(value: unknown, check: Check): CommunicationResult {
  const record = asRecord(value);
  const label = 'aiCommunication';
  if (record.pass !== true && record.pass !== false && record.pass !== null) {
    check.errors.push(`${label}: pass 는 true, false, null 중 하나여야 한다`);
  }
  const evidenceIds = knownEvidence(record.evidenceIds, label, check);
  const pass = typeof record.pass === 'boolean' ? record.pass : null;
  return {
    pass: withEvidence(pass, evidenceIds, label, check),
    reason: requiredReason(record.reason, label, check),
    evidenceIds,
  };
}

function criterionScoreOf(value: unknown, criterionId: CriterionId, check: Check): CriterionScore {
  const record = asRecord(value);
  const label = `processScores.${criterionId}`;
  const evidenceIds = knownEvidence(record.evidenceIds, label, check);
  return {
    criterionId,
    aiScore: withEvidence(scoreOf(record.aiScore, label, check), evidenceIds, label, check),
    reason: requiredReason(record.reason, label, check),
    evidenceIds,
  };
}

function processScoresOf(value: unknown, criterionIds: readonly CriterionId[], check: Check): CriterionScore[] {
  const records = asArray(value).map(asRecord);
  const ids = records.map((record) => asString(record.criterionId));
  const unexpected = ids.filter((id) => !criterionIds.some((criterionId) => criterionId === id));
  const duplicated = ids.filter((id, index) => ids.indexOf(id) !== index);
  const missing = criterionIds.filter((id) => !ids.includes(id));
  if (unexpected.length > 0) {
    check.errors.push(`processScores: 적용 대상이 아닌 역량이 있다 (${unexpected.join(', ')})`);
  }
  if (duplicated.length > 0) {
    check.errors.push(`processScores: 같은 역량이 두 번 이상 있다 (${duplicated.join(', ')})`);
  }
  if (missing.length > 0) {
    check.errors.push(`processScores: 빠진 역량이 있다 (${missing.join(', ')})`);
  }
  return criterionIds.flatMap((criterionId) => {
    const record = records.find((item) => item.criterionId === criterionId);
    return record === undefined ? [] : [criterionScoreOf(record, criterionId, check)];
  });
}

function interviewQuestionsOf(value: unknown, heldCount: number, check: Check): InterviewQuestion[] {
  const questions = asArray(value)
    .map(asRecord)
    .map((record) => ({
      question: asString(record.question).trim(),
      evidenceIds: knownEvidence(record.evidenceIds, 'interviewQuestions', check),
    }))
    .filter((item) => item.question !== '');
  if (questions.length < heldCount) {
    check.errors.push(
      `interviewQuestions: 판정 보류 역량(${String(heldCount)}개)보다 면접 질문(${String(questions.length)}개)이 적다`,
    );
  } else if (questions.length < MIN_QUESTIONS || questions.length > MAX_QUESTIONS) {
    check.warnings.push(`interviewQuestions: 면접 질문이 ${String(questions.length)}개다 (요청 3~5개)`);
  }
  return questions;
}

function eventSummariesOf(value: unknown, eventIds: readonly string[], check: Check): EventSummary[] {
  const byEvent = new Map<string, string>();
  for (const record of asArray(value).map(asRecord)) {
    const eventId = asString(record.eventId);
    const summary = asString(record.summary).trim();
    if (check.eventIds.has(eventId) && summary !== '' && !byEvent.has(eventId)) {
      byEvent.set(eventId, summary);
    }
  }
  const missing = eventIds.filter((id) => !byEvent.has(id));
  if (missing.length > 0) {
    check.warnings.push(`eventSummaries: 요약이 없는 기록 ${String(missing.length)}개 (리포트는 기록 제목을 쓴다)`);
  }
  const long = [...byEvent.values()].filter((summary) => summary.length > SUMMARY_LENGTH).length;
  if (long > 0) {
    check.warnings.push(`eventSummaries: ${String(SUMMARY_LENGTH)}자를 넘는 요약 ${String(long)}개`);
  }
  return eventIds.flatMap((eventId) => {
    const summary = byEvent.get(eventId);
    return summary === undefined ? [] : [{ eventId, summary }];
  });
}

export function validateScoringResult(rawText: string, expected: ScoringExpectation): ScoringValidation {
  const check: Check = { eventIds: new Set(expected.eventIds), errors: [], warnings: [] };
  const parsed = parseJson(rawText);
  if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
    return { result: null, errors: ['응답에서 JSON 객체를 읽을 수 없다'], warnings: [] };
  }
  const body = asRecord(parsed);
  const aiCommunication = communicationOf(body.aiCommunication, check);
  const processScores = processScoresOf(body.processScores, expected.criterionIds, check);
  const heldCount = processScores.filter((score) => score.aiScore === null).length;
  const interviewQuestions = interviewQuestionsOf(body.interviewQuestions, heldCount, check);
  const eventSummaries = eventSummariesOf(body.eventSummaries, expected.eventIds, check);
  const result = { aiCommunication, processScores, interviewQuestions, eventSummaries };
  return { result: check.errors.length === 0 ? result : null, errors: check.errors, warnings: check.warnings };
}
