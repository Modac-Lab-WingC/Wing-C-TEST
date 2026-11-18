import type { ScoreConfirmationRecord } from '#domain/entity/report/score-confirmation.entity.js';
import type { ProcessScoringRecord } from '#domain/entity/scoring/process-scoring.entity.js';
import { criterionLabel, processTotal, type WeightedScore, weightOf } from '#domain/model/scoring/process-total.js';
import type { ScoringResult } from '#domain/model/scoring/scoring-result.js';
import type {
  AiCommunicationResponse,
  AiScoringResponse,
  ConfirmedScoreResponse,
  ConfirmationResponse,
  InterviewQuestionResponse,
  ProcessTotalResponse,
  RubricScoreResponse,
  SummaryScoreResponse,
} from '#presentation/dto/report/report-score-response.dto.js';

export interface ProcessScoringResponse {
  processScores: RubricScoreResponse[];
  processTotal: ProcessTotalResponse | null;
  aiCommunication: AiCommunicationResponse | null;
  aiScoring: AiScoringResponse | null;
  interviewQuestions: InterviewQuestionResponse[];
  confirmedScores: ConfirmedScoreResponse[] | null;
  confirmedTotal: ProcessTotalResponse | null;
  confirmation: ConfirmationResponse | null;
}

function resultOf(scoring: ProcessScoringRecord | null): ScoringResult | null {
  return scoring?.status === 'scored' ? scoring.result : null;
}

function aiWeighted(result: ScoringResult): WeightedScore[] {
  return result.processScores.map((score) => ({ criterionId: score.criterionId, score: score.aiScore }));
}

function toAiScoring(scoring: ProcessScoringRecord): AiScoringResponse {
  return {
    version: scoring.version,
    status: scoring.status,
    model: scoring.model,
    promptVersion: scoring.promptVersion,
    scoredAt: scoring.createdAt.toISOString(),
  };
}

export function toConfirmedScores(confirmation: ScoreConfirmationRecord): ConfirmedScoreResponse[] {
  return confirmation.scores.map(({ criterionId, score, editReason }) => ({ criterionId, score, editReason }));
}

export function toConfirmation(confirmation: ScoreConfirmationRecord): ConfirmationResponse {
  return {
    version: confirmation.version,
    scoringVersion: confirmation.scoringVersion,
    confirmedAt: confirmation.confirmedAt.toISOString(),
  };
}

export function toProcessScoringResponse(
  scoring: ProcessScoringRecord | null,
  confirmation: ScoreConfirmationRecord | null,
): ProcessScoringResponse {
  const result = resultOf(scoring);
  return {
    processScores: (result?.processScores ?? []).map((score) => ({
      criterionId: score.criterionId,
      label: criterionLabel(score.criterionId),
      weight: weightOf(score.criterionId),
      aiScore: score.aiScore,
      reason: score.reason,
      evidenceIds: [...score.evidenceIds],
    })),
    processTotal: result === null ? null : processTotal(aiWeighted(result)),
    aiCommunication:
      result === null ? null : { ...result.aiCommunication, evidenceIds: [...result.aiCommunication.evidenceIds] },
    aiScoring: scoring === null ? null : toAiScoring(scoring),
    interviewQuestions: (result?.interviewQuestions ?? []).map((item) => ({
      question: item.question,
      evidenceIds: [...item.evidenceIds],
    })),
    ...confirmationPart(confirmation),
  };
}

function confirmationPart(
  confirmation: ScoreConfirmationRecord | null,
): Pick<ProcessScoringResponse, 'confirmedScores' | 'confirmedTotal' | 'confirmation'> {
  if (confirmation === null) {
    return { confirmedScores: null, confirmedTotal: null, confirmation: null };
  }
  return {
    confirmedScores: toConfirmedScores(confirmation),
    confirmedTotal: processTotal(confirmation.scores),
    confirmation: toConfirmation(confirmation),
  };
}

function finalScores(
  scoring: ProcessScoringRecord | null,
  confirmation: ScoreConfirmationRecord | null,
): WeightedScore[] {
  if (confirmation !== null) {
    return [...confirmation.scores];
  }
  const result = resultOf(scoring);
  return result === null ? [] : aiWeighted(result);
}

export function toProcessSummaryScores(
  scoring: ProcessScoringRecord | null,
  confirmation: ScoreConfirmationRecord | null,
): SummaryScoreResponse[] {
  return finalScores(scoring, confirmation).map((score) => ({
    criterionId: score.criterionId,
    label: criterionLabel(score.criterionId),
    score: score.score,
  }));
}

export function toProcessTotalScore(
  scoring: ProcessScoringRecord | null,
  confirmation: ScoreConfirmationRecord | null,
): number | null {
  const scores = finalScores(scoring, confirmation);
  return scores.length === 0 ? null : processTotal(scores).score;
}

export function eventSummariesOf(scoring: ProcessScoringRecord | null): ReadonlyMap<string, string> {
  return new Map((resultOf(scoring)?.eventSummaries ?? []).map((item) => [item.eventId, item.summary]));
}
