import type { EvaluationScore } from '#domain/entity/evaluation/evaluation-record.entity.js';
import type {
  AnnotatedHiddenCase,
  AnnotatedPublicCase,
  AnnotatedSubmission,
} from '#domain/model/evaluation/case-annotation.js';

const FULL_SCORE = 100;

export interface ResultPublicCaseResponse {
  id: string;
  title: string;
  acceptanceText: string | null;
  passed: boolean;
  outcome: string;
  message: string | null;
}

export interface ResultHiddenCaseResponse {
  id: string;
  title: string | null;
  scenario: string | null;
  expect: string | null;
  passed: boolean;
  outcome: string;
  reason: string | null;
  trapId: string | null;
  fellIntoTrap: boolean;
  message: string | null;
}

export interface ResultEvaluationResponse {
  stage: string;
  isFinal: boolean;
  submittedAt: string;
  setup: string;
  publicPassed: number;
  publicTotal: number;
  publicRate: number | null;
  hiddenPassed: number;
  hiddenTotal: number;
  hiddenRate: number | null;
  score: number | null;
  publicCases: ResultPublicCaseResponse[];
  hiddenCases: ResultHiddenCaseResponse[];
}

function rate(passed: number, total: number): number | null {
  return total === 0 ? null : Math.round((passed / total) * FULL_SCORE);
}

export function resultScoreOf(score: EvaluationScore | null): number | null {
  return score === null ? null : rate(score.publicPassed + score.hiddenPassed, score.publicTotal + score.hiddenTotal);
}

function toPublicCase(item: AnnotatedPublicCase): ResultPublicCaseResponse {
  return {
    id: item.id,
    title: item.title,
    acceptanceText: item.acceptanceText,
    passed: item.passed,
    outcome: item.outcome,
    message: item.message,
  };
}

function toHiddenCase(item: AnnotatedHiddenCase): ResultHiddenCaseResponse {
  return {
    id: item.id,
    title: item.title,
    scenario: item.scenario,
    expect: item.expect,
    passed: item.passed,
    outcome: item.outcome,
    reason: item.reason,
    trapId: item.trapId,
    fellIntoTrap: item.fellIntoTrap,
    message: item.message,
  };
}

export function toResultEvaluation(result: AnnotatedSubmission | null): ResultEvaluationResponse | null {
  if (result === null) {
    return null;
  }
  return {
    stage: result.stage,
    isFinal: result.isFinal,
    submittedAt: result.submittedAt.toISOString(),
    setup: result.setup,
    publicPassed: result.publicPassed,
    publicTotal: result.publicTotal,
    publicRate: rate(result.publicPassed, result.publicTotal),
    hiddenPassed: result.hiddenPassed,
    hiddenTotal: result.hiddenTotal,
    hiddenRate: rate(result.hiddenPassed, result.hiddenTotal),
    score: resultScoreOf(result),
    publicCases: result.publicCases.map(toPublicCase),
    hiddenCases: result.hiddenCases.map(toHiddenCase),
  };
}
